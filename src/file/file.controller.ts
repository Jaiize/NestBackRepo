import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Res,
  StreamableFile,
  // Patch,
  // Param,
  // Delete,
} from '@nestjs/common';
import { FileService } from './file.service';
import { CreateFileDto } from './dto/create-file.dto';
import { UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { diskStorage } from 'multer';
import { Readable } from 'stream';

@Controller('api/files')
export class FileController {
  constructor(private readonly fileService: FileService) {}

  // @UseInterceptors(
  //   FileInterceptor('file', {
  //     storage: diskStorage({
  //       destination: '/uploads',
  //       filename(req, file, callback) {
  //         const uniq = Date.now() + Math.round(Math.random() * 1e9);
  //         const ext = file.originalname.split('.').pop();
  //         callback(null, `${uniq}.${ext}`);
  //       },
  //     }),
  //   }),
  // )
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('image', { limits: { fileSize: 50 * 1024 * 1024 } }),
  )
  async toUpload(
    @UploadedFile() file: Express.Multer.File,
    @Body() createFileDto: CreateFileDto,
  ) {
    return await this.fileService.upload(file, createFileDto);
  }

  @Get(':file')
  async toDownload(@Param('file') file: string, @Res() res: Response) {
    const result = this.fileService.download(file);
    const { ContentType, Body, ContentLength } = await result;

    // const contentType = await result.then((b) => b.ContentType);
    // const body = await result.then((b) => b.Body);
    // res.set('Content-Type', 'application/octet-stream'); // For text file
    /**
     * Not tested yet!
     */
    // const streams = Body as AsyncIterable<Uint8Array>;
    // const chunks: Buffer[] = []
    // for await (const chunk of streams){
    //   chunks.push(Buffer.from(chunk))
    // }
    // const fullFile = Buffer.concat(chunks)
    // return new StreamableFile(fullFile, {
    //   type: 'application/pdf',
    //   length: ContentLength,
    //   disposition: `attachment; filename="${file}"`
    // });

    res.set('Content-Disposition', `attachment: filename="${file}"`);
    res.set('Content-Type', ContentType); 
    res.set('Content-Length', String(ContentLength)); 
    const readStream = Body as Readable;
    // return new StreamableFile(readStream, {
    //   type: 'application/pdf',
    //   length: ContentLength,
    //   disposition: `attachment; filename="${file}"`
    // });
    readStream.pipe(res);
  }
}
