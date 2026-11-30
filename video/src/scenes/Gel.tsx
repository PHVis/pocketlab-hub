import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, prog, tY} from '../anim';
import {Cap} from '../common';
import {LABS} from '../data';
import {C, F, MX} from '../theme';

export const GEL_DUR = 470;
const LADDER = [3000, 2000, 1500, 1000, 700, 500, 300, 200, 100];
const PW = 1080 - 2 * MX; // 920
const PH = 700;
const LEFT = 104; // bp labels
const PITCH = (PW - LEFT - 16) / 11;
const LW = PITCH - 16;
const Y0 = 96, Y1 = 590, WELL = 40;
const yOf = (bp: number) => Y0 + ((Math.log(3000) - Math.log(bp)) / (Math.log(3000) - Math.log(100))) * (Y1 - Y0);

export const Gel: React.FC = () => {
  const f = useCurrentFrame();
  const out = GEL_DUR - 30;
  const pin = prog(f, 10, 44);
  const pout = prog(f, out, 22, ease.in);
  const lanes = [{name: 'Ladder', color: C.ladder}, ...LABS.map((l) => ({name: l.name, color: l.band}))];
  return (
    <>
      <Cap tag="ONE GENE PER LAB" title={'From bacteria\nto plants.'} sub="Each lab reads the gene that tells its organisms apart. Here is where each one runs on a gel." out={out} />
      <div style={{position: 'absolute', left: MX, top: 560, width: PW, height: PH, background: C.gel, borderRadius: 18, opacity: pin * (1 - pout), transform: tY((1 - pin) * 60 - pout * 40), overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 22, top: 30, fontFamily: F.mono, fontSize: 20, color: C.bp}}>bp</div>
        {LADDER.map((bp) => {
          return (
            <div key={bp} style={{position: 'absolute', right: PW - LEFT + 14, top: yOf(bp) - 14, fontFamily: F.mono, fontSize: 21, color: C.bp, opacity: prog(f, 120, 30), fontVariantNumeric: 'tabular-nums', textAlign: 'right'}}>
              {bp.toLocaleString('en-US')}
            </div>
          );
        })}
        {lanes.map((ln, i) => {
          const x = LEFT + i * PITCH + 9;
          const start = 40 + (i === 0 ? 0 : 14 + i * 8);
          const run = prog(f, start, 110, ease.out);
          const lab = i === 0 ? null : LABS[i - 1];
          const bands = i === 0 ? LADDER : [lab!.bp];
          const labIn = prog(f, start + 70, 30);
          return (
            <React.Fragment key={ln.name}>
              <div style={{position: 'absolute', left: x, top: WELL, width: LW, height: 14, background: C.well, borderRadius: 2}} />
              {bands.map((bp) => {
                const y = WELL + 7 + (yOf(bp) - WELL - 7) * run;
                const h = i === 0 ? 7 : 16;
                return (
                  <div key={bp} style={{position: 'absolute', left: x, top: y - h / 2, width: LW, height: h, borderRadius: 3, background: ln.color, opacity: (i === 0 ? 0.85 : 1) * prog(f, start, 16), boxShadow: i === 0 ? undefined : `0 0 18px ${ln.color}55`}} />
                );
              })}
              <div style={{position: 'absolute', left: x - 9, width: PITCH, top: 630, textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: i === 0 ? 18 : 23, color: ln.color, opacity: labIn, transform: tY((1 - labIn) * 10)}}>
                {ln.name}
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: MX, top: 1276, width: PW, fontFamily: F.sans, fontWeight: 500, fontSize: 26, color: C.muted, opacity: prog(f, 240, 30) * (1 - pout)}}>
        A band is the stretch standard primers copy, not the whole gene.
      </div>
    </>
  );
};
