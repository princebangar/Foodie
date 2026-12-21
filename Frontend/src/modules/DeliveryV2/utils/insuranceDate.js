/** "DD/MM/YYYY" -> "YYYY-MM-DD", or "" when it is not a real date. */
export const expiryToIso = (value) => {
  const m = String(value || "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!m) return ""
  const [, dd, mm, yyyy] = m
  const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd))
  return d.getDate() === Number(dd) && d.getMonth() === Number(mm) - 1 ? `${yyyy}-${mm}-${dd}` : ""
}
