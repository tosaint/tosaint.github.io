# tosaint.com

Landing page for tosaint 余致賢. One hand-written HTML file, no build step.

- `index.html` — the page (styles and the theme toggle are inline)
- `favicon.svg`, `og.png` — browser tab icon and link-preview image
- `linkage/index.html` — 四連桿放樣 Four-Bar Layout at [/linkage/](https://tosaint.com/linkage/), one self-contained page (simulator, MotionGen import including one-motor multi-link designs, A4 PDF/SVG parts)
- `book/` — 書櫃 Bookshelf at [/book/](https://tosaint.com/book/): `book/index.html` is the cover grid, `book/books.js` holds every book's title, author, year and progress (edit only this file when a chapter is done), and each book is its own folder (`made-in-germany/`, `woodwork-joints/`, `how-it-works/`, `useful-inventions/`, `hero-pneumatics/`)
- The portfolio lives in its own repository and is served at [/portfolio/](https://tosaint.com/portfolio/)

To change the "Now" line, edit the `.now` cell near the bottom of `index.html`.

The custom domain is set by the `CNAME` file; DNS for tosaint.com lives in Cloudflare (four A records to GitHub Pages and `www` as a CNAME to `tosaint.github.io`, all DNS only).
