import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function calculateServerOrderPricing(rawCoffeeQty: number, rawChocoQty: number) {
  const coffeeQty = Math.max(0, Math.floor(Number.isFinite(rawCoffeeQty) ? rawCoffeeQty : 0));
  const chocoQty = Math.max(0, Math.floor(Number.isFinite(rawChocoQty) ? rawChocoQty : 0));
  const totalBoxes = coffeeQty + chocoQty;
  const parts: string[] = [];
  if (coffeeQty > 0) parts.push(`${coffeeQty} Coffee`);
  if (chocoQty > 0) parts.push(`${chocoQty} Choco`);
  const flavourSummary = parts.length > 0 ? parts.join(' + ') : 'Belum dipilih';

  if (totalBoxes === 1) {
    return { coffeeQty, chocoQty, totalBoxes, packageName: 'Pakej Percubaan (1 Kotak)', totalPrice: 39, requiresAdminQuote: false, flavourSummary };
  }
  if (totalBoxes === 2) {
    return { coffeeQty, chocoQty, totalBoxes, packageName: 'Pakej Jimat (2 Kotak)', totalPrice: 70, requiresAdminQuote: false, flavourSummary };
  }
  if (totalBoxes === 3) {
    return { coffeeQty, chocoQty, totalBoxes, packageName: 'Pakej Kombo (3 Kotak)', totalPrice: 90, requiresAdminQuote: false, flavourSummary };
  }
  return {
    coffeeQty,
    chocoQty,
    totalBoxes,
    packageName: totalBoxes >= 4 ? `Pesanan ${totalBoxes} Kotak (Pengesahan Admin)` : 'Belum dipilih',
    totalPrice: null as number | null,
    requiresAdminQuote: totalBoxes >= 4,
    flavourSummary,
  };
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '64kb' }));
app.use(express.urlencoded({ extended: false, limit: '64kb' }));

function getToyyibPayBaseUrl(): string {
  return process.env.TOYYIBPAY_SANDBOX === 'true'
    ? 'https://dev.toyyibpay.com'
    : 'https://toyyibpay.com';
}

function getGatewayStatus() {
  const toyyibpayConfigured = Boolean(
    process.env.TOYYIBPAY_SECRET_KEY?.trim() &&
      process.env.TOYYIBPAY_CATEGORY_CODE?.trim()
  );
  const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
  return {
    toyyibpayConfigured,
    stripeConfigured,
    toyyibpaySandbox: process.env.TOYYIBPAY_SANDBOX === 'true',
  };
}

function resolveSafeBaseUrl(req: express.Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured) && configured !== 'MY_APP_URL') {
    return configured.replace(/\/+$/, '');
  }
  const rawProto = req.headers['x-forwarded-proto']?.toString().split(',')[0]?.trim().toLowerCase();
  const proto = rawProto === 'https' ? 'https' : rawProto === 'http' ? 'http' : req.protocol === 'https' ? 'https' : 'http';
  const rawHost =
    req.headers['x-forwarded-host']?.toString().split(',')[0]?.trim() ||
    req.headers.host ||
    `localhost:${PORT}`;
  const safeHost = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/.test(rawHost) ? rawHost : `localhost:${PORT}`;
  return `${proto}://${safeHost}`;
}

function isValidRefId(value: string): boolean {
  return /^[a-zA-Z0-9_\-]{3,128}$/.test(value);
}

app.get('/api/payments/config', (_req, res) => {
  res.json(getGatewayStatus());
});

