import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { z } from 'zod';
import { siteConfig } from './data/siteConfig.js';
import {
  getMenu,
  getDeals,
  getGallery,
  getReviewsWithStats,
  addReview,
  createOrder,
  getOrderById,
  confirmOrderById,
  addContactReceipt,
} from './store.js';

const app = express();

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors());
app.use(express.json({ limit: '100kb' }));

function normalizeIndianPhone(raw) {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 14 && digits.startsWith('0091')) {
    digits = digits.slice(4);
  } else if (digits.length === 13 && digits.startsWith('091')) {
    digits = digits.slice(3);
  } else if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits;
}

const indianMobileSchema = z.preprocess(
  (val) => (val == null ? '' : String(val)),
  z
    .string()
    .transform(normalizeIndianPhone)
    .refine((val) => /^\d{10}$/.test(val), {
      message: 'Enter a valid 10-digit mobile number.',
    })
);

const orderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, 'Customer name must be at least 2 characters.'),
    email: z.string().trim().email('Enter a valid email address.'),
    phone: indianMobileSchema,
  }),
  orderType: z.enum(['delivery', 'pickup']),
  distanceKm: z.coerce.number().min(0).max(20).optional().default(0),
  address: z.string().trim().max(320).optional().default(''),
  location: z
    .object({
      lat: z.number(),
      lng: z.number(),
      accuracy: z.number().nullable().optional(),
      mapsUrl: z.string().nullable().optional(),
      label: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  notes: z.string().trim().max(240).optional().default(''),
  items: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        qty: z.coerce.number().int().min(1).max(25),
      })
    )
    .min(1, 'Order must include at least one item.'),
});

const optionalIndianMobileSchema = z.preprocess(
  (val) => (val == null ? '' : String(val)),
  z
    .string()
    .transform(normalizeIndianPhone)
    .refine((val) => val === '' || /^\d{10}$/.test(val), {
      message: 'Enter a valid 10-digit mobile number.',
    })
);

const optionalEmailSchema = z.preprocess(
  (val) => (val == null ? '' : String(val)),
  z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val === '' || z.string().email().safeParse(val).success, {
      message: 'Enter a valid email address.',
    })
);

const feedbackSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  phone: optionalIndianMobileSchema,
  email: optionalEmailSchema,
  tags: z.array(z.string().trim().min(1)).max(8).optional().default([]),
  comment: z.string().trim().max(600).optional().default(''),
});

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  phone: indianMobileSchema,
  email: z.string().trim().email('Enter a valid email address.'),
  topic: z.string().trim().min(2, 'Select or enter a topic.'),
  message: z.string().trim().min(5, 'Message must be at least 5 characters.').max(800),
});

function formatZodError(error) {
  return error.issues.map((issue) => issue.message).join(' ');
}

function buildFieldErrors(error) {
  const fieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    openHours: '2 PM – 2 AM IST',
  });
});

app.get('/api/menu', (req, res) => {
  const { category, dietary, search } = req.query;
  res.json(getMenu({ category, dietary, search }));
});

app.get('/api/deals', (_req, res) => {
  res.json({ deals: getDeals() });
});

app.get('/api/gallery', (req, res) => {
  const { category } = req.query;
  res.json(getGallery(category));
});

app.get('/api/reviews', (_req, res) => {
  res.json(getReviewsWithStats());
});

app.post('/api/orders', (req, res) => {
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: formatZodError(parsed.error),
      fieldErrors: buildFieldErrors(parsed.error),
      issues: parsed.error.issues,
    });
  }

  const result = createOrder(parsed.data);
  if (result.error) {
    return res.status(result.statusCode || 400).json({ error: result.error });
  }

  return res.status(201).json({
    order: result.order,
    callPhone: siteConfig.phoneRaw,
  });
});

app.get('/api/orders/:orderId', (req, res) => {
  const order = getOrderById(req.params.orderId);
  if (!order) {
    return res.status(404).json({
      error: `Order "${req.params.orderId}" not found.`,
    });
  }
  return res.json({ order });
});

app.patch('/api/orders/:orderId/confirm', (req, res) => {
  const order = confirmOrderById(req.params.orderId);
  if (!order) {
    return res.status(404).json({
      error: `Order "${req.params.orderId}" not found.`,
    });
  }
  return res.json({ order });
});

app.post('/api/feedback', (req, res) => {
  const parsed = feedbackSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: formatZodError(parsed.error),
      fieldErrors: buildFieldErrors(parsed.error),
      issues: parsed.error.issues,
    });
  }

  const saved = addReview(parsed.data);
  return res.status(201).json(saved);
});

app.post('/api/contact', (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: formatZodError(parsed.error),
      fieldErrors: buildFieldErrors(parsed.error),
      issues: parsed.error.issues,
    });
  }

  const receipt = addContactReceipt(parsed.data);
  return res.status(201).json({
    receipt,
    message: `Thanks! Your inquiry (${receipt.id}) is logged. For urgent orders, call ${siteConfig.phoneDisplay}.`,
  });
});

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload too large (100kb limit).' });
  }
  console.error('Unhandled API error:', err);
  return res.status(500).json({ error: 'Internal server error.' });
});

export default app;
