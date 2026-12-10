import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { AdoptionStatus } from '../../generated/prisma/enums.js';

export class ListAdoptionRequestsQueryDto {
  @ApiPropertyOptional({ enum: AdoptionStatus })
  @IsOptional()
  @IsEnum(AdoptionStatus)
  status?: AdoptionStatus;
}
