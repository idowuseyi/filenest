import { UseGuards } from '@nestjs/common';
import { Query, Resolver } from '@nestjs/graphql';
import { InjectRepository } from '@nestjs/typeorm';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { GqlAuthGuard } from 'src/common/guards/gql-auth.guard';
import { FileUpload } from 'src/files/entities/file-upload.entity';
import { User } from 'src/users/entities/user.entity';
import { Repository } from 'typeorm';
import { UploadMetrics } from './types/upload-metrics.types';

@Resolver()
export class MetricsResolver {
  constructor(
    @InjectRepository(FileUpload)
    private repo: Repository<FileUpload>,
  ) {}

  @UseGuards(GqlAuthGuard)
  @Query(() => UploadMetrics)
  async myUploadMetrics(@CurrentUser() user: User) {
    const files = await this.repo.find({
      where: { user: { id: user.id } },
    });

    return {
      totalFiles: files.length,
      totalStorage: files.reduce((a, b) => a + Number(b.size), 0),
      uploadsPerDay: files.reduce((acc, f) => {
        const day = f.createdAt.toISOString().split('T')[0];
        acc[day] = (acc[day] || 0) + 1;
        return acc;
      }, {}),
    };
  }
}
