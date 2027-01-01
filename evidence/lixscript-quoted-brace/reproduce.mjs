import assert from 'node:assert/strict';
import test from 'node:test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Run from the root of a checkout of elixpo/sketch.elixpo.
const load = path => import(pathToFileURL(resolve(process.cwd(), path)).href);
const { parseLixScript } = await load('packages/lixsketch/src/core/LixScriptParser.js');
const { compileLixScript } = await load('packages/lixsketch/src/mcp/lixscript.js');
const { applyScenePatch, createEmptyScene } = await load('packages/lixsketch/src/mcp/scene.js');
const inline = 'text note at 10, 20 { content: "Hello } world", fontSize: 24 }';
const multiline = 'text note at 10, 20 {\ncontent: "Hello } world"\nfontSize: 24\n}';

test('positive control: multiline quoted brace', () => {
    const parsed = parseLixScript(multiline);
    assert.deepEqual(parsed.errors, []);
    assert.deepEqual(parsed.shapes[0].props, { content: 'Hello } world', fontSize: 24 });
});
test('inline quoted brace preserves text and following properties', () => {
    const parsed = parseLixScript(inline);
    assert.deepEqual(parsed.errors, []);
    assert.deepEqual(parsed.shapes[0].props, { content: 'Hello } world', fontSize: 24 });
});
test('MCP scene patch preserves text and font size', () => {
    const result = applyScenePatch(createEmptyScene(), compileLixScript(inline).operations);
    const shape = result.scene.shapes.find(shape => shape.type === 'text');
    assert.equal(shape.mcpText, 'Hello } world');
    assert.equal(shape.mcpFontSize, 24);
});
