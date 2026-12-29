import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { z } from 'zod';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'orbsip-store.json');
const COMPANY_ORDER_EMAIL = (process.env.ORBSIP_ORDER_EMAIL || 'core.orbsip@gmail.com').trim();

const PRODUCT_CATALOG = new Map<string, { name: string }>([
  ['apple-juice', { name: 'Apple Juice' }],
  ['guava-juice', { name: 'Guava Juice' }],
  ['orange-juice', { name: 'Orange Juice' }],
  ['watermelon-juice', { name: 'Watermelon Juice' }],
  ['coconut-juice', { name: 'Coconut Juice' }],
  ['mango-juice', { name: 'Mango Juice' }],
  ['strawberry-juice', { name: 'Strawberry Juice' }],
  ['tender-coconut-pop', { name: 'Tender Coconut Pop' }],
]);

const PACK_CATALOG = new Map<string, { label: string; cans: number }>([
  ['single', { label: 'Single Can (1)', cans: 1 }],
  ['pack6', { label: 'Tasting Box (6)', cans: 6 }],
  ['pack12', { label: 'Family Crate (12)', cans: 12 }],
  ['pack24', { label: 'Event Case (24)', cans: 24 }],
]);

interface StoredOrderItem {
  productId: string;
  productName: string;
  packId: string;
  packLabel: string;
  cansPerPack: number;
  quantity: number;
  unitPackPrice?: number;
  lineTotal?: number;
}

interface StoredPreBooking {
  referenceId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAddress: string;
  preferredDate: string;
  preferredSlot: string;
  paymentMethod?: 'cod' | 'upi' | 'bank';
  notes: string;
  items: StoredOrderItem[];
  totalCans: number;
  subtotal?: number;
  deliveryFee?: number;
  grandTotal?: number;
  emailStatus: 'sent' | 'pending_config' | 'failed';
  emailMessage: string;
  createdAt: string;
}

interface StoredFeedback {
  id: string;
  customerName: string;
  productId: string;
  productName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}

interface StoreData {
  preBookings: StoredPreBooking[];
  feedback: StoredFeedback[];
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function sanitizeHeaderValue(value: string): string {
  return value.replaceAll('\r', ' ').replaceAll('\n', ' ').trim();
}

function ensureStoreFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = { preBookings: [], feedback: [] };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

function readStore(): StoreData {
  ensureStoreFile();
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      preBookings: Array.isArray(parsed.preBookings) ? parsed.preBookings : [],
      feedback: Array.isArray(parsed.feedback) ? parsed.feedback : [],
    };
  } catch {
    return { preBookings: [], feedback: [] };
  }
}

function writeStore(data: StoreData): void {
  ensureStoreFile();
  const tempPath = path.resolve(DATA_DIR, `orbsip-store.${crypto.randomUUID()}.tmp`);
  if (!tempPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tempPath, STORE_PATH);
}

// Simple in-memory rate limiter for public write endpoints
const rateBucket = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(req: Request, maxPerWindow: number, windowMs: number): boolean {
  const ip = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
  const now = Date.now();
  const entry = rateBucket.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxPerWindow) {
    return false;
  }
  entry.count += 1;
  return true;
}

const PreBookItemSchema = z.object({
  productId: z.string().min(1).max(60),
  packId: z.string().min(1).max(20),
  quantity: z.number().int().min(1).max(50),
});

const PreBookSchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your full name').max(100),
  customerEmail: z.string().trim().email('Please enter a valid email address').max(120),
  customerPhone: z
    .string()
    .trim()
    .min(8, 'Please enter a valid phone number')
    .max(24)
    .regex(/^[+\d\s\-()]+$/, 'Phone number contains invalid characters'),
  fulfillmentType: z.enum(['delivery', 'pickup']),
  deliveryAddress: z.string().trim().max(300).optional().default(''),
  preferredDate: z.string().trim().min(4).max(20),
  preferredSlot: z.string().trim().min(2).max(60),
  paymentMethod: z.enum(['cod', 'upi', 'bank']).optional(),
  notes: z.string().trim().max(400).optional().default(''),
  items: z.array(PreBookItemSchema).min(1, 'Please add at least one OrbSip flavor').max(30),
});

const FeedbackSchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your name').max(80),
  productId: z.string().trim().min(1).max(60),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3, 'Please add a short headline').max(90),
  comment: z.string().trim().min(10, 'Please share a few words about your experience').max(700),
});

