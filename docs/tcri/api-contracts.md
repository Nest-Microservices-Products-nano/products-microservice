# Contratos técnicos — launcher-products-ms

Extracción AST de firmas, registro y llamadas; no demuestra runtime. Prefijos globales, DTO validation y compatibilidad pendientes.

| Tipo | Contrato | Símbolo | Registro | Evidencia |
|---|---|---|---|---|
| MessagePattern | `{cmd:create_product}` | create | registered-static | `products-launcher/products-ms/src/products/products.controller.ts:12` |
| MessagePattern | `{cmd:find_all_products}` | findAll | registered-static | `products-launcher/products-ms/src/products/products.controller.ts:15` |
| MessagePattern | `{cmd:find_one_product}` | findOne | registered-static | `products-launcher/products-ms/src/products/products.controller.ts:21` |
| MessagePattern | `{cmd:update_product}` | update | registered-static | `products-launcher/products-ms/src/products/products.controller.ts:30` |
| MessagePattern | `{cmd:delete_product}` | remove | registered-static | `products-launcher/products-ms/src/products/products.controller.ts:36` |
| MessagePattern | `{cmd:validate_products}` | validateProducts | registered-static | `products-launcher/products-ms/src/products/products.controller.ts:42` |

Entradas, retorno y delegaciones en audit.json. No demostrado no equivale a desconectado confirmado.
