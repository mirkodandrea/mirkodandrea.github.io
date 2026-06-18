# mirkodandrea.github.io

Single-page CV/portfolio for Mirko D'Andrea, built with plain HTML/CSS/JS and optimized for GitHub Pages.

## Development

Open `index.html` in a browser or use any static server (e.g. `python3 -m http.server`) to preview changes locally. Update `styles.css` and `script.js` as needed.

## Deployment (GitHub Pages)

This repository ships with `.github/workflows/deploy.yml`, which publishes the contents of the repository root to GitHub Pages:

1. Push to `master` (or trigger the workflow manually).
2. The workflow checks out the repo, uploads the static assets, and deploys them via `actions/deploy-pages`.
3. Enable GitHub Pages in repo settings → Pages, selecting “GitHub Actions” as the source if it is not already active.

Once the workflow finishes, the site is available at `https://<username>.github.io/` (or the custom domain you configure).
