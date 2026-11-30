import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeFilename } from '../src/filename.js';
import { exportFilename } from '../src/summary_export.js';

test('matches the local filerenamer default-mode examples', () => {
  const examples = [
    ['my file.txt', 'my-file.txt'],
    ['my file: name.txt', 'my-file_-name.txt'],
    ['a\uff1ab\uff0cc.txt', 'a_b-c.txt'],
    ['a  --b__::c.txt', 'a-b_c.txt'],
    ['a\u201cb\u201d\u2018c\u2019d\'e.txt', 'a_b_c_d_e.txt'],
    ['safe-name_file.tar.gz', 'safe-name_file.tar.gz'],
    ['caf\u00e9 \u6771\u4eac.txt', 'caf\u00e9-\u6771\u4eac.txt'],
    ['my\u00a0file\u3000name.txt', 'my-file-name.txt'],
    ['my\tfile\nname.txt', 'my_file_name.txt'],
    ['my\u0085file.txt', 'my-file.txt'],
    ['name...', 'name'],
    ['...', 'File'],
  ];
  for (const [original, expected] of examples) {
    assert.equal(sanitizeFilename(original), expected, original);
    assert.equal(sanitizeFilename(expected), expected);
  }
});

test('matches punctuation, control-character, and Windows device-name rules', () => {
  for (const character of ':;?<>|"\'*/\\\uff1a\uff1b\uff1f\uff1c\uff1e\uff5c\u201c\u201d\u2018\u2019\uff0a\uff0f\uff3c') {
    assert.equal(sanitizeFilename(`my${character}file.txt`), 'my_file.txt');
  }
  for (let code = 0; code < 32; code++) {
    assert.equal(sanitizeFilename(`my${String.fromCharCode(code)}file.txt`), 'my_file.txt');
  }
  for (const name of ['CON', 'PRN', 'AUX', 'NUL', 'COM1', 'LPT9', 'COM\u00b9', 'LPT\u00b2', 'COM\u00b3']) {
    assert.equal(sanitizeFilename(`${name}.txt`), `_${name}.txt`);
  }
  assert.equal(sanitizeFilename('con.txt'), '_con.txt');
  assert.equal(sanitizeFilename('COM10.txt'), 'COM10.txt');
});

test('both exports have no spaces or repeated separators and keep their settings suffix', () => {
  const summary = { title: 'A  title, with: \u201cquotes\u201d / unsafe?', model: 'gpt-6-sol', reasoning: 'max' };
  const pdf = exportFilename(summary, 'pdf');
  const md = exportFilename(summary, 'md');
  assert.equal(pdf, 'A-title-with_-_quotes_-_-unsafe_gpt-6-sol-max.pdf');
  assert.equal(md, pdf.replace(/\.pdf$/, '.md'));
  assert.doesNotMatch(pdf, /\s|[<>:"/\\|?*]|--|__/);
  assert.match(pdf, /_gpt-6-sol-max\.pdf$/);
});
