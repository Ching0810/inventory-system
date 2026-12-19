/**
 * A movement's time in the browser's time zone, as date and time apart
 * (2026/12/19 and 14:03:05), so a narrow screen can put them on two lines.
 */
export const formatTransactionTime = (iso: string) => {
  const at = new Date(iso)
  return {
    date: at.toLocaleDateString('zh-TW'),
    time: at.toLocaleTimeString('zh-TW', { hour12: false }),
  }
}
