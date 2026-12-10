import { IsOptional, IsUUID } from 'class-validator';

export class ListDonationsQueryDto {
  @IsOptional()
  @IsUUID()
  campaignId?: string;
}
