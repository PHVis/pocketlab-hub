import React from 'react';
import {ECOLI, SEQ_LEN} from '../data';
import {C, F} from '../theme';

export const segColor = (name: string) => (name.startsWith('V') ? C.variable : C.conserved);

/** Linear C1…C10 / V1…V9 map of the full 1,542-base reference. */
export const RegionMap: React.FC<{
  width: number;
  barH?: number;
  reveal: number; // 0..1 left-to-right
  labels: number; // 0..1
  focus?: string;
  focusAmt?: number;
  vLabelSize?: number;
}> = ({width, barH = 44, reveal, labels, focus, focusAmt = 0, vLabelSize = 16}) => {
  const x = (pos: number) => ((pos - 1) / SEQ_LEN) * width;
  const vRegions = ECOLI.regions.filter((r) => r.name.startsWith('V'));
  return (
    <div style={{position: 'relative', width, height: barH + 34}}>
      <div style={{position: 'absolute', left: 0, top: 30, width, height: barH, clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`}}>
        {ECOLI.regions.map((r) => {
          const left = x(r.start);
          const w = x(r.end + 1) - left;
          const isF = focus === r.name;
          const op = focus ? 1 - focusAmt * (isF ? 0 : 0.75) : 1;
          return (
            <div
              key={r.name}
              style={{
                position: 'absolute',
                left: left + 1,
                width: Math.max(1, w - 2),
                top: 0,
                height: barH,
                background: segColor(r.name),
                opacity: op,
                borderRadius: 3,
              }}
            />
          );
        })}
      </div>
      {vRegions.map((r, i) => {
        const p = Math.max(0, Math.min(1, labels * 12 - i * 0.35));
        if (p <= 0) return null;
        const cx = (x(r.start) + x(r.end + 1)) / 2;
        const isF = focus === r.name;
        const op = p * (focus ? 1 - focusAmt * (isF ? 0 : 0.6) : 1);
        return (
          <div
            key={r.name}
            style={{
              position: 'absolute',
              left: cx - 30,
              width: 60,
              top: 0,
              textAlign: 'center',
              fontFamily: F.sans,
              fontWeight: 700,
              fontSize: vLabelSize,
              color: C.variable,
              opacity: op,
            }}
          >
            {r.name}
          </div>
        );
      })}
    </div>
  );
};
