/**
 * Seed script for products-ms.
 *
 * Inserts a small catalog for a given companyId.
 *
 * Usage (from products-ms folder):
 *   pnpm exec ts-node scripts/seed-products.ts
 *   # or override the company:
 *   SEED_COMPANY_ID=6879bddfbb2b1e37dc9051ca pnpm exec ts-node scripts/seed-products.ts
 *
 * From inside the docker container:
 *   docker exec -it products-launcher-products-ms-1 \
 *     node -r ts-node/register scripts/seed-products.ts
 */
import 'dotenv/config';
import mongoose, { Schema } from 'mongoose';

const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI;
const COMPANY_ID =
  process.env.SEED_COMPANY_ID || '6879bddfbb2b1e37dc9051ca';
const RESET = process.env.SEED_RESET === 'true';

if (!MONGO_URI) {
  console.error('❌ Missing MONGODB_URI env var');
  process.exit(1);
}

// Local schemas (avoid pulling Nest-specific decorators in a plain script).
const ProductSchema = new Schema(
  {
    companyId: { type: String, required: true, index: true },
    id: { type: Number, required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'ARS' },
    sku: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    category: { type: String, default: '' },
    stock: { type: Number, default: 0, min: 0 },
    available: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'products' },
);
ProductSchema.index({ companyId: 1, id: 1 }, { unique: true });

const CounterSchema = new Schema(
  {
    _id: { type: String, required: true },
    seq: { type: Number, required: true, default: 0 },
  },
  { collection: 'counters' },
);

const ProductModel = mongoose.model('Product', ProductSchema);
const CounterModel = mongoose.model('Counter', CounterSchema);

const SAMPLE_PRODUCTS: Array<{
  name: string;
  description: string;
  price: number;
  currency?: string;
  sku?: string;
  imageUrl?: string;
  category?: string;
  stock?: number;
}> = [
  {
    name: 'Café molido 500g',
    description: 'Blend tostado medio, ideal para cafetera de filtro.',
    price: 4500,
    sku: 'CAF-500',
    category: 'Almacén',
    stock: 30,
    imageUrl: 'https://placehold.co/600x600?text=Cafe',
  },
  {
    name: 'Yerba mate 1kg',
    description: 'Yerba con palo, suave y aromática.',
    price: 3200,
    sku: 'YER-1K',
    category: 'Almacén',
    stock: 50,
    imageUrl: 'https://placehold.co/600x600?text=Yerba',
  },
  {
    name: 'Auriculares bluetooth',
    description: 'Inalámbricos, batería 8h, micrófono integrado.',
    price: 28999,
    sku: 'AUD-BT-01',
    category: 'Electrónica',
    stock: 12,
    imageUrl: 'https://placehold.co/600x600?text=Auriculares',
  },
  {
    name: 'Remera básica algodón',
    description: 'Talles S/M/L/XL, 100% algodón.',
    price: 7500,
    sku: 'REM-BAS',
    category: 'Indumentaria',
    stock: 80,
    imageUrl: 'https://placehold.co/600x600?text=Remera',
  },
  {
    name: 'Cuaderno tapa dura A5',
    description: '100 hojas rayadas, tapa dura.',
    price: 2200,
    sku: 'CUA-A5',
    category: 'Librería',
    stock: 100,
    imageUrl: 'https://placehold.co/600x600?text=Cuaderno',
  },
];

async function main() {
  console.log(`🔌 Connecting to ${MONGO_URI!.replace(/:[^:@]+@/, ':***@')}`);
  await mongoose.connect(MONGO_URI!);
  console.log(`✅ Connected. Seeding for companyId=${COMPANY_ID}`);

  if (RESET) {
    const del = await ProductModel.deleteMany({ companyId: COMPANY_ID });
    await CounterModel.deleteOne({ _id: `productId:${COMPANY_ID}` });
    console.log(`🧹 Removed ${del.deletedCount} existing products for company.`);
  }

  for (const p of SAMPLE_PRODUCTS) {
    const sku = p.sku || '';
    const existing = sku
      ? await ProductModel.findOne({ companyId: COMPANY_ID, sku })
      : null;
    if (existing) {
      console.log(`⏭️  Skipping existing sku=${sku} (id=${existing.get('id')})`);
      continue;
    }
    const seq = await CounterModel.findByIdAndUpdate(
      `productId:${COMPANY_ID}`,
      { $inc: { seq: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    const created = await ProductModel.create({
      companyId: COMPANY_ID,
      id: seq!.seq,
      name: p.name,
      description: p.description,
      price: p.price,
      currency: p.currency || 'ARS',
      sku,
      imageUrl: p.imageUrl || '',
      category: p.category || '',
      stock: p.stock ?? 0,
      available: true,
    });
    console.log(`✅ Created #${created.get('id')} ${created.get('name')}`);
  }

  const total = await ProductModel.countDocuments({ companyId: COMPANY_ID });
  console.log(`🎉 Done. Total products for company: ${total}`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('❌ Seed failed', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
