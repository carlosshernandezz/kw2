# KW2 Status

Actualizado: 2026-08-17

## Estado actual

- Rama actual: main, con HEAD en f87ed28 (redisenio visual principal).
- Produccion usa Vercel para la app y Supabase para PostgreSQL.
- La app tiene autenticacion basica compartida por variable de entorno; no hay
  aun usuarios, roles ni auditoria individual.
- El redisenio visual reciente esta implementado, pero requiere QA funcional,
  responsive y de accesibilidad.
- WhatsApp Business y el webhook de Meta estan preparados como integracion en
  fase de prueba; no deben recibir operaciones sin cola de revision humana.
- Docker local no fue verificado en esta sesion porque no hay acceso al socket
  de Docker desde el entorno de Codex.

## Ultimo sync observado

La ultima ejecucion reportada como completa fue el 2026-08-13:

- EDO CTA BS: 16,297 filas.
- EDO CTA CASH: 5,646 filas.
- Edo cuenta Binance: 2,909 filas.
- Enlaces Bs reconstruidos: 16,251.
- Movimientos Bs conciliados: 7,142.
- Estado Bs: 7,141 conciliados, 0 pendientes y 496 no aplica.
- Identidades: 1,256 univocas y 71 ambiguas.
- Sugerencias Bs: 0.

Es una fotografia historica del ultimo sync observado, no una verificacion en
tiempo real.

## Decisiones relevantes

- El Sheet sigue siendo la fuente de verdad y la app no lo escribe.
- Las correcciones se aplican manualmente en el Sheet y luego se reimportan.
- La sincronizacion debe importar DATA, MOVIMIENTOS y estados externos, luego
  reconstruir conciliacion Bs y sugerencias.
- La ejecucion cloud debe usar DATABASE_URL de Supabase, nunca localhost.

## Problemas abiertos

1. Verificar de punta a punta que el sync en Vercel empaqueta importer y
   scripts correctamente. Hubo fallas previas por rutas ausentes, variables
   faltantes y llamadas interrumpidas.
2. Corregir la trazabilidad de filas de MOVIMIENTOS: una pantalla Bs mostro un
   kw2_id y fila que no coincidieron con el Sheet despues de sincronizar.
   Mostrar claramente la fila de origen/snapshot y rastrear source_row.
3. Auditar el resumen Binance: se observo un total de sugerencias menor que el
   numero de confirmadas, por lo que la consulta o el rotulo puede ser errado.
4. Corregir filas fuente omitidas: montos cero en 17669, 17670 y 17894; falta
   kw2_id en 18218 y 18219. No anular movimientos automaticamente.
5. Reemplazar los tests placeholder del importador por pruebas reales de
   reimport, snapshots, parsing, reconstruccion y matching Bs.
6. Sustituir autenticacion basica compartida por usuarios, roles y auditoria.
7. Completar intake WhatsApp: numero de produccion, webhook durable, manejo de
   archivos/comprobantes y cola de revision humana.
8. Definir y probar el comportamiento del agente cuando la app esta en cloud y
   no existe Ollama local.

## Archivos importantes

- compose.yaml: PostgreSQL local.
- scripts/kw2-sync.sh: pipeline de sincronizacion.
- importer/src/: lectura e importacion del Sheet.
- infra/postgres/init/: esquema y migraciones.
- infra/postgres/tests/: pruebas SQL.
- web/app/: interfaz y rutas API.
- web/lib/reconciliation.ts: conciliacion.
- web/lib/reports.ts: reportes y KPIs.
- web/lib/agent.ts y web/lib/agent-tools.ts: agente de lectura.
- web/README.md y web/AGENTS.md: instrucciones especificas de la app.
- KW2/05-implementacion/estado-proyecto.md: documentacion de implementacion.

## Como ejecutar localmente

```bash
cd /Users/pc/Documents/Kw2
docker compose up -d postgres
cd web
npm install
npm run dev
```

Para sincronizar localmente se requieren las variables y credenciales de
Google configuradas:

```bash
cd /Users/pc/Documents/Kw2
bash scripts/kw2-sync.sh
```

## Estado de Git

- Antes de crear estos archivos, Git tenia HANDOFF.md sin seguimiento.
- AGENTS.md y STATUS.md fueron creados en esta tarea y aun no estan
  confirmados ni enviados.

## Siguiente paso recomendado

Primero validar el redisenio localmente y en Vercel. Despues, ejecutar un sync
controlado y verificar conteos, trazabilidad de filas y conciliacion Bs antes
de seguir con WhatsApp o automatizacion adicional.

