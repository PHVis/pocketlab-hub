import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {ease, fmt, prog, tY} from '../anim';
import {Box, Cap} from '../components/Shell';
import {COV} from '../live';
import {C, F} from '../theme';
import {Label} from './common';

export const S8_DUR = 612;
const SWAP = 300;

export const S8Coverage: React.FC = () => {
  const f = useCurrentFrame();
  const exitAt = S8_DUR - 24;
  const scan = prog(f, 30, 150, ease.soft);
  const big = prog(f, 170, 70, ease.out);
  const brk = prog(f, 210, 34);
  const aOut = prog(f, SWAP, 22, ease.in);
  const bIn = prog(f, SWAP + 14, 36);
  const pct = interpolate(big, [0, 1], [0, COV.pct]);
  const rows = [
    {n: COV.matched, t: 'predicted to amplify', c: '#1f8a52'},
    {n: COV.notMatched, t: 'not matched', c: C.mapV},
    {n: COV.notAssessed, t: 'not assessed', c: C.muted},
  ];
  return (
    <>
      <Cap tag="08 · REFSEQ COVERAGE" title={'Screen 28,048\nreferences.'} sub="See how much of RefSeq your primers reach, phylum by phylum." exitAt={exitAt} />
      <Box exitAt={exitAt}>
        {/* Phase A — scan and headline number */}
        <div style={{position: 'absolute', inset: 48, opacity: 1 - aOut, transform: tY(-aOut * 30)}}>
          <Label>RefSeq 16S coverage · 0 mismatches</Label>
          <div style={{marginTop: 34, fontFamily: F.sans, fontWeight: 600, fontSize: 32, color: C.navy, fontVariantNumeric: 'tabular-nums'}}>
            {scan < 1 ? 'Screening' : 'Screened'} {fmt(scan * COV.screened)} references
          </div>
          <div style={{marginTop: 18, height: 18, borderRadius: 9, background: C.wash, overflow: 'hidden'}}>
            <div style={{width: `${scan * 100}%`, height: '100%', background: C.purple, borderRadius: 9}} />
          </div>
          <div style={{marginTop: 60, fontFamily: F.serif, fontSize: 210, lineHeight: 1, letterSpacing: -6, color: C.navy, opacity: big, fontVariantNumeric: 'tabular-nums'}}>
            {pct.toFixed(1)}%
          </div>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 30, color: C.muted, marginTop: 10, opacity: big}}>of assessed references amplify</div>
          <div style={{marginTop: 46, opacity: brk, transform: tY((1 - brk) * 20)}}>
            {rows.map((r) => (
              <div key={r.t} style={{display: 'flex', alignItems: 'center', gap: 20, height: 62}}>
                <div style={{width: 20, height: 20, borderRadius: 10, background: r.c}} />
                <span style={{fontFamily: F.sans, fontWeight: 700, fontSize: 38, color: C.navy, width: 170, fontVariantNumeric: 'tabular-nums'}}>{fmt(r.n)}</span>
                <span style={{fontFamily: F.sans, fontWeight: 500, fontSize: 32, color: C.text2b}}>{r.t}</span>
              </div>
            ))}
          </div>
        </div>
        {/* Phase B — phylum bars */}
        <div style={{position: 'absolute', inset: 48, opacity: bIn, transform: tY((1 - bIn) * 30)}}>
          <Label>Coverage by phylum</Label>
          {COV.phyla.map((p, i) => {
            const g = prog(f, SWAP + 30 + i * 10, 60, ease.out);
            const w = 864 * (p.pct / 100) * g;
            return (
              <div key={p.name} style={{position: 'absolute', left: 0, top: 80 + i * 146, width: 864}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
                  <span style={{fontFamily: F.sans, fontWeight: 700, fontSize: 36, color: C.navy}}>{p.name}</span>
                  <span style={{fontFamily: F.serif, fontSize: 48, color: C.navy, fontVariantNumeric: 'tabular-nums', opacity: g}}>{p.pct.toFixed(1)}%</span>
                </div>
                <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 24, color: C.muted, marginTop: 2}}>{fmt(p.refs)} references</div>
                <div style={{marginTop: 12, height: 22, borderRadius: 11, background: C.wash}}>
                  <div style={{width: w, height: '100%', borderRadius: 11, background: C.purple}} />
                </div>
              </div>
            );
          })}
        </div>
      </Box>
    </>
  );
};
