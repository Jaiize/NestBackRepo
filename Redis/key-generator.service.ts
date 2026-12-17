import { Injectable } from '@nestjs/common';

@Injectable()
export class KeyGeneratorService {

  constructor(private readonly userId: string) {}

  get highWatermarkKey() {
    return `user:${this.userId}:high_watermark`;
  }

  get dataKey() {
    return `user:${this.userId}:data`;
  }
}
