import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * Neon (serverless Postgres) auto-suspends compute after idle time. The first
 * connection after a cold start can take ~10–15s and may throw P1001. We wrap
 * the connect in a retry loop so a cold DB never takes down the whole app.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    const maxAttempts = 5;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await this.$connect();
        if (attempt > 1) {
          this.logger.log(`Connected to DB on attempt ${attempt}`);
        }
        return;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        this.logger.warn(
          `DB connect attempt ${attempt}/${maxAttempts} failed: ${msg.split('\n')[0]}`,
        );
        if (attempt === maxAttempts) {
          this.logger.error(
            'Could not connect to the database after retries — the app will keep running and try lazily on the next query.',
          );
          return; // do NOT throw: server stays up, endpoints will error until DB wakes
        }
        // Exponential backoff: 1s, 2s, 4s, 8s
        const waitMs = 1000 * 2 ** (attempt - 1);
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
