# pocketlab launch video (LinkedIn 4:5)

Remotion source for the 1080×1350, 60 fps, silent LinkedIn video announcing pocketlab.fyi.
Same tooling and motion rules as the 16S Workbench video (masked text reveals that land at an
exact `transform: none`, so settled text never shifts).

Scenes: intro → gel with one lane per lab → the ten lab films (drawn frame by frame from the
hub's own `public/films.js`) → all ten labs with their library sizes → how the plant ITS2
library was built → "current, checked, ready to use" → version 1.0 → pocketlab.fyi end card.

Numbers come from each lab repo's `public/refseq/manifest.json` (November 2026); the ITS2
build counts are from the its2-workbench manifest (snapshot of 29 November 2026).

```bash
cd video
npm install
cp ../public/films.js public/films.js
npm run fonts      # Georgia, fetched locally (needs cabextract), never committed
npx remotion render LinkedIn out/pocketlab-launch-linkedin-4x5.mp4 --muted
```

`public/its2/` holds screens captured from the current ITS2 Workbench build (its2-workbench
main: Arabidopsis reference, library search, region viewer, ViennaRNA fold with ITS2 selected,
ITS-S2F / ITS-S3R Tm and dimer checks). Version 4 shows them as "inside the ITS2 lab", right after
the grid selects ITS2. Lab changes are plain fades with no sideways motion.
