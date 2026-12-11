import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const source = path.resolve(root, '../images');
const destination = path.join(root, 'public/images');
const folders = {
  'Candlelight Warsaw': 'candlelight', 'Dieslley Braz': 'dieslley',
  Durim: 'durim', 'Hair Trendy': 'hair-trendy',
  'Marcos Veríssimo': 'marcos', 'Produção de Conteúdo': 'content',
  'Slovak Theatre': 'theatre', 'Your Own Scent': 'scent',
};
const manifest = {};
const inventory = [];
await fs.mkdir(destination, { recursive: true });
for (const [folder, slug] of Object.entries(folders)) {
  const files = (await fs.readdir(path.join(source, folder))).sort((a, b) => {
    const coverA = /^capa\./i.test(a) ? 0 : 1;
    const coverB = /^capa\./i.test(b) ? 0 : 1;
    return coverA - coverB || a.localeCompare(b);
  });
  manifest[slug] = [];
  for (const [index, file] of files.entries()) {
    const input = path.join(source, folder, file);
    const name = `${slug}-${index + 1}`;
    const original = await sharp(input).metadata();
    // Keep printed artwork intact; photographs receive their crop in the UI.
    await sharp(input).rotate().resize({ width: 1400, height: 1800, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 }).toFile(path.join(destination, `${name}.webp`));
    await sharp(input).rotate().resize({ width: 600, height: 800, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 78 }).toFile(path.join(destination, `${name}-small.webp`));
    manifest[slug].push(`/images/${name}.webp`);
    inventory.push({ source: `${folder}/${file}`, output: `/images/${name}.webp`, width: original.width, height: original.height });
  }
}
await fs.mkdir(path.join(root, 'src/data'), { recursive: true });
await fs.writeFile(path.join(root, 'src/data/assets.json'), JSON.stringify(manifest, null, 2));
await fs.writeFile(path.join(destination, 'inventory.json'), JSON.stringify(inventory, null, 2));
console.log(`Prepared all ${inventory.length} supplied images with responsive variants.`);
await import('./prepare-hero.mjs');
await import('./prepare-hair-lab.mjs');
await import('./prepare-candlelight-cover.mjs');
await import('./prepare-content-cover.mjs');
await import('./prepare-editorial-covers.mjs');
await import('./prepare-mentoring-assets.mjs');
