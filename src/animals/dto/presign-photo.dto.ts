import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { PhotoSubtype } from '../../generated/prisma/enums.js';
import { PHOTO_CONTENT_TYPE_EXTENSIONS } from '../../storage/storage.service.js';

const SUPPORTED_CONTENT_TYPES = Object.keys(
  PHOTO_CONTENT_TYPE_EXTENSIONS,
);

export class PresignPhotoDto {
  @ApiProperty({
    example: 'image/jpeg',
    enum: SUPPORTED_CONTENT_TYPES,
    description:
      'O PUT na URL assinada precisa enviar este mesmo Content-Type',
  })
  @IsString()
  @IsIn(SUPPORTED_CONTENT_TYPES)
  contentType: string;

  @ApiPropertyOptional({
    enum: PhotoSubtype,
    default: PhotoSubtype.GALLERY,
    description: 'Papel da foto; omitido vira foto da galeria',
  })
  @IsOptional()
  @IsEnum(PhotoSubtype)
  subtype?: PhotoSubtype;
}
