import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsMongoId,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateStoreCategoryDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  logoUrl?: string;
}

export class UpdateStoreCategoryDto extends PartialType(CreateStoreCategoryDto) {}

export class SetHighlightsDto {
  @ApiProperty({ type: [String], description: 'Destaques, na ordem em que aparecem' })
  @IsArray()
  @ArrayMaxSize(20)
  @IsMongoId({ each: true })
  ids: string[];
}

export class AssignProductsDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMaxSize(500)
  @IsMongoId({ each: true })
  productIds: string[];
}
