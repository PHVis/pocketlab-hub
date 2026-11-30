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

`src/lab16/` holds the 16S Workbench feature scenes (regions, RNA fold, primers, tree) from the
16S demo video (`sixteen-s-workbench`, branch `claude/project-thread-zrjdz6`), with results captured
from 16s.pocketlab.fyi. Version 3 uses them as an "inside the 16S lab" section, and lab changes are
plain fades with no sideways motion.
