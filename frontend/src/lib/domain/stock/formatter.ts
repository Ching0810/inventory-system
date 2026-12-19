/** A movement's time, in the browser's time zone: 2026/12/19 14:03:05. */
export const formatTransactionTime = (iso: string) =>
  new Date(iso).toLocaleString('zh-TW', { hour12: false })
