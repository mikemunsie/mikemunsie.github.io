# Munstrocity

Michael Munsie’s blog. The homepage is a searchable archive of code and projects, newest first. Photography lives at [Munstrography](https://munstrography.com).

## Development
Use the Node version in `.nvmrc`.

```bash
pnpm install
pnpm dev
```

`pnpm check` checks Svelte and TypeScript. `pnpm build` prerenders the site into `build/`; `pnpm preview` serves that build locally.

## GitHub Pages
This site deploys to [`mikemunsie.github.io`](https://mikemunsie.github.io) (root base path). `pnpm build:gh-pages` (same as `pnpm build`) writes static output to `build/`, including `.nojekyll` and a `404.html` fallback.

## Posts
Add a dated Svelte file under `src/blog/code/` or `src/blog/projects/`, following the existing `YYYY-MM-DD-title.svelte` convention. The filename determines the permalink, so keep published filenames stable. The article index is generated from these files.
