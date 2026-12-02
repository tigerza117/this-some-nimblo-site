# Nimblo site

Landing page for Nimblo, built with Vite, React and react-three-fiber. The hero is an interactive light-through-a-prism scene adapted from the [pmndrs/examples `nextjs-prism`](https://github.com/pmndrs/examples/tree/main/examples/nextjs-prism) example by Paul Henschel.

## Develop

```sh
npm install
npm run dev       # local dev server
npm run build     # type-check and build the static site into dist/
npm run preview   # serve the production build
```

`dist/` is a fully static site with relative asset paths, so it can be served from any static host or sub-path. It must be served over HTTP; opening `dist/index.html` from the file system will not load the module scripts.

## Licenses

- The 3D wordmark font in `src/scene/fonts/Inter_Bold.json` is generated from Inter (SIL Open Font License 1.1).
- The lens flare textures in `src/scene/textures/lensflare/` come from the original example and are licensed CC BY-NC-SA 3.0 (non-commercial). See `LICENSE.txt` in that folder. Replace them before any commercial use.

## Remotes

- `origin`: main repository
- `mirror`: pushes to every mirror at once with `git push mirror`:
  - GitHub: `tigerza117/this-some-nimblo-site`
  - GitLab: `tigerza117/my-awesome-site-public`
  - GitLab: `tigerza117/my-awesome-site-private`
