import React from 'react';
import {C, F} from '../theme';

const fill: Record<string, string> = {A: C.A, C: C.C, G: C.G, T: C.T, U: C.T};

/** One base as the workbench draws it: tinted cell, mono letter, region underline. */
export const BaseCell: React.FC<{b: string; w: number; h: number; region?: string; op?: number; fontSize?: number; ring?: boolean}> = ({b, w, h, region, op = 1, fontSize = 18, ring}) => (
  <div
    style={{
      width: w,
      height: h,
      background: fill[b] ?? '#eee',
      opacity: op,
      fontFamily: F.mono,
      fontWeight: 500,
      fontSize,
      lineHeight: `${h}px`,
      textAlign: 'center',
      color: C.navy,
      boxShadow: [region ? `inset 0 -3px ${region.startsWith('V') ? C.variable : C.conserved}` : '', ring ? `inset 0 0 0 2px ${C.purple}` : '']
        .filter(Boolean)
        .join(', ') || undefined,
    }}
  >
    {b}
  </div>
);
