import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, fmt, prog, tY} from '../anim';
import {Cap, Mark} from '../common';
import {LABS} from '../data';
import {C, F, MX} from '../theme';

export const VERSION_DUR = 390;
const GW = 1080 - 2 * MX;

/** pocketlab 1.0: each library is a dated snapshot, and every change is recorded. */
export const Version: React.FC = () => {
  const f = useCurrentFrame();
  const out = VERSION_DUR - 30;
  const pin = prog(f, 20, 44);
  const pout = prog(f, out, 22, ease.in);
  const rows = [...LABS].sort((a, b) => b.refs - a.refs);
  const RH = 64;
  return (
    <>
      <Cap tag="VERSION 1.0" title={'Every update,\non the record.'} sub="Each library is a dated snapshot of public NCBI records. Every change goes into version control." out={out} subSize={34} />
      <div style={{position: 'absolute', left: MX, top: 560, width: GW, height: 10 * RH + 56, boxSizing: 'border-box', background: C.card, border: `1px solid ${C.line}`, borderRadius: 14, padding: '26px 30px', opacity: pin * (1 - pout), transform: tY((1 - pin) * 50 - pout * 30)}}>
        <div style={{position: 'absolute', left: 30, right: 30, top: 18, display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontSize: 20, color: C.muted, letterSpacing: 1}}>
          <span>pocketlab 1.0 · reference libraries</span>
          <span>NCBI snapshot</span>
        </div>
        {rows.map((l, i) => {
          const p = prog(f, 44 + i * 7, 34);
          return (
            <div key={l.key} style={{position: 'absolute', left: 30, right: 30, top: 58 + i * RH, height: RH - 10, display: 'flex', alignItems: 'center', gap: 18, borderTop: i ? `1px solid ${C.line}` : undefined, paddingTop: 8, opacity: p, transform: tY((1 - p) * 14)}}>
              <Mark k={l.key} size={38} />
              <span style={{fontFamily: F.serif, fontSize: 36, color: C.ink, width: 120}}>{l.name}</span>
              <span style={{flex: 1, fontFamily: F.sans, fontWeight: 700, fontSize: 30, color: C.ink, fontVariantNumeric: 'tabular-nums'}}>{fmt(l.refs)}</span>
              <span style={{fontFamily: F.mono, fontSize: 26, color: l.lab}}>{l.date} 2026</span>
            </div>
          );
        })}
      </div>
    </>
  );
};