app.post('/api/payments/create-session', async (req, res) => {
  try {
    const body = req.body as Record<string, unknown>;
    const provider = body.provider === 'stripe' ? 'stripe' : body.provider === 'toyyibpay' ? 'toyyibpay' : null;
    const orderCode = typeof body.orderCode === 'string' ? body.orderCode.trim() : '';
    const customerName = typeof body.customerName === 'string' ? body.customerName.trim().slice(0, 100) : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 24) : '';
    const coffeeQty = Number(body.coffeeQty ?? 0);
    const chocoQty = Number(body.chocoQty ?? 0);

    if (!provider) {
      res.status(400).json({ ok: false, message: 'Pilihan gerbang pembayaran tidak sah.' });
      return;
    }
    if (!isValidRefId(orderCode) || customerName.length < 2 || phone.length < 8) {
      res.status(400).json({ ok: false, message: 'Maklumat pesanan atau pelanggan tidak lengkap.' });
      return;
    }

    // Recompute authoritative price on server (never trust client-submitted amount)
    const pricing = calculateServerOrderPricing(coffeeQty, chocoQty);
    if (pricing.totalBoxes < 1) {
      res.status(400).json({ ok: false, message: 'Pilih sekurang-kurangnya 1 kotak produk.' });
      return;
    }
    if (pricing.requiresAdminQuote || pricing.totalPrice === null) {
      res.status(400).json({
        ok: false,
        message: 'Pesanan 4 kotak ke atas memerlukan pengesahan harga admin sebelum pembayaran dalam talian.',
      });
      return;
    }

    const amountMyr = pricing.totalPrice;
    const amountSen = Math.round(amountMyr * 100);
    const baseUrl = resolveSafeBaseUrl(req);
    const status = getGatewayStatus();

    if (provider === 'toyyibpay') {
      if (!status.toyyibpayConfigured) {
        res.status(503).json({
          ok: false,
          notConfigured: true,
          message:
            'Gerbang FPX ToyyibPay belum dikonfigurasi pada pelayan. Sila tetapkan TOYYIBPAY_SECRET_KEY dan TOYYIBPAY_CATEGORY_CODE dalam Secrets atau pilih Pindahan Bank / COD.',
        });
        return;
      }

      const toyyibBase = getToyyibPayBaseUrl();
      const params = new URLSearchParams({
        userSecretKey: process.env.TOYYIBPAY_SECRET_KEY!.trim(),
        categoryCode: process.env.TOYYIBPAY_CATEGORY_CODE!.trim(),
        billName: `INCH-CUT ${orderCode}`.slice(0, 30),
        billDescription: `${pricing.flavourSummary} (${pricing.packageName})`.slice(0, 100),
        billPriceSetting: '1',
        billPayorInfo: '1',
        billAmount: String(amountSen),
        billReturnUrl: `${baseUrl}/?payment=return&provider=toyyibpay&orderCode=${encodeURIComponent(orderCode)}`,
        billCallbackUrl: `${baseUrl}/api/payments/toyyibpay-callback`,
        billExternalReferenceNo: orderCode,
        billTo: customerName,
        billEmail: 'pelanggan@inch-cut.local',
        billPhone: phone.replace(/[^0-9]/g, ''),
        billPaymentChannel: '0',
      });

      const apiRes = await fetch(`${toyyibBase}/index.php/api/createBill`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
      });

      const rawText = await apiRes.text();
      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        res.status(502).json({ ok: false, message: 'Respons tidak sah daripada ToyyibPay.' });
        return;
      }

      const first = Array.isArray(parsed) ? (parsed[0] as Record<string, unknown> | undefined) : undefined;
      const billCode = typeof first?.BillCode === 'string' ? first.BillCode : '';
      if (!apiRes.ok || !isValidRefId(billCode)) {
        res.status(502).json({
          ok: false,
          message: 'Gagal menjana bil ToyyibPay. Sila semak konfigurasi akaun ToyyibPay.',
        });
        return;
      }

      res.json({
        ok: true,
        provider: 'toyyibpay',
        reference: billCode,
        redirectUrl: `${toyyibBase}/${billCode}`,
      });
      return;
    }

    if (provider === 'stripe') {
      if (!status.stripeConfigured) {
        res.status(503).json({
          ok: false,
          notConfigured: true,
          message:
            'Gerbang Stripe belum dikonfigurasi pada pelayan. Sila tetapkan STRIPE_SECRET_KEY dalam Secrets atau pilih Pindahan Bank / COD.',
        });
        return;
      }

      const stripeParams = new URLSearchParams();
      stripeParams.append('mode', 'payment');
      stripeParams.append('payment_method_types[]', 'card');
      stripeParams.append('payment_method_types[]', 'fpx');
      stripeParams.append('client_reference_id', orderCode);
      stripeParams.append('line_items[0][quantity]', '1');
      stripeParams.append('line_items[0][price_data][currency]', 'myr');
      stripeParams.append('line_items[0][price_data][unit_amount]', String(amountSen));
      stripeParams.append(
        'line_items[0][price_data][product_data][name]',
        `INCH-CUT (${pricing.flavourSummary})`
      );
      stripeParams.append(
        'line_items[0][price_data][product_data][description]',
        `${pricing.packageName} · Pesanan ${orderCode}`
      );
      stripeParams.append(
        'success_url',
        `${baseUrl}/?payment=return&provider=stripe&orderCode=${encodeURIComponent(orderCode)}&session_id={CHECKOUT_SESSION_ID}`
      );
      stripeParams.append(
        'cancel_url',
        `${baseUrl}/?payment=cancelled&orderCode=${encodeURIComponent(orderCode)}#tempah`
      );

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY!.trim()}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: stripeParams.toString(),
      });

      const stripeData = (await stripeRes.json()) as Record<string, unknown>;
      if (!stripeRes.ok || typeof stripeData.url !== 'string' || typeof stripeData.id !== 'string') {
        res.status(502).json({
          ok: false,
          message: 'Gagal memulakan sesi pembayaran Stripe. Sila semak kunci API Stripe.',
        });
        return;
      }

      res.json({
        ok: true,
        provider: 'stripe',
        reference: stripeData.id,
        redirectUrl: stripeData.url,
      });
    }
  } catch (error) {
    console.error('Payment session creation error:', error);
    res.status(500).json({ ok: false, message: 'Ralat pelayan semasa memulakan pembayaran.' });
  }
});

