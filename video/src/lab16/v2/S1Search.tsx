import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {ease, prog, tY} from '../anim';
import {Cursor} from '../components/Cursor';
import {Box, Cap} from '../components/Shell';
import {SEARCH} from '../live';
import {C, F} from '../theme';

export const S1_DUR = 472;

export const S1Search: React.FC = () => {
  const f = useCurrentFrame();
  const exitAt = S1_DUR - 24;
  const typed = Math.floor(interpolate(f, [44, 84], [0, SEARCH.query.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const focused = f > 36;
  const status = prog(f, 96, 24);
  const click = 262;
  const added = f >= click + 6;
  const caret = Math.floor(f / 28) % 2 === 0 || (f > 40 && f < 90);
  return (
    <>
      <Cap tag="01 · SEQUENCES" title={'Bring your\nsequences.'} sub="Paste FASTA, or add up to 100 RefSeq references at once." exitAt={exitAt} />
      <Box exitAt={exitAt}>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 30, color: C.navy}}>Search 28,048 references</div>
        <div
          style={{
            marginTop: 18,
            height: 96,
            borderRadius: 14,
            border: `2.5px solid ${focused ? C.purple : '#bdc1d0'}`,
            boxShadow: focused ? `0 0 0 6px ${C.pill}` : 'none',
            display: 'flex',
            alignItems: 'center',
            padding: '0 28px',
            fontFamily: F.sans,
            fontSize: 40,
            color: typed ? C.navy : '#9aa1b3',
          }}
        >
          {typed ? SEARCH.query.slice(0, typed) : 'Organism, strain, or accession'}
          {focused && caret && typed > 0 && <span style={{width: 3, height: 46, background: C.navy, marginLeft: 3}} />}
        </div>
        <div style={{marginTop: 24, height: 40, fontFamily: F.sans, fontSize: 28, color: C.text2b, opacity: status, fontVariantNumeric: 'tabular-nums'}}>
          <b style={{color: C.navy}}>{SEARCH.count} references</b> · {SEARCH.count} selected automatically
        </div>
        <div style={{marginTop: 14}}>
          {SEARCH.results.map(([acc, name], i) => {
            const a = prog(f, 104 + i * 9, 26);
            const tick = prog(f, 118 + i * 9, 16, ease.out);
            const species = 'Bacillus subtilis';
            const rest = name.slice(species.length);
            return (
              <div key={acc} style={{display: 'flex', alignItems: 'center', gap: 24, height: 86, borderTop: `1.5px solid ${C.line}`, opacity: a, transform: tY((1 - a) * 16)}}>
                <div style={{width: 40, height: 40, borderRadius: 9, flexShrink: 0, background: tick > 0.5 ? C.purple : '#fff', border: `2.5px solid ${tick > 0.5 ? C.purple : '#bdc1d0'}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <svg width={24} height={24} viewBox="0 0 24 24" style={{opacity: tick}}>
                    <path d="M4 12.5 L10 18 L20 6" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - tick)} />
                  </svg>
                </div>
                <div style={{minWidth: 0}}>
                  <div style={{fontFamily: F.sans, fontSize: 30, color: C.navy, whiteSpace: 'nowrap'}}>
                    <i>{species}</i>
                    {rest}
                  </div>
                  <div style={{fontFamily: F.mono, fontSize: 22, color: C.muted, marginTop: 2}}>{acc}</div>
                </div>
              </div>
            );
          })}
        </div>
        <div
          style={{
            position: 'absolute',
            left: 48,
            right: 48,
            bottom: 48,
            height: 100,
            borderRadius: 16,
            background: added ? '#e8f4ee' : C.purple,
            boxShadow: f >= click && f < click + 10 ? 'inset 0 0 0 999px rgba(0,0,0,0.18)' : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: F.sans,
            fontWeight: 600,
            fontSize: 36,
            color: added ? '#1d6a49' : '#fff',
            opacity: prog(f, 170, 24),
          }}
        >
          {added ? '10 / 100 sequences in analysis' : 'Add selected to analysis (10)'}
        </div>
        <Cursor from={[820, 900]} to={[470, 815]} start={200} dur={56} click={click} hide={click + 60} s={1.8} />
      </Box>
    </>
  );
};
