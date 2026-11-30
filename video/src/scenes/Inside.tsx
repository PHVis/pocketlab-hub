import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {ease, prog, tY} from '../anim';
import {Cap} from '../common';
import {ITS2} from '../data';
import {C, MX} from '../theme';

// Screens captured from the current ITS2 Workbench build (its2-workbench main, Arabidopsis ITS
// reference, published plant primers ITS-S2F / ITS-S3R). Static crops: they rise in, then hold
// perfectly still; a ring marks the detail to look at.
export const INSIDE_DUR = 300;
const GW = 1080 - 2 * MX;

type Ring = {x: number; y: number; w: number; h: number; at: number};
type Shot = {src: string; w: number; h: number; top?: number; at?: number; rings?: Ring[]};

const Card: React.FC<{s: Shot; out: number; top: number}> = ({s, out, top}) => {
  const f = useCurrentFrame();
  const k = GW / s.w;
  const at = s.at ?? 12;
  const pin = prog(f, at, 44);
  const pout = prog(f, out, 22, ease.in);
  return (
    <div style={{position: 'absolute', left: MX, top, width: GW, height: s.h * k, opacity: pin * (1 - pout), transform: tY((1 - pin) * 50 - pout * 30), borderRadius: 14, overflow: 'hidden', background: '#fff', border: `1px solid ${C.line}`, boxShadow: '0 30px 60px -34px rgba(23,34,44,0.5)'}}>
      <Img src={staticFile(`its2/${s.src}`)} style={{width: GW, height: s.h * k, display: 'block'}} />
      {(s.rings ?? []).map((r, i) => {
        const p = prog(f, r.at, 30);
        const o = i < (s.rings!.length - 1) ? prog(f, s.rings![i + 1].at - 6, 20, ease.in) : 0;
        return (
          <div key={i} style={{position: 'absolute', left: r.x * k, top: r.y * k, width: r.w * k, height: r.h * k, borderRadius: 12, border: `4px solid ${ITS2.lab}`, boxShadow: `0 0 0 6px rgba(65,105,200,0.16)`, opacity: p * (1 - o), boxSizing: 'border-box'}} />
        );
      })}
    </div>
  );
};

const Feature: React.FC<{n: number; title: string; sub: string; shots: Shot[]; start?: number; gap?: number}> = ({n, title, sub, shots, start = 540, gap = 22}) => {
  const out = INSIDE_DUR - 28;
  let top = start;
  return (
    <>
      <Cap tag={`INSIDE THE ITS2 LAB · ${n} OF 4`} tagColor={ITS2.lab} title={title} sub={sub} out={out} subSize={34} />
      {shots.map((s, i) => {
        const t = top;
        top += (s.h * GW) / s.w + gap;
        return <Card key={i} s={s} out={out + i * 2} top={t} />;
      })}
    </>
  );
};

export const InLibrary: React.FC = () => (
  <Feature n={1} title={'Start from\n61,966 species.'} sub="Search the plant ITS2 library by name, or paste your own FASTA."
    shots={[{src: 'library.png', w: 1220, h: 900, rings: [{x: 6, y: 626, w: 592, h: 140, at: 70}]}]} />
);
export const InRegions: React.FC = () => (
  <Feature n={2} title={'Read every\nregion.'} sub="5.8S, ITS2 and the 26S start, mapped base by base on your sequence."
    shots={[{src: 'regions.png', w: 1194, h: 580, rings: [{x: 760, y: 20, w: 434, h: 170, at: 70}, {x: 150, y: 410, w: 430, h: 170, at: 160}]}]} />
);
export const InFold: React.FC = () => (
  <Feature n={3} title={'Fold ITS2.'} sub="ViennaRNA predicts its secondary structure, right in your browser. ITS2 is drawn in orange."
    shots={[{src: 'fold.png', w: 2000, h: 1100}]} />
);
export const InPrimers: React.FC = () => (
  <Feature n={4} title="Check primers." sub="Melting temperatures, hairpins and dimers for published plant primer pairs." start={450} gap={16}
    shots={[{src: 'tm1.png', w: 1250, h: 222}, {src: 'tm2.png', w: 1250, h: 222, at: 22}, {src: 'dimer2.png', w: 1700, h: 740, at: 40, rings: [{x: 1190, y: 170, w: 300, h: 450, at: 120}]}]} />
);
