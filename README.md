# Web design portfolio

A 3D walk through five websites, ending in an inquiry form. No build step: `python3 -m http.server`, then open http://localhost:8000.

- `projects.js`: project words, links, colors and order, plus the form's inbox and endpoint. Start here.
- `img/`: project pictures, one for computers (`-d`) and one for phones (`-m`).
- `index.html`, `style.css`: words and look. `site.js`: page content and form. `world.js`: the 3D rooms.
- `three.min.js`: three.js 0.160.0 (MIT, see `three-LICENSE.txt`).
- `supabase/functions/studio-inquiry`: emails each inquiry. Until it is deployed, the form offers visitors
  the same message ready to send from their own email.

Live at https://studio.nicolehernandez.co through GitHub Pages (Settings > Pages > Deploy from a branch > main). `CNAME` holds the address.
