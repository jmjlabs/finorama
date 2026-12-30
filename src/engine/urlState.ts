export type AppViewMode = 'story' | 'tech';

export interface DecodedUrlState {
  slug: string;
  hop: number;
  opts: Record<string, string>;
  fields: string[];
  mode?: AppViewMode;
  country?: string;
  rail?: string;
  altFmt?: string;
}

export function encodeUrlState(state: DecodedUrlState): string {
  const params = new URLSearchParams();
  params.set('s', state.slug);
  params.set('hop', String(state.hop));
  params.set('mode', state.mode ?? 'story');

  if (state.country && state.country !== 'GLOBAL') {
    params.set('country', state.country);
  }
  if (state.rail) {
    params.set('rail', state.rail);
  }
  if (state.altFmt) {
    params.set('altFmt', state.altFmt);
  }

  const optEntries = Object.entries(state.opts).filter(([, v]) => v !== '');
  if (optEntries.length > 0) {
    params.set('opts', optEntries.map(([k, v]) => `${k}:${v}`).join(','));
  }

  if (state.fields.length > 0) {
    params.set('fields', state.fields.join(','));
  }

  return `#${params.toString()}`;
}

export function decodeUrlState(hash: string, defaultSlug: string): DecodedUrlState {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  const params = new URLSearchParams(raw);
  const slug = params.get('s') || defaultSlug;
  const hopParsed = Number.parseInt(params.get('hop') ?? '0', 10);
  const hop = Number.isFinite(hopParsed) && hopParsed >= 0 ? hopParsed : 0;

  const opts: Record<string, string> = {};
  const optsRaw = params.get('opts') ?? '';
  if (optsRaw) {
    for (const pair of optsRaw.split(',')) {
      const sep = pair.indexOf(':');
      if (sep > 0) {
        opts[pair.slice(0, sep)] = pair.slice(sep + 1);
      }
    }
  }

  const fieldsRaw = params.get('fields') ?? '';
  const fields = fieldsRaw ? fieldsRaw.split(',').filter(Boolean) : [];

  const rawMode = params.get('mode');
  const mode: AppViewMode = rawMode === 'tech' ? 'tech' : 'story';

  return {
    slug,
    hop,
    opts,
    fields,
    mode,
    country: params.get('country') || undefined,
    rail: params.get('rail') || undefined,
    altFmt: params.get('altFmt') || undefined,
  };
}
