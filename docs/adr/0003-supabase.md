# ADR 0003 — Supabase como backend

- **Estado:** propuesta
- **Fecha:** 2026-12-04
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

Se necesita autenticación, base relacional, seguridad por usuario, tiempo real, funciones de servidor y tareas programadas, sin mantener servidores y a costo cero para dos usuarios.

## Opciones

1. **Supabase**: PostgreSQL, Auth, Row Level Security, Realtime, Edge Functions (Deno) y `pg_cron` en el plan gratuito. El equipo ya usó Supabase/PostgreSQL.
2. **Spring Boot en Render + PostgreSQL**: el stack de WEVEH; obliga a mantener un servicio siempre encendido y construir auth y tiempo real a mano.
3. **Firebase**: base documental; consultas analíticas (constancia, KPIs) más difíciles.

## Decisión

Supabase. A diferencia de WEVEH, aquí **la PWA lee y escribe directo en Supabase**, protegida por RLS; las Edge Functions se usan solo para lo que necesita secretos o tiempo programado (push, IA, exportación).

## Consecuencias

- Sin servidor propio. La lógica sensible vive en políticas RLS, restricciones SQL y Edge Functions.
- **Cada tabla lleva RLS** con políticas `using (user_id = auth.uid())`; el hook y la CI lo verifican en cada migración nueva.
- La base es PostgreSQL estándar: migrable si el proyecto crece.

## Cuándo revisarla

Si se supera el plan gratuito o la lógica de servidor crece más allá de unas pocas funciones.
