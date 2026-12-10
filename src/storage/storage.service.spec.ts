import {
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { DeleteObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { jest } from '@jest/globals';
import { StorageService } from './storage.service.js';

const ENV_KEYS = [
  'S3_BUCKET',
  'S3_REGION',
  'AWS_REGION',
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
] as const;

describe('StorageService', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    for (const key of ENV_KEYS) {
      delete process.env[key];
    }
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (originalEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = originalEnv[key];
      }
    }
  });

  it('buildPhotoKey scopes the key by tenant slug and animal', () => {
    const service = new StorageService();
    const key = service.buildPhotoKey(
      'minha-ong',
      'animal-1',
      'image/png',
    );

    expect(key).toMatch(/^minha-ong\/animals\/animal-1\/.+\.png$/);
  });

  it('buildPhotoKey maps each supported content type to its extension', () => {
    const service = new StorageService();

    expect(
      service.buildPhotoKey('ong', 'a', 'image/jpeg'),
    ).toMatch(/\.jpg$/);
    expect(
      service.buildPhotoKey('ong', 'a', 'image/webp'),
    ).toMatch(/\.webp$/);
  });

  it('buildPhotoKey rejects unsupported content types', () => {
    const service = new StorageService();

    expect(() =>
      service.buildPhotoKey('ong', 'a', 'application/pdf'),
    ).toThrow(BadRequestException);
  });

  it('publicUrlFor builds the bucket URL for the key', () => {
    process.env.S3_BUCKET = 'fotos-ong';
    process.env.S3_REGION = 'sa-east-1';
    const service = new StorageService();

    expect(service.publicUrlFor('ong/animals/a/b.jpg')).toBe(
      'https://fotos-ong.s3.sa-east-1.amazonaws.com/ong/animals/a/b.jpg',
    );
  });

  it('publicUrlFor falls back to AWS_REGION', () => {
    process.env.S3_BUCKET = 'fotos-ong';
    process.env.AWS_REGION = 'us-east-1';
    const service = new StorageService();

    expect(service.publicUrlFor('k')).toBe(
      'https://fotos-ong.s3.us-east-1.amazonaws.com/k',
    );
  });

  it('presignPut signs an upload URL without network', async () => {
    process.env.S3_BUCKET = 'fotos-ong';
    process.env.S3_REGION = 'sa-east-1';
    process.env.AWS_ACCESS_KEY_ID = 'test';
    process.env.AWS_SECRET_ACCESS_KEY = 'test';
    const service = new StorageService();

    const url = await service.presignPut('ong/animals/a/b.jpg', 'image/jpeg');

    expect(url).toContain('fotos-ong.s3.sa-east-1.amazonaws.com');
    expect(url).toContain('ong/animals/a/b.jpg');
  });

  it('presignPut fails without bucket config', async () => {
    process.env.S3_REGION = 'sa-east-1';
    const service = new StorageService();

    await expect(
      service.presignPut('k', 'image/jpeg'),
    ).rejects.toThrow(InternalServerErrorException);
  });

  it('presignPut fails without region config', async () => {
    process.env.S3_BUCKET = 'fotos-ong';
    const service = new StorageService();

    await expect(
      service.presignPut('k', 'image/jpeg'),
    ).rejects.toThrow(InternalServerErrorException);
  });

  it('deleteObject sends the delete for bucket and key', async () => {
    process.env.S3_BUCKET = 'fotos-ong';
    process.env.S3_REGION = 'sa-east-1';
    const send = jest.fn().mockResolvedValue({});
    const service = new StorageService({ send } as unknown as S3Client);

    await service.deleteObject('ong/animals/a/b.jpg');

    expect(send).toHaveBeenCalledTimes(1);
    const command = send.mock.calls[0][0] as DeleteObjectCommand;
    expect(command).toBeInstanceOf(DeleteObjectCommand);
    expect(command.input).toEqual({
      Bucket: 'fotos-ong',
      Key: 'ong/animals/a/b.jpg',
    });
  });

  it('deleteObject fails without bucket config', async () => {
    process.env.S3_REGION = 'sa-east-1';
    const send = jest.fn();
    const service = new StorageService({ send } as unknown as S3Client);

    await expect(service.deleteObject('k')).rejects.toThrow(
      InternalServerErrorException,
    );
    expect(send).not.toHaveBeenCalled();
  });
});
