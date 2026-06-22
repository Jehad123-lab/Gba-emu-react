# BUG REPORT 🐞

### 🚨 Critical

### ⚠️ Warning

### 💡 Suggestion
- **[2026-06-22 13:28]**: The `react-gbajs` internals were causing lint errors due to older `window.` mappings, recommend strict refactoring of all global properties within the emulator scope in the future.
- **[2026-06-22 13:28]**: Consider mapping `.sav` state saving to localstorage persistently without causing memory blobs to expand drastically.
