import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, prog, tY} from '../anim';
import {Box, Cap} from '../components/Shell';
import {VPCR} from '../live';
import {C, F} from '../theme';
import {Label} from './common';

export const S7_DUR = 312;
const NAME_W = 300;
const TRACK_W = 864 - NAME_W;
const MAXLEN = 1560;

export const S7VPCR: React.FC = () => {
  const f = useCurrentFrame();
  const exitAt = S7_DUR - 24;
  const head = prog(f, 150, 36);
  return (
    <>
      <Cap tag="07 · VIRTUAL PCR" title={'Predict the\nproduct.'} sub="Find every amplicon your primer pair produces." exitAt={exitAt} />
      <Box exitAt={exitAt}>
        <Label>Virtual PCR · 515F-Y / 806R</Label>
        <div style={{position: 'absolute', left: 48, top: 104, opacity: head, transform: tY((1 - head) * 20)}}>
          <span style={{fontFamily: F.serif, fontSize: 60, color: C.navy, letterSpacing: -1.5}}>9 products</span>
          <span style={{fontFamily: F.sans, fontWeight: 600, fontSize: 32, color: C.purple, marginLeft: 22}}>292 bp each</span>
        </div>
        {VPCR.map((r, i) => {
          const top = 210 + i * 66;
          const a = prog(f, 20 + i * 5, 30);
          const amp = prog(f, 64 + i * 6, 44, ease.inOut);
          const x0 = (r.a / MAXLEN) * TRACK_W;
          const x1 = (r.b / MAXLEN) * TRACK_W;
          const mid = (x0 + x1) / 2;
          const w = (x1 - x0) * amp;
          return (
            <div key={r.name} style={{position: 'absolute', left: 48, top, width: 864, height: 56, opacity: a}}>
              <div style={{position: 'absolute', left: 0, top: 8, fontFamily: F.sans, fontStyle: 'italic', fontSize: 30, color: C.navy}}>{r.name}</div>
              <div style={{position: 'absolute', left: NAME_W, top: 26, width: (r.len / MAXLEN) * TRACK_W, height: 6, borderRadius: 3, background: '#d3d6e2'}} />
              <div style={{position: 'absolute', left: NAME_W + mid - w / 2, top: 14, width: w, height: 30, borderRadius: 8, background: C.purple}} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 48 + NAME_W, bottom: 44, right: 48, display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontSize: 24, color: C.muted, opacity: head}}>
          <span>1</span>
          <span>800</span>
          <span>1,560 bp</span>
        </div>
      </Box>
    </>
  );
};
