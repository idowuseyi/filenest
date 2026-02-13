import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { UsersModule } from './users/users.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { FilesModule } from './files/files.module';
import { MetricsModule } from './metrics/metrics.module';
import { StorageModule } from './storage/storage.module';
import { JwtModule, JwtService } from '@nestjs/jwt';
import databaseConfig from './config/database.confiq';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      imports: [JwtModule],
      inject: [ConfigService, JwtService],
      useFactory: async (configService: ConfigService, jwtService: JwtService) => ({
        autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
        playground: true,
        subscriptions: {
          'graphql-ws': {
            onConnect: (context: any) => {
              const { connectionParams, extra } = context;
              const authToken =
                connectionParams?.Authorization || connectionParams?.authorization;
              if (authToken) {
                const token = authToken.split(' ')[1];
                try {
                  const decoded = jwtService.verify(token);
                  extra.user = { id: (decoded as any).sub };
                } catch (e) {
                  // Invalid token
                }
              }
            },
          },
          'subscriptions-transport-ws': {
            onConnect: (connectionParams: any) => {
              const authToken =
                connectionParams?.Authorization || connectionParams?.authorization;
              if (authToken) {
                const token = authToken.split(' ')[1];
                try {
                  const decoded = jwtService.verify(token);
                  return { user: { id: (decoded as any).sub } };
                } catch (e) {
                  // Invalid token
                }
              }
            },
          },
        },
        context: ({ req, connection, extra }) => {
          if (connection) {
            return { req: { user: connection.context?.user } };
          }
          if (extra) {
            return { req: { user: extra.user } };
          }
          return { req };
        },
      }),
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        transport: {
          target: 'pino-pretty',
          options: {
            singleLine: true,
          },
        },
      },
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      autoLoadEntities: true,
      synchronize: true,
    }),
    UsersModule,
    AuthModule,
    FilesModule,
    MetricsModule,
    StorageModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }
