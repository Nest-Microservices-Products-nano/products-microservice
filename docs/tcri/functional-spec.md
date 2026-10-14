# Especificación funcional — launcher-products-ms

Fuente: implementación actual; requisitos de negocio pendientes de confirmación. No confundir comportamiento observado con esperado.

## launcher-products-ms-F001 — products.controller

- Propietario propuesto: launcher-products-ms.
- Descripción observada: handlers MessagePattern {cmd:create_product}; MessagePattern {cmd:find_all_products}; MessagePattern {cmd:find_one_product}; MessagePattern {cmd:update_product}; MessagePattern {cmd:delete_product}; MessagePattern {cmd:validate_products}.
- Actor: consumidor HTTP/NATS/WS correspondiente; identidad y confianza pendientes.
- Entradas: ver firmas, DTOs y validadores en products-launcher/products-ms/src/products/products.controller.ts; esquema exhaustivo pendiente.
- Precondiciones: Pendiente de reconstrucción manual y confirmación; no se infiere una regla aprobada del código.
- Flujo principal: recepción en controller y delegación según símbolos listados; lectura completa de ramas pendiente.
- Flujos alternativos: Pendiente de reconstrucción manual y confirmación; no se infiere una regla aprobada del código.
- Reglas y validaciones: ver [business-rules.md](business-rules.md); aprobación pendiente.
- Estados y transiciones: Pendiente de reconstrucción manual y confirmación; no se infiere una regla aprobada del código.
- Efectos persistentes: comprobar repositorios y dependencias listadas; ejecución pendiente.
- Eventos emitidos: ver [events.md](events.md); correlación por funcionalidad pendiente.
- Errores: Pendiente de reconstrucción manual y confirmación; no se infiere una regla aprobada del código.
- Permisos: ver [invariants.md](invariants.md); verificar cobertura por recurso.
- Invariantes aprobadas: no identificadas formalmente; propuestas en invariants.md.
- Estado: Implementada sin verificar.
- Certeza: alta sobre presencia del símbolo; baja sobre cumplimiento funcional.
- Requisitos confirmados: preservar stack, no cambiar reglas sin aprobación y entregar evidencia (TCRI usuario).
- Hipótesis: propietario definitivo, comportamiento esperado y garantías runtime pendientes.

### Criterios de aceptación propuestos

- Ejecutar cada contrato con entradas válidas e inválidas y comprobar respuestas y errores documentados.
- Comprobar permisos y aislamiento entre compañías donde aplique.
- Comprobar persistencia y efectos reales con datos sintéticos cuando aplique.
- Confirmar registro efectivo y compatibilidad con consumidores antes de marcar verificada.

### Evidencia

- `products-launcher/products-ms/src/products/products.controller.ts`:12 — create
- `products-launcher/products-ms/src/products/products.controller.ts`:15 — findAll
- `products-launcher/products-ms/src/products/products.controller.ts`:21 — findOne
- `products-launcher/products-ms/src/products/products.controller.ts`:30 — update
- `products-launcher/products-ms/src/products/products.controller.ts`:36 — remove
- `products-launcher/products-ms/src/products/products.controller.ts`:42 — validateProducts

### Pruebas relacionadas

No se localizaron pruebas en src; revisar test/ y scripts antes de concluir ausencia.

## Contratos y flujos reconstruidos con AST

Estas operaciones describen código presente, incluso cuando el registro no está demostrado. Las llamadas identificadas no certifican efectos persistentes ni compatibilidad.

### launcher-products-ms-F001

- **ProductsController.create** (`products-launcher/products-ms/src/products/products.controller.ts:13`). Entradas: createProductDto: `CreateProductDto`. Retorno declarado: `inferido/no declarado`.
  - Flujo observado: this.productsService.create.
  - Errores construidos: no localizados en este método; revisar delegados.
  - Condiciones observadas (solo símbolos): no localizadas; revisar delegados.
- **ProductsController.findAll** (`products-launcher/products-ms/src/products/products.controller.ts:19`). Entradas: paginationDto: `PaginationDto`. Retorno declarado: `inferido/no declarado`.
  - Flujo observado: this.productsService.findAll.
  - Errores construidos: no localizados en este método; revisar delegados.
  - Condiciones observadas (solo símbolos): no localizadas; revisar delegados.
- **ProductsController.findOne** (`products-launcher/products-ms/src/products/products.controller.ts:25`). Entradas: payload: `{ id: number | string; companyId?: string }`. Retorno declarado: `inferido/no declarado`.
  - Flujo observado: this.productsService.findOne.
  - Errores construidos: no localizados en este método; revisar delegados.
  - Condiciones observadas (solo símbolos): no localizadas; revisar delegados.
