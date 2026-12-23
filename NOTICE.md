# Third-party code

- `src/browser/` and `src/vendor/` are copied from DeepSeek Harness
  (`@deepseek-ai/dsh-client-ui-workspace`, `dsh-util-workspace-path`,
  `dsh-util-values`, `dsh-api-workspace-controller`), version 0.3.0-rc.2 (unchanged through 0.3.0-rc.5),
  Copyright (c) 2026 DeepSeek, MIT License. Our changes are marked `[enhancer]`.
  The untouched original is kept in `upstream/` so updates can be compared.
- The way the plugin swaps the sidebar component while leaving DSH's own
  package running follows GarinZ/dsh-sidebar-view (MIT).
- `clsx` (MIT) is bundled into `client.js`.
