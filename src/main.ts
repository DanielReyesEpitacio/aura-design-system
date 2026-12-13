import { createApp } from 'vue'
import './styles/fonts.css'
import { createAura } from './lib'
import App from './App.vue'
import { router } from './docs/router'
import { exampleThemes } from './docs/themes'

const aura = createAura({
  theme: {
    defaultTheme: 'system',
    themes: exampleThemes,
  },
})

createApp(App).use(aura).use(router).mount('#app')
