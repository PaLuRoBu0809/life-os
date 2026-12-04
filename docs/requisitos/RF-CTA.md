# RF-CTA — Cuenta, instalación y datos

Decisiones: ADR 0001 (PWA), ADR 0003 (Supabase), ADR 0006 (offline).

## HU-01 Iniciar sesión (Must · R0)
Como usuario quiero iniciar sesión con Google o con un enlace a mi correo, para que mis datos sean solo míos.
- Dado que no tengo sesión
  Cuando abro la app
  Entonces veo la portada con "Continuar con Google" y "Recibir enlace por correo", y ningún dato
- Dado que inicio sesión como Isaac
  Cuando consulto cualquier tabla
  Entonces solo recibo filas con mi `user_id` (prueba con dos usuarios por cada tabla)
- Dado que cierro sesión
  Cuando vuelvo a la app
  Entonces no queda ningún dato mío en pantalla ni en la caché de TanStack Query

## HU-02 Instalar la PWA (Must · R0)
Como usuario quiero instalar la app en la pantalla de inicio del teléfono y del PC, para abrirla como una app.
- Dado que abro la app en Chrome de Android o de escritorio
  Cuando cumple los criterios de instalación
  Entonces aparece "Instalar Life OS" y, al instalar, abre a pantalla completa con ícono y nombre propios
- Dado que abro la app en Safari de iPhone
  Cuando no está instalada
  Entonces veo una guía corta de "Compartir → Agregar a inicio" antes de cualquier pedido de notificaciones

## HU-03 Sincronizar teléfono y PC (Must · R0)
Como usuario quiero que lo que registro en el teléfono aparezca en el PC, para usar el dispositivo que tenga a mano.
- Dado que tengo la app abierta en dos dispositivos con conexión
  Cuando registro un check-in en uno
  Entonces aparece en el otro en menos de 5 s sin recargar

## HU-04 Registrar sin internet (Should · R3)
Como usuario quiero registrar aunque no tenga señal, para no perder un registro en el gimnasio.
- Dado que estoy sin conexión
  Cuando guardo un check-in
  Entonces queda en la cola local y veo "Se enviará al volver la conexión"
- Dado que vuelve la conexión
  Cuando la cola se envía
  Entonces cada registro llega una sola vez (UUID generado en el cliente), aunque el envío se repita

## HU-05 Exportar mis datos (Should · R3)
Como usuario quiero exportar todos mis datos, para no quedar atrapado en la app.
- Dado que pido exportar
  Cuando la función termina
  Entonces descargo un JSON con áreas, objetivos, hábitos, check-ins y métricas, y un CSV por tabla
- Dado que pido borrar mis datos de salud (comida, peso, sueño, ánimo)
  Cuando confirmo
  Entonces se borran esas filas y la app me lo confirma
