import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Client } from 'minio';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MinioService implements OnModuleInit {
  private readonly logger = new Logger(MinioService.name);
  private client: Client;
  private readonly bucketName: string;

  constructor(private configService: ConfigService) {
    this.bucketName = this.configService.get<string>(
      'MINIO_BUCKET',
      'filenest-uploads',
    );

    const useSSL = this.configService.get<string>('MINIO_USE_SSL', 'false');

    this.client = new Client({
      endPoint: this.configService.get<string>('MINIO_ENDPOINT', 'localhost'),
      port: this.configService.get<number>('MINIO_PORT', 9000),
      useSSL: useSSL === 'true',
      accessKey: this.configService.get<string>(
        'MINIO_ACCESS_KEY',
        'minioadmin',
      ),
      secretKey: this.configService.get<string>(
        'MINIO_SECRET_KEY',
        'minioadmin',
      ),
    });
  }

  async onModuleInit() {
    try {
      const exists = await this.client.bucketExists(this.bucketName);
      if (!exists) {
        await this.client.makeBucket(this.bucketName, 'us-east-1');
        this.logger.log(`Bucket "${this.bucketName}" created successfully`);
      } else {
        this.logger.log(`Bucket "${this.bucketName}" already exists`);
      }
    } catch (error) {
      // Handle case where bucket already exists (common in development)
      if (error.code === 'BucketAlreadyOwnedByYou') {
        this.logger.log(`Bucket "${this.bucketName}" already exists and is owned by you`);
      } else {
        this.logger.error(`Error initializing MinIO bucket: ${error.message}`);
        // Don't throw error to prevent app from crashing
        this.logger.warn('Continuing without MinIO bucket initialization');
      }
    }
  }

  async upload(
    stream: any,
    size: number,
    filename: string,
    userId: string,
  ): Promise<string> {
    const path = `${userId}/${Date.now()}-${filename}`;
    try {
      await this.client.putObject(this.bucketName, path, stream, size);
      this.logger.log(`File uploaded successfully: ${path}`);
      return path;
    } catch (error) {
      this.logger.error(`Error uploading file: ${error.message}`);
      throw error;
    }
  }

  async getFileUrl(path: string): Promise<string> {
    try {
      return await this.client.presignedGetObject(this.bucketName, path, 3600);
    } catch (error) {
      this.logger.error(`Error generating file URL: ${error.message}`);
      throw error;
    }
  }
}
