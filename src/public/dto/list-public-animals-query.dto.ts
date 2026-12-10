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
  @IsOptional()
  @IsEnum(Specie)
  specie?: Specie;

  @IsOptional()
  @IsEnum(Personality)
  personality?: Personality;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
