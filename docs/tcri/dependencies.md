# Dependencias — launcher-products-ms

## Persistencia y colas observadas

- MongooseModule — `products-launcher/products-ms/src/app.module.ts:3`
- MongooseModule — `products-launcher/products-ms/src/products/products.module.ts:6`

## Comunicaciones

Ver [events.md](events.md) y dependencies en [audit.json](audit.json). Resolver productores/consumidores en el mapa global, sin elegir propietario unilateralmente.

## Pendientes

Bases y entidades específicas, dependencias proveedor, HTTP dinámico y variantes fuera del launcher requieren consolidación. No leer valores secretos ni conectar producción.
