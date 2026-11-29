// Fetches Georgia (Microsoft core web font, used by the workbench headings) into public/fonts.
// The core-fonts EULA allows redistribution only in the original installer, so the TTFs stay out of git.
// Requires `cabextract` (apt install cabextract / brew install cabextract).
import {execSync} from 'node:child_process';
import {mkdtempSync, copyFileSync, existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const out = new URL('../public/fonts/', import.meta.url).pathname;
if (existsSync(join(out, 'Georgia.ttf'))) {
  console.log('Georgia already present.');
  process.exit(0);
}
const dir = mkdtempSync(join(tmpdir(), 'georgia-'));
execSync(`curl -sSL -o ${dir}/georgi32.exe https://downloads.sourceforge.net/corefonts/georgi32.exe`, {stdio: 'inherit'});
execSync(`cabextract -q -d ${dir} ${dir}/georgi32.exe`, {stdio: 'inherit'});
copyFileSync(join(dir, 'Georgia.TTF'), join(out, 'Georgia.ttf'));
copyFileSync(join(dir, 'Georgiai.TTF'), join(out, 'Georgia-Italic.ttf'));
copyFileSync(join(dir, 'Georgiab.TTF'), join(out, 'Georgia-Bold.ttf'));
console.log('Georgia installed in public/fonts.');
