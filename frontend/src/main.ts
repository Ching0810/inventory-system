import { createApp } from 'vue'
import { VueQueryPlugin } from '@tanstack/vue-query'
// All of Element Plus's styles; its components are imported where used, so
// only those end up in the bundle.
import 'element-plus/dist/index.css'

import App from './App.vue'
import router from './router'
import { queryClient } from '@/query-client'

const app = createApp(App)

app.use(router)
app.use(VueQueryPlugin, { queryClient })

app.mount('#app')
