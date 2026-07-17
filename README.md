# Synapse_AI

## Beta deployment

The mobile app is configured to read its server address from
`EXPO_PUBLIC_API_URL`. The FastAPI service in `ml-service` is ready for a
Vercel deployment and uses PostgreSQL when `DATABASE_URL` is set.

Required Vercel environment variables:

- `DATABASE_URL` — pooled PostgreSQL connection string (Neon or Supabase)
- `DEEPSEEK_API_KEY` — key used by AI chat and nutrition features
- `DEEPSEEK_BASE_URL` — defaults to `https://api.deepseek.com`
- `DEEPSEEK_MODEL` — defaults to `deepseek-v4-flash`
- `ALLOWED_ORIGINS` — `*` is acceptable for a native beta app

Deploy the `ml-service` directory as the Vercel project root. Then configure
the resulting HTTPS URL as `EXPO_PUBLIC_API_URL` in the EAS `preview`
environment and run `eas build --platform android --profile preview`. The
preview profile explicitly produces an installable APK.

CSV uploads are limited to 3 MB in total so their encoded response remains
within a typical serverless response limit. SQLite remains available only for
local development; beta deployments must use PostgreSQL so accounts and
analysis history survive function restarts.
