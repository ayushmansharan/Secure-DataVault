import { IsString, IsOptional, IsObject, IsEnum, IsInt, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export enum DataClassification {
  PUBLIC = 'PUBLIC',
  INTERNAL = 'INTERNAL',
  CONFIDENTIAL = 'CONFIDENTIAL',
  RESTRICTED = 'RESTRICTED',
  PII = 'PII',
  SENSITIVE = 'SENSITIVE',
}

export enum DataCategory {
  PERSONAL_INFO = 'PERSONAL_INFO',
  FINANCIAL = 'FINANCIAL',
  HEALTH = 'HEALTH',
  COMMUNICATION = 'COMMUNICATION',
  LOCATION = 'LOCATION',
  BIOMETRIC = 'BIOMETRIC',
  BEHAVIORAL = 'BEHAVIORAL',
  MEDIA = 'MEDIA',
  DOCUMENTS = 'DOCUMENTS',
  OTHER = 'OTHER',
}

export class CreateVaultItemDto {
  @ApiProperty({ description: 'Raw data to be encrypted and stored' })
  @IsString()
  data: string;

  @ApiProperty({ enum: DataCategory, description: 'Data category for classification' })
  @IsEnum(DataCategory)
  category: DataCategory;

  @ApiProperty({ enum: DataClassification, description: 'Security classification level' })
  @IsEnum(DataClassification)
  classification: DataClassification;

  @ApiPropertyOptional({ description: 'Additional metadata for the data item' })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class UpdateVaultItemDto {
  @ApiPropertyOptional({ enum: DataCategory })
  @IsOptional()
  @IsEnum(DataCategory)
  category?: DataCategory;

  @ApiPropertyOptional({ enum: DataClassification })
  @IsOptional()
  @IsEnum(DataClassification)
  classification?: DataClassification;

  @ApiPropertyOptional({ description: 'Updated metadata' })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class VaultQueryDto {
  @ApiPropertyOptional({ enum: DataCategory })
  @IsOptional()
  @IsEnum(DataCategory)
  category?: DataCategory;

  @ApiPropertyOptional({ minimum: 1, maximum: 100, default: 50 })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({ minimum: 0, default: 0 })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt()
  @Min(0)
  offset?: number;
}