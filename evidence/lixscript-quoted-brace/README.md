# LixScript: quoted closing braces truncate inline text and discard later properties

## Reproduction

```lixscript
text note at 10, 20 { content: "Hello } world", fontSize: 24 }
```

Expected: text `Hello } world` at font size 24.

Actual: text `"Hello` at font size 16. The parser returns an empty errors array; MCP compilation and applying the scene patch succeed with the corrupted text.

The equivalent multiline block preserves both text and font size, providing a positive control:

```lixscript
text note at 10, 20 {
  content: "Hello } world"
  fontSize: 24
}
```

## Cause and verification

`packages/lixsketch/src/core/LixScriptParser.js:109` extracts inline blocks with `/\{([^}]*)\}/`, which stops at the first closing brace even inside quoted text.

Reproduced against the latest fetched upstream parser, blob `195899ae6ea98e3bca0c7ef07db48621d8015606`, with its upstream `SafeMarkup.js` dependency. Also verified through the local MCP compiler and scene-patch engine.

`node reproduce.mjs`: one positive control passes; two expected-behavior assertions fail. Details are in `results.txt`.

Issue and PR searches for LixScript with brace/curly/quoted/truncation terms found no exact match. Related closed reports #413 and #457 concern other parsing defects.

Suggested fix: locate property-block delimiters with quote/escape awareness; retain regression coverage for inline and multiline text containing braces.
