import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, prog} from '../anim';
import {Reveal} from '../components/Reveal';
import {FULL_VIEW, RNA} from '../components/RNA';
import {Wordmark} from '../components/Shell';
import {useL2} from '../layout2';
import {C, F} from '../theme';

export const INTRO2_DUR = 300;

export const Intro2: React.FC = () => {
  const f = useCurrentFrame();
  const L = useL2();
  const out = INTRO2_DUR - 34;
  const wide = L.mode === 'wide';
  const tall = L.mode === 'tall';
  const drawn = prog(f, 0, 250, ease.soft) * 1542;
  const fade = 1 - prog(f, out, 30, ease.in);
  const rule = prog(f, 56, 60) * (1 - prog(f, out + 4, 20, ease.in));
  const head = wide ? 140 : tall ? 132 : 110;
  const rna = wide ? {x: 960, y: 60, w: 1000, h: 960} : tall ? {x: 60, y: 1000, w: 960, h: 600} : {x: 340, y: 760, w: 740, h: 560};
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: rna.x, top: rna.y, opacity: 0.9 * fade}}>
        <RNA drawn={drawn} pairs={prog(f, 150, 80) * 0.7} labels={0} view={FULL_VIEW} width={rna.w} height={rna.h} mono="#d9d2e7" dots={false} backboneWidth={1.6} />
      </div>
      <div style={{position: 'absolute', left: L.cap.x, top: wide ? 0 : tall ? 300 : 150, height: wide ? L.H : undefined, width: wide ? 860 : L.cap.w, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <Reveal at={4} out={out}>
          <Wordmark size={wide ? 64 : 72} />
        </Reveal>
        <div style={{marginTop: 46}}>
          <Reveal at={14} out={out}>
            <span style={{fontFamily: F.sans, fontWeight: 700, fontSize: wide ? 24 : 28, letterSpacing: 4, color: C.purple}}>16S SEQUENCE ANALYSIS</span>
          </Reveal>
        </div>
        <div style={{fontFamily: F.serif, fontSize: head, lineHeight: 1.0, letterSpacing: -head * 0.035, color: C.navy, marginTop: 26}}>
          <Reveal block at={22} dur={46} out={out + 2}>A closer look</Reveal>
          <Reveal block at={32} dur={46} out={out + 5}>at 16S.</Reveal>
        </div>
        <div style={{height: 3, width: 420 * rule, background: C.mauve, marginTop: 40, borderRadius: 2}} />
        <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: wide ? 36 : 42, lineHeight: 1.35, color: C.text2b, marginTop: 34}}>
          <Reveal block at={64} out={out + 6}>Explore the sequence.</Reveal>
          <Reveal block at={74} out={out + 8}>Read its regions.</Reveal>
          <Reveal block at={84} out={out + 10}>Understand its structure.</Reveal>
        </div>
      </div>
    </div>
  );
};
