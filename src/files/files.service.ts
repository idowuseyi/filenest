import {
  Injectable,
  BadRequestException,
  Logger,
  PayloadTooLargeException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from 'src/users/entities/user.entity';
import { Repository } from 'typeorm';
import { FileUpload } from './entities/file-upload.entity';
import { MinioService } from '../storage/minio.service';
import { pubSub } from '../common/pubsub/pubsub';

interface FileUploadInput {
  filename: string;
  mimetype: string;
  encoding: string;
  createReadStream: () => NodeJS.ReadableStream;
}

@Injectable()
export class FilesService {
  private readonly logger = new Logger(FilesService.name);
  private readonly maxFileSize: number;

  constructor(
    @InjectRepository(FileUpload) private repo: Repository<FileUpload>,
    private minio: MinioService,
    private configService: ConfigService,
  ) {
    this.maxFileSize = this.configService.get<number>(
      'MAX_FILE_SIZE',
      10485760,
    ); // 10MB default
  }

  async upload(filePromise: Promise<FileUploadInput>, user: User) {
    try {
      const file = await filePromise;
      const { createReadStream, filename, mimetype, encoding } = file;

      if (!filename || !mimetype) {
        throw new BadRequestException('Invalid file data');
      }

      // Create a buffer to calculate file size
      const chunks: Buffer[] = [];
      const stream = createReadStream();

      for await (const chunk of stream) {
        chunks.push(Buffer.from(chunk));
      }

      const buffer = Buffer.concat(chunks);
      const size = buffer.length;

      // Validate file size
      if (size > this.maxFileSize) {
        throw new PayloadTooLargeException(
          `File size exceeds maximum allowed size of ${this.maxFileSize / 1024 / 1024}MB`,
        );
      }

      if (size === 0) {
        throw new BadRequestException('Cannot upload empty file');
      }

      // Create a new stream from buffer for MinIO
      const { Readable } = require('stream');
      const uploadStream = Readable.from(buffer);

      const path = await this.minio.upload(uploadStream, size, filename, user.id);

      const record = await this.repo.save(
        this.repo.create({
          filename,
          mimetype,
          size,
          storagePath: path,
          user,
        }),
      );

      this.logger.log(
        `User ${user.id} uploaded file ${filename} (${size} bytes)`,
      );

      // Publish subscription event
      pubSub.publish('fileUploaded', { fileUploaded: record, userId: user.id });

      return record;
    } catch (error) {
      this.logger.error(`File upload failed: ${error.message}`);
      throw error;
    }
  }

  async findByUser(
    userId: string,
    limit: number = 10,
    offset: number = 0,
  ): Promise<FileUpload[]> {
    return this.repo.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
  }

  async countByUser(userId: string): Promise<number> {
    return this.repo.count({
      where: { user: { id: userId } },
    });
  }
}
