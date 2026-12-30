# Web design portfolio

A 3D library. Four stained glass doors lead to separate pages, and each project is a large book that opens and flips its pages to the real website. Drag to look around the room, scroll to walk. No build step: `python3 -m http.server`, then open http://localhost:8000 (there, reload a page as `/start.html`; the live site also takes `/start`).

- `projects.js`: all the words, links, colors, stained glass and order, plus the form's inbox and endpoint. Start here.
- `img/`: project pictures, one for computers (`-d`) and one for phones (`-m`). They stand in until the live site on a book's pages has loaded. `-s` is a small copy of `-d` for the 3D book on phones; remake it (960x600) when `-d` changes. `still-m.webp` is the library as phones first see it, shown while the 3D is being built.
- `fonts/`: the lettering, kept here so it loads fast.
- `index.html`, `style.css`: frame and look. `site.js`: the pages (each has an address, like `/work` or `/shops`), navigation and form.
- `pages.js`: makes `start.html`, `work.html` and the rest, so every page can be sent by itself with its own preview. After changing `index.html` or `projects.js`, run `node pages.js`. Don't edit the made files. Preview pictures (1200x630) are in `img/share/`.
- `library.js`: the building, glass, light and camera. `books.js`: the portfolio books.
- `three.min.js`: three.js 0.160.0 (MIT, see `three-LICENSE.txt`).
- `supabase/functions/studio-inquiry`: emails each inquiry (Supabase project `urzzppzbcpusosxzmgsw`, secret `UPATED_RESEND_API_KEY`, spelled that way). If it fails, the form offers visitors
  the same message ready to send from their own email.

Live at https://studio.nicolehernandez.co through GitHub Pages (Settings > Pages > Deploy from a branch > main). `CNAME` holds the address.

`book.html` is the discovery call calendar (`/book`). It isn't in the menu; it's sent by link. Times come from `supabase/functions/discovery-call` (same Supabase project and Resend key). Hours, call length, notice and days off are in the table `call_settings`; bookings are in `calls`. `supabase/google-calendar.gs` runs in Nicole's Google account: it hides busy times and gives each call a Meet link. Its web app address goes in `call_settings.calendar_url`; keep it private.
