// Writes one file per page (start.html, work.html, ...) so each has its own address and its own preview when it is sent.
// They are copies of index.html with a different title, description and picture. After changing index.html or the words in projects.js: node pages.js
const fs = require('fs'), site = 'https://studio.nicolehernandez.co/', V = 1; // V: raise it when the pictures in img/share change
const { PROJECTS, BUILDS } = new Function(fs.readFileSync(__dirname + '/projects.js', 'utf8') + ';return { PROJECTS, BUILDS }')();
const pages = [
  ['start', 'Start a project', "Write the first page. Tell me about your business and what you're dreaming up, and I'll read it myself and write back."],
  ['work', "Worlds I've built", 'Every book here opens into a real website. Pick one and step in.'],
  ['services', 'What I build', 'Five kinds of websites, each with a real one running inside.'],
  ['process', 'How it goes', 'From your first page to the day we open the doors, step by step.'],
  ...PROJECTS.map(p => [p.id, `${p.name}, ${p.kind[0].toLowerCase() + p.kind.slice(1)}`, p.text]),
  ...BUILDS.map(b => [b.id, b.name, b.text])
];
const esc = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), index = fs.readFileSync(__dirname + '/index.html', 'utf8');
for (const [id, title, text] of pages) {
  let html = index; const put = (re, to) => { if (!re.test(html)) throw Error('index.html has no ' + re); html = html.replace(re, (m, a, b) => a + esc(to) + b); };
  put(/(<title>)[^<]*(<)/, title + ', Nicole Hernandez web design');
  put(/(<meta name="description" content=")[^"]*(")/, text);
  put(/(<meta property="og:title" content=")[^"]*(")/, title);
  put(/(<meta property="og:description" content=")[^"]*(")/, text);
  put(/(<meta property="og:url" content=")[^"]*(")/, site + id);
  put(/(<meta property="og:image" content=")[^"]*(")/, `${site}img/share/${id}.jpg?v=${V}`);
  put(/(<link rel="canonical" href=")[^"]*(")/, site + id);
  fs.writeFileSync(`${__dirname}/${id}.html`, html.replace('<html lang="en">', '<html lang="en"><!-- made by pages.js from index.html: change that one -->'));
}
console.log(pages.map(p => '/' + p[0]).join('  '));
