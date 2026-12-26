import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Rutas relativas: la página funciona igual en la raíz de un dominio o en una subcarpeta (GitHub Pages)
  base: './',
  plugins: [react()],
})