- **ProductsController.update** (`products-launcher/products-ms/src/products/products.controller.ts:34`). Entradas: updateProductDto: `UpdateProductDto`. Retorno declarado: `inferido/no declarado`.
  - Flujo observado: this.productsService.update.
  - Errores construidos: no localizados en este método; revisar delegados.
  - Condiciones observadas (solo símbolos): no localizadas; revisar delegados.
- **ProductsController.remove** (`products-launcher/products-ms/src/products/products.controller.ts:40`). Entradas: payload: `{ id: number | string; companyId?: string }`. Retorno declarado: `inferido/no declarado`.
  - Flujo observado: this.productsService.remove.
  - Errores construidos: no localizados en este método; revisar delegados.
  - Condiciones observadas (solo símbolos): no localizadas; revisar delegados.
- **ProductsController.validateProducts** (`products-launcher/products-ms/src/products/products.controller.ts:46`). Entradas: payload: `number[] | { ids: number[]; companyId?: string }`. Retorno declarado: `inferido/no declarado`.
  - Flujo observado: this.productsService.validateProducts.
  - Errores construidos: no localizados en este método; revisar delegados.
  - Condiciones observadas (solo símbolos): no localizadas; revisar delegados.

## Especificaciones por operación

IDs padre existentes conservados. Sufijos O identifican operaciones concretas; no prueban funcionalidad aprobada.

### launcher-products-ms-F001-O01 — ProductsController.create

- Propietario: launcher-products-ms; grupo launcher-products-ms-F001.
- Descripción observada: MessagePattern {cmd:create_product} [registered-static].
- Actor: consumidor correspondiente al transporte; identidad/rol permitido pendientes.
- Entradas: createProductDto: `CreateProductDto`.
- Precondiciones: condiciones con símbolos no localizadas en método; revisión de delegados pendiente.
- Flujo principal: this.productsService.create.
- Flujos alternativos: ramas condicionales/catch requieren reconstrucción semántica y confirmación.
- Reglas y validaciones: behavior observado; ver business-rules.md; no se elevan hipótesis a requisito.
- Estados/transiciones: pendientes de confirmación por entidad y operación.
- Persistencia: comprobar efectos de llamadas identificadas en repositorios; no verificada.
- Eventos: correlacionar calls emit/send/publish con events.md; efecto de entrega pendiente.
- Errores construidos: no localizados directamente; revisar delegados.
- Permisos e invariantes: revisar metadata del handler/clase y filtros por compañía; invariants.md.
- Retorno declarado: `inferido/no declarado`.
- Estado: Implementada sin verificar; ninguna ejecución de este contrato establecida por análisis AST.
- Evidencia: `products-launcher/products-ms/src/products/products.controller.ts:13` (create).
- Certeza: alta sobre símbolos/tipos; comportamiento esperado y garantías runtime pendientes.
- Pruebas relacionadas: testing.md y testInventory de audit.json; asociación a operación pendiente.
- Fuente: código observado; requisitos funcionales particulares pendientes de aprobación.

Criterios de aceptación propuestos:

- Invocar ProductsController.create mediante su contrato registrado con entrada válida y comprobar retorno declarado inferido/no declarado.
- Probar entrada inválida y las ramas de error/delegación identificadas sin efectos no autorizados.
- Comprobar permiso y compañía antes de permitir acceso al recurso cuando aplique.

### launcher-products-ms-F001-O02 — ProductsController.findAll

- Propietario: launcher-products-ms; grupo launcher-products-ms-F001.
- Descripción observada: MessagePattern {cmd:find_all_products} [registered-static].
- Actor: consumidor correspondiente al transporte; identidad/rol permitido pendientes.
- Entradas: paginationDto: `PaginationDto`.
- Precondiciones: condiciones con símbolos no localizadas en método; revisión de delegados pendiente.
- Flujo principal: this.productsService.findAll.
- Flujos alternativos: ramas condicionales/catch requieren reconstrucción semántica y confirmación.
- Reglas y validaciones: behavior observado; ver business-rules.md; no se elevan hipótesis a requisito.
- Estados/transiciones: pendientes de confirmación por entidad y operación.
- Persistencia: comprobar efectos de llamadas identificadas en repositorios; no verificada.
- Eventos: correlacionar calls emit/send/publish con events.md; efecto de entrega pendiente.
- Errores construidos: no localizados directamente; revisar delegados.
- Permisos e invariantes: revisar metadata del handler/clase y filtros por compañía; invariants.md.
- Retorno declarado: `inferido/no declarado`.
- Estado: Implementada sin verificar; ninguna ejecución de este contrato establecida por análisis AST.
- Evidencia: `products-launcher/products-ms/src/products/products.controller.ts:19` (findAll).
- Certeza: alta sobre símbolos/tipos; comportamiento esperado y garantías runtime pendientes.
- Pruebas relacionadas: testing.md y testInventory de audit.json; asociación a operación pendiente.
- Fuente: código observado; requisitos funcionales particulares pendientes de aprobación.

