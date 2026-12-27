import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.join(__dirname, 'firebase-applet-config.json');
let firebaseConfig: {
  projectId: string;
  firestoreDatabaseId?: string;
} = { projectId: '' };

if (fs.existsSync(configPath)) {
  firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
}

const adminApp =
  getApps().length > 0
    ? getApp()
    : initializeApp(
        firebaseConfig.projectId && firebaseConfig.projectId !== 'remixed-project-id'
          ? { projectId: firebaseConfig.projectId }
          : undefined
      );

const BOOTSTRAP_ADMIN_EMAIL = 'medsaleh2217@gmail.com';
const UPLOADS_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// In-memory rate limiter for contact submissions
const contactRateMap = new Map<string, { count: number; resetAt: number }>();

async function verifyAdminBearer(authHeader: string | undefined): Promise<{ ok: boolean; uid?: string; email?: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false };
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken) return { ok: false };

  try {
    const decoded = await getAuth(adminApp).verifyIdToken(idToken);
    if (!decoded.email_verified) {
      return { ok: false };
    }
    const normalizedEmail = (decoded.email || '').trim().toLowerCase();
    if (normalizedEmail === BOOTSTRAP_ADMIN_EMAIL) {
      return { ok: true, uid: decoded.uid, email: normalizedEmail };
    }

    const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
    const baseDocsUrl = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${encodeURIComponent(
      dbId
    )}/documents`;

    // Check /admins/{uid} and /admin_emails/{email} via Firestore REST API using caller's own verified ID token
    const uidRes = await fetch(`${baseDocsUrl}/admins/${encodeURIComponent(decoded.uid)}`, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (uidRes.ok) {
      return { ok: true, uid: decoded.uid, email: normalizedEmail };
    }

    if (normalizedEmail) {
      const emailRes = await fetch(
        `${baseDocsUrl}/admin_emails/${encodeURIComponent(normalizedEmail)}`,
        {
          headers: { Authorization: `Bearer ${idToken}` },
        }
      );
      if (emailRes.ok) {
        return { ok: true, uid: decoded.uid, email: normalizedEmail };
      }
    }

    return { ok: false };
  } catch {
    return { ok: false };
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  // Serve uploaded real association images
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  // Authenticated admin image upload endpoint
  app.post('/api/upload', async (req, res) => {
    const authResult = await verifyAdminBearer(req.headers.authorization);
    if (!authResult.ok) {
      res.status(403).json({ error: 'غير مصرح برفع الملفات. يرجى تسجيل الدخول بحساب الإدارة.' });
      return;
    }

    const { mimeType, dataBase64 } = req.body as {
      mimeType?: string;
      dataBase64?: string;
    };

    const allowedTypes: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };

    if (!mimeType || !allowedTypes[mimeType]) {
      res.status(400).json({ error: 'صيغة الصورة غير مدعومة. الصيغ المسموحة: JPG, PNG, WebP.' });
      return;
    }

    if (!dataBase64 || typeof dataBase64 !== 'string') {
      res.status(400).json({ error: 'بيانات الصورة مفقودة.' });
      return;
    }

    const cleanBase64 = dataBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');

    if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'حجم الصورة يتجاوز الحد المسموح (4 ميغابايت).' });
      return;
    }

    const ext = allowedTypes[mimeType];
    const filename = `nafe_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const targetPath = path.join(UPLOADS_DIR, filename);

    try {
      fs.writeFileSync(targetPath, buffer);
      res.json({ url: `/uploads/${filename}` });
    } catch {
      res.status(500).json({ error: 'تعذر حفظ الصورة على الخادم. يرجى المحاولة لاحقاً.' });
    }
  });

  // Anti-spam and rate-limit guard for contact form
  app.post('/api/contact-guard', (req, res) => {
    const { website } = req.body as { website?: string };
    // Honeypot check
    if (website && website.trim().length > 0) {
      res.status(400).json({ error: 'تم رفض الإرسال.' });
      return;
    }

    const ip = req.ip || 'unknown';
    const now = Date.now();
    const record = contactRateMap.get(ip);
    if (record && record.resetAt > now) {
      if (record.count >= 5) {
        res.status(429).json({ error: 'تم تجاوز الحد المسموح من الرسائل. يرجى المحاولة لاحقاً.' });
        return;
      }
      record.count += 1;
    } else {
      contactRateMap.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    }

    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // HMR is disabled in the preview environment; serve a WebSocket-free client
    // stub so CSS injection and import.meta.hot work without failing WS upgrades.
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  }
  if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function injectQuery(url, queryToInject) {
  if (!url || (url[0] !== '.' && url[0] !== '/')) return url;
  const idx = url.indexOf('?');
  if (idx !== -1) {
    return url.slice(0, idx + 1) + queryToInject + '&' + url.slice(idx + 1);
  }
  return url + '?' + queryToInject;
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    decline() {},
    on() {},
    off() {},
    send() {},
  };
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Global error guard so malformed/oversized JSON requests return clean Arabic JSON
  app.use((err: Error & { type?: string }, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err.type === 'entity.too.large') {
      res.status(413).json({ error: 'حجم البيانات المرسلة أكبر من الحد المسموح.' });
      return;
    }
    if (err instanceof SyntaxError) {
      res.status(400).json({ error: 'تنسيق البيانات المرسلة غير صالح.' });
      return;
    }
    res.status(500).json({ error: 'حدث خطأ مؤقت في الخادم.' });
  });

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Nafe Association server running on port ${port}`);
  });
}

startServer();
