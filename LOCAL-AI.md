# Optional browser-native AI

Use the regular tools on any supported browser without AI. The optional card uses Chrome's built-in Prompt API (`LanguageModel`) only after explicit opt-in. The page never calls native availability on load or when you enter app data. **Check local AI** is a separate choice because Chrome may prepare or download its model during a capability check. Inference requires a second click and stays on-device. It does not call an AI web service or generate sample output on unsupported devices. Normal searches still query Wikipedia. The app UI indicates unsupported or downloading states and never starts AI automatically.

Run `node --test local-ai.test.cjs test/*.cjs` for deterministic tests; adapter tests inject a model double and are not evidence of real inference.

This change targets the existing `gh-pages` source. The separate default branch, if any, is intentionally unchanged.
