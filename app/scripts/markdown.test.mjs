// Renders SafeMarkdown with React's server renderer (no browser) and checks escaping.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { createRequire } from 'node:module'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const require = createRequire(import.meta.url);
const ts = require('typescript'); const React = require('react'); const { renderToStaticMarkup } = require('react-dom/server');
const src = fs.readFileSync(new URL('../components/copilot/safe-markdown.tsx', import.meta.url), 'utf8');
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020 } }).outputText;
const f = path.join(path.dirname(new URL(import.meta.url).pathname), `.md-${process.pid}.cjs`); fs.writeFileSync(f, js);
const { SafeMarkdown } = require(f); fs.unlinkSync(f);
const html = (t) => renderToStaticMarkup(React.createElement(SafeMarkdown, { text: t }));
test('bold and bullet lists render', () => {
  assert.equal(html('Top:\n* **Echo Media** (INV-1005): USD 3100\n- Blue Fox'), '<p>Top:</p><ul><li><strong>Echo Media</strong> (INV-1005): USD 3100</li><li>Blue Fox</li></ul>');
});
test('raw HTML and scripts are escaped, never rendered', () => {
  const h = html('<img src=x onerror=alert(1)> **<b>x</b>**\n* <script>alert(1)</script>');
  assert.ok(!h.includes('<img') && !h.includes('<script') && !h.includes('<b>'));
  assert.match(h, /&lt;img/); assert.match(h, /<strong>&lt;b&gt;x&lt;\/b&gt;<\/strong>/);
});
test('links, headings and other markdown stay plain text', () => {
  const h = html('# Title\n[click](javascript:alert(1))'); assert.ok(!/<a|<h1/.test(h)); assert.match(h, /\[click\]\(javascript:alert\(1\)\)/);
});
