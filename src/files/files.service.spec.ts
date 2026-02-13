import { Test, TestingModule } from '@nestjs/testing';
import { FilesService } from './files.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { FileUpload } from './entities/file-upload.entity';
import { MinioService } from '../storage/minio.service';
import { ConfigService } from '@nestjs/config';
import { BadRequestException, PayloadTooLargeException } from '@nestjs/common';

describe('FilesService', () => {
  let service: FilesService;
  let minioService: MinioService;

  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
  };

  const mockFileUploadRepository = {
    create: jest.fn((dto) => dto),
    save: jest.fn((file) => Promise.resolve({ id: '123', ...file })),
    find: jest.fn(),
    count: jest.fn(),
  };

  const mockMinioService = {
    upload: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string, defaultValue?: any) => {
      if (key === 'MAX_FILE_SIZE') return 10485760;
      return defaultValue;
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FilesService,
        {
          provide: getRepositoryToken(FileUpload),
          useValue: mockFileUploadRepository,
        },
        { provide: MinioService, useValue: mockMinioService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<FilesService>(FilesService);
    minioService = module.get<MinioService>(MinioService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('upload', () => {
    it('should upload a file successfully', async () => {
      const mockFile = {
        filename: 'test.txt',
        mimetype: 'text/plain',
        encoding: '7bit',
        createReadStream: () => {
          const { Readable } = require('stream');
          return Readable.from([Buffer.from('test content')]);
        },
      };

      mockMinioService.upload.mockResolvedValue('user-123/test.txt');

      const result = await service.upload(
        Promise.resolve(mockFile),
        mockUser as any,
      );

      expect(mockMinioService.upload).toHaveBeenCalled();
      expect(mockFileUploadRepository.save).toHaveBeenCalled();
      expect(result).toHaveProperty('filename', 'test.txt');
    });

    it('should throw BadRequestException for empty file', async () => {
      const mockFile = {
        filename: 'test.txt',
        mimetype: 'text/plain',
        encoding: '7bit',
        createReadStream: () => {
          const { Readable } = require('stream');
          return Readable.from([]);
        },
      };

      await expect(
        service.upload(Promise.resolve(mockFile), mockUser as any),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findByUser', () => {
    it('should return files for a user', async () => {
      const mockFiles = [
        { id: '1', filename: 'file1.txt' },
        { id: '2', filename: 'file2.txt' },
      ];
      mockFileUploadRepository.find.mockResolvedValue(mockFiles);

      const result = await service.findByUser('user-123');

      expect(result).toEqual(mockFiles);
      expect(mockFileUploadRepository.find).toHaveBeenCalledWith({
        where: { user: { id: 'user-123' } },
        order: { createdAt: 'DESC' },
        take: 10,
        skip: 0,
      });
    });
  });
});
