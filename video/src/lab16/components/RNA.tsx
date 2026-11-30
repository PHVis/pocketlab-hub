import React, {useMemo} from 'react';
import {ECOLI} from '../data';
import {C, F} from '../theme';

// Live-site RNA palette (Okabe–Ito): blue conserved / vermilion variable backbone.
const regionColor = (r: string) => (r.startsWith('V') ? C.rnaV : C.rnaC);
const baseFill: Record<string, string> = {A: C.rnaA, C: C.rnaCc, G: C.rnaG, U: C.rnaU, T: C.rnaU};

type Props = {
  drawn: number; // number of nucleotides drawn (0..1542), fractional allowed
  pairs: number; // 0..1 opacity of base-pair rungs
  labels: number; // 0..1 label reveal
  view: [number, number, number, number];
  letters?: number; // 0..1 nucleotide letters
  mono?: string; // draw everything in one colour (background use)
  backboneWidth?: number;
  dots?: boolean;
  focus?: string; // region to keep at full strength
  focusAmt?: number;
  width: number;
  height: number;
  labelSize?: number;
};

export const RNA: React.FC<Props> = ({drawn, pairs, labels, view, letters = 0, mono, backboneWidth = 2.2, dots = true, focus, focusAmt = 0, width, height, labelSize = 17}) => {
  const nts = ECOLI.nts;
  const runs = useMemo(() => {
    const out: {region: string; from: number; to: number}[] = [];
    nts.forEach((n, i) => {
      const last = out[out.length - 1];
      if (!last || last.region !== n[4]) out.push({region: n[4], from: i, to: i});
      else last.to = i;
    });
    return out;
  }, [nts]);

  const n = Math.max(0, Math.min(nts.length, drawn));
  const whole = Math.floor(n);
  const frac = n - whole;
  const dim = (region: string) => (focus ? 1 - focusAmt * (region === focus ? 0 : 0.78) : 1);

  return (
    <svg width={width} height={height} viewBox={view.join(' ')} preserveAspectRatio="xMidYMid meet" style={{display: 'block', overflow: 'visible'}}>
      {pairs > 0 && (
        <g opacity={pairs * 0.85}>
          {ECOLI.pairs.map((p, i) => (
            <line key={i} x1={p[0]} y1={p[1]} x2={p[2]} y2={p[3]} stroke={mono ?? C.pair} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      )}
      {runs.map((r) => {
        if (r.from >= n) return null;
        const pts: string[] = [];
        const endIdx = Math.min(r.to + 1, nts.length - 1); // +1 joins this run to the next one
        for (let i = r.from; i <= Math.min(endIdx, whole); i++) pts.push(`${nts[i][0]},${nts[i][1]}`);
        if (whole < endIdx && whole >= r.from && frac > 0) {
          const a = nts[whole];
          const b = nts[whole + 1];
          pts.push(`${a[0] + (b[0] - a[0]) * frac},${a[1] + (b[1] - a[1]) * frac}`);
        }
        if (pts.length < 2) return null;
        return (
          <polyline
            key={r.region}
            points={pts.join(' ')}
            fill="none"
            stroke={mono ?? regionColor(r.region)}
            strokeWidth={backboneWidth}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity={dim(r.region)}
          />
        );
      })}
      {dots && (
        <g>
          {nts.map((t, i) =>
            i < n ? <circle key={i} cx={t[0]} cy={t[1]} r={2.3} fill={mono ?? baseFill[t[2]]} opacity={dim(t[4])} /> : null,
          )}
        </g>
      )}
      {letters > 0 && (
        <g opacity={letters}>
          {nts.map((t, i) => (
            <text
              key={i}
              x={t[0]}
              y={t[1]}
              textAnchor="middle"
              dominantBaseline="central"
              style={{fontSize: 5, fontFamily: F.mono, fontWeight: 500, fill: C.navy, opacity: dim(t[4])}}
            >
              {t[2]}
            </text>
          ))}
        </g>
      )}
      {labels > 0 &&
        ECOLI.labels.map((l, i) => {
          const p = Math.max(0, Math.min(1, labels * 19 - i * 0.6));
          if (p <= 0) return null;
          return (
            <g key={l.t} opacity={p * (focus ? (l.t === focus ? 1 : 1 - focusAmt * 0.7) : 1)}>
              <line x1={l.lx1} y1={l.ly1} x2={l.lx1 + (l.lx2 - l.lx1) * p} y2={l.ly1 + (l.ly2 - l.ly1) * p} stroke={l.c} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
              <text
                x={l.x}
                y={l.y}
                textAnchor="middle"
                style={{fontFamily: F.sans, fontSize: labelSize, fontWeight: 700, fill: C.navy, paintOrder: 'stroke', stroke: 'white', strokeWidth: labelSize * 0.3}}
              >
                {l.t}
              </text>
            </g>
          );
        })}
    </svg>
  );
};

/** Bounding box of a region (data units). */
export const regionBox = (name: string, margin = 30): [number, number, number, number] => {
  const pts = ECOLI.nts.filter((n) => n[4] === name);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs) - margin;
  const y0 = Math.min(...ys) - margin;
  return [x0, y0, Math.max(...xs) + margin - x0, Math.max(...ys) + margin - y0];
};

export const FULL_VIEW: [number, number, number, number] = [-640, -420, 1260, 1135];
