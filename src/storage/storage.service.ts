import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Optional,
} from '@nestjs/common';
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'node:crypto';

export const PHOTO_CONTENT_TYPE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const PRESIGN_EXPIRES_IN_SECONDS = 300;

@Injectable()
export class StorageService {
  private readonly s3: S3Client;

  constructor(@Optional() s3?: S3Client) {
    this.s3 =
      s3 ??
      new S3Client({
        region: process.env.S3_REGION ?? process.env.AWS_REGION,
      });
  }

  buildPhotoKey(
    tenantSlug: string,
    animalId: string,
    contentType: string,
  ): string {
    const ext = PHOTO_CONTENT_TYPE_EXTENSIONS[contentType];
    if (!ext) {
      throw new BadRequestException(
        'Tipo de imagem não suportado (use JPEG, PNG ou WebP)',
      );
    }
    return `${tenantSlug}/animals/${animalId}/${randomUUID()}.${ext}`;
  }

  publicUrlFor(key: string): string {
    const { bucket, region } = this.config();
    return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
  }

  async presignPut(key: string, contentType: string): Promise<string> {
    const { bucket } = this.config();
    return getSignedUrl(
      this.s3,
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        ContentType: contentType,
      }),
      { expiresIn: PRESIGN_EXPIRES_IN_SECONDS },
    );
  }

  async deleteObject(key: string): Promise<void> {
    const { bucket } = this.config();
    await this.s3.send(
      new DeleteObjectCommand({ Bucket: bucket, Key: key }),
    );
  }

  private config(): { bucket: string; region: string } {
    const bucket = process.env.S3_BUCKET;
    if (!bucket) {
      throw new InternalServerErrorException('S3_BUCKET não definida');
    }
    const region = process.env.S3_REGION ?? process.env.AWS_REGION;
    if (!region) {
      throw new InternalServerErrorException('S3_REGION não definida');
    }
    return { bucket, region };
  }
}
