# Web design portfolio

A 3D library. Four stained glass doors lead to separate pages, and each project is a large book that opens and flips its pages to the real website. Drag to look around the room, scroll to walk. No build step: `python3 -m http.server`, then open http://localhost:8000.

- `projects.js`: all the words, links, colors, stained glass and order, plus the form's inbox and endpoint. Start here.
- `img/`: project pictures, one for computers (`-d`) and one for phones (`-m`). They stand in until the live site on a book's pages has loaded. `-s` is a small copy of `-d` for the 3D book on phones; remake it (960x600) when `-d` changes. `still-m.webp` is the library as phones first see it, shown while the 3D is being built.
- `fonts/`: the lettering, kept here so it loads fast.
- `index.html`, `style.css`: frame and look. `site.js`: the pages (each has an address, like `#work` or `#shops`), navigation and form.
- `library.js`: the building, glass, light and camera. `books.js`: the portfolio books.
- `three.min.js`: three.js 0.160.0 (MIT, see `three-LICENSE.txt`).
- `supabase/functions/studio-inquiry`: emails each inquiry (Supabase project `urzzppzbcpusosxzmgsw`, secret `UPATED_RESEND_API_KEY`, spelled that way). If it fails, the form offers visitors
  the same message ready to send from their own email.

Live at https://studio.nicolehernandez.co through GitHub Pages (Settings > Pages > Deploy from a branch > main). `CNAME` holds the address.
