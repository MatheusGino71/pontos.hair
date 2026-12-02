import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const source = path.resolve(root, '../images/IMG_6428.PNG');
const destination = path.join(root, 'public/images');
await fs.mkdir(destination, { recursive: true });
const metadata = await sharp(source).metadata();
await sharp(source).rotate().resize({ width: 1400, height: 1800, fit: 'inside', withoutEnlargement: true })
  .webp({ quality: 84 }).toFile(path.join(destination, 'hero-img-6428.webp'));
await sharp(source).rotate().resize({ width: 600, height: 800, fit: 'inside', withoutEnlargement: true })
  .webp({ quality: 80 }).toFile(path.join(destination, 'hero-img-6428-small.webp'));

const inventoryPath = path.join(destination, 'inventory.json');
const inventory = JSON.parse(await fs.readFile(inventoryPath, 'utf8'));
const entries = inventory.filter(entry => entry.source !== 'IMG_6428.PNG');
entries.push({ source: 'IMG_6428.PNG', output: '/images/hero-img-6428.webp', width: metadata.width, height: metadata.height });
await fs.writeFile(inventoryPath, JSON.stringify(entries, null, 2));
console.log('Prepared IMG_6428.PNG for the homepage hero, including its mobile variant.');
