import { IsMongoId, IsOptional, IsPositive, IsString } from 'class-validator';
import { Type } from 'class-transformer';
export class PaginationDto {
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  limit?: number = 10;

  // Optional multi-tenant filter — when present, only products of this
  // company are returned.
  @IsOptional()
  @IsMongoId()
  companyId?: string;

  @IsOptional()
  @IsString()
  category?: string;
}
