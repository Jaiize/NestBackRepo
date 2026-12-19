import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationShutdown,
} from '@nestjs/common';
import { S3CLIENT } from './S3.constant';
import {
  GetObjectCommand,
  GetObjectCommandOutput,
  PutObjectCommand,
  PutObjectCommandOutput,
  S3Client,
} from '@aws-sdk/client-s3';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateFileDto } from 'src/file/dto/create-file.dto';
import { FileEntity } from 'src/file/entities/file.entity';

@Injectable()
export class S3Service implements OnApplicationShutdown {
  private readonly logger = new Logger(S3Service.name);

  constructor(
    @Inject(S3CLIENT) private s3: S3Client,
    @InjectRepository(FileEntity)
    private readonly fileRepo: Repository<FileEntity>,
  ) {}

  async upload(
    file: Express.Multer.File,
    createFile: CreateFileDto,
  ): Promise<{ putObjOutput: PutObjectCommandOutput; fileSaved: FileEntity }> {
    const s3Key = `${crypto.randomUUID().replace(/([-])/g, '0')}-${file.originalname}`;

    const params = {
      Bucket: 'My_AWS_bucket_here',
      Key: s3Key,
      Body: file.buffer,
      // ACL: 'public-read'
    };

    const putObjOutput = await this.s3.send(new PutObjectCommand(params));
    const fileEntity = new FileEntity();
    fileEntity.user = createFile.user;
    fileEntity.fileName = createFile.fileName || file.originalname;
    fileEntity.type = createFile.type || file.mimetype;
    fileEntity.s3Key = s3Key;

    const fileSaved = await this.fileRepo.save(fileEntity);
    return { putObjOutput, fileSaved };
  }

  async download(file: string): Promise<GetObjectCommandOutput> {
    const fileExrtd = await this.fileRepo.findOne({
      where: [{ fileName: file }, { id: file }, { s3Key: file }],
    });

    if (fileExrtd) {
      const params = {
        Bucket: 'My_AWS_bucket_here',
        Key: fileExrtd.s3Key,
      };

      return await this.s3.send(new GetObjectCommand(params));
    } else {
      throw new NotFoundException('File not found!');
    }
  }

  onApplicationShutdown(signal?: string) {
    this.logger.log(
      `Recieved shutdown signal: ${signal}, S3Client is try to destroy...`,
    );

    try {
      this.s3.destroy();
      this.logger.log(`S3Client Destroyed successfully!`);
    } catch (err) {
      this.logger.log(
        'There was an error while trying to destroy S3Client',
        err,
      );
    }
  }
}
