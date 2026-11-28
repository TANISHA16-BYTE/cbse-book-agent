# Book Agent — Production Deployment Guide

---

## 1. Pre-Deployment Verification Checklist

Before deploying, ensure all local checks pass:

```bash
# 1. Run unit & integration tests
npm test

# 2. Run ESLint check
npm run lint

# 3. Verify production compilation
npm run build
```

---

## 2. Deploying to Vercel (Recommended)

1. Push your repository to GitHub / GitLab / Bitbucket.
2. Log in to [Vercel](https://vercel.com) and click **Add New Project**.
3. Select your Book Agent repository.
4. **Framework Preset:** Next.js (automatically detected).
5. Configure Environment Variables in the Vercel Project Settings (see `ENV_SETUP.md`).
6. Click **Deploy**.

---

## 3. Post-Deployment Supabase Auth Configuration

1. In Supabase Dashboard, go to **Authentication** → **URL Configuration**.
2. **Site URL:** Set to your production URL (e.g. `https://bookagent.in`).
3. **Redirect URLs:** Add:
   - `https://bookagent.in/auth/callback`
   - `https://bookagent.in/account`

---

## 4. Custom Domain & HTTPS

1. In Vercel, navigate to **Settings** → **Domains**.
2. Add your custom domain (e.g. `bookagent.in` and `www.bookagent.in`).
3. Configure CNAME and A records in your DNS provider.
4. SSL certificates are provisioned automatically via Let's Encrypt.
