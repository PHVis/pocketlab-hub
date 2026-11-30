import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {ease, prog} from './anim';
import {loadFilms, Logo} from './common';
import {loadFonts} from './fonts';
import {Gel, GEL_DUR} from './scenes/Gel';
import {Grid, GRID_DUR} from './scenes/Grid';
import {Intro, INTRO_DUR} from './scenes/Intro';
import {Its2Build, ITS2A_DUR, Its2Why, ITS2B_DUR} from './scenes/Its2';
import {Labs, LABS_DUR} from './scenes/Labs';
import {Outro, OUTRO_DUR} from './scenes/Outro';
import {InFold, InLibrary, InPrimers, InRegions, INSIDE_DUR} from './scenes/Inside';
import {Version, VERSION_DUR} from './scenes/Version';
import {C, MX} from './theme';

loadFonts();
loadFilms();

const seq = [
  {C: Intro, d: INTRO_DUR, n: 'Intro'},
  {C: Gel, d: GEL_DUR, n: 'Gel'},
  {C: Labs, d: LABS_DUR, n: 'Labs'},
  {C: Grid, d: GRID_DUR, n: 'Grid'},
  {C: InLibrary, d: INSIDE_DUR, n: 'ITS2 library'},
  {C: InRegions, d: INSIDE_DUR, n: 'ITS2 regions'},
  {C: InFold, d: INSIDE_DUR, n: 'ITS2 fold'},
  {C: InPrimers, d: INSIDE_DUR, n: 'ITS2 primers'},
  {C: Its2Build, d: ITS2A_DUR, n: 'ITS2 build'},
  {C: Its2Why, d: ITS2B_DUR, n: 'ITS2 why'},
  {C: Version, d: VERSION_DUR, n: 'Version'},
];
let at = 0;
const timed = seq.map((s) => {
  const o = {...s, at};
  at += s.d;
  return o;
});
const OUTRO_AT = at;
export const TOTAL = OUTRO_AT + OUTRO_DUR;

const Brand: React.FC<{from: number; to: number}> = ({from, to}) => {
  const f = useCurrentFrame();
  const op = prog(f, from, 30) * (1 - prog(f, to - 20, 20, ease.in));
  return (
    <div style={{position: 'absolute', left: MX, top: 52, opacity: op}}>
      <Logo h={46} />
    </div>
  );
};

export const Video: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <Brand from={INTRO_DUR - 10} to={OUTRO_AT + 30} />
    {timed.map((s) => (
      <Sequence key={s.n} from={s.at} durationInFrames={s.d} name={s.n}>
        <s.C />
      </Sequence>
    ))}
    <Sequence from={OUTRO_AT} durationInFrames={OUTRO_DUR} name="Outro">
      <Outro />
    </Sequence>
  </AbsoluteFill>
);
