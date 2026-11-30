import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {ease, prog, tY} from '../anim';
import {useLayout} from '../layout';
import {C, F} from '../theme';
import {Reveal} from './Reveal';


export const Brand: React.FC<{size?: number; color?: string; dim?: string}> = ({size = 30, color = C.navy, dim = C.muted}) => (
  <span style={{fontFamily: F.serif, fontSize: size, color, letterSpacing: -0.6, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'baseline', gap: size * 0.3}}>
    <span style={{fontSize: size * 0.8, transform: 'translateY(-0.06em)', display: 'inline-block'}}>◈</span>
    <span>16S</span>
    <span style={{fontFamily: F.sans, fontSize: size * 0.56, color: dim, letterSpacing: 0.2}}>/ workbench</span>
  </span>
);

export const Eyebrow: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = C.purple, size = 15}) => (
  <span style={{fontFamily: F.sans, fontWeight: 600, fontSize: size, letterSpacing: size * 0.17, textTransform: 'uppercase', color}}>{children}</span>
);

export const Pill: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <span style={{fontFamily: F.sans, fontSize: 15, letterSpacing: 1.2, padding: '7px 11px', background: C.pill, color: C.purple, borderRadius: 6, display: 'inline-block', ...style}}>{children}</span>
);

export const Button: React.FC<{children: React.ReactNode; kind?: 'primary' | 'secondary' | 'text'; pressed?: number; style?: React.CSSProperties}> = ({children, kind = 'primary', pressed = 0, style}) => {
  const base: React.CSSProperties = {fontFamily: F.sans, fontSize: 18, fontWeight: 500, borderRadius: 7, padding: '14px 22px', whiteSpace: 'nowrap', display: 'inline-block'};
  if (kind === 'primary') {
    const shade = pressed ? `rgba(20,14,40,${0.22 * pressed})` : 'transparent';
    return <span style={{...base, background: C.purple, color: '#fff', boxShadow: `inset 0 0 0 999px ${shade}`, ...style}}>{children}</span>;
  }
  if (kind === 'secondary') return <span style={{...base, background: '#fff', color: C.navy, border: `1px solid ${C.line}`, ...style}}>{children}</span>;
  return <span style={{...base, padding: '14px 4px', color: C.purple, fontSize: 16, ...style}}>{children}</span>;
};

/** The left (wide) / top (tall) caption for each step. */
export const Caption: React.FC<{index: number; title: string; body: string; exitAt: number}> = ({index, title, body, exitAt}) => {
  const L = useLayout();
  const f = useCurrentFrame();
  const c = L.caption;
  const lineP = prog(f, 4, 40, ease.out) * (1 - prog(f, exitAt, 18, ease.in));
  const bodyIn = prog(f, 26, 34, ease.out);
  const bodyOut = prog(f, exitAt, 16, ease.in);
  return (
    <div
      style={{
        position: 'absolute',
        left: c.x,
        top: c.y,
        width: c.w,
        height: c.h,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: c.anchor === 'center' ? 'center' : 'flex-start',
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: L.mode === 'square' ? 16 : 28}}>
        <Reveal at={0} out={exitAt}>
          <span style={{fontFamily: F.sans, fontWeight: 600, fontSize: L.mode === 'tall' ? 22 : 17, letterSpacing: 3.2, color: C.purple}}>
            STEP {String(index).padStart(2, '0')}
          </span>
        </Reveal>
        <div style={{height: 1.5, width: (L.mode === 'tall' ? 120 : 90) * lineP, background: C.mauve}} />
      </div>
      <div style={{fontFamily: F.serif, fontSize: c.titleSize, lineHeight: 1.04, letterSpacing: -c.titleSize * 0.03, color: C.navy}}>
        {(L.mode === 'square' ? [title.replace('\n', ' ')] : title.split('\n')).map((line, i) => (
          <Reveal key={i} block at={6 + i * 6} dur={40} out={exitAt + i * 3}>
            {line}
          </Reveal>
        ))}
      </div>
      <div
        style={{
          fontFamily: F.sans,
          fontSize: c.bodySize,
          lineHeight: 1.5,
          color: C.text2,
          marginTop: L.mode === 'square' ? 14 : 30,
          maxWidth: c.w,
          opacity: bodyIn * (1 - bodyOut),
          transform: tY((1 - bodyIn) * 16 - bodyOut * 12),
        }}
      >
        {body}
      </div>
    </div>
  );
};

