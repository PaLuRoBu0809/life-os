# Plan 007 — Prueba local-first

Prueba desechable, fuera del repositorio: servicio de PowerSync en Docker contra una base local con las migraciones de la E5 y tres clientes (`@powersync/node` 1.4.1): dos teléfonos de una cuenta y uno de otra.

## Resultado (2026-12-28, tres corridas completas, todas pasan)

| Criterio | Resultado |
|---|---|
| 1 | 20 bloques visibles sin red, menos de 1 ms por escritura; siguen al reabrir |
| 2 | 20 de 20, sin duplicados, en unos 3 s y con 5 respuestas perdidas |
| 3 | El segundo teléfono los recibe; el otro usuario ve 0 |
| 4 | Gana el más reciente en los dos, aunque el viejo se suba después |
| 5 | Se recupera solo en unos 4 s. Con el servicio caído, la subida sigue: va directo a Supabase |

Los tiempos son en un computador y sin latencia de internet. Falta medir en el teléfono (RNF-06).

## Comparación

| | PowerSync | WatermelonDB |
|---|---|---|
| Última versión estable | 2.4.4 (diciembre de 2026) | 0.28.0 (abril de 2025) |
| React Native actual | Soportado | Sin soporte documentado |
| Sincronización | Incluida; nosotros solo escribimos la subida | La programamos y mantenemos nosotros |
| Piezas extra | Un servicio, con otra cuenta | Ninguna |
| Costo para dos personas | 0 USD: 2 GB al mes y 500 MB. El siguiente plan vale 49 USD al mes | 0 USD |

WatermelonDB no se probó: PowerSync pasó y su falta de mantenimiento la descarta como primera opción.

## Riesgos

- El plan gratuito apaga la instancia tras 7 días sin conexiones. Los datos siguen en el teléfono y en Supabase, y la subida no depende del servicio. Se reactiva desde su panel.
- `@powersync/react-native` usa `@op-engineering/op-sqlite` en lugar de `expo-sqlite`, y no funciona en Expo Go. Ya estaba previsto usar un cliente de desarrollo (E9).

Fuentes: [precios](https://powersync.com/pricing), [instancias inactivas](https://docs.powersync.com/resources/usage-and-billing), [SDK de React Native](https://docs.powersync.com/client-sdks/reference/react-native-and-expo), [cambios de WatermelonDB](https://watermelondb.dev/docs/CHANGELOG).
