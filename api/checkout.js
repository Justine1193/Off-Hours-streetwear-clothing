import Stripe from 'stripe'
import products from '../src/data/products.json' with { type: 'json' }

const MAX_LINES = 20
const MAX_QTY = 10

/**
 * POST /api/checkout  { items: [{ id, color, size, qty }] }  ->  { url }
 * Creates a Stripe Checkout Session in TEST MODE. Prices come from products.json,
 * never from the browser. Refuses to run with anything but a test key.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const key = process.env.STRIPE_SECRET_KEY || ''
  if (!key) return res.status(503).json({ error: 'Checkout is not configured yet: STRIPE_SECRET_KEY is missing.' })
  if (!key.startsWith('sk_test_')) {
    return res.status(503).json({ error: 'This demo only runs with a Stripe test key (sk_test_…).' })
  }

  const items = req.body?.items
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_LINES) {
    return res.status(400).json({ error: 'Your bag is empty or too large.' })
  }

  const line_items = []
  for (const item of items) {
    const p = products.find((x) => x.id === item?.id)
    const qty = Number(item?.qty)
    if (!p) return res.status(400).json({ error: 'A product in your bag no longer exists.' })
    if (!p.colors.some((c) => c.name === item.color)) {
      return res.status(400).json({ error: `Unknown colour for ${p.name}.` })
    }
    if (!p.sizes.includes(item.size) || p.soldOut.includes(item.size)) {
      return res.status(400).json({ error: `${p.name} in ${item.size} is not available.` })
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      return res.status(400).json({ error: 'Invalid quantity.' })
    }

    line_items.push({
      quantity: qty,
      price_data: {
        currency: 'usd',
        unit_amount: p.price,
        product_data: {
          name: `${p.name} — ${item.color} / ${item.size}`,
          description: 'Off Hours demo store. Test mode, nothing ships.',
        },
      },
    })
  }

  const origin = siteOrigin(req)
  const stripe = new Stripe(key)

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items,
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cancel`,
      custom_text: {
        submit: { message: 'Demo store in Stripe test mode. No real charge, nothing ships.' },
      },
    })
    return res.status(200).json({ url: session.url })
  } catch (err) {
    console.error('[checkout]', err?.message)
    return res.status(502).json({ error: 'Stripe could not start checkout. Try again in a moment.' })
  }
}

function siteOrigin(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, '')
  const host = req.headers['x-forwarded-host'] || req.headers.host
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host || '')
  const proto = req.headers['x-forwarded-proto'] || (local ? 'http' : 'https')
  return `${proto}://${host}`
}
