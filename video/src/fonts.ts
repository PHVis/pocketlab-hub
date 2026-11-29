import {continueRender, delayRender, staticFile} from 'remotion';

const faces: [string, string, FontFaceDescriptors][] = [
  ['DM Sans', 'fonts/DMSans.woff2', {weight: '100 1000'}],
  ['DM Mono', 'fonts/DMMono-Regular.woff2', {weight: '400'}],
  ['DM Mono', 'fonts/DMMono-Medium.woff2', {weight: '500'}],
  ['Georgia', 'fonts/Georgia.ttf', {weight: '400'}],
  ['Georgia', 'fonts/Georgia-Bold.ttf', {weight: '700 800'}],
  ['Georgia', 'fonts/Georgia-Italic.ttf', {weight: '400', style: 'italic'}],
];

let started = false;
export const loadFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading fonts');
  Promise.all(
    faces.map(([family, file, desc]) => {
      const face = new FontFace(family, `url(${staticFile(file)})`, desc);
      return face.load().then((f) => document.fonts.add(f));
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};
