# Mensajes y eventos — launcher-products-ms

## Recepción

- MessagePattern `{cmd:create_product}`: `products-launcher/products-ms/src/products/products.controller.ts:12`; registered-static.
- MessagePattern `{cmd:find_all_products}`: `products-launcher/products-ms/src/products/products.controller.ts:15`; registered-static.
- MessagePattern `{cmd:find_one_product}`: `products-launcher/products-ms/src/products/products.controller.ts:21`; registered-static.
- MessagePattern `{cmd:update_product}`: `products-launcher/products-ms/src/products/products.controller.ts:30`; registered-static.
- MessagePattern `{cmd:delete_product}`: `products-launcher/products-ms/src/products/products.controller.ts:36`; registered-static.
- MessagePattern `{cmd:validate_products}`: `products-launcher/products-ms/src/products/products.controller.ts:42`; registered-static.

## Emisión y consumo por llamadas

Sin llamadas literales localizadas; revisar contratos dinámicos.

Un emit de ClientProxy no prueba entrega persistida. Request/reply, ack, reintentos, garantías JetStream e idempotencia deben comprobarse por transporte real.
