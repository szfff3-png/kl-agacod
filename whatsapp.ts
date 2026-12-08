export async function notifyEmployee(order: Record<string, any>) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const to = process.env.WHATSAPP_EMPLOYEE_NUMBER || '60174654520';
  if (!token || !phoneId) return { sent: false, reason: 'WhatsApp API is not configured' };

  // Meta requires an approved template when a business starts a conversation.
  const template = process.env.WHATSAPP_TEMPLATE_NAME || 'kl_agacod_new_order';
  const language = process.env.WHATSAPP_TEMPLATE_LANGUAGE || 'en';
  const body = [
    order.order_no,
    order.product_name,
    `Total: RM ${Number(order.total).toFixed(2)}`,
    `Customer: ${order.customer_name}`,
    `Phone: ${order.customer_phone}`,
    `Address: ${order.address}`,
    `Payment: COD (${order.payment_method})`,
  ];
  const response = await fetch(`https://graph.facebook.com/v22.0/${phoneId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp', to, type: 'template',
      template: { name: template, language: { code: language }, components: [{ type: 'body', parameters: body.map(text => ({ type: 'text', text: String(text) })) }] }
    })
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result?.error?.message || 'WhatsApp notification failed');
  return { sent: true, result };
}
