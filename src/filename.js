// Port of the local filerenamer application's default sanitize_filename rules.
// Source: C:/q/arc/projects/filerenamer/filerenamer.py, checked 2026-11-30.
const underscoreCharacters = new Set(':;?<>|"\'*/\\' +
  '\uff1a\uff1b\uff1f\uff1c\uff1e\uff5c\u201c\u201d\u2018\u2019\uff0a\uff0f\uff3c');
const reservedName = /^(?:CON|PRN|AUX|NUL|COM[1-9\u00b9\u00b2\u00b3]|LPT[1-9\u00b9\u00b2\u00b3])(?:\.|$)/i;

export function sanitizeFilename(value) {
  let name = Array.from(String(value), (character) => {
    if (character.codePointAt(0) < 32 || underscoreCharacters.has(character)) return '_';
    // Unicode White_Space matches Python isspace() after C0 controls above.
    if (character === ',' || character === '\uff0c' || /\p{White_Space}/u.test(character)) return '-';
    return character;
  }).join('').replace(/_+/g, '_').replace(/-+/g, '-').replace(/[ .]+$/, '');
  name = name || 'File';
  if (reservedName.test(name)) name = '_' + name;
  return name;
}
