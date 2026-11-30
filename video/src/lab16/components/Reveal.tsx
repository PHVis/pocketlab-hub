import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, prog, tY} from '../anim';

/**
 * Masked line reveal: text slides up from behind a clip edge, then sits perfectly still.
 * `out` (absolute local frame) slides it away upward.
 */
export const Reveal: React.FC<{
  at: number;
  dur?: number;
  out?: number;
  outDur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  block?: boolean;
}> = ({at, dur = 34, out, outDur = 20, children, style, block}) => {
  const f = useCurrentFrame();
  const pin = prog(f, at, dur, ease.out);
  const pout = out === undefined ? 0 : prog(f, out, outDur, ease.in);
  const y = (1 - pin) * 105 - pout * 105;
  return (
    <span
      style={{
        display: block ? 'block' : 'inline-block',
        overflow: 'hidden',
        verticalAlign: 'top',
        paddingBottom: '0.14em',
        marginBottom: '-0.14em',
        ...style,
      }}
    >
      <span style={{display: block ? 'block' : 'inline-block', transform: y === 0 ? 'none' : `translate(0px, ${y}%)`}}>
        {children}
      </span>
    </span>
  );
};

/** Fade + short rise. Exactly static once settled. */
export const Rise: React.FC<{
  at: number;
  dur?: number;
  dist?: number;
  out?: number;
  outDur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({at, dur = 32, dist = 18, out, outDur = 18, children, style}) => {
  const f = useCurrentFrame();
  const pin = prog(f, at, dur, ease.out);
  const pout = out === undefined ? 0 : prog(f, out, outDur, ease.in);
  const op = pin * (1 - pout);
  return <div style={{...style, opacity: op, transform: tY((1 - pin) * dist - pout * dist)}}>{children}</div>;
};
