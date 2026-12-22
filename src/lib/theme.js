export function toggle() {
  const dark = document.documentElement.classList.toggle('dark')
  try { localStorage.dark = String(dark) } catch {}
}
