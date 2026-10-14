# Control local de launcher-products-ms

Desde la raíz del componente: node docs/tcri/controls/service-contract-check.cjs. Requiere TypeScript ya instalado o TCRI_TYPESCRIPT_ROOT apuntando a una instalación existente. No ejecuta producto ni carga .env.

Drift de contrato o source/schema/test requiere impacto y review; no rebaselinar para ocultar falla. La baseline inicial describe código observado, no aprobación funcional. Campos dinámicos y compatibilidad semántica requieren pruebas.
