import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, prog} from '../anim';
import {Reveal, Rise} from '../components/Reveal';
import {FULL_VIEW, RNA} from '../components/RNA';
import {Wordmark} from '../components/Shell';
import {useL2} from '../layout2';
import {C, F} from '../theme';

export const OUTRO2_DUR = 450;

export const Outro2: React.FC = () => {
  const f = useCurrentFrame();
  const L = useL2();
  const wipe = prog(f, 0, 44, ease.inOut);
  const wide = L.mode === 'wide';
  const head = wide ? 116 : L.mode === 'tall' ? 112 : 92;
  const facts = ['28,048 reference sequences', 'Analysis in your browser', 'Projects saved on your computer'];
  return (
    <div style={{position: 'absolute', inset: 0, clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)`, background: C.navy}}>
      <div style={{position: 'absolute', left: '50%', top: '50%', marginLeft: -(wide ? 700 : 520), marginTop: -(wide ? 640 : 520), opacity: 0.12 * prog(f, 20, 60)}}>
        <RNA drawn={1542} pairs={0.6} labels={0} view={FULL_VIEW} width={wide ? 1400 : 1040} height={wide ? 1280 : 1040} mono="#b9a8d6" dots={false} backboneWidth={1.4} />
      </div>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 70px'}}>
        <Reveal at={34}>
          <Wordmark size={wide ? 60 : 68} color="#ffffff" sub="#c3c8d8" />
        </Reveal>
        <div style={{fontFamily: F.serif, fontSize: head, color: '#fff', letterSpacing: -head * 0.03, lineHeight: 1.06, marginTop: 44}}>
          <Reveal block at={46} dur={46}>A closer look.</Reveal>
          <Reveal block at={58} dur={46}>An informed next step.</Reveal>
        </div>
        <Rise at={92} style={{marginTop: 54}}>
          <span style={{fontFamily: F.sans, fontWeight: 600, fontSize: wide ? 52 : 60, letterSpacing: 0.5, color: '#fff', padding: wide ? '18px 40px' : '20px 44px', borderRadius: 999, background: C.purple, display: 'inline-block', boxShadow: '0 20px 50px -20px rgba(0,0,0,0.5)'}}>
            16s.pocketlab.fyi
          </span>
        </Rise>
        <Rise at={118} style={{marginTop: 54, display: 'flex', flexDirection: wide ? 'row' : 'column', gap: wide ? 40 : 18, alignItems: 'center'}}>
          {facts.map((t) => (
            <span key={t} style={{fontFamily: F.sans, fontWeight: 500, fontSize: wide ? 30 : 38, color: '#dcd6ea'}}>{t}</span>
          ))}
        </Rise>
      </div>
    </div>
  );
};
