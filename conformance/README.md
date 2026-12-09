# Conformance vectors

`vectors.json` is the shared test table of [vimkit](https://github.com/Website-Psychiatrist/vimkit),
the same keymap and cases every vimkit implementation runs. `src/conformance.test.tsx` runs every
case through the real `VimKeys` with user-event.

Pinned source: vimkit commit `3668ebc991824c518827383a1caeb3a8b97613bd` (`vectors/vectors.json`).

To update, give the new commit explicitly (the script refuses to run without one), then change the
pin above:

```sh
pnpm sync:vectors <full vimkit commit>
```

Do not edit `vectors.json` here. A case that fails is a bug in this library or in the vectors; report
it to vimkit.
