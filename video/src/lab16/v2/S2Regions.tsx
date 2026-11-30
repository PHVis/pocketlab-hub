import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, prog, tY} from '../anim';
import {Box, Cap} from '../components/Shell';
import {ECOLI, SEQ_LEN} from '../data';
import {C, F} from '../theme';
import {Cell, Label} from './common';

export const S2_DUR = 280;
const START = 61; // positions 61–96: C1 → V1 boundary at 69
const COLS = 12;
const ROWS = 3;
const regionAt = (pos: number) => ECOLI.regions.find((r) => pos >= r.start && pos <= r.end)!.name;

export const S2Regions: React.FC = () => {
  const f = useCurrentFrame();
  const exitAt = S2_DUR - 24;
  const gridOut = prog(f, 128, 22, ease.in);
  const mapIn = prog(f, 140, 56, ease.inOut);
  const labels = prog(f, 170, 40, (t) => t);
  const focus = prog(f, 206, 34, ease.inOut);
  const card = prog(f, 220, 34);
  const v4 = ECOLI.regions.find((r) => r.name === 'V4')!;
  const W = 864;
  const x = (p: number) => ((p - 1) / SEQ_LEN) * W;
  return (
    <>
      <Cap tag="INSIDE THE 16S LAB · REGIONS" title={'Read every\nregion.'} sub="V1–V9 and the conserved flanks, mapped base by base." exitAt={exitAt} />
      <Box exitAt={exitAt}>
        {gridOut < 1 && (
          <div style={{opacity: 1 - gridOut}}>
            <Label>Sequence &amp; regions · E. coli rrnB</Label>
            <div style={{marginTop: 40}}>
              {Array.from({length: ROWS}).map((_, r) => (
                <div key={r} style={{position: 'relative', paddingTop: 52, marginBottom: 26}}>
                  <div style={{position: 'absolute', left: 0, top: 4, fontFamily: F.mono, fontSize: 24, color: C.muted, opacity: prog(f, 30 + r * 8, 20)}}>{START + r * COLS}</div>
                  {ECOLI.regions
                    .filter((g) => g.start >= START + r * COLS && g.start < START + (r + 1) * COLS)
                    .map((g) => (
                      <div
                        key={g.name}
                        style={{
                          position: 'absolute',
                          left: (g.start - START - r * COLS) * 72,
                          top: 0,
                          padding: '4px 14px',
                          borderRadius: 8,
                          fontFamily: F.sans,
                          fontWeight: 700,
                          fontSize: 28,
                          color: g.name.startsWith('V') ? C.mapV : C.mapC,
                          background: g.name.startsWith('V') ? C.mapVbg : C.mapCbg,
                          borderLeft: `4px solid ${g.name.startsWith('V') ? C.mapV : C.mapC}`,
                          opacity: prog(f, 70, 24),
                          transform: tY((1 - prog(f, 70, 24)) * 10),
                        }}
                      >
                        {g.name} begins · {g.start}
                      </div>
                    ))}
                  <div style={{display: 'flex'}}>
                    {Array.from({length: COLS}).map((__, c) => {
                      const pos = START + r * COLS + c;
                      return (
                        <div key={c} style={{opacity: prog(f, 22 + r * 8 + c * 2, 14), marginRight: 0}}>
                          <Cell b={ECOLI.seq[pos - 1]} w={72} h={92} fs={44} region={f > 60 ? regionAt(pos) : undefined} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {f >= 136 && (
          <div style={{position: 'absolute', left: 48, top: 48, width: W}}>
            <Label style={{opacity: mapIn}}>Whole 16S · 1,542 bases</Label>
            <div style={{position: 'relative', height: 64, marginTop: 30}}>
              {ECOLI.regions
                .filter((g) => g.name.startsWith('V'))
                .map((g, i) => (
                  <div
                    key={g.name}
                    style={{
                      position: 'absolute',
                      left: (x(g.start) + x(g.end + 1)) / 2 - 30,
                      width: 60,
                      textAlign: 'center',
                      top: 10,
                      fontFamily: F.sans,
                      fontWeight: 700,
                      fontSize: 30,
                      color: C.mapV,
                      opacity: Math.max(0, Math.min(1, labels * 10 - i * 0.6)) * (g.name === 'V4' ? 1 : 1 - focus * 0.65),
                    }}
                  >
                    {g.name}
                  </div>
                ))}
            </div>
            <div style={{position: 'relative', height: 110, clipPath: `inset(0 ${(1 - mapIn) * 100}% 0 0)`}}>
              {ECOLI.regions.map((g) => (
                <div
                  key={g.name}
                  style={{
                    position: 'absolute',
                    left: x(g.start) + 1.5,
                    width: x(g.end + 1) - x(g.start) - 3,
                    top: 0,
                    height: 110,
                    borderRadius: 6,
                    background: g.name.startsWith('V') ? C.mapV : C.mapC,
                    opacity: g.name === 'V4' ? 1 : 1 - focus * 0.75,
                  }}
                />
              ))}
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 14, fontFamily: F.mono, fontSize: 24, color: C.muted, opacity: mapIn}}>
              <span>1</span>
              <span>1,542</span>
            </div>
            <div style={{display: 'flex', gap: 28, marginTop: 28, opacity: mapIn}}>
              <span style={{fontFamily: F.sans, fontSize: 26, fontWeight: 600, color: C.mapC, display: 'inline-flex', alignItems: 'center', gap: 10}}>
                <span style={{width: 26, height: 26, borderRadius: 5, background: C.mapC}} /> Conserved C1–C10
              </span>
              <span style={{fontFamily: F.sans, fontSize: 26, fontWeight: 600, color: C.mapV, display: 'inline-flex', alignItems: 'center', gap: 10}}>
                <span style={{width: 26, height: 26, borderRadius: 5, background: C.mapV}} /> Variable V1–V9
              </span>
            </div>
            <div style={{marginTop: 44, opacity: card, transform: tY((1 - card) * 24), borderLeft: `6px solid ${C.mapV}`, background: C.mapVbg, borderRadius: 14, padding: '28px 32px'}}>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 22}}>
                <span style={{fontFamily: F.serif, fontSize: 84, color: C.navy, lineHeight: 1}}>V4</span>
                <span style={{fontFamily: F.sans, fontSize: 32, color: C.navy, fontWeight: 500}}>bases {v4.start}–{v4.end}</span>
              </div>
              <div style={{fontFamily: F.sans, fontSize: 28, color: C.text2b, marginTop: 12}}>{v4.end - v4.start + 1} bases · export as FASTA</div>
            </div>
          </div>
        )}
      </Box>
    </>
  );
};
