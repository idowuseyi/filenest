import { ConfigModule, ConfigService } from '@nestjs/config';

// export const databaseConfig = {
//   imports: [ConfigModule],
//   useFactory: (configService: ConfigService) => ({
//     type: 'postgres',
//     host: configService.get('DB_HOST'),
//     port: +configService.get('DB_PORT'),
//     username: configService.get('DB_USERNAME'),
//     password: configService.get('DB_PASSWORD'),
//     database: configService.get('DB_NAME'),
//     entities: [__dirname + '/**/*.entity{.ts,.js}'],
//     autoLoadEntities: true,
//     synchronize: true,
//   }),
//   inject: [ConfigService],
// };

export default {
  type: 'postgres',
  url: process.env.DATABASE_URL,
  autoLoadEntities: true,
  synchronize: true, // OK for task; disable in real prod
};
