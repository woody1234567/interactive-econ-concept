// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },
  $development: {
    experimental: {
      // Avoid the #app-manifest pre-transform error during Vite dev startup.
      // Keep the production manifest enabled for prerendered pages.
      appManifest: false
    }
  },
  modules: ['@nuxt/ui'],
  css: ['~/assets/css/main.css'],
  colorMode: {
    preference: 'system',
    fallback: 'light'
  },
  icon: {
    clientBundle: {
      scan: true
    }
  },
  app: {
    head: {
      title: '互動式經濟學原理 | Interactive Mankiw Economics',
      htmlAttrs: {
        lang: 'zh-Hant'
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: '參考 Mankiw《經濟學原理》打造的互動式經濟學教學平台，透過動態圖表與即時模擬深入理解核心概念。'
        }
      ]
    }
  },
  nitro: {
    prerender: {
      routes: ['/', '/chapters/1', '/chapters/2', '/chapters/3', '/chapters/4', '/chapters/5', '/chapters/6', '/chapters/7', '/chapters/8', '/chapters/9', '/chapters/10', '/chapters/11', '/chapters/12', '/chapters/13', '/chapters/14', '/chapters/15', '/chapters/16', '/chapters/17', '/chapters/18', '/chapters/19', '/chapters/20', '/chapters/21', '/chapters/22', '/chapters/23', '/chapters/24', '/chapters/25', '/chapters/26', '/chapters/27', '/chapters/28', '/chapters/29', '/chapters/30', '/chapters/31', '/chapters/32', '/chapters/33', '/chapters/34', '/chapters/35', '/chapters/36']
    },
    rollupConfig: {
      plugins: [
        {
          name: 'fix-nitro-windows-import-meta-url',
          generateBundle(_options: unknown, bundle: Record<string, { type: string; code?: string }>) {
            for (const chunk of Object.values(bundle)) {
              if (chunk.type === 'chunk' && typeof chunk.code === 'string' && chunk.code.includes('url:"file:///_entry.js"')) {
                chunk.code = chunk.code.replaceAll('url:"file:///_entry.js"', 'url:import.meta.url')
              }
            }
          }
        }
      ]
    }
  }
})
