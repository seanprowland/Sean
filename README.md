# Sean Rowland — Personal Website

A simple static personal site. No build step — plain HTML/CSS.

## Local preview

Just open `index.html` in a browser, or run a tiny static server:

```sh
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy

Hosted on [Netlify](https://www.netlify.com/). Every push to `main` triggers
an automatic deploy.

## Structure

- `index.html` — the landing page
- `styles.css` — styles (light + dark, responsive)
- `netlify.toml` — Netlify config
