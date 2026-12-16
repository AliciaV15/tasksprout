// Converts the original plant images into small square WebP files
import sharp from 'sharp';
import { readdirSync, mkdirSync } from 'node:fs';

const input = 'art/plants-original';
const output = 'public/plants';
mkdirSync(output, { recursive: true });

for (const file of readdirSync(input).filter((name) => name.endsWith('.png'))) {
  await sharp(`${input}/${file}`)
    .resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 85 })
    .toFile(`${output}/${file.replace('.png', '.webp')}`);
  console.log('Optimized', file);
}