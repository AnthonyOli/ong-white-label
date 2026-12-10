import { IsIn } from 'class-validator';
import { AdoptionStatus } from '../../generated/prisma/enums.js';

export class UpdateAdoptionStatusDto {
  @IsIn([AdoptionStatus.APPROVED, AdoptionStatus.REJECTED])
  status: 'APPROVED' | 'REJECTED';
}
