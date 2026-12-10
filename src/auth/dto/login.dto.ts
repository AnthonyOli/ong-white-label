import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ format: 'email' })
  @IsEmail()
  email: string;

  // Sem mínimo de tamanho: quem decide é o hash gravado, para senhas
  // cadastradas sob a política antiga continuarem entrando.
  @ApiProperty({ format: 'password' })
  @IsString()
  password: string;
}
