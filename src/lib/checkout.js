/** Sends only ids/options/qty; the server looks up prices itself. */
export async function startCheckout(lines) {
  const res = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: lines.map(({ id, color, size, qty }) => ({ id, color, size, qty })) }),
  })
  let data = {}
  try {
    data = await res.json()
  } catch {
    /* non-JSON error page */
  }
  if (!res.ok || !data.url) throw new Error(data.error || `Checkout failed (${res.status})`)
  window.location.assign(data.url)
}
