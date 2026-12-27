# دليل النشر على Vercel والفهرسة في Google

## 1. النشر على Vercel
1. ارفع المشروع إلى مستودع GitHub.
2. افتح [Vercel](https://vercel.com) واختر **Add New Project** ثم اربط المستودع.
3. سيتعرف Vercel تلقائياً على الإعدادات الموجودة في `vercel.json`:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. إذا لم يكن ملف `firebase-applet-config.json` مرفوعاً داخل مستودع GitHub، أضف متغيرات البيئة التالية في إعدادات المشروع على Vercel (`Settings -> Environment Variables`) بنفس القيم الموجودة في `firebase-applet-config.json` حتى تعمل قاعدة البيانات وتسجيل دخول الإدارة:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_FIRESTORE_DATABASE_ID`
5. اضغط **Deploy**.

> **ملاحظة مهمة حول تسجيل الدخول عبر Google (Firebase):**
> بعد الحصول على رابط Vercel (أو ربط النطاق الخاص بك)، أضفه إلى قائمة النطاقات المصرح بها في:
> Firebase Console ← Authentication ← Settings ← Authorized domains
> حتى يعمل تسجيل الدخول إلى لوحة الإدارة `/admin` على الرابط الجديد.

## 2. ملاحظة حول رفع الصور على Vercel
خادم Express المضمن (`server.ts`) يدعم مسار `/api/upload` داخل بيئة التطوير والاستضافة الكاملة (Node.js). إذا استضفت الموقع كواجهة ثابتة فقط على Vercel، يمكنك إضافة روابط الصور المستضافة أو ربط خدمة تخزين سحابية (مثل Firebase Storage / Cloudinary) لاحقاً.

## 3. النشر والفهرسة في Google Search Console
1. بعد نشر الموقع على رابطك النهائي (مثلاً `https://nafe-charity.vercel.app` أو نطاقك الخاص)، حدّث روابط `Sitemap` في:
   - `public/robots.txt`
   - `public/sitemap.xml` (ضع الرابط الكامل أمام كل مسار `<loc>https://YOUR-DOMAIN/...</loc>`)
   - أعد النشر (Redeploy).
2. افتح [Google Search Console](https://search.google.com/search-console) وأضف رابط موقعك.
3. أثبت ملكية النطاق عبر إضافة وسم `google-site-verification` في `index.html` أو رفع ملف التحقق داخل مجلد `public/`.
4. من قائمة **Sitemaps** أرسل رابط: `https://YOUR-DOMAIN/sitemap.xml`.

## 4. تثبيت التطبيق (PWA)
- **على أندرويد (Chrome / Edge):** سيظهر زر **«تثبيت التطبيق»** داخل القائمة والصفحة، أو من قائمة المتصفح اختر **تثبيت التطبيق / إضافة إلى الشاشة الرئيسية**.
- **على آيفون وآيباد (Safari):** اضغط زر **المشاركة (Share)** ثم اختر **إضافة إلى الشاشة الرئيسية (Add to Home Screen)**.
