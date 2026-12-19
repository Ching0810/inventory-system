import { onScopeDispose, type Ref, shallowRef, watch } from 'vue'

/**
 * A value that follows `source` only once it has stopped changing for
 * `delay` ms: each change restarts the wait.
 */
export function useDebouncedState<T>(source: () => T, delay: number): Readonly<Ref<T>> {
  const debounced = shallowRef(source())
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  watch(source, (value) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => (debounced.value = value), delay)
  })
  onScopeDispose(() => clearTimeout(timeoutId))

  return debounced
}
