import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {ease, fmt, prog, tY} from '../anim';
import {Cap} from '../common';
import {ITS2, ITS2_BUILD as B} from '../data';
import {C, F, MX} from '../theme';

const GW = 1080 - 2 * MX;
const LIGHT = '#c5d3f3';

export const ITS2A_DUR = 600;

/** The plant ITS2 library, step by step: GenBank records → screened → contaminants removed → species kept. */
export const Its2Build: React.FC = () => {
  const f = useCurrentFrame();
  const out = ITS2A_DUR - 28;
  const rows = [
    {n: B.records, t: 'GenBank records of green-plant ITS2', w: 1, c: LIGHT},
    {n: B.screened, t: 'candidates screened one by one, each mapped to its 5.8S and 26S ends', w: B.screened / B.records, c: LIGHT},
    {n: B.fungal, t: 'fungal contaminants caught and removed', w: 0, c: C.red},
    {n: B.species, t: 'plant species kept, one checked sequence each', w: B.species / B.records, c: ITS2.lab},
  ];
  return (
    <>
      <Cap tag="THE HARDEST BUILD SO FAR" tagColor={ITS2.lab} title="Plant ITS2." sub="NCBI keeps a curated RefSeq ITS set for fungi only. The plant library had to be built from GenBank." out={out} />
      {rows.map((r, i) => {
        const at = 70 + i * 92;
        const p = prog(f, at, 40);
        const o = prog(f, out + i * 2, 20, ease.in);
        const n = interpolate(prog(f, at + 4, 64, ease.out), [0, 1], [0, r.n]);
        const bar = prog(f, at + 10, 60, ease.out);
        const key = i === 3;
        return (
          <div key={i} style={{position: 'absolute', left: MX, top: 540 + i * 178, width: GW, opacity: p * (1 - o), transform: tY((1 - p) * 30 - o * 24)}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
              <span style={{width: 350, flex: 'none', fontFamily: F.serif, fontSize: 92, lineHeight: 1, letterSpacing: -3, color: key ? ITS2.lab : i === 2 ? C.red : C.ink, fontVariantNumeric: 'tabular-nums', textAlign: 'right'}}>{fmt(n)}</span>
              <span style={{fontFamily: F.sans, fontWeight: key ? 700 : 500, fontSize: 30, lineHeight: 1.3, color: key ? C.ink : C.muted}}>{r.t}</span>
            </div>
            <div style={{marginTop: 20, height: 18, borderRadius: 9, background: '#eef0f6'}}>
              <div style={{width: Math.max(r.w * GW, 14) * bar, height: '100%', borderRadius: 9, background: r.c}} />
            </div>
          </div>
        );
      })}
    </>
  );
};

export const ITS2B_DUR = 470;

export const Its2Why: React.FC = () => {
  const f = useCurrentFrame();
  const out = ITS2B_DUR - 30;
  const items = [
    {h: 'Current.', t: `A GenBank snapshot from ${B.date}.`},
    {h: 'Checked.', t: 'Every sequence mapped, oriented and screened for fungal DNA.'},
    {h: 'Ready to use.', t: `${fmt(B.species)} species and seven published primer pairs, open in your browser.`},
  ];
  return (
    <>
      <Cap tag="WHY BUILD ANOTHER?" tagColor={ITS2.lab} title={'Other plant ITS2\nsets exist.'} sub="PLANiTS and the ITS2 Database came first. This one is:" out={out} />
      {items.map((it, i) => {
        const at = 64 + i * 46;
        const p = prog(f, at, 40);
        const o = prog(f, out + i * 2, 18, ease.in);
        const bar = prog(f, at, 50, ease.out);
        return (
          <div key={it.h} style={{position: 'absolute', left: MX, top: 560 + i * 236, width: GW, height: 200, opacity: p * (1 - o), transform: tY((1 - p) * 30 - o * 24)}}>
            <div style={{position: 'absolute', left: 0, top: 6, width: 8, height: 188 * bar, borderRadius: 4, background: ITS2.lab}} />
            <div style={{marginLeft: 44}}>
              <div style={{fontFamily: F.serif, fontSize: 86, lineHeight: 1.02, letterSpacing: -2.5, color: C.ink}}>{it.h}</div>
              <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 34, lineHeight: 1.32, color: C.muted, marginTop: 14}}>{it.t}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};
