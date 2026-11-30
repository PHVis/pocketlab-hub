import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, prog} from '../anim';
import {Logo} from '../common';
import {LABS} from '../data';
import {Reveal, Rise} from '../Reveal';
import {C, F} from '../theme';

export const OUTRO_DUR = 380;

export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const wipe = prog(f, 0, 44, ease.inOut);
  return (
    <div style={{position: 'absolute', inset: 0, clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)`, background: C.ink}}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 70px'}}>
        <Rise at={30}>
          <Logo h={88} dark />
        </Rise>
        <div style={{fontFamily: F.serif, fontSize: 100, color: '#fff', letterSpacing: -3, lineHeight: 1.06, marginTop: 64}}>
          <Reveal block at={44} dur={46}>Ten labs.</Reveal>
          <Reveal block at={56} dur={46}>Free, in your browser.</Reveal>
        </div>
        <Rise at={92} style={{marginTop: 64}}>
          <span style={{fontFamily: F.sans, fontWeight: 700, fontSize: 64, letterSpacing: 0.5, color: C.ink, padding: '20px 50px', borderRadius: 999, background: C.marigold, display: 'inline-block', boxShadow: '0 20px 50px -20px rgba(0,0,0,0.6)'}}>
            pocketlab.fyi
          </span>
        </Rise>
        <Rise at={118} style={{marginTop: 60, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center'}}>
          {['Version 1.0 · Nothing to install', 'Your sequences stay on your device'].map((t) => (
            <span key={t} style={{fontFamily: F.sans, fontWeight: 500, fontSize: 38, color: '#c9d1da'}}>{t}</span>
          ))}
        </Rise>
        <div style={{display: 'flex', gap: 12, marginTop: 84, width: 760}}>
          {LABS.map((l, i) => {
            const p = prog(f, 130 + i * 4, 36);
            return <div key={l.key} style={{flex: 1, height: 10, borderRadius: 3, background: l.band, opacity: p, transform: p >= 1 ? 'none' : `translate(0px, ${(1 - p) * -40}px)`}} />;
          })}
        </div>
      </div>
    </div>
  );
};
