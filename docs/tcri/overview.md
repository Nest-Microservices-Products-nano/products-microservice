# launcher-products-ms

Catálogo: altas, consulta, modificación, baja y validación de productos.

- Clasificación: Microservicio.
- Estado: Implementada sin verificar; ninguna funcionalidad verificada por ejecución.
- Ruta: `products-launcher/products-ms`.
- Stack declarado: @nestjs/axios, @nestjs/common, @nestjs/core, @nestjs/mapped-types, @nestjs/microservices, @nestjs/mongoose, @nestjs/platform-express, mongoose, nats. Las dependencias instaladas no prueban uso.
- Responsable: agente `launcher-products-ms`; propiedad funcional pendiente de aprobación salvo decisiones del usuario.
- Configuración: revisar nombres de variables en src/config sin copiar valores; no leer .env.

## Módulos registrados por análisis estático

- `products-launcher/products-ms/src/app.module.ts`
- `products-launcher/products-ms/src/products/products.module.ts`

## Hallazgos



El inventario máquina está en [audit.json](audit.json).

## Entidades y DTOs localizados

- DTO `PaginationDto` — `products-launcher/products-ms/src/common/dto/pagination.dto.ts`
- DTO `CreateProductDto` — `products-launcher/products-ms/src/products/dto/create-product.dto.ts`
- DTO `UpdateProductDto` — `products-launcher/products-ms/src/products/dto/update-product.dto.ts`
- entity `Product` — `products-launcher/products-ms/src/products/entities/product.entity.ts`
- schema `Counter` — `products-launcher/products-ms/src/products/schemas/counter.schema.ts`
- schema `Product` — `products-launcher/products-ms/src/products/schemas/product.schema.ts`
