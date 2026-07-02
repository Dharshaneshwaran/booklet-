import { Global, Module } from '@nestjs/common';
import { TextAnalyticsService } from './text-analytics.service';

@Global()
@Module({
  providers: [TextAnalyticsService],
  exports: [TextAnalyticsService],
})
export class AnalyticsModule {}
