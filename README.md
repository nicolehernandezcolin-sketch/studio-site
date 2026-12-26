# Web design portfolio

A 3D walk past five doors. Each opens the real website inside the page, and the walk ends at a door-shaped inquiry form. No build step: `python3 -m http.server`, then open http://localhost:8000.

- `projects.js`: project words, links, colors and order, plus the form's inbox and endpoint. Start here.
- `img/`: project pictures, one for computers (`-d`) and one for phones (`-m`). They stand in until the live site
  behind each door has loaded. `petals.webp` is the Samsara artwork.
- `index.html`, `style.css`: words and look. `site.js`: page content and form. `worlds.js`: the landscape around each door.
  `world.js`: the doors, the walk and the camera.
- `three.min.js`: three.js 0.160.0 (MIT, see `three-LICENSE.txt`).
- `supabase/functions/studio-inquiry`: emails each inquiry (Supabase project `urzzppzbcpusosxzmgsw`, secret `UPATED_RESEND_API_KEY`, spelled that way). If it fails, the form offers visitors
  the same message ready to send from their own email.

Live at https://studio.nicolehernandez.co through GitHub Pages (Settings > Pages > Deploy from a branch > main). `CNAME` holds the address.
