import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateAdoptionRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  requesterName: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.replace(/\D/g, '') : value,
  )
  @Matches(/^\d{10,15}$/, {
    message: 'Telefone deve conter de 10 a 15 dígitos',
  })
  requesterPhone: string;

  @IsOptional()
  @IsEmail()
  requesterEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  message?: string;
}
