# @uwckit/website

## 0.0.6

### Patch Changes

- 943a7b3: uwc-editor: replace the single (icon-less) heading button with dedicated H2 and H3 toggles using Bootstrap `type-h2`/`type-h3` icons (H1 removed), add table support (row/column insert picker plus a contextual add/remove row & column and delete-table bar), and fix shadow-DOM caret handling — `document.getSelection()` retargets a shadow contenteditable caret in Blink, so link, image, and table insertion now read the selection via `ShadowRoot.getSelection()` and no longer fail.
- Updated dependencies [3120def]
- Updated dependencies [943a7b3]
  - @uwckit/components@0.2.0
  - @uwckit/layouts@0.2.0

## 0.0.5

### Patch Changes

- efbf8d5: Fixed color theme
- Updated dependencies [efbf8d5]
  - @uwckit/components@0.1.22
  - @uwckit/layouts@0.1.22

## 0.0.4

### Patch Changes

- f68f0e8: Added darkmode support
- 785e283: Releasing a patch veresion
- Updated dependencies [f68f0e8]
- Updated dependencies [785e283]
  - @uwckit/components@0.1.21
  - @uwckit/layouts@0.1.21

## 0.0.3

### Patch Changes

- 34e6c28: Added all variants of datepicker examples
- Updated dependencies [34e6c28]
  - @uwckit/components@0.1.20
  - @uwckit/layouts@0.1.20

## 0.0.2

### Patch Changes

- 374cf8a: Updated uwc-icon to support raw svg registration
- b2a349f: Added new components
- Updated dependencies [374cf8a]
- Updated dependencies [b2a349f]
  - @uwckit/components@0.1.19
  - @uwckit/layouts@0.1.19
