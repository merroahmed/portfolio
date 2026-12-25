// Gives every page its own index.html, so links and refreshes work on any static host.
import fs from 'node:fs';
const src = fs.readFileSync('src/data/projects.js', 'utf8');
const slugs = [...src.matchAll(/slug: '([^']+)'.*?name: '([^']+)'/g)].map((m) => [`work/${m[1]}`, m[2]]);
const pages = [['work', 'Work'], ['about', 'About'], ['experiments', 'Creative experiments'], ['toolbox', 'Toolbox'], ['contact', 'Contact'], ...slugs];
const html = fs.readFileSync('dist/index.html', 'utf8');
for (const [path, name] of pages) {
  fs.mkdirSync(`dist/${path}`, { recursive: true });
  fs.writeFileSync(`dist/${path}/index.html`, html.replace(/<title>.*?<\/title>/, `<title>${name} — Mariam Adel</title>`));
}
fs.writeFileSync('dist/404.html', html);
fs.writeFileSync('dist/.nojekyll', '');
console.log(`${pages.length} pages written`);
