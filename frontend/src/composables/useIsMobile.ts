import { onScopeDispose, ref } from 'vue'

// The same breakpoint as App.vue's @media (max-width: 767px).
const MOBILE_QUERY = '(max-width: 767px)'

/** Whether the screen is phone-sized, kept up to date as the window resizes or rotates. */
export function useIsMobile() {
  const media = window.matchMedia(MOBILE_QUERY)
  const isMobile = ref(media.matches)
  const update = (event: MediaQueryListEvent) => (isMobile.value = event.matches)
  media.addEventListener('change', update)
  onScopeDispose(() => media.removeEventListener('change', update))
  return isMobile
}
