import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

export class DeletePhotoDto {
  @ApiProperty({ example: 'minha-ong/animals/<uuid>/<uuid>.jpg' })
  @IsString()
  @MaxLength(1024)
  key: string;
}
