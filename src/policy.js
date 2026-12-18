export function eligibleDate(now, lastRemindedDate = null) {
  if (now.getHours() >= 6) return null;
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return date === lastRemindedDate ? null : date;
}
