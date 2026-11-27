# KW2

## Proposito

KW2 es el sistema interno de una mesa de cambio. Importa el Google Sheet
operativo, concilia movimientos contra estados externos, presenta reportes y
prepara el ingreso de operaciones recibidas por WhatsApp.

## Fuente de verdad y limites

- Durante la transicion, el Google Sheet es la fuente contable de verdad.
- La app lee e importa el Sheet; nunca lo modifica directamente.
- Las correcciones se proponen en la app, Carlos las aplica manualmente en el
  Sheet y luego se reimporta.
- No reconstruir operaciones u obligaciones historicas desde MOVIMIENTOS:
  mantener fund_movements 1:1 con las filas importadas. Las obligaciones de
  arranque se crean desde saldos cuando corresponda.
- Secretos, credenciales, tokens y archivos de Google no van a Git. Usar
  variables de entorno.

## Modelo de negocio

Mantener siempre separadas estas entidades:

1. Operacion economica.
2. Deuda u obligacion del cliente.
3. Movimiento real de fondos.
4. Aplicacion de pago a una deuda.
5. Conciliacion contra un estado externo.
6. Cierre diario.
7. Correccion propuesta para aplicar manualmente en el Sheet.

Reglas confirmadas:

- El primer medio de una operacion es lo que recibe KW2; el segundo es lo que
  entrega KW2.
- Una operacion puede generar varias filas contables.
- Un cliente puede pagar parcialmente y mediante varios medios.
- Una deuda se cierra solo cuando su saldo en USD llega a cero.
- El futuro ID de operacion debe ser numerico, unico y estable.
- Cada fila importada de MOVIMIENTOS usa kw2_id opaco y estable.
- Type en MOVIMIENTOS no tiene valor de negocio; es legado.
- El numero de operacion de Bs aplica a Bs. Los enlaces de conciliacion del
  estado de cuenta usan formulas para sobrevivir cambios de fila.

## Conciliacion

- Binance: sugerencias de confianza 0.99 pueden confirmarse en bloque; las de
  menor confianza requieren revision manual.
- Bs: usar fecha, banco, monto, identidad y contexto historico. Una sugerencia
  no debe presentarse como certeza sin evidencia.
- VENISUM y SOLUCIONES: la descripcion bancaria contiene cedula; usarla junto
  con historial del cliente y coincidencia de movimiento pendiente.
- NENEKA: el nombre se transcribe manualmente; debe coincidir con el cliente,
  ademas de fecha, banco y monto.
- Cedula 10335114 se procesa como Karen (Jochiwi) en adelante.
- Cedula 27187469 es cuenta puente: no sugerir automaticamente, salvo para
  CJHP con cedula y monto Bs exactos.

## Agente

- El agente es Nivel 1: solo lectura.
- Debe consultar herramientas deterministas y no inventar cifras.
- Las respuestas de saldos no incluyen ejemplos de movimientos salvo que se
  soliciten.
- Ollama local puede usarse para el agente local; Vercel no puede acceder a
  Ollama de una Mac local. La app cloud debe degradar con claridad.

## Arquitectura y convenciones

- Flujo: Google Sheet -> importer -> PostgreSQL -> web Next.js.
- PostgreSQL local corre con Docker Compose en el contenedor kw2-postgres.
- Produccion: Vercel para web y Supabase para PostgreSQL.
- El codigo web vive en web/ y el importador en importer/.
- Migraciones: infra/postgres/init/. Pruebas SQL: infra/postgres/tests/.
- Sincronizacion local: scripts/kw2-sync.sh.
- Logica principal: web/lib/reconciliation.ts, web/lib/reports.ts,
  web/lib/agent.ts y web/lib/agent-tools.ts.
- Antes de cambios de datos, revisar migraciones, constraints e idempotencia.
- Preferir cambios pequenos, verificables y con pruebas enfocadas.

