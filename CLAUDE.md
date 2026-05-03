# CLAUDE.md - Products Microservice

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estado del Servicio

**Estado**: ✅ Activo
**Archivos**: 36 items
**Propósito**: Catálogo de productos
**Tecnologías**: NestJS, Prisma
**Notas**: Usa Prisma para ORM

## 1. Introducción y Contexto

**products-ms** es el microservicio de gestión de productos/catálogo. Permite:

1. **Crear** y gestionar productos
2. **Categorizar** productos
3. **Gestionar** precios e inventario
4. **Buscar** y filtrar productos

**Propósito:** Microservicio NestJS para catálogo de productos.

**Tecnologías Core:**
- **Runtime:** Node.js 16+
- **Framework:** NestJS 10.x
- **Lenguaje:** TypeScript 4.x
- **Base de Datos:** MongoDB (Mongoose 8.x)
- **HTTP Client:** @nestjs/axios
- **Mensajería:** NATS 2.x
- **Validación:** class-validator, Joi

## 2. Guía de Comandos

```bash
# Instalación de dependencias
npm install

# Desarrollo local (con hot-reload)
npm run start:dev

# Build para producción
npm run build

# Producción
npm run start:prod

# Calidad de código
npm run lint
npm run format

# Tests
npm run test
npm run test:watch
npm run test:cov
npm run test:e2e
```

## 3. Arquitectura y Flujo de Datos

### Entry Point
`src/main.ts` - Bootstrap NestJS.

### Capas de Transporte

**HTTP (REST API)** - Puerto configurado por `PORT`
**NATS (Microservicio)** - Comunicación interna

### Flujo

**Crear Producto:**
```
Admin/Gateway
    ↓
POST /products
    ↓
ProductsService
    ↓
Mongoose create
    ↓
Retorna producto creado
```

## 4. Estructura de Carpetas

```
src/
├── app.module.ts
├── main.ts
├── products/               # Módulo principal
│   ├── products.controller.ts
│   ├── products.module.ts
│   ├── products.service.ts
│   ├── dto/
│   └── entities/
├── categories/             # Categorías
├── common/                 # Utilidades
└── config/                 # Configuración
```

## 5. Modelos de Datos / Entidades Clave

### Product
```typescript
{
  _id: ObjectId,
  companyId: string,
  
  // Básico
  name: string,
  description?: string,
  sku?: string,
  
  // Categoría
  categoryId?: string,
  tags?: string[],
  
  // Precios
  price: number,
  compareAtPrice?: number,  // Precio tachado
  currency: string,
  
  // Inventario
  inventory: {
    quantity: number,
    lowStockThreshold?: number,
    trackInventory: boolean
  },
  
  // Imágenes
  images?: string[],
  
  // Estado
  status: 'active' | 'draft' | 'archived',
  isVisible: boolean,
  
  // Variantes (opcional)
  variants?: {
    name: string,
    options: string[],
    prices?: number[]
  }[],
  
  // Metadata
  metadata?: Record<string, any>,
  
  createdAt: Date,
  updatedAt: Date
}
```

### Category
```typescript
{
  _id: ObjectId,
  companyId: string,
  name: string,
  description?: string,
  parentId?: string,         // Para subcategorías
  image?: string,
  sortOrder?: number,
  isActive: boolean,
  createdAt: Date
}
```

### CreateProductDto
```typescript
{
  companyId: string;
  name: string;
  description?: string;
  sku?: string;
  price: number;
  currency?: string;
  categoryId?: string;
  images?: string[];
  inventory?: {
    quantity: number;
    trackInventory?: boolean;
  };
  status?: ProductStatus;
}
```

## 6. Guía de Estilo y Convenciones

### Indentación y Formato
- **2 espacios** para indentación
- **Prettier** para formateo

### Naming Conventions
- **Clases:** PascalCase
- **Variables/Funciones:** camelCase

### Patrones de Código

**Service con Mongoose:**
```typescript
@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
  ) {}

  async create(dto: CreateProductDto) {
    const product = new this.productModel(dto);
    return product.save();
  }

  async findByCompany(companyId: string, filters?: ProductFilters) {
    return this.productModel.find({ companyId, ...filters });
  }
}
```

## 7. Configuración (Environment)

```bash
# Servicio
PORT=3000
NATS_SERVERS=nats://localhost:4222

# MongoDB
MONGODB_URI=mongodb://localhost:27017/products-ms
```

## 8. Inter-service Communication

### HTTP Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | /products | Crear producto |
| GET | /products | Listar productos |
| GET | /products/:id | Obtener producto |
| PATCH | /products/:id | Actualizar producto |
| DELETE | /products/:id | Eliminar producto |
| GET | /products/company/:companyId | Por compañía |
| GET | /categories | Listar categorías |
| POST | /categories | Crear categoría |

### NATS Subjects

| Subject | Descripción |
|---------|-------------|
| `products.create` | Crear producto |
| `products.findAll` | Listar productos |
| `products.findOne` | Obtener producto |
| `products.update` | Actualizar |
| `products.delete` | Eliminar |
| `products.checkStock` | Verificar stock |
| `products.updateStock` | Actualizar stock |

### Integraciones
- **orders-ms:** Consulta productos para órdenes
- **client-gateway:** Expone endpoints

## 9. Seguridad

### RLS / Segregación
- Todas las queries filtran por `companyId`
- Validar ownership del producto

### Validación
- Joi para validación de IDs
- class-validator para DTOs
- Verificar unicidad de SKU

### Rate Limiting
- Implementar en gateway
