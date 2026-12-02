import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const destination = path.join(process.cwd(), 'public/images');
const inventoryPath = path.join(destination, 'inventory.json');
let inventory = JSON.parse(await fs.readFile(inventoryPath, 'utf8'));
for (const [file, name] of [['capadieslley.WEBP', 'dieslley-cover'], ['IMG_6440.JPG.jpeg', 'hair-trendy-cover']]) {
  const source = path.resolve('../images', file);
  const metadata = await sharp(source).metadata();
  for (const [suffix, width, height, quality] of [['', 1400, 1800, 82], ['-small', 600, 800, 78]]) {
    await sharp(source).rotate().resize({ width, height, fit: 'inside', withoutEnlargement: true })
      .webp({ quality }).toFile(path.join(destination, `${name}${suffix}.webp`));
  }
  inventory = inventory.filter(item => item.source !== file);
  inventory.push({ source: file, output: `/images/${name}.webp`, width: metadata.width, height: metadata.height });
}
await fs.writeFile(inventoryPath, JSON.stringify(inventory, null, 2));
console.log('Prepared the supplied Dieslley and Hair Trendy covers with responsive variants.');
