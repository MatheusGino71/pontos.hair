import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const destination = path.join(process.cwd(), 'public/images');
const source = path.resolve('../images/capacandlelights.jpeg');
const metadata = await sharp(source).metadata();
await fs.mkdir(destination, { recursive: true });
for (const [suffix, width, quality] of [['', 1400, 82], ['-small', 600, 78]]) {
  await sharp(source).rotate().resize({ width, height: 1800, fit: 'inside', withoutEnlargement: true })
    .webp({ quality }).toFile(path.join(destination, `candlelight-landscape${suffix}.webp`));
}
const inventoryPath = path.join(destination, 'inventory.json');
const inventory = JSON.parse(await fs.readFile(inventoryPath, 'utf8')).filter(item => item.source !== 'capacandlelights.jpeg');
inventory.push({ source: 'capacandlelights.jpeg', output: '/images/candlelight-landscape.webp', width: metadata.width, height: metadata.height });
await fs.writeFile(inventoryPath, JSON.stringify(inventory, null, 2));
console.log('Prepared the supplied Candlelight cover with a responsive variant.');
