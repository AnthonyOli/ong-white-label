import { IsEnum, IsOptional } from 'class-validator';
import { AdoptionStatus } from '../../generated/prisma/enums.js';

export class ListAdoptionRequestsQueryDto {
  @IsOptional()
  @IsEnum(AdoptionStatus)
  status?: AdoptionStatus;
}