function buildOrderPlainText(order: StoredPreBooking): string {
  const lines = [
    `New OrbSip Pre-Booking Request`,
    `Reference ID: ${order.referenceId}`,
    `Date Submitted: ${order.createdAt}`,
    ``,
    `Customer Details`,
    `Name: ${order.customerName}`,
    `Email: ${order.customerEmail}`,
    `Phone: ${order.customerPhone}`,
    `Fulfillment: ${order.fulfillmentType === 'delivery' ? 'Home Delivery' : 'Hub Pickup (Mogappair West)'}`,
    order.fulfillmentType === 'delivery'
      ? `Delivery Address: ${order.deliveryAddress}`
      : `Pickup Hub: No.173, Mogappair West, Chennai, 600037`,
    `Preferred Date: ${order.preferredDate}`,
    `Preferred Time Slot: ${order.preferredSlot}`,
  ];
  if (order.notes) {
    lines.push(`Notes: ${order.notes}`);
  }
  lines.push(
    ``,
    `Requested Flavors (${order.totalCans} ${order.totalCans === 1 ? 'can' : 'cans'} total)`,
    ...order.items.map(
      (item) =>
        `- ${item.productName} | ${item.packLabel} x ${item.quantity} (${item.cansPerPack * item.quantity} cans)`
    ),
    ``,
    `Total Cans: ${order.totalCans}`
  );
  return lines.join('\n');
}

