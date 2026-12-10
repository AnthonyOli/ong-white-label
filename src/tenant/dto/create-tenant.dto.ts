import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class CreateTenantDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(63)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message:
      'slug deve conter apenas letras minúsculas, números e hífens',
  })
  slug: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;
}
