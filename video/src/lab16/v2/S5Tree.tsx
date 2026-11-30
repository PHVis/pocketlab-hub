import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, prog} from '../anim';
import {Box, Cap} from '../components/Shell';
import {TREE} from '../live';
import {C, F, PHYLUM} from '../theme';
import {Label} from './common';

export const S5_DUR = 280;
// Map the site's tree coordinates into the box.
const X0 = 35, X1 = 575, Y0 = 80, Y1 = 720;
const TW = 400, TOP = 110, TH = 680;
const mx = (x: number) => ((x - X0) / (X1 - X0)) * TW;
const my = (y: number) => TOP + ((y - Y0) / (Y1 - Y0)) * TH;

export const S5Tree: React.FC = () => {
  const f = useCurrentFrame();
  const exitAt = S5_DUR - 24;
  const grow = prog(f, 24, 150, ease.soft) * (TW + 10); // reveal front, in box px
  return (
    <>
      <Cap tag="INSIDE THE 16S LAB · PHYLOGENY" title={'Build the\ntree.'} sub="A FastTree phylogeny, coloured by RefSeq phylum." exitAt={exitAt} />
      <Box exitAt={exitAt}>
        <Label>16S phylogeny · FastTree 2.2.0</Label>
        <svg width={864} height={824} style={{position: 'absolute', left: 48, top: 48, overflow: 'visible'}}>
          {TREE.vlines.map(([x, a, b]: number[], i: number) =>
            mx(x) <= grow ? <line key={'v' + i} x1={mx(x)} y1={my(a)} x2={mx(x)} y2={my(b)} stroke={C.navy} strokeWidth={4} strokeLinecap="round" /> : null,
          )}
          {TREE.hlines.map(([x1, y, x2, dash]: any[], i: number) => {
            const a = mx(x1);
            const b = Math.min(mx(x2), grow);
            if (b <= a) return null;
            return <line key={'h' + i} x1={a} y1={my(y)} x2={b} y2={my(y)} stroke={dash ? '#8c6700' : C.navy} strokeWidth={4} strokeDasharray={dash ? '10 8' : undefined} strokeLinecap="round" />;
          })}
          {TREE.tips.map((t: any, i: number) => {
            const reached = grow >= mx(t.x);
            const p = prog(f, 24 + (mx(t.x) / (TW + 10)) * 150, 22);
            return (
              <g key={t.name} opacity={reached ? 1 : 0}>
                <line x1={mx(t.x) + 14} y1={my(t.y)} x2={440} y2={my(t.y)} stroke="#cfd4de" strokeWidth={2} strokeDasharray="3 7" opacity={p} />
                <circle cx={mx(t.x)} cy={my(t.y)} r={11} fill={PHYLUM[t.phylum] ?? t.c} />
                <text x={456} y={my(t.y) - 2} style={{fontFamily: F.sans, fontStyle: 'italic', fontSize: 31, fill: C.navy}} opacity={p}>
                  {t.name}
                </text>
                <text x={456} y={my(t.y) + 28} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 22, fill: PHYLUM[t.phylum] ?? t.c}} opacity={p}>
                  {t.phylum === 'Taxonomy unavailable' ? 'reference · no taxonomy' : t.phylum}
                </text>
              </g>
            );
          })}
        </svg>
      </Box>
    </>
  );
};