function buildOrderHtml(order: StoredPreBooking): string {
  const rowsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2ece5;">${escapeHtml(item.productName)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2ece5;">${escapeHtml(item.packLabel)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2ece5;text-align:center;">${item.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2ece5;text-align:right;">${item.cansPerPack * item.quantity} cans</td>
      </tr>`
    )
    .join('');

  return `
  <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#0f2920;background:#f5faf7;padding:24px;border-radius:12px;">
    <h2 style="margin:0 0 4px;color:#0b6fb8;">New OrbSip Pre-Booking Request</h2>
    <p style="margin:0 0 20px;color:#436154;font-size:14px;">Reference <strong>${escapeHtml(order.referenceId)}</strong> &middot; ${escapeHtml(order.createdAt)}</p>
    <div style="background:#ffffff;padding:16px;border-radius:10px;border:1px solid #dce8e0;margin-bottom:16px;">
      <p style="margin:4px 0;"><strong>Customer:</strong> ${escapeHtml(order.customerName)}</p>
      <p style="margin:4px 0;"><strong>Email:</strong> ${escapeHtml(order.customerEmail)}</p>
      <p style="margin:4px 0;"><strong>Phone:</strong> ${escapeHtml(order.customerPhone)}</p>
      <p style="margin:4px 0;"><strong>Fulfillment:</strong> ${escapeHtml(order.fulfillmentType === 'delivery' ? 'Home Delivery' : 'Hub Pickup (Mogappair West)')}</p>
      ${
        order.fulfillmentType === 'delivery'
          ? `<p style="margin:4px 0;"><strong>Address:</strong> ${escapeHtml(order.deliveryAddress)}</p>`
          : `<p style="margin:4px 0;"><strong>Pickup Address:</strong> No.173, Mogappair West, Chennai, 600037</p>`
      }
      <p style="margin:4px 0;"><strong>Preferred Schedule:</strong> ${escapeHtml(order.preferredDate)} (${escapeHtml(order.preferredSlot)})</p>
      ${order.notes ? `<p style="margin:4px 0;"><strong>Notes:</strong> ${escapeHtml(order.notes)}</p>` : ''}
    </div>
    <table style="width:100%;border-collapse:collapse;background:#ffffff;border:1px solid #dce8e0;border-radius:10px;overflow:hidden;">
      <thead>
        <tr style="background:#ecf5ef;text-align:left;font-size:13px;">
          <th style="padding:10px 12px;">Flavor</th>
          <th style="padding:10px 12px;">Pack</th>
          <th style="padding:10px 12px;text-align:center;">Qty</th>
          <th style="padding:10px 12px;text-align:right;">Total Cans</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div style="text-align:right;margin-top:16px;font-size:15px;color:#0f2920;">
      Total Cans Requested: <strong>${order.totalCans}</strong>
    </div>
  </div>`;
}

async function dispatchOrderEmail(
  order: StoredPreBooking
): Promise<{ status: 'sent' | 'pending_config' | 'failed'; message: string }> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const from = process.env.SMTP_FROM?.trim() || user;

  if (!host || !user || !pass || !from) {
    return {
      status: 'pending_config',
      message: `Saved with reference ${order.referenceId}. Click "Email Order to core.orbsip@gmail.com" below to dispatch directly from your mail app.`,
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    const subject = sanitizeHeaderValue(
      `OrbSip Pre-Booking ${order.referenceId} — ${order.customerName} (${order.totalCans} cans)`
    );

    await transporter.sendMail({
      from: sanitizeHeaderValue(from),
      to: sanitizeHeaderValue(COMPANY_ORDER_EMAIL),
      replyTo: sanitizeHeaderValue(order.customerEmail),
      subject,
      text: buildOrderPlainText(order),
      html: buildOrderHtml(order),
    });

    return {
      status: 'sent',
      message: `Order email dispatched automatically to ${COMPANY_ORDER_EMAIL}.`,
    };
  } catch (err) {
    console.error('Order email dispatch error:', err);
    return {
      status: 'failed',
      message: `Booking saved (${order.referenceId}), though automatic email delivery failed. Please use the direct email button below to send to ${COMPANY_ORDER_EMAIL}.`,
    };
  }
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Public feedback list (contains no email/phone PII)
  app.get('/api/feedback', (_req: Request, res: Response) => {
    const store = readStore();
    const sorted = [...store.feedback].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json({ feedback: sorted });
  });

  app.post('/api/feedback', (req: Request, res: Response) => {
    if (!checkRateLimit(req, 15, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many feedback submissions. Please wait a moment and try again.' });
      return;
    }

    const parsed = FeedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid feedback details.',
      });
      return;
    }

    const product =
      parsed.data.productId === 'all-variety'
        ? { name: 'Variety Pack / Overall' }
        : PRODUCT_CATALOG.get(parsed.data.productId);

    if (!product) {
      res.status(400).json({ error: 'Selected flavor was not found.' });
      return;
    }

    const entry: StoredFeedback = {
      id: `fb-${crypto.randomBytes(6).toString('hex')}`,
      customerName: parsed.data.customerName,
      productId: parsed.data.productId,
      productName: product.name,
      rating: parsed.data.rating,
      title: parsed.data.title,
      comment: parsed.data.comment,
      createdAt: new Date().toISOString(),
    };

    const store = readStore();
    store.feedback.unshift(entry);
    if (store.feedback.length > 250) {
      store.feedback = store.feedback.slice(0, 250);
    }
    writeStore(store);

    res.status(201).json({ feedback: entry });
  });

  // Pre-booking submission with server-side validation & mail dispatch
  app.post('/api/prebook', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, 12, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many booking requests. Please wait a moment and try again.' });
      return;
    }

    const parsed = PreBookSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Please check your pre-booking details.',
      });
      return;
    }

    const data = parsed.data;
    if (data.fulfillmentType === 'delivery' && data.deliveryAddress.length < 8) {
      res.status(400).json({ error: 'Please provide your full delivery address in Chennai.' });
      return;
    }

    const computedItems: StoredOrderItem[] = [];
    let totalCans = 0;

    for (const rawItem of data.items) {
      const product = PRODUCT_CATALOG.get(rawItem.productId);
      const pack = PACK_CATALOG.get(rawItem.packId);
      if (!product || !pack) {
        res.status(400).json({ error: 'One or more selected products or packs are invalid.' });
        return;
      }
      totalCans += pack.cans * rawItem.quantity;

      computedItems.push({
        productId: rawItem.productId,
        productName: product.name,
        packId: rawItem.packId,
        packLabel: pack.label,
        cansPerPack: pack.cans,
        quantity: rawItem.quantity,
      });
    }

    const referenceId = `ORB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const booking: StoredPreBooking = {
      referenceId,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      fulfillmentType: data.fulfillmentType,
      deliveryAddress: data.fulfillmentType === 'delivery' ? data.deliveryAddress : '',
      preferredDate: data.preferredDate,
      preferredSlot: data.preferredSlot,
      notes: data.notes,
      items: computedItems,
      totalCans,
      emailStatus: 'pending_config',
      emailMessage: '',
      createdAt: new Date().toISOString(),
    };

    const emailResult = await dispatchOrderEmail(booking);
    booking.emailStatus = emailResult.status;
    booking.emailMessage = emailResult.message;

    const store = readStore();
    store.preBookings.unshift(booking);
    if (store.preBookings.length > 500) {
      store.preBookings = store.preBookings.slice(0, 500);
    }
    writeStore(store);

    const summaryText = buildOrderPlainText(booking);
    const mailtoSubject = encodeURIComponent(
      `OrbSip Pre-Booking ${booking.referenceId} - ${booking.customerName}`
    );
    const mailtoBody = encodeURIComponent(summaryText);
    const mailtoUrl = `mailto:${COMPANY_ORDER_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}`;

    res.status(201).json({
      booking,
      companyEmail: COMPANY_ORDER_EMAIL,
      summaryText,
      mailtoUrl,
    });
  });

  // Lookup a single pre-booking only when reference ID + matching email are supplied
  app.get('/api/prebook/:ref', (req: Request, res: Response) => {
    const ref = String(req.params.ref || '').trim().toUpperCase();
    const email = String(req.query.email || '').trim().toLowerCase();
    if (!/^ORB-[A-F0-9]{6}$/.test(ref) || !email) {
      res.status(400).json({ error: 'Please provide a valid booking reference and matching email.' });
      return;
    }

    const store = readStore();
    const found = store.preBookings.find(
      (b) => b.referenceId === ref && b.customerEmail.toLowerCase() === email
    );
    if (!found) {
      res.status(404).json({ error: 'No booking found for that reference ID and email.' });
      return;
    }

    res.json({ booking: found });
  });

  // Global error handler for malformed JSON etc.
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Server error:', err.message);
    res.status(400).json({ error: 'Invalid request payload.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OrbSip server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start OrbSip server:', err);
  process.exit(1);
});
