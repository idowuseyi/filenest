import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MetricsResolver } from './metrics.resolver';
import { FileUpload } from '../files/entities/file-upload.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FileUpload])],
  providers: [MetricsResolver],
})
export class MetricsModule { }
