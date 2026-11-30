import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, prog, tY} from '../anim';
import {Box, Cap} from '../components/Shell';
import {DIMER, TM} from '../live';
import {C, F} from '../theme';
import {IUPAC, Label} from './common';

export const S6_DUR = 280;

const PrimerCard: React.FC<{p: (typeof TM)[number]; at: number; top: number}> = ({p, at, top}) => {
  const f = useCurrentFrame();
  const a = prog(f, at, 36);
  const n = p.seq.length;
  const cw = 40;
  const tm = prog(f, at + 40, 50, ease.soft);
  return (
    <div style={{position: 'absolute', left: 48, top: top + 48, width: 864, opacity: a, transform: tY((1 - a) * 30)}}>
      <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
        <span style={{fontFamily: F.sans, fontWeight: 700, fontSize: 36, color: C.navy}}>{p.name}</span>
        <span style={{fontFamily: F.sans, fontWeight: 600, fontSize: 26, color: C.purple}}>{p.variants} variants</span>
      </div>
      <div style={{display: 'flex', gap: 3, marginTop: 18}}>
        {p.seq.split('').map((b, i) => {
          const on = prog(f, at + 8 + i * 1.6, 14) ;
          const amb = IUPAC.test(b);
          return (
            <div key={i} style={{width: cw, height: 62, lineHeight: '62px', textAlign: 'center', borderRadius: 6, fontFamily: F.mono, fontWeight: 500, fontSize: 34, color: amb ? '#fff' : C.navy, background: amb ? C.purple : C.wash, opacity: on}}>
              {b}
            </div>
          );
        })}
      </div>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 22}}>
        <span style={{fontFamily: F.serif, fontSize: 84, letterSpacing: -2, color: C.navy, opacity: tm, fontVariantNumeric: 'tabular-nums'}}>{p.tm} °C</span>
        <span style={{fontFamily: F.sans, fontWeight: 600, fontSize: 26, color: C.muted, opacity: tm}}>Tm range</span>
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, width: n * (cw + 3), height: 0}} />
    </div>
  );
};

export const S6Primers: React.FC = () => {
  const f = useCurrentFrame();
  const exitAt = S6_DUR - 24;
  const d = prog(f, 150, 36);
  return (
    <>
      <Cap tag="INSIDE THE 16S LAB · PRIMERS" title={'Check your\nprimers.'} sub="Melting temperature, hairpins and dimers, for every degenerate variant." exitAt={exitAt} />
      <Box exitAt={exitAt}>
        <Label>Primer analysis · EMP 16S V4</Label>
        <PrimerCard p={TM[0]} at={26} top={56} />
        <div style={{position: 'absolute', left: 48, right: 48, top: 48 + 56 + 300, height: 2, background: C.line}} />
        <PrimerCard p={TM[1]} at={70} top={340} />
        <div
          style={{
            position: 'absolute', left: 48, right: 48, bottom: 48, height: 150, borderRadius: 18, background: '#e8f5ee',
            border: '2px solid #9fd3b6', display: 'flex', alignItems: 'center', gap: 28, padding: '0 34px', boxSizing: 'border-box',
            opacity: d, transform: tY((1 - d) * 24),
          }}
        >
          <div style={{width: 64, height: 64, borderRadius: 32, background: '#1f8a52', color: '#fff', fontSize: 40, fontWeight: 700, fontFamily: F.sans, textAlign: 'center', lineHeight: '64px'}}>✓</div>
          <div>
            <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 34, color: C.navy}}>Heterodimer ΔG {DIMER.dg} kcal/mol</div>
            <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 28, color: '#1f6b43', marginTop: 6}}>{DIMER.note}</div>
          </div>
        </div>
      </Box>
    </>
  );
};