Criterios de aceptación propuestos:

- Invocar ProductsController.findAll mediante su contrato registrado con entrada válida y comprobar retorno declarado inferido/no declarado.
- Probar entrada inválida y las ramas de error/delegación identificadas sin efectos no autorizados.
- Comprobar permiso y compañía antes de permitir acceso al recurso cuando aplique.

### launcher-products-ms-F001-O03 — ProductsController.findOne

- Propietario: launcher-products-ms; grupo launcher-products-ms-F001.
- Descripción observada: MessagePattern {cmd:find_one_product} [registered-static].
- Actor: consumidor correspondiente al transporte; identidad/rol permitido pendientes.
- Entradas: payload: `{ id: number | string; companyId?: string }`.
- Precondiciones: condiciones con símbolos no localizadas en método; revisión de delegados pendiente.
- Flujo principal: this.productsService.findOne.
- Flujos alternativos: ramas condicionales/catch requieren reconstrucción semántica y confirmación.
- Reglas y validaciones: behavior observado; ver business-rules.md; no se elevan hipótesis a requisito.
- Estados/transiciones: pendientes de confirmación por entidad y operación.
- Persistencia: comprobar efectos de llamadas identificadas en repositorios; no verificada.
- Eventos: correlacionar calls emit/send/publish con events.md; efecto de entrega pendiente.
- Errores construidos: no localizados directamente; revisar delegados.
- Permisos e invariantes: revisar metadata del handler/clase y filtros por compañía; invariants.md.
- Retorno declarado: `inferido/no declarado`.
- Estado: Implementada sin verificar; ninguna ejecución de este contrato establecida por análisis AST.
- Evidencia: `products-launcher/products-ms/src/products/products.controller.ts:25` (findOne).
- Certeza: alta sobre símbolos/tipos; comportamiento esperado y garantías runtime pendientes.
- Pruebas relacionadas: testing.md y testInventory de audit.json; asociación a operación pendiente.
- Fuente: código observado; requisitos funcionales particulares pendientes de aprobación.

Criterios de aceptación propuestos:

- Invocar ProductsController.findOne mediante su contrato registrado con entrada válida y comprobar retorno declarado inferido/no declarado.
- Probar entrada inválida y las ramas de error/delegación identificadas sin efectos no autorizados.
- Comprobar permiso y compañía antes de permitir acceso al recurso cuando aplique.

### launcher-products-ms-F001-O04 — ProductsController.update

- Propietario: launcher-products-ms; grupo launcher-products-ms-F001.
- Descripción observada: MessagePattern {cmd:update_product} [registered-static].
- Actor: consumidor correspondiente al transporte; identidad/rol permitido pendientes.
- Entradas: updateProductDto: `UpdateProductDto`.
- Precondiciones: condiciones con símbolos no localizadas en método; revisión de delegados pendiente.
- Flujo principal: this.productsService.update.
- Flujos alternativos: ramas condicionales/catch requieren reconstrucción semántica y confirmación.
- Reglas y validaciones: behavior observado; ver business-rules.md; no se elevan hipótesis a requisito.
- Estados/transiciones: pendientes de confirmación por entidad y operación.
- Persistencia: comprobar efectos de llamadas identificadas en repositorios; no verificada.
- Eventos: correlacionar calls emit/send/publish con events.md; efecto de entrega pendiente.
- Errores construidos: no localizados directamente; revisar delegados.
- Permisos e invariantes: revisar metadata del handler/clase y filtros por compañía; invariants.md.
- Retorno declarado: `inferido/no declarado`.
- Estado: Implementada sin verificar; ninguna ejecución de este contrato establecida por análisis AST.
- Evidencia: `products-launcher/products-ms/src/products/products.controller.ts:34` (update).
- Certeza: alta sobre símbolos/tipos; comportamiento esperado y garantías runtime pendientes.
- Pruebas relacionadas: testing.md y testInventory de audit.json; asociación a operación pendiente.
- Fuente: código observado; requisitos funcionales particulares pendientes de aprobación.

