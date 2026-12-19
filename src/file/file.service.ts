import { Injectable } from '@nestjs/common';
import { CreateFileDto } from './dto/create-file.dto';
import { S3Service } from 'src/s3/s3.service';
import { diskStorage } from 'multer';
// import { Multer } from 'multer';

@Injectable()
export class FileService {
  constructor(private readonly s3: S3Service) {}

  async upload(file: Express.Multer.File, createFile: CreateFileDto) {
    return await this.s3.upload(file, createFile);
  }

  async download(file: string) {
    return await this.s3.download(file);
  }

  // uploadMulti(multi: Express.Request) {
  //   const f = multi.files;
  //   for (const i in f) {

  //   }
  // }
}
