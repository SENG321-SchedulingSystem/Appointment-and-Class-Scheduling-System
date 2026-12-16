// Same rule as the backend (backend/src/validation/validators.js): one "@",
// no whitespace, and a dot inside the domain part. Written without a regex so
// it runs in linear time (no catastrophic backtracking).
export function isValidEmail(value) {
  if (typeof value !== 'string' || /\s/.test(value)) return false
  const at = value.indexOf('@')
  if (at < 1 || at !== value.lastIndexOf('@')) return false
  const domain = value.slice(at + 1)
  return domain.slice(1, -1).includes('.')
}
