# Tareas 011 — Recordatorios

- [x] T1: Migración con RLS y cron (criterios 6, 7, 9).
- [x] T2: Decisión pura con vectores (criterios 1, 2, 4, 5, 10).
- [x] T3: Edge Function y service worker (criterios 1, 3, 7).
- [x] T4: Tarjeta en Cuenta (criterio 8).
- [ ] T5: Equipo: generar llaves VAPID (`npx web-push generate-vapid-keys`), `supabase secrets set VAPID_PUBLIC_KEY VAPID_PRIVATE_KEY VAPID_SUBJECT`, `VITE_VAPID_PUBLIC_KEY` en Vercel, secretos `recordatorios_url` y `recordatorios_llave` en Vault, `supabase functions deploy recordatorios`.
- [ ] T6: Probar en Android con la PWA instalada y medir RNF-07 durante 30 días.
