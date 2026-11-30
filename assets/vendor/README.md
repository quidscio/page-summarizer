# PDF export dependencies

The extension bundles these assets locally and loads them only when PDF export is requested. Exporting does not contact a PDF service or fetch remote fonts or images.

- pdfmake 0.3.15: [project](https://github.com/bpampuch/pdfmake), [browser setup](https://pdfmake.github.io/docs/0.3/getting-started/client-side/), [Blob output API](https://pdfmake.github.io/docs/0.3/getting-started/client-side/methods/).
- `pdfmake.min.js` and `vfs_fonts.js` were downloaded from the version-pinned distribution linked in the official browser setup documentation: `https://cdn.jsdelivr.net/npm/pdfmake@0.3.15/build/`.
- Both files were compared byte-for-byte by SHA-256 with the corresponding files extracted from [the published npm package](https://registry.npmjs.org/pdfmake/-/pdfmake-0.3.15.tgz). The archive's SHA-512 integrity matched its [registry metadata](https://registry.npmjs.org/pdfmake/0.3.15), checked November 30, 2026.
- pdfmake's MIT license is preserved in `pdfmake-LICENSE.txt`. The bundled default Roboto font license is preserved in `Roboto-LICENSE.txt`, obtained from [the Roboto project's license](https://github.com/googlefonts/roboto/blob/main/LICENSE).

Verified distribution integrity:

```text
pdfmake-0.3.15.tgz
sha512-szzvtHyDEf8N/ZSPKy2t41fCiGnZgwaFXdZqAl6MhBj3O5l36/MDEq4GJRjIojdvgC2ICb3lrSO5LDDhuf3njg==

pdfmake.min.js SHA-256
A3453ACC05B244D2A9264D1231ABF7E53F869C56A834553046BE56A514A7E0F6

vfs_fonts.js SHA-256
F3DB5AC36CE8C9A6A3F55D5D00C2A0E21A3D7698DB149DFF22F4E670FFCFD5C4
```

Downloads use the [Chrome downloads API](https://developer.chrome.com/docs/extensions/reference/api/downloads), with a bare filename relative to the default Downloads directory, `saveAs: false`, and `conflictAction: 'uniquify'`. The manifest's `downloads` permission enables this behavior.
