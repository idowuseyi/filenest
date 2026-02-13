import { UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import {
  Args,
  Mutation,
  Query,
  Resolver,
  Subscription,
  Int,
} from '@nestjs/graphql';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { pubSub } from '../common/pubsub/pubsub';
import { User } from '../users/entities/user.entity';
import { FileUpload } from './entities/file-upload.entity';
import { FilesService } from './files.service';
import GraphQLUpload from 'graphql-upload/GraphQLUpload.mjs';

@Resolver(() => FileUpload)
export class FilesResolver {
  constructor(private service: FilesService) { }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => FileUpload)
  async uploadFile(
    @Args({ name: 'file', type: () => GraphQLUpload }, new ValidationPipe({ transform: false }))
    file: any,
    @CurrentUser() user: User,
  ) {
    return this.service.upload(file, user);
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => [FileUpload])
  async myFiles(
    @CurrentUser() user: User,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 10 })
    limit: number,
    @Args('offset', { type: () => Int, nullable: true, defaultValue: 0 })
    offset: number,
  ) {
    return this.service.findByUser(user.id, limit, offset);
  }

  @UseGuards(GqlAuthGuard)
  @Subscription(() => FileUpload, {
    filter: (payload, variables, context) => {
      return payload.fileUploaded.userId === context.req.user?.id;
    },
  })
  fileUploaded() {
    return (pubSub as any).asyncIterator(['fileUploaded']);
  }
}
