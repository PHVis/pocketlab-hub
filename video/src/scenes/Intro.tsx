import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, prog, tY} from '../anim';
import {Logo} from '../common';
import {LABS} from '../data';
import {Reveal, Rise} from '../Reveal';
import {C, F, MX} from '../theme';

export const INTRO_DUR = 290;

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const out = INTRO_DUR - 36;
  const rule = prog(f, 60, 60) * (1 - prog(f, out + 4, 20, ease.in));
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Rise at={4} out={out} style={{position: 'absolute', left: MX, top: 110}}>
        <Logo h={84} />
      </Rise>
      <div style={{position: 'absolute', left: MX, top: 330, width: 1080 - 2 * MX}}>
        <Reveal at={16} out={out}>
          <span style={{fontFamily: F.sans, fontWeight: 700, fontSize: 26, letterSpacing: 26 * 0.16, color: C.marigoldText}}>NOW LIVE · MOLECULAR BIOLOGY IN THE BROWSER</span>
        </Reveal>
        <div style={{fontFamily: F.serif, fontSize: 124, lineHeight: 1.0, letterSpacing: -124 * 0.04, color: C.ink, marginTop: 30}}>
          <Reveal block at={24} dur={46} out={out + 2}>Sequence</Reveal>
          <Reveal block at={32} dur={46} out={out + 4}>analysis, made</Reveal>
          <Reveal block at={40} dur={46} out={out + 6}>concrete.</Reveal>
        </div>
        <div style={{height: 3, width: 420 * rule, background: C.marigold, marginTop: 44, borderRadius: 2}} />
        <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 44, lineHeight: 1.36, color: C.muted, marginTop: 36}}>
          <Reveal block at={70} out={out + 6}>Nine barcode genes.</Reveal>
          <Reveal block at={80} out={out + 8}>Nine free labs.</Reveal>
          <Reveal block at={90} out={out + 10}>Nothing to install.</Reveal>
        </div>
      </div>
      {/* nine lab-coloured bands, a preview of the gel */}
      <div style={{position: 'absolute', left: MX, top: 1180, width: 1080 - 2 * MX, display: 'flex', gap: 14}}>
        {LABS.map((l, i) => {
          const p = prog(f, 104 + i * 5, 40);
          const o = prog(f, out - 6 + i * 1.5, 20, ease.in);
          return <div key={l.key} style={{flex: 1, height: 14, borderRadius: 3, background: l.band, opacity: p * (1 - o), transform: tY((1 - p) * -60 + o * 40)}} />;
        })}
      </div>
    </div>
  );
};
