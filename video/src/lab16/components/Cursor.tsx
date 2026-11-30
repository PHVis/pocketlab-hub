import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, lerp, prog} from '../anim';
import {C} from '../theme';

/** A pointer that glides along a gentle arc and clicks. Coordinates are in the parent's space. */
export const Cursor: React.FC<{
  from: [number, number];
  to: [number, number];
  start: number;
  dur: number;
  click: number;
  hide?: number;
  s?: number;
}> = ({from, to, start, dur, click, hide, s = 1}) => {
  const f = useCurrentFrame();
  const t = prog(f, start, dur, ease.inOut);
  const appear = prog(f, start - 10, 14, ease.out);
  const gone = hide === undefined ? 0 : prog(f, hide, 14, ease.in);
  // Quadratic arc for a natural hand movement.
  const cx = (from[0] + to[0]) / 2 + 60;
  const cy = Math.min(from[1], to[1]) - 30;
  const x = (1 - t) ** 2 * from[0] + 2 * (1 - t) * t * cx + t * t * to[0];
  const y = (1 - t) ** 2 * from[1] + 2 * (1 - t) * t * cy + t * t * to[1];
  const press = f >= click && f < click + 10 ? 0.88 : 1;
  const ring = prog(f, click, 26, ease.out);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: appear * (1 - gone)}}>
      {f >= click && ring < 1 && (
        <div
          style={{
            position: 'absolute',
            left: to[0] - 34,
            top: to[1] - 34,
            width: 68,
            height: 68,
            borderRadius: 34,
            border: `2px solid ${C.purple}`,
            opacity: 0.55 * (1 - ring),
            transform: `scale(${lerp(0.3, 1.25, ring)})`,
          }}
        />
      )}
      <svg
        width={30 * s}
        height={36 * s}
        viewBox="0 0 30 36"
        style={{
          position: 'absolute',
          left: x - 4,
          top: y - 2,
          transform: `scale(${press})`,
          transformOrigin: `${4 * s}px ${2 * s}px`,
          filter: 'drop-shadow(0 6px 10px rgba(40,51,76,0.28))',
        }}
      >
        <path d="M4 2 L4 28 L11 21.5 L15.5 32 L20 30 L15.6 19.8 L25 19.8 Z" fill={C.navy} stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
      </svg>
    </div>
  );
};
