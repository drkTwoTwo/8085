# LeafGuard — Plant Disease Detection Platform

Modern Next.js + Tailwind + Supabase + TensorFlow.js + Gemini app to scan plant leaves, detect diseases, and provide remedies with affiliate recommendations and subscriptions.

## Stack
- Frontend: Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts
- AI: TensorFlow.js (browser) — EfficientNet converted to TFJS format (model.json)
- Auth/DB: Supabase
- LLM: Gemini API
- Deploy: Vercel (frontend), Supabase (backend)

## Quick Start
1. Install dependencies:
   ```bash
   npm install
   npm run dev
   ```
2. Create `.env.local`:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=your_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key # used server-side only
   GEMINI_API_KEY=your_gemini_key
   ```
3. (Optional) Load your model:
   - Convert your Keras `.h5` to TFJS format:
     ```bash
     tensorflowjs_converter --input_format=keras model.h5 public/model/
     ```
   - This should generate `public/model/model.json` and weight shards.

## App Flow
- `/` Landing page
- `/scan` Opens camera, auto-captures frames, runs inference, vibrates, and auto-navigates to results
- `/results` Shows disease name, confidence, health chart, Gemini info, and affiliate products
- `/subscribe` Subscription info and upgrade CTA

## Supabase Schema
Run SQL in `supabase/schema.sql` in your Supabase project (SQL Editor).

## Notes
- For best performance, host model files on a CDN or Supabase Storage and update `lib/tfModel.ts` path.
- Haptic feedback uses the Vibration API (mobile-supported browsers).
- Affiliate clicks are tracked in `/api/affiliate/click` (service role required server-side).


