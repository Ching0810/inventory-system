import { QueryCache, QueryClient } from '@tanstack/vue-query'
import { ElMessage } from 'element-plus'

declare module '@tanstack/vue-query' {
  interface Register {
    // What the user is told when a query fails, set by each query.
    queryMeta: { errorMessage?: string }
  }
}

export const queryClient = new QueryClient({
  // A failed query is logged and told to the user in one place, rather than
  // in each page. A cancelled query (replaced by a newer search) isn't an
  // error and never reaches here.
  queryCache: new QueryCache({
    onError: (error, query) => {
      console.error(error)
      if (query.meta?.errorMessage) ElMessage.error(query.meta.errorMessage)
    },
  }),
  defaultOptions: {
    queries: {
      // The backend's errors are a bad request or the backend being down:
      // retrying won't help, and would hold the error back for seconds.
      retry: false,
    },
  },
})
