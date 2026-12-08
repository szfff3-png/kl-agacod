# KL AGA808COD

Mobile-first cake COD ordering website for Kuala Lumpur.

## Included
- Customer ordering page for the six agreed cake bundles.
- Server-side order creation using the existing Supabase tables: `customers`, `orders`, `order_items`, `employees`, and `deliveries`.
- Password-protected owner order dashboard at `/admin`.
- Optional WhatsApp Cloud API notification to the single employee number `+60174654520`.

## Important security
- Do not put `SUPABASE_SECRET_KEY`, WhatsApp token, admin password, or session secret in client-side code or a public GitHub repository.
- Configure them only as Vercel server environment variables.
- Rotate any Supabase Secret key previously pasted into chat before deployment.
- The public customer form calls a server route. Keep Supabase tables protected by RLS; do not create anonymous write policies.

## Environment variables
Copy `.env.example` values into Vercel Project Settings → Environment Variables. Use a newly rotated Supabase Secret key.

Required:
- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`
- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET`

Optional WhatsApp Cloud API:
- `WHATSAPP_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`
- `WHATSAPP_EMPLOYEE_NUMBER` (default `60174654520`)
- `WHATSAPP_TEMPLATE_NAME` (must be an approved Meta template)
- `WHATSAPP_TEMPLATE_LANGUAGE`

## Local development
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Deploy
Import this repository into Vercel, set the environment variables, then deploy. Add `klcakeaga.shop` in Vercel Domains and follow its DNS instructions at your domain registrar.

## Database compatibility
This app is adapted to the KL AGACOD schema already created in Supabase:
- `customers(id, full_name, phone, created_at)`
- `orders(id, order_number, customer_id, employee_id, delivery_address, delivery_area, subtotal, shipping_fee, total_amount, payment_method, payment_status, order_status, customer_notes, created_at, updated_at)`
- `order_items(order_id, product_name, quantity, unit_price, line_total, ...)`
- `employees(id, name, phone, whatsapp, is_active, ...)`
- `deliveries(order_id, employee_id, delivery_status, ...)`

Payment methods use `cash` and `duitnow_qr`. Order and payment statuses use the values constrained in the SQL schema previously run in Supabase.

## WhatsApp limitation
Automatic WhatsApp messages require a properly configured Meta WhatsApp Business Platform account, phone number ID, token, and approved message template. Until configured, orders are still saved and the admin dashboard works; notify the employee manually.
