import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const destination = path.join(process.cwd(), 'public/images');
const source = path.resolve('../images/capahairlab.jpeg');
const metadata = await sharp(source).metadata();
await fs.mkdir(destination, { recursive: true });
for (const [suffix, width, quality] of [['', 1400, 82], ['-small', 600, 78]]) {
  await sharp(source).rotate().resize({ width, height: 1800, fit: 'inside', withoutEnlargement: true })
    .webp({ quality }).toFile(path.join(destination, `hair-lab-cover${suffix}.webp`));
}
const inventoryPath = path.join(destination, 'inventory.json');
const inventory = JSON.parse(await fs.readFile(inventoryPath, 'utf8')).filter(item => item.source !== 'capahairlab.jpeg');
inventory.push({ source: 'capahairlab.jpeg', output: '/images/hair-lab-cover.webp', width: metadata.width, height: metadata.height });
await fs.writeFile(inventoryPath, JSON.stringify(inventory, null, 2));
console.log('Prepared the supplied HAIR.LAB cover with a responsive variant.');
