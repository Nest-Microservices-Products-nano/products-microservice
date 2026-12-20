import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationDto } from 'src/common';
import { RpcException } from '@nestjs/microservices';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product } from './schemas/product.schema';
import { Counter } from './schemas/counter.schema';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger('ProductService');

  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<Product>,
    @InjectModel(Counter.name)
    private readonly counterModel: Model<Counter>,
  ) {}

  /**
   * Per-company auto-increment. Each company has its own sequence so numeric
   * ids do not collide across tenants and remain compact (1, 2, 3...).
   */
  private async getNextSequence(companyId: string): Promise<number> {
    const seqName = `productId:${companyId}`;
    const updated = await this.counterModel.findByIdAndUpdate(
      seqName,
      { $inc: { seq: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    return updated.seq;
  }

  async create(createProductDto: CreateProductDto) {
    if (!createProductDto.companyId) {
      throw new RpcException({
        message: 'companyId is required to create a product',
        status: HttpStatus.BAD_REQUEST,
      });
    }
    const nextId = await this.getNextSequence(createProductDto.companyId);
    const created = new this.productModel({
      id: nextId,
      companyId: createProductDto.companyId,
      name: createProductDto.name,
      description: createProductDto.description ?? '',
      price: createProductDto.price,
      currency: createProductDto.currency ?? 'ARS',
      sku: createProductDto.sku ?? '',
      imageUrl: createProductDto.imageUrl ?? '',
      category: createProductDto.category ?? '',
      stock: createProductDto.stock ?? 0,
      available: createProductDto.available ?? true,
    });
    return await created.save();
  }

  async findAll(paginationDto: PaginationDto) {
    const { page = 1, limit = 10, companyId, category } = paginationDto;
    if (!companyId) {
      throw new RpcException({
        message: 'companyId is required to list products',
        status: HttpStatus.BAD_REQUEST,
      });
    }
    const filter: Record<string, unknown> = { available: true, companyId };
    if (category) filter.category = category;

    const total = await this.productModel.countDocuments(filter);
    const lastPage = Math.ceil(total / limit);
    const data = await this.productModel
      .find(filter)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ id: 1 })
      .lean<Product[]>()
      .exec();

    return {
      data,
      meta: {
        total,
        page,
        lastPage,
      },
    };
  }

  async findOne(id: number, companyId: string) {
    if (!companyId) {
      throw new RpcException({
        message: 'companyId is required',
        status: HttpStatus.BAD_REQUEST,
      });
    }
    const filter: Record<string, unknown> = { id, available: true, companyId };
    const product = await this.productModel
      .findOne(filter)
      .lean<Product | null>()
      .exec();
    if (!product) {
      throw new RpcException({
        message: `Product with id: #${id} Not Found`,
        status: HttpStatus.NOT_FOUND,
      });
    }
    return product;
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    const { id: __, companyId, ...data } = updateProductDto as any;
    await this.findOne(id, companyId);

    const filter: Record<string, unknown> = { id, companyId };

    await this.productModel.updateOne(filter, { $set: data });
    return await this.productModel
      .findOne(filter)
      .lean<Product | null>()
      .exec();
  }

  async remove(id: number, companyId: string) {
    await this.findOne(id, companyId);
    const filter: Record<string, unknown> = { id, companyId };
    await this.productModel.updateOne(filter, { $set: { available: false } });
    return await this.productModel
      .findOne(filter)
      .lean<Product | null>()
      .exec();
  }

  /**
   * Validate that the given numeric ids exist (and belong to companyId when
   * provided). Accepts both legacy `number[]` payload and `{ ids, companyId }`.
   */
  async validateProducts(
    payload: number[] | { ids: number[]; companyId?: string },
  ) {
    const ids = Array.isArray(payload) ? payload : payload.ids;
    const companyId = Array.isArray(payload) ? undefined : payload.companyId;
    const uniqueIds = Array.from(new Set(ids));

    const filter: Record<string, unknown> = { id: { $in: uniqueIds } };
    if (companyId) filter.companyId = companyId;

    const products = await this.productModel
      .find(filter)
      .lean<Product[]>()
      .exec();
    if (products.length !== uniqueIds.length) {
      throw new RpcException({
        message: 'Some products were not found',
        status: HttpStatus.BAD_REQUEST,
      });
    }
    return products;
  }
}
