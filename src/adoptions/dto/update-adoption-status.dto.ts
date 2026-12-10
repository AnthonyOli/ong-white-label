import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { AdoptionStatus } from '../../generated/prisma/enums.js';

export class UpdateAdoptionStatusDto {
  @ApiProperty({
    enum: [AdoptionStatus.APPROVED, AdoptionStatus.REJECTED],
    description:
      'APPROVED aprova o pedido e marca o animal como adotado; ' +
      'REJECTED rejeita o pedido',
  })
  @IsIn([AdoptionStatus.APPROVED, AdoptionStatus.REJECTED])
  status: 'APPROVED' | 'REJECTED';
}
