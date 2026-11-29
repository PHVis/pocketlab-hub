import {Easing, interpolate} from 'remotion';

export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // expo-out: fast start, long soft landing
  inOut: Easing.bezier(0.83, 0, 0.17, 1), // sharp in-out for camera & wipes
  in: Easing.bezier(0.7, 0, 0.84, 0),
  soft: Easing.bezier(0.45, 0, 0.2, 1),
};

/** 0→1 progress over [start, start+dur], clamped, eased. */
export const prog = (f: number, start: number, dur: number, e = ease.out) =>
  interpolate(f, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: e,
  });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A translate that is exactly `none` at rest, so settled text is never re-rasterised. */
export const tY = (px: number) => (Math.abs(px) < 0.01 ? 'none' : `translate(0px, ${px}px)`);
export const tX = (px: number) => (Math.abs(px) < 0.01 ? 'none' : `translate(${px}px, 0px)`);

export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
