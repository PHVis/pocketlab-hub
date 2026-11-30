import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {ease, fmt, prog, tY} from '../anim';
import {Cap, Mark} from '../common';
import {LABS, TOTAL_REFS} from '../data';
import {C, F, MX} from '../theme';

export const GRID_DUR = 380;
const GW = 1080 - 2 * MX;
const GAP = 16;
const TW = (GW - GAP) / 2;
const TH = 112;
const TOP = 540;
const HL = LABS.length - 1; // ITS2, the next scene

export const Grid: React.FC = () => {
  const f = useCurrentFrame();
  const out = GRID_DUR - 30;
  const count = interpolate(prog(f, 40, 150, ease.soft), [0, 1], [0, TOTAL_REFS]);
  const nIn = prog(f, 30, 36);
  const nOut = prog(f, out, 16, ease.in);
  return (
    <>
      <Cap tag="TEN LABS, ONE PLACE" title={'Explore. Test.\nCompare.'} sub="Read a gene, test a primer, build a tree. Everything runs in your browser." out={out} />
      <div style={{position: 'absolute', left: MX, top: TOP, width: GW}}>
        {LABS.map((l, i) => {
          const r = Math.floor(i / 2), c = i % 2;
          const p = prog(f, 14 + i * 4, 40);
          const o = prog(f, out + r * 2, 20, ease.in);
          const tile = prog(f, 40 + i * 12, 26);
          const dim = i === HL ? 0 : prog(f, 260, 36) * 0.62;
          const hl = i === HL ? prog(f, 260, 36) : 0;
          return (
            <div key={l.key} style={{position: 'absolute', left: c * (TW + GAP), top: r * (TH + GAP), width: TW, height: TH, boxSizing: 'border-box', background: C.card, border: `1px solid ${C.line}`, borderLeft: `6px solid ${l.lab}`, borderRadius: 6, padding: '0 22px', display: 'flex', alignItems: 'center', gap: 16, opacity: p * (1 - o) * (1 - dim), transform: tY((1 - p) * 40 - o * 30), boxShadow: hl > 0 ? `0 0 0 ${3 * hl}px ${l.lab}, 0 24px 50px -24px rgba(65,105,200,${0.6 * hl})` : undefined}}>
              <Mark k={l.key} size={52} />
              <div style={{flex: 1}}>
                <div style={{fontFamily: F.serif, fontSize: 46, lineHeight: 1, letterSpacing: -1.2, color: C.ink}}>{l.name}</div>
                <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 18, letterSpacing: 18 * 0.08, color: l.lab, textTransform: 'uppercase', marginTop: 8, whiteSpace: 'nowrap'}}>{l.short}</div>
              </div>
              <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 34, color: C.ink, fontVariantNumeric: 'tabular-nums', opacity: 0.25 + 0.75 * tile}}>{fmt(l.refs)}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: MX, top: TOP + 5 * TH + 4 * GAP + 30, width: GW, display: 'flex', alignItems: 'baseline', gap: 20, opacity: nIn * (1 - nOut), transform: tY((1 - nIn) * 16 - nOut * 10)}}>
        <span style={{fontFamily: F.serif, fontSize: 84, letterSpacing: -2.5, color: C.ink, fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>{fmt(count)}</span>
        <span style={{fontFamily: F.sans, fontWeight: 500, fontSize: 32, color: C.muted}}>reference sequences in all</span>
      </div>
    </>
  );
};
