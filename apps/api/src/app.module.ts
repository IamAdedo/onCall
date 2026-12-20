import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller';
import { READINESS_CHECKS, type ReadinessCheck } from './health/readiness';

// Infrastructure checks (database, storage, queue) are added in M2 when those
// dependencies exist; the process check exercises the mechanism from M0.
const defaultReadinessChecks: ReadinessCheck[] = [{ name: 'process', check: () => true }];

@Module({
  controllers: [HealthController],
  providers: [{ provide: READINESS_CHECKS, useValue: defaultReadinessChecks }],
})
export class AppModule {}
