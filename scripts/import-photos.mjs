// CLI: npm run photos — pasang foto dari photos-raw/ ke src/assets/images.
import { join } from 'node:path';
import { importPhotos } from './photos.mjs';

const rawDir = join(process.cwd(), 'photos-raw');
let result;
try {
  result = await importPhotos({ rawDir });
} catch (err) {
  console.error(err.message);
  console.error('Tidak ada gambar yang diubah.');
  process.exit(1);
}
const { written, missing } = result;

if (missing.length > 0) {
  console.error(`Foto belum ada di photos-raw/: ${missing.join(', ')}`);
  console.error('Tidak ada gambar yang diubah. Lihat docs/image-prompts.md untuk nama file.');
  process.exit(1);
}
for (const name of written) console.log(`✓ ${name}`);
console.log(`${written.length} foto dipasang.`);
