import { Global, Module } from '@nestjs/common';
import { S3Service } from './s3.service';
import { S3CLIENT } from './S3.constant';
import { S3Client } from '@aws-sdk/client-s3';
import { CustomConfiguration } from 'src/custom-config/custom.Config.Service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileEntity } from 'src/file/entities/file.entity';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([FileEntity])],
  providers: [
    S3Service,
    CustomConfiguration,
    {
      provide: S3CLIENT,
      inject: [CustomConfiguration],
      useFactory: (config: CustomConfiguration) => {
        const s3Client = new S3Client({
          region: config.s3Region,
          credentials: {
            accessKeyId: String(config.s3AcccessKeyId),
            secretAccessKey: String(config.s3SecretAccessKey),
          },
        });

        return s3Client;
      },
    },
  ],
  exports: [S3Service, S3CLIENT],
})
export class S3Module {}
