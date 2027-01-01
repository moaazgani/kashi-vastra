import { env } from '../config/env.js'
import type { OrderResponse } from '../types/order.js'

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

async function sendAdminEmail(
  subject: string,
  textContent: string,
  htmlContent: string,
): Promise<void> {
  const { brevoApiKey, brevoSenderEmail, adminNotifyEmail } = env
  if (!brevoApiKey || !brevoSenderEmail || !adminNotifyEmail) {
    throw new Error(
      'Order notification email is not configured. Set BREVO_API_KEY, BREVO_SENDER_EMAIL, and ADMIN_NOTIFY_EMAIL.',
    )
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'api-key': brevoApiKey,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      sender: { email: brevoSenderEmail, name: 'Kashi Vastra' },
      to: [{ email: adminNotifyEmail }],
      subject,
      textContent,
      htmlContent,
    }),
    signal: AbortSignal.timeout(10_000),
  })

  if (!response.ok) {
    throw new Error(`Brevo rejected the order notification (${response.status}).`)
  }
}

export async function sendNewOrderNotification(
  order: OrderResponse,
): Promise<void> {
  const itemRows = order.items
    .map(
      (item) =>
        `<li>${escapeHtml(item.product.name)} — ${item.quantity} × ₹${escapeHtml(item.price)}</li>`,
    )
    .join('')
  const address = order.deliveryAddress
  const addressText = [
    address.address,
    address.city,
    address.state,
    address.pincode,
    address.country,
  ]
    .map(escapeHtml)
    .join(', ')

  await sendAdminEmail(
    `New order ${order.id}`,
    [
      `Order ID: ${order.id}`,
      `Customer: ${address.name}`,
      `Phone: ${address.phone}`,
      `Delivery address: ${addressText}`,
      `Items: ${order.items.map((item) => `${item.product.name} (${item.quantity} × ₹${item.price})`).join('; ')}`,
      `Total: ₹${order.totalAmount}`,
      'Payment status: Pending UPI verification',
    ].join('\n'),
    `<h1>New order</h1><p><strong>Order ID:</strong> ${escapeHtml(order.id)}</p><p><strong>Customer:</strong> ${escapeHtml(address.name)}</p><p><strong>Phone:</strong> ${escapeHtml(address.phone)}</p><p><strong>Delivery address:</strong> ${addressText}</p><ul>${itemRows}</ul><p><strong>Total:</strong> ₹${escapeHtml(order.totalAmount)}</p><p>Payment status: Pending UPI verification</p>`,
  )
}

export async function sendOrderUtrNotification(
  order: Pick<OrderResponse, 'id' | 'totalAmount' | 'utr'>,
): Promise<void> {
  if (order.utr === null) {
    throw new Error('Cannot notify the admin without an order UTR.')
  }

  const orderId = escapeHtml(order.id)
  const total = escapeHtml(order.totalAmount)
  const utr = escapeHtml(order.utr)

  await sendAdminEmail(
    `UPI reference submitted for order ${order.id}`,
    `Order ID: ${order.id}\nTotal: ₹${order.totalAmount}\nUTR: ${order.utr}`,
    `<h1>UPI reference submitted</h1><p><strong>Order ID:</strong> ${orderId}</p><p><strong>Total:</strong> ₹${total}</p><p><strong>UTR:</strong> ${utr}</p>`,
  )
}
