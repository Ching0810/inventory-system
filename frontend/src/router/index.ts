import { createRouter, createWebHistory } from 'vue-router'

// Each page is loaded on its first visit: the app's first download is only
// the shell, and neither page waits for the other's code.
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/products' },
    { path: '/products', component: () => import('@/views/ProductsView.vue') },
    { path: '/stock-transactions', component: () => import('@/views/StockTransactionsView.vue') },
  ],
})

export default router
