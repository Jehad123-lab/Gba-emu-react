# LLM Instructions 🤖

## Context Info

This project executes a GBA emulation runtime written heavily in JS translating WASM routines.

## Code File Paths List
- `/src/App.tsx`
- `/src/components/Core/GameBtn.tsx`
- `/src/components/Package/DPad.tsx`
- `/src/components/Package/ActionButtons.tsx`
- `/src/components/Package/GameControls.tsx`
- `/src/theme/Tokens.ts`
- `/importmap.js`

## ELI10 TLDR Instruction Guide
- **Code Rules**: Avoid external styling libraries (No tailwind), maintain strict design constraints using pure inline styles with standard tokens!
- **Modularity**: Components must live in `Core` -> `Package` -> `Section` architecture.
- **Interactivity**: Use Framer Motion exclusively for UX transitions. Use state for UI logic.
