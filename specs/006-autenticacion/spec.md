# Spec 006 — Autenticación

- **Historias:** HU-AJU-18 (criterio 1) y el saludo de HU-AJU-12
- **ADRs:** 0003, 0017
- **Release:** R0 · **Estado:** en construcción (falta probar Google y verla en un Android)

## Objetivo

Entrar con Google o con correo, o usar la app sin cuenta, y poder cerrar sesión.

## Criterios de aceptación

1. **Dado** que abro la app por primera vez, **cuando** carga, **entonces** veo la portada con Google, correo y "Usar sin cuenta".
2. **Dado** que escribo mi correo, **cuando** pido el código, **entonces** me llega un código de 6 dígitos y con él entro, sin contraseña.
3. **Dado** que elijo Google, **cuando** termino en el navegador, **entonces** vuelvo a la app con la sesión iniciada. SI cierro el navegador, ENTONCES sigo en la portada.
4. **Dado** que sigo sin cuenta, **cuando** vuelvo a abrir la app, **entonces** no me pregunta otra vez y puedo crear la cuenta después.
5. **Dado** que tengo sesión, **cuando** abro la app, **entonces** me saluda con "Hola, <nombre>", también sin internet.
6. **Dado** que cierro sesión, **cuando** confirmo, **entonces** vuelvo a la portada, también sin internet.
7. La sesión DEBE guardarse cifrada en el teléfono (`expo-secure-store`).

## Qué pasa cuando algo falla

- Correo mal escrito, código vencido, sin internet o demasiados intentos: mensaje en español que dice qué hacer.
- App compilada sin las variables de Supabase: abre y funciona sin cuenta.

## Fuera de alcance

- Subir lo registrado sin cuenta (E8), editar el perfil (E40), hora del último respaldo (E8 y E40).
