import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {continueRender, delayRender, Img, staticFile, useCurrentFrame} from 'remotion';
import {ease, prog, tY} from './anim';
import {Reveal} from './Reveal';
import {C, F, MX} from './theme';

/** Eyebrow, big serif title, one support line. Lands still; exits upward at `out`. */
export const Cap: React.FC<{tag: string; title: string; sub?: string; out: number; at?: number; top?: number; tagColor?: string; size?: number; subSize?: number}> = ({
  tag, title, sub, out, at = 0, top = 150, tagColor = C.marigoldText, size = 96, subSize = 36,
}) => {
  const f = useCurrentFrame();
  const line = prog(f, at + 4, 40) * (1 - prog(f, out, 16, ease.in));
  const sIn = prog(f, at + 26, 32);
  const sOut = prog(f, out, 14, ease.in);
  return (
    <div style={{position: 'absolute', left: MX, top, width: 1080 - 2 * MX}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <Reveal at={at} out={out}>
          <span style={{fontFamily: F.sans, fontWeight: 700, fontSize: 24, letterSpacing: 24 * 0.16, color: tagColor}}>{tag}</span>
        </Reveal>
        <div style={{height: 3, width: 90 * line, background: tagColor, borderRadius: 2, opacity: 0.7}} />
      </div>
      <div style={{fontFamily: F.serif, fontSize: size, lineHeight: 1.04, letterSpacing: -size * 0.03, color: C.ink, marginTop: 22}}>
        {title.split('\n').map((t, i) => (
          <Reveal key={i} block at={at + 6 + i * 6} dur={40} out={out + i * 3}>
            {t}
          </Reveal>
        ))}
      </div>
      {sub ? (
        <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: subSize, lineHeight: 1.36, color: C.muted, marginTop: 24, opacity: sIn * (1 - sOut), transform: tY((1 - sIn) * 14 - sOut * 10)}}>
          {sub}
        </div>
      ) : null}
    </div>
  );
};

export const Logo: React.FC<{h: number; dark?: boolean}> = ({h, dark}) => (
  <Img src={staticFile(dark ? 'img/pocketlab-logo-on-dark.svg' : 'img/pocketlab-logo.svg')} style={{height: h, width: (h * 245.2) / 64, display: 'block'}} />
);

export const Mark: React.FC<{k: string; size: number}> = ({k, size}) => (
  <Img src={staticFile(`img/${k}-mark.svg`)} style={{width: size, height: size, display: 'block'}} />
);

// ---- hub lab films (pocketlab-hub/public/films.js), drawn frame-accurately ----
type Film = {T: number; draw: (ctx: CanvasRenderingContext2D, t: number) => void};
declare global {
  interface Window {
    __films?: {FILMS: Record<string, () => Film>};
  }
}
let filmsReady: Promise<void> | null = null;
export const loadFilms = () => {
  if (filmsReady || typeof document === 'undefined') return;
  const h = delayRender('films.js');
  filmsReady = new Promise<void>((res) => {
    const s = document.createElement('script');
    s.src = staticFile('films.js');
    s.onload = () => res();
    s.onerror = () => res();
    document.head.appendChild(s);
  }).then(() => continueRender(h));
};
const cache: Record<string, Film> = {};
const getFilm = (k: string) => {
  if (!cache[k] && window.__films) cache[k] = window.__films.FILMS[k]();
  return cache[k];
};

export const FilmCanvas: React.FC<{k: string; t: number; w: number; radius?: number}> = ({k, t, w, radius = 14}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const h = Math.round((w * 180) / 320);
  useLayoutEffect(() => {
    const c = ref.current;
    const film = getFilm(k);
    if (!c || !film) return;
    const ctx = c.getContext('2d')!;
    ctx.setTransform(c.width / 320, 0, 0, c.height / 180, 0, 0);
    ctx.clearRect(0, 0, 320, 180);
    film.draw(ctx, Math.max(0, Math.min(film.T - 0.001, t)));
  });
  return <canvas ref={ref} width={w * 2} height={h * 2} style={{width: w, height: h, borderRadius: radius, display: 'block'}} />;
};

export const useNoop = () => useMemo(() => 0, []);
