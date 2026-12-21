# TAWSiLA — Smart Mobility Syria

منصة نقل ذكي تربط الركاب بالسائقين داخل سوريا.

## الحالة
مرحلة التأسيس: واجهة React/TypeScript قابلة للتطوير. لا تتوفر بعد خدمات خرائط أو رحلات إنتاجية حتى إعداد Backend ومزود الخرائط.

## المتطلبات
- Node.js 20+
- npm

## التشغيل
```bash
npm install
cp .env.example .env
npm run dev
```

## التقنيات
React, TypeScript, Vite, Tailwind CSS, shadcn/ui-compatible components, lucide-react.

## الإعداد
راجع `.env.example` لإعداد Supabase والخرائط. لا تضع مفاتيح سرية في متغيرات VITE_.

## خارطة الطريق
1. تأسيس واجهة الراكب والسائق والإدارة.
2. ربط Supabase Auth وPostgreSQL وRLS.
3. تنفيذ عروض الرحلات والمطابقة الذرية.
4. دمج مزود خرائط وتوجيه متحقق من تغطيته في سوريا.
5. الاختبارات والنشر.
