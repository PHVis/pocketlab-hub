import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, fmt, prog, tY} from '../anim';
import {FilmCanvas, Mark} from '../common';
import {LABS} from '../data';
import {Reveal} from '../Reveal';
import {C, F, MX} from '../theme';

export const PER = 140;
export const LABS_DUR = PER * LABS.length + 30;
const FW = 1080 - 2 * MX;

/** One lab at a time: its hub film (traced back to the gene it reads), name, organisms, library size. */
export const Labs: React.FC = () => {
  const f = useCurrentFrame();
  const end = LABS_DUR - 30;
  const fin = prog(f, 0, 40);
  const fout = prog(f, end, 26, ease.in);
  return (
    <>
      <div style={{position: 'absolute', left: MX, top: 150, display: 'flex', alignItems: 'center', gap: 18}}>
        <Reveal at={0} out={end}>
          <span style={{fontFamily: F.sans, fontWeight: 700, fontSize: 24, letterSpacing: 24 * 0.16, color: C.marigoldText}}>THE LABS</span>
        </Reveal>
        <div style={{display: 'flex', gap: 9, marginLeft: 10, opacity: fin * (1 - fout)}}>
          {LABS.map((l, i) => {
            const on = prog(f, i * PER, 20);
            return <div key={l.key} style={{width: 30, height: 8, borderRadius: 4, background: l.lab, opacity: 0.18 + 0.82 * on}} />;
          })}
        </div>
      </div>
      {LABS.map((l, i) => {
        const a = i * PER;
        const local = f - a;
        if (local < -30 || local > PER + 30) return null;
        const last = i === LABS.length - 1;
        // calm crossfade: the next lab fades in over the last one; no sideways motion
        // one lab fully fades out, then the next fades in: no overlap, no sideways motion
        const pin = i === 0 ? prog(f, 6, 44) : prog(f, a - 4, 28, ease.soft);
        const pout = last ? fout : prog(f, a + PER - 26, 22, ease.soft);
        const rise = i === 0 ? pin : prog(f, a - 4, 40);
        const op = pin * (1 - pout);
        // film time: the trace from cell to gene, last ~5 s of the 15 s loop
        const t = 9.4 + Math.max(0, local + 14) / 60 * 1.85;
        return (
          <div key={l.key} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1350, opacity: op}}>
            <div style={{position: 'absolute', left: MX, top: 236, transform: tY((1 - rise) * (i === 0 ? 60 : 16)), boxShadow: '0 30px 60px -30px rgba(23,34,44,0.55)', borderRadius: 16}}>
              <FilmCanvas k={l.key} t={t} w={FW} radius={16} />
            </div>
            <div style={{position: 'absolute', left: MX, top: 800, width: FW}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
                <Mark k={l.key} size={92} />
                <span style={{fontFamily: F.serif, fontSize: 120, lineHeight: 1, letterSpacing: -120 * 0.03, color: C.ink}}>{l.name}</span>
                <span style={{fontFamily: F.sans, fontWeight: 500, fontSize: 38, color: C.muted, marginTop: 34}}>Workbench</span>
              </div>
              <div style={{marginTop: 34, borderTop: `4px solid ${l.lab}`, paddingTop: 26}}>
                <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 28, letterSpacing: 28 * 0.12, color: l.lab, textTransform: 'uppercase'}}>{l.who}</div>
                <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 40, lineHeight: 1.3, color: C.ink, marginTop: 14}}>{l.line}</div>
                <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 32, color: C.muted, marginTop: 14, fontVariantNumeric: 'tabular-nums'}}>
                  <span style={{fontWeight: 700, color: C.ink}}>{fmt(l.refs)}</span> {l.unit}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};