/** White panel in the workbench's style, zoomed from a fixed virtual width so all formats share one layout. */
export const Stage: React.FC<{exitAt: number; children: (vh: number, iw: number, vw: number) => React.ReactNode; pad?: number; delay?: number}> = ({exitAt, children, pad = 44, delay = 10}) => {
  const L = useLayout();
  const f = useCurrentFrame();
  const s = L.stage;
  const VW = s.vw; // virtual width: content is laid out at this width and zoomed to fit
  const zoom = s.w / VW;
  const vh = s.h / zoom;
  const pin = prog(f, delay, 44, ease.out);
  const pout = prog(f, exitAt, 22, ease.in);
  const y = (1 - pin) * 70 - pout * 50;
  return (
    <div
      style={{
        position: 'absolute',
        left: s.x,
        top: s.y,
        width: s.w,
        height: s.h,
        opacity: pin * (1 - pout),
        transform: tY(y),
      }}
    >
      <div
        style={{
          width: VW,
          height: vh,
          zoom,
          background: C.panel,
          border: `1px solid ${C.line}`,
          borderTop: `2px solid ${C.mauve}`,
          borderRadius: 14,
          boxShadow: '0 50px 90px -40px rgba(40,51,76,0.30), 0 2px 6px rgba(40,51,76,0.05)',
          position: 'relative',
          overflow: 'hidden',
          padding: pad,
          boxSizing: 'border-box',
        }}
      >
        {children(vh, VW - pad * 2, VW)}
      </div>
    </div>
  );
};

/** Persistent header across the step scenes: brand + step tracker. */
const STEPS = ['Load', 'Regions', 'Structure', 'Primers', 'Coverage'];
export const StepChrome: React.FC<{starts: number[]; end: number}> = ({starts, end}) => {
  const L = useLayout();
  const f = useCurrentFrame();
  const {width} = useVideoConfig();
  const appear = prog(f, starts[0] - 10, 30, ease.out) * (1 - prog(f, end - 16, 16, ease.in));
  const active = starts.reduce((a, s, i) => (f >= s - 6 ? i : a), 0);
  const tall = L.mode !== 'wide';
  const segW = tall ? (width - L.brand.x * 2 - 4 * 10) / 5 : 124;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: appear}}>
      <div style={{position: 'absolute', left: L.brand.x, top: L.brand.y}}>
        <Brand size={L.brand.size} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: tall ? L.brand.y + L.brand.size + 34 : L.brand.y + 6,
          right: tall ? undefined : L.brand.x,
          left: tall ? L.brand.x : undefined,
          display: 'flex',
          gap: 10,
        }}
      >
        {STEPS.map((name, i) => {
          const segStart = starts[i];
          const segEnd = i < 4 ? starts[i + 1] : end;
          const fill = prog(f, segStart, segEnd - segStart, (t) => t);
          const on = i === active;
          return (
            <div key={name} style={{width: segW}}>
              <div style={{height: 3, background: C.line, borderRadius: 2, overflow: 'hidden'}}>
                <div style={{height: 3, width: `${fill * 100}%`, background: i <= active ? C.purple : C.line}} />
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontFamily: F.sans,
                  fontSize: tall ? 22 : 17,
                  fontWeight: 500,
                  letterSpacing: 0.4,
                  color: on ? C.navy : C.muted,
                  opacity: on ? 1 : 0.7,
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{fontVariantNumeric: 'tabular-nums', color: on ? C.purple : C.muted}}>0{i + 1}</span>&nbsp;&nbsp;{name}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
