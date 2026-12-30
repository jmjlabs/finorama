import type { SwimlaneBand, TrustBoundaryLine } from '../engine/trustZoneResolver';

interface SwimlaneBackdropProps {
  bands: SwimlaneBand[];
  boundaries: TrustBoundaryLine[];
  height: number;
  theme: 'dark' | 'light';
}

export function SwimlaneBackdrop({ bands, boundaries, height, theme }: SwimlaneBackdropProps) {
  const baseOpacity = theme === 'dark' ? 0.045 : 0.055;
  const activeOpacity = theme === 'dark' ? 0.095 : 0.1;

  return (
    <g className="trust-swimlanes" pointerEvents="none">
      {bands.map((band) => (
        <g key={band.id}>
          <rect
            x={band.x}
            y={4}
            width={band.width}
            height={height - 8}
            rx={12}
            fill={band.colorHex}
            fillOpacity={band.isActiveOnCurrentHop ? activeOpacity : baseOpacity}
            stroke={band.colorHex}
            strokeOpacity={band.isActiveOnCurrentHop ? 0.3 : 0.1}
            strokeWidth={1}
          />
          <text
            x={band.x + band.width / 2}
            y={19}
            textAnchor="middle"
            fill={band.colorHex}
            className="text-[9.5px] font-bold uppercase tracking-wider"
            opacity={band.isActiveOnCurrentHop ? 0.95 : 0.65}
          >
            {band.title}
          </text>
          <text
            x={band.x + band.width / 2}
            y={30}
            textAnchor="middle"
            className="fill-[var(--fin-text-muted)] text-[8px]"
            opacity={0.85}
          >
            {band.subLabel}
          </text>
        </g>
      ))}
      {boundaries.map((b, i) => (
        <line
          key={i}
          x1={b.x}
          y1={34}
          x2={b.x}
          y2={height - 10}
          stroke="var(--fin-text-muted)"
          strokeDasharray="4 4"
          strokeOpacity={0.22}
          strokeWidth={1.2}
        >
          <title>{b.tooltip}</title>
        </line>
      ))}
    </g>
  );
}
