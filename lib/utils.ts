export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  // 直接从字符串解析，避免 new Date() 的时区歧义导致 hydration 不匹配
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[1]}-${match[2]}-${match[3]}`;
  }
  // fallback
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
