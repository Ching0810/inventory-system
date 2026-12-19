import { VueQueryPlugin } from '@tanstack/vue-query'
import { ElMessage } from 'element-plus'
import { createApp } from 'vue'
// All of Element Plus's styles; its components are imported where used, so
// only those end up in the bundle.
import 'element-plus/dist/index.css'

import App from '@/App.vue'
import { queryClient } from '@/lib/core/query-client'
import router from '@/router'

const app = createApp(App)

// An error no code expected, in rendering or a handler, would otherwise only
// reach the console, leaving the user with a page that silently stopped
// working. Failed API calls are reported in lib/core/query-client instead.
app.config.errorHandler = (error) => {
  console.error(error)
  ElMessage.error('發生未預期的錯誤，請重新整理頁面')
}

app.use(router)
app.use(VueQueryPlugin, { queryClient })

app.mount('#app')
