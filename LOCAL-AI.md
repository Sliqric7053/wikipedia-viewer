# Optional browser-native AI

Use the regular tools on any supported browser without AI. The optional card uses Chrome's built-in Prompt API (`LanguageModel`) only after a click. A supported browser can download its model at first use; inference stays on-device. It does not call an AI web service or generate sample output on unsupported devices. Normal searches still query Wikipedia. The app UI indicates unsupported or downloading states and never starts AI automatically.

Run `node --test local-ai.test.cjs test/*.cjs` for deterministic tests; adapter tests inject a model double and are not evidence of real inference.

This change targets the existing `gh-pages` source. The separate default branch, if any, is intentionally unchanged.
