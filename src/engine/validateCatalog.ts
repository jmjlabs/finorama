import { SCENARIO_LIST } from '../scenarios';
import { SCHEMA_REGISTRY } from '../schemas';
import type { TransactionInputs } from '../types/simulator';

export interface CatalogValidationReport {
  totalScenarios: number;
  totalSchemas: number;
  branchesChecked: number;
  hopsChecked: number;
  errors: string[];
}

export function validateCatalog(expectedCount = 60): CatalogValidationReport {
  const errors: string[] = [];
  const seenNumbers = new Set<number>();
  const seenSlugs = new Set<string>();
  let branchesChecked = 0;
  let hopsChecked = 0;

  if (SCENARIO_LIST.length !== expectedCount) {
    errors.push(`Expected ${expectedCount} scenarios, found ${SCENARIO_LIST.length}.`);
  }

  for (let i = 1; i <= expectedCount; i += 1) {
    if (!SCENARIO_LIST.some((s) => s.number === i)) {
      errors.push(`Missing scenario number ${i}.`);
    }
  }

  for (const scenario of SCENARIO_LIST) {
    if (seenNumbers.has(scenario.number)) {
      errors.push(`Duplicate scenario number ${scenario.number}.`);
    }
    seenNumbers.add(scenario.number);

    if (seenSlugs.has(scenario.slug)) {
      errors.push(`Duplicate scenario slug ${scenario.slug}.`);
    }
    seenSlugs.add(scenario.slug);

    const baseInputs: TransactionInputs = {
      senderName: 'Maya Patel',
      senderAccount: 'GB29NWBK60161331926819',
      senderBic: 'NWBKGB2LXXX',
      receiverName: 'Alex Chen',
      receiverAccount: 'GB82WEST12345698765432',
      receiverBic: 'BARCGB22XXX',
      amount: 250,
      currency: 'GBP',
      targetCurrency: 'USD',
      fxRate: 1.08,
      remittanceNote: 'Catalog Validation',
      executionDate: '2026-12-29',
      uetr: '00000000-0000-4000-8000-000000000000',
      endToEndId: 'VAL-E2E-01',
      ...scenario.defaultInputs,
    };

    const defaultOpts = Object.fromEntries(
      scenario.controls.map((c) => [c.id, c.defaultValue])
    );
    const combos: Array<Record<string, string>> = [defaultOpts];

    for (const control of scenario.controls) {
      const vals =
        control.type === 'toggle'
          ? ['true', 'false']
          : (control.options ?? []).map((o) => o.value);
      for (const value of vals) {
        if (value === control.defaultValue) continue;
        combos.push({ ...defaultOpts, [control.id]: value });
      }
    }

    for (const opts of combos) {
      branchesChecked += 1;
      const actorIds = new Set(scenario.buildActors(baseInputs, opts).map((a) => a.id));
      const hops = scenario.buildHops(baseInputs, opts);
      if (hops.length === 0) {
        errors.push(`Scenario ${scenario.slug} returned 0 hops for ${JSON.stringify(opts)}.`);
      }

      for (const hop of hops) {
        hopsChecked += 1;
        if (!actorIds.has(hop.fromActorId)) {
          errors.push(`Scenario ${scenario.slug} hop ${hop.id}: missing fromActorId "${hop.fromActorId}".`);
        }
        if (!actorIds.has(hop.toActorId)) {
          errors.push(`Scenario ${scenario.slug} hop ${hop.id}: missing toActorId "${hop.toActorId}".`);
        }
        const schema = SCHEMA_REGISTRY[hop.formatId];
        if (!schema) {
          errors.push(`Scenario ${scenario.slug} hop ${hop.id}: unknown formatId "${hop.formatId}".`);
          continue;
        }
        const fieldIds = new Set(schema.fields.map((f) => f.id));
        for (const ov of hop.fieldOverrides) {
          if (!fieldIds.has(ov.fieldId)) {
            errors.push(`Scenario ${scenario.slug} hop ${hop.id} (${hop.formatId}): unknown fieldId "${ov.fieldId}".`);
          }
        }
      }
    }
  }

  return {
    totalScenarios: SCENARIO_LIST.length,
    totalSchemas: Object.keys(SCHEMA_REGISTRY).length,
    branchesChecked,
    hopsChecked,
    errors,
  };
}
