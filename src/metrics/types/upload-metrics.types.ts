import { ObjectType, Field } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';

@ObjectType()
export class UploadMetrics {
  @Field()
  totalFiles: number;

  @Field()
  totalStorage: number;

  @Field(() => GraphQLJSON)
  uploadsPerDay: Record<string, number>;
}
