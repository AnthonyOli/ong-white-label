import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import {
  Personality,
  Specie,
} from '../../generated/prisma/enums.js';

export class ListPublicAnimalsQueryDto {
  @ApiPropertyOptional({ enum: Specie })
  @IsOptional()
  @IsEnum(Specie)
  specie?: Specie;

  @ApiPropertyOptional({ enum: Personality })
  @IsOptional()
  @IsEnum(Personality)
  personality?: Personality;

  @ApiPropertyOptional({
    maxLength: 100,
    description: 'Busca por nome ou descrição do animal',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
