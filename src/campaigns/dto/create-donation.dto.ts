import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateDonationDto {
  @IsUUID()
  campaignId: string;

  @IsOptional()
  @IsUUID()
  sponsorId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  donorName?: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount: number;

  @IsOptional()
  @IsDateString()
  receivedAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}
