# Fonts bundled with the EPUB function

`export-epub.js` embeds these files instead of Google's copies of the same
family, because Google Fonts only serves static TrueType files at the
default value of each custom axis.

| File | Source | Settings |
| --- | --- | --- |
| `ShantellSans-Informal-400.ttf` | `ShantellSans[BNCE,INFM,SPAC,wght].ttf` | wght 400, INFM 55, BNCE 0, SPAC 0 |
| `ShantellSans-Informal-700.ttf` | `ShantellSans[BNCE,INFM,SPAC,wght].ttf` | wght 700, INFM 55, BNCE 0, SPAC 0 |
| `ShantellSans-Informal-400i.ttf` | `ShantellSans-Italic[BNCE,INFM,SPAC,wght].ttf` | wght 400, INFM 55, BNCE 0, SPAC 0 |

Why: the Sketchbook theme sets `font-variation-settings: 'INFM' 55` for its
handwritten look. E-readers can't apply that to a static font, and Google's
static files have INFM 0, the formal design.

The sources are the variable fonts in google/fonts (`ofl/shantellsans`). The
files were made with fontTools (`varLib.instancer`, then `pyftsubset` to Latin,
Latin Extended, punctuation, arrows and math symbols):

```sh
fonttools varLib.instancer 'ShantellSans[BNCE,INFM,SPAC,wght].ttf' wght=400 INFM=55 BNCE=0 SPAC=0 -o r400.ttf
pyftsubset r400.ttf --unicodes='U+0000-00FF,U+0100-024F,U+2000-206F,U+2190-21FF,U+2200-22FF,…' \
  --layout-features='*' --output-file=ShantellSans-Informal-400.ttf
```

Shantell Sans is © 2022 The Shantell Sans Project Authors and licensed under
the SIL Open Font License 1.1 (see `OFL.txt`). It has no Reserved Font Name.

Keep this folder identical to `/api/_fonts` at the repo root.
