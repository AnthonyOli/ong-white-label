import { IsEnum, IsOptional } from 'class-validator';
import {
  AnimalStatus,
  Specie,
} from '../../generated/prisma/enums.js';

export class ListAnimalsQueryDto {
  @IsOptional()
  @IsEnum(AnimalStatus)
  status?: AnimalStatus;

  @IsOptional()
  @IsEnum(Specie)
  specie?: Specie;
}
