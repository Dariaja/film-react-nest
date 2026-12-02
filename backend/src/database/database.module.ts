import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Film } from '../films/entities/film.entity';
import { Schedule } from '../films/entities/schedule.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (config: ConfigService): TypeOrmModuleOptions => {
        if (config.getOrThrow<string>('DATABASE_DRIVER') !== 'postgres') {
          throw new Error('DATABASE_DRIVER должен быть postgres');
        }

        const url = new URL(config.getOrThrow<string>('DATABASE_URL'));

        url.username = config.getOrThrow<string>('DATABASE_USERNAME');

        url.password = config.getOrThrow<string>('DATABASE_PASSWORD');

        return {
          type: 'postgres',
          url: url.toString(),
          autoLoadEntities: true,
          synchronize: config.get<string>('NODE_ENV') !== 'production',
          uuidExtension: 'pgcrypto',
          installExtensions: false,
        };
      },
    }),

    TypeOrmModule.forFeature([Film, Schedule]),
  ],

  exports: [TypeOrmModule],
})
export class DatabaseModule {}
