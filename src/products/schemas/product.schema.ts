import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

@Schema({ timestamps: true, collection: 'products' })
export class Product {
  // Multi-tenant scope. Stored as the company's ObjectId hex string for
  // simplicity (avoids ObjectId casting between microservices).
  @Prop({ type: String, required: true, index: true })
  companyId: string;

  // Per-company auto-incrementing numeric id (legacy callers expect a number).
  @Prop({ type: Number, required: true, index: true })
  id: number;

  @Prop({ type: String, required: true, trim: true })
  name: string;

  @Prop({ type: String, default: '' })
  description: string;

  @Prop({ type: Number, required: true, min: 0 })
  price: number;

  @Prop({ type: String, default: 'ARS', uppercase: true, trim: true })
  currency: string;

  @Prop({ type: String, default: '', trim: true })
  sku: string;

  @Prop({ type: String, default: '' })
  imageUrl: string;

  @Prop({ type: String, default: '', trim: true })
  category: string;

  @Prop({ type: Number, default: 0, min: 0 })
  stock: number;

  @Prop({ type: Boolean, default: true })
  available: boolean;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

// Compound uniqueness so each company has its own id sequence.
ProductSchema.index({ companyId: 1, id: 1 }, { unique: true });
ProductSchema.index({ companyId: 1, sku: 1 }, {
  unique: true,
  partialFilterExpression: { sku: { $type: 'string', $ne: '' } },
});
