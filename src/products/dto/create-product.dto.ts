import { Type } from 'class-transformer';
import {
    IsBoolean,
    IsInt,
    IsMongoId,
    IsNumber,
    IsOptional,
    IsString,
    Min,
} from 'class-validator';

export class CreateProductDto {
    // Multi-tenant scope — required for every product.
    @IsMongoId()
    public companyId: string;

    @IsString()
    public name: string;

    @IsOptional()
    @IsString()
    public description?: string;

    @IsNumber({ maxDecimalPlaces: 4 })
    @Min(0)
    @Type(() => Number)
    public price: number;

    @IsOptional()
    @IsString()
    public currency?: string;

    @IsOptional()
    @IsString()
    public sku?: string;

    @IsOptional()
    @IsString()
    public imageUrl?: string;

    @IsOptional()
    @IsString()
    public category?: string;

    @IsOptional()
    @IsInt()
    @Min(0)
    @Type(() => Number)
    public stock?: number;

    @IsOptional()
    @IsBoolean()
    public available?: boolean;
}
