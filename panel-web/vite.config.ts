import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // Permite abrir el panel desde un enlace de Dev Tunnels (*.devtunnels.ms).
    allowedHosts: ['.devtunnels.ms'],
    // Reenvia /api al backend local; asi el panel funciona igual desde el tunel.
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        // El navegador envia "Origin: https://...devtunnels.ms"; el backend lo
        // rechazaria por CORS. Como la peticion llega por el proxy (mismo origen
        // para el navegador), se quita esa cabecera antes de reenviarla.
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'))
        },
      },
    },
  },
})
