import { Controller, Get, Inject, Res } from '@nestjs/common';
import type { Response } from 'express';
import {
  READINESS_CHECKS,
  type ReadinessCheck,
  type ReadinessResponse,
} from './readiness';

@Controller()
export class HealthController {
  constructor(@Inject(READINESS_CHECKS) private readonly checks: ReadinessCheck[]) {}

  /** Liveness: the process is up. */
  @Get('healthz')
  liveness(): { status: 'ok' } {
    return { status: 'ok' };
  }

  /** Readiness: every dependency check passes (DB, storage, queue from M2). */
  @Get('readyz')
  async readiness(@Res({ passthrough: true }) res: Response): Promise<ReadinessResponse> {
    const entries = await Promise.all(
      this.checks.map(async (check) => [check.name, Boolean(await check.check())] as const),
    );
    const checks = Object.fromEntries(entries);
    const ready = entries.every(([, ok]) => ok);
    if (!ready) {
      res.status(503);
    }
    return { status: ready ? 'ready' : 'not_ready', checks };
  }
}