Criterios de aceptación propuestos:

- Invocar ProductsController.update mediante su contrato registrado con entrada válida y comprobar retorno declarado inferido/no declarado.
- Probar entrada inválida y las ramas de error/delegación identificadas sin efectos no autorizados.
- Comprobar permiso y compañía antes de permitir acceso al recurso cuando aplique.

### launcher-products-ms-F001-O05 — ProductsController.remove

- Propietario: launcher-products-ms; grupo launcher-products-ms-F001.
- Descripción observada: MessagePattern {cmd:delete_product} [registered-static].
- Actor: consumidor correspondiente al transporte; identidad/rol permitido pendientes.
- Entradas: payload: `{ id: number | string; companyId?: string }`.
- Precondiciones: condiciones con símbolos no localizadas en método; revisión de delegados pendiente.
- Flujo principal: this.productsService.remove.
- Flujos alternativos: ramas condicionales/catch requieren reconstrucción semántica y confirmación.
- Reglas y validaciones: behavior observado; ver business-rules.md; no se elevan hipótesis a requisito.
- Estados/transiciones: pendientes de confirmación por entidad y operación.
- Persistencia: comprobar efectos de llamadas identificadas en repositorios; no verificada.
- Eventos: correlacionar calls emit/send/publish con events.md; efecto de entrega pendiente.
- Errores construidos: no localizados directamente; revisar delegados.
- Permisos e invariantes: revisar metadata del handler/clase y filtros por compañía; invariants.md.
- Retorno declarado: `inferido/no declarado`.
- Estado: Implementada sin verificar; ninguna ejecución de este contrato establecida por análisis AST.
- Evidencia: `products-launcher/products-ms/src/products/products.controller.ts:40` (remove).
- Certeza: alta sobre símbolos/tipos; comportamiento esperado y garantías runtime pendientes.
- Pruebas relacionadas: testing.md y testInventory de audit.json; asociación a operación pendiente.
- Fuente: código observado; requisitos funcionales particulares pendientes de aprobación.

Criterios de aceptación propuestos:

- Invocar ProductsController.remove mediante su contrato registrado con entrada válida y comprobar retorno declarado inferido/no declarado.
- Probar entrada inválida y las ramas de error/delegación identificadas sin efectos no autorizados.
- Comprobar permiso y compañía antes de permitir acceso al recurso cuando aplique.

### launcher-products-ms-F001-O06 — ProductsController.validateProducts

- Propietario: launcher-products-ms; grupo launcher-products-ms-F001.
- Descripción observada: MessagePattern {cmd:validate_products} [registered-static].
- Actor: consumidor correspondiente al transporte; identidad/rol permitido pendientes.
- Entradas: payload: `number[] | { ids: number[]; companyId?: string }`.
- Precondiciones: condiciones con símbolos no localizadas en método; revisión de delegados pendiente.
- Flujo principal: this.productsService.validateProducts.
- Flujos alternativos: ramas condicionales/catch requieren reconstrucción semántica y confirmación.
- Reglas y validaciones: behavior observado; ver business-rules.md; no se elevan hipótesis a requisito.
- Estados/transiciones: pendientes de confirmación por entidad y operación.
- Persistencia: comprobar efectos de llamadas identificadas en repositorios; no verificada.
- Eventos: correlacionar calls emit/send/publish con events.md; efecto de entrega pendiente.
- Errores construidos: no localizados directamente; revisar delegados.
- Permisos e invariantes: revisar metadata del handler/clase y filtros por compañía; invariants.md.
- Retorno declarado: `inferido/no declarado`.
- Estado: Implementada sin verificar; ninguna ejecución de este contrato establecida por análisis AST.
- Evidencia: `products-launcher/products-ms/src/products/products.controller.ts:46` (validateProducts).
- Certeza: alta sobre símbolos/tipos; comportamiento esperado y garantías runtime pendientes.
- Pruebas relacionadas: testing.md y testInventory de audit.json; asociación a operación pendiente.
- Fuente: código observado; requisitos funcionales particulares pendientes de aprobación.

Criterios de aceptación propuestos:

- Invocar ProductsController.validateProducts mediante su contrato registrado con entrada válida y comprobar retorno declarado inferido/no declarado.
- Probar entrada inválida y las ramas de error/delegación identificadas sin efectos no autorizados.
- Comprobar permiso y compañía antes de permitir acceso al recurso cuando aplique.
