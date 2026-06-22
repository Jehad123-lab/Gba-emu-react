# 🎮 React GBA Emulator (Swiss Design)

Welcome to our highly refined and minimal GBA emulator designed with Swiss design principles in mind! It’s powered by WebAssembly and React rendering techniques.

## 📂 Directory Tree

* `src/` - All source code
  * `components/` - Cleanly separated modular system
    * `Core/` - Single atom components (e.g., `GameBtn.tsx` for D-pad/Action interaction).
    * `Package/` - Formed sections (e.g., `DPad.tsx`, `ActionButtons.tsx`, `GameControls.tsx`).
  * `emulator/` - Core GBA engine ported natively into JS.
  * `theme/` - Swiss styling system mapped directly. (`Tokens.ts`).
  * `App.tsx` - App composition. Emphasizes minimalism & high contrast.
* `importmap.js` - External dependency tree loader (loads from esm.sh).

## ✨ TLDR ELI10 Explanation

1. **Upload your Game**: It looks for `.gba` or `.zip`.
2. **Play it**: The engine parses the bits like a tiny virtual console!
3. **Controls**: Use on-screen touch D-Pads on mobile, or Keyboard on Desktop.
4. **Swiss Touch**: Every padding, color, corner radius, and space adheres to strict multiplicative grids resulting in extreme visual premium elegance.
