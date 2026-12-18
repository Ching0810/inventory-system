import { MutationCache, QueryCache, QueryClient } from '@tanstack/vue-query'
import { ElMessage } from 'element-plus'

/** What the user is told when a call fails: fixed, or by the error, e.g. its status. */
type ErrorMessage = string | ((error: Error) => string)

declare module '@tanstack/vue-query' {
  interface Register {
    queryMeta: { errorMessage?: ErrorMessage }
    mutationMeta: { errorMessage?: ErrorMessage }
  }
}

const reportError = (error: Error, errorMessage?: ErrorMessage) => {
  console.error(error)
  if (!errorMessage) return
  ElMessage.error(typeof errorMessage === 'function' ? errorMessage(error) : errorMessage)
}

export const queryClient = new QueryClient({
  // A failed call is logged and told to the user in one place, rather than
  // in each page. A cancelled query (replaced by a newer search) isn't an
  // error and never reaches here.
  queryCache: new QueryCache({
    onError: (error, query) => reportError(error, query.meta?.errorMessage),
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) =>
      reportError(error, mutation.meta?.errorMessage),
  }),
  defaultOptions: {
    queries: {
      // The backend's errors are a bad request or the backend being down:
      // retrying won't help, and would hold the error back for seconds.
      retry: false,
    },
  },
})
