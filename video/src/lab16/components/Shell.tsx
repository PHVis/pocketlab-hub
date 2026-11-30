import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, prog, tY} from '../anim';
import {BOX_H, BOX_W, useL2} from '../layout2';
import {C, F} from '../theme';
import {Reveal} from './Reveal';

/** Live-site wordmark: "16S" in heavy Georgia + "Workbench". */
export const Wordmark: React.FC<{size?: number; color?: string; sub?: string}> = ({size = 36, color = C.navy, sub = C.text2b}) => (
  <span style={{display: 'inline-flex', alignItems: 'baseline', gap: size * 0.32, whiteSpace: 'nowrap'}}>
    <span style={{fontFamily: F.serif, fontWeight: 700, fontSize: size, color, letterSpacing: -size * 0.02}}>16S</span>
    <span style={{fontFamily: F.sans, fontWeight: 500, fontSize: size * 0.5, color: sub}}>Workbench</span>
  </span>
);

/** Step caption: eyebrow, big serif title, one short line of support copy. */
export const Cap: React.FC<{tag: string; title: string; sub: string; exitAt: number}> = ({tag, title, sub, exitAt}) => {
  const L = useL2();
  const f = useCurrentFrame();
  const c = L.cap;
  const line = prog(f, 4, 40) * (1 - prog(f, exitAt, 16, ease.in));
  const sIn = prog(f, 24, 32);
  const sOut = prog(f, exitAt, 14, ease.in);
  return (
    <div style={{position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, display: 'flex', flexDirection: 'column', justifyContent: c.center ? 'center' : 'flex-start'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <Reveal at={0} out={exitAt}>
          <span style={{fontFamily: F.sans, fontWeight: 700, fontSize: c.eyebrow, letterSpacing: c.eyebrow * 0.16, color: C.purple}}>{tag}</span>
        </Reveal>
        <div style={{height: 3, width: 90 * line, background: C.mauve, borderRadius: 2}} />
      </div>
      <div style={{fontFamily: F.serif, fontSize: c.title, lineHeight: 1.02, letterSpacing: -c.title * 0.03, color: C.navy, marginTop: c.eyebrow * 0.9}}>
        {title.split('\n').map((t, i) => (
          <Reveal key={i} block at={6 + i * 6} dur={40} out={exitAt + i * 3}>
            {t}
          </Reveal>
        ))}
      </div>
      <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: c.sub, lineHeight: 1.35, color: C.text2b, marginTop: c.sub * 0.7, opacity: sIn * (1 - sOut), transform: tY((1 - sIn) * 14 - sOut * 10)}}>
        {sub}
      </div>
    </div>
  );
};

/** White workbench card holding one zoomed-in UI detail. */
export const Box: React.FC<{exitAt: number; children: React.ReactNode; pad?: number; delay?: number}> = ({exitAt, children, pad = 48, delay = 8}) => {
  const L = useL2();
  const f = useCurrentFrame();
  const pin = prog(f, delay, 42);
  const pout = prog(f, exitAt, 20, ease.in);
  return (
    <div style={{position: 'absolute', left: L.box.x, top: L.box.y, opacity: pin * (1 - pout), transform: tY((1 - pin) * 60 - pout * 40)}}>
      <div
        style={{
          zoom: L.box.zoom,
          width: BOX_W,
          height: BOX_H,
          boxSizing: 'border-box',
          padding: pad,
          background: '#fff',
          border: `1.5px solid ${C.line}`,
          borderTop: `4px solid ${C.mauve}`,
          borderRadius: 28,
          boxShadow: '0 60px 100px -50px rgba(32,45,72,0.40), 0 2px 8px rgba(32,45,72,0.06)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const Brandbar: React.FC<{from: number; to: number}> = ({from, to}) => {
  const L = useL2();
  const f = useCurrentFrame();
  const a = prog(f, from, 30) * (1 - prog(f, to - 16, 16, ease.in));
  return (
    <div style={{position: 'absolute', left: L.brand.x, top: L.brand.y, opacity: a}}>
      <Wordmark size={L.brand.size} />
    </div>
  );
};