app.get('/api/payments/verify', async (req, res) => {
  try {
    const provider = req.query.provider === 'stripe' ? 'stripe' : req.query.provider === 'toyyibpay' ? 'toyyibpay' : null;
    const reference = typeof req.query.reference === 'string' ? req.query.reference.trim() : '';

    if (!provider || !isValidRefId(reference)) {
      res.status(400).json({ verified: false, paid: false, message: 'Parameter pengesahan tidak sah.' });
      return;
    }

    if (provider === 'stripe') {
      const secret = process.env.STRIPE_SECRET_KEY?.trim();
      if (!secret) {
        res.status(503).json({ verified: false, paid: false, message: 'Stripe belum dikonfigurasi.' });
        return;
      }
      const stripeRes = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(reference)}`,
        {
          headers: { Authorization: `Bearer ${secret}` },
        }
      );
      const data = (await stripeRes.json()) as Record<string, unknown>;
      if (!stripeRes.ok) {
        res.status(502).json({ verified: false, paid: false, message: 'Gagal menyemak transaksi Stripe.' });
        return;
      }
      const paid = data.payment_status === 'paid';
      res.json({
        verified: true,
        paid,
        status: paid ? 'Paid' : 'Pending Payment',
        reference,
        amountMyr: typeof data.amount_total === 'number' ? data.amount_total / 100 : undefined,
      });
      return;
    }

    if (provider === 'toyyibpay') {
      const secret = process.env.TOYYIBPAY_SECRET_KEY?.trim();
      if (!secret) {
        res.status(503).json({ verified: false, paid: false, message: 'ToyyibPay belum dikonfigurasi.' });
        return;
      }
      const toyyibBase = getToyyibPayBaseUrl();
      const params = new URLSearchParams({ billCode: reference });
      const apiRes = await fetch(`${toyyibBase}/index.php/api/getBillTransactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
      });
      const rows = (await apiRes.json()) as unknown;
      const list = Array.isArray(rows) ? (rows as Record<string, unknown>[]) : [];
      const paidTx = list.find((row) => String(row.billpaymentStatus) === '1');
      res.json({
        verified: true,
        paid: Boolean(paidTx),
        status: paidTx ? 'Paid' : 'Pending Payment',
        reference,
      });
    }
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ verified: false, paid: false, message: 'Ralat menyemak status pembayaran.' });
  }
});

app.post('/api/payments/toyyibpay-callback', async (req, res) => {
  const billcode = typeof req.body?.billcode === 'string' ? req.body.billcode.trim() : '';
  if (!isValidRefId(billcode)) {
    res.status(400).send('INVALID');
    return;
  }
  res.status(200).send('OK');
});

async function startServer() {
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`INCH-CUT server running on http://localhost:${PORT}`);
  });
}

startServer();
