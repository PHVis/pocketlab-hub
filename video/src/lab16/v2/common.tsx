import React from 'react';
import {C, F} from '../theme';

export const IUPAC = /[^ACGT]/;
const fill: Record<string, string> = {A: C.A, C: C.C, G: C.G, T: C.T};

/** Sequence-viewer base cell (live site colours), sized for phones. */
export const Cell: React.FC<{b: string; w: number; h: number; fs: number; region?: string; op?: number; dim?: boolean}> = ({b, w, h, fs, region, op = 1, dim}) => (
  <div
    style={{
      width: w,
      height: h,
      lineHeight: `${h}px`,
      textAlign: 'center',
      fontFamily: F.mono,
      fontWeight: 500,
      fontSize: fs,
      color: C.navy,
      background: b === '-' ? 'transparent' : fill[b] ?? '#e6e7ee',
      opacity: op * (dim ? 0.28 : 1),
      boxShadow: region ? `inset 0 -6px ${region.startsWith('V') ? C.mapV : C.mapC}` : undefined,
    }}
  >
    {b}
  </div>
);

export const Label: React.FC<{children: React.ReactNode; size?: number; style?: React.CSSProperties}> = ({children, size = 24, style}) => (
  <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: size, letterSpacing: size * 0.12, color: C.muted, textTransform: 'uppercase', ...style}}>{children}</div>
);
