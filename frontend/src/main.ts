import { VueQueryPlugin } from '@tanstack/vue-query'
import { createApp } from 'vue'
// All of Element Plus's styles; its components are imported where used, so
// only those end up in the bundle.
import 'element-plus/dist/index.css'

import App from '@/App.vue'
import { queryClient } from '@/lib/core/query-client'
import router from '@/router'

const app = createApp(App)

app.use(router)
app.use(VueQueryPlugin, { queryClient })

app.mount('#app')
