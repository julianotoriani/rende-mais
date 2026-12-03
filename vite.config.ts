import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Caminhos relativos: o mesmo build funciona no GitHub Pages (/rende-mais/)
  // e na raiz de um container nginx.
  base: './',
  plugins: [react()],
})
