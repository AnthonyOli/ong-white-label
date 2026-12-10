import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import {
  AnimalStatus,
  Specie,
} from '../../generated/prisma/enums.js';

export class ListAnimalsQueryDto {
  @ApiPropertyOptional({ enum: AnimalStatus })
  @IsOptional()
  @IsEnum(AnimalStatus)
  status?: AnimalStatus;

  @ApiPropertyOptional({ enum: Specie })
  @IsOptional()
  @IsEnum(Specie)
  specie?: Specie;
}
