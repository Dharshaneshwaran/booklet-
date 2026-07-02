import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { LayoutService } from './layout.service';

@Module({
  controllers: [AiController],
  providers: [AiService, LayoutService],
  exports: [AiService, LayoutService],
})
export class AiModule {}
