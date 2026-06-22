import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';

function arraybufferPlugin() {
  return {
    name: 'vite-plugin-arraybuffer',
    transform(code: string, id: string) {
      if (id.endsWith('.bin')) {
        const buffer = fs.readFileSync(id);
        const base64 = buffer.toString('base64');
        return `
          const base64 = "${base64}";
          const binaryString = window.atob(base64);
          const len = binaryString.length;
          const bytes = new Uint8Array(len);
          for (let i = 0; i < len; i++) {
              bytes[i] = binaryString.charCodeAt(i);
          }
          export default bytes.buffer;
        `;
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), arraybufferPlugin()],
});
