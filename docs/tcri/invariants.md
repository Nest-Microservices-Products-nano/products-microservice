# Invariantes — launcher-products-ms

## Controles propuestos; validación pendiente

- Rechazar acceso a recursos de otra compañía cuando el dominio sea multi-tenant.
- Preservar las validaciones y los errores de contratos aprobados.
- Mantener consistencia de estados y persistencia tras fallos.
- No duplicar efectos de operaciones repetibles sin revisar idempotencia.
- No usar respuestas simuladas como prueba de integración real.

## Evidencia de autorización presente

No se localizaron decoradores de guard en src; no demuestra ausencia de autorización externa.

Estas propuestas no sustituyen reglas aprobadas. Cobertura por contrato y pruebas entre tenants pendientes.
