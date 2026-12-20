import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { READINESS_CHECKS } from '../src/health/readiness';

/**
 * FR-OPS-01: /healthz (liveness) and /readyz (readiness: DB, storage, queue).
 * The skeleton proves the mechanism; real dependency checks are wired in M2.
 */
describe('FR-OPS-01 health endpoints', () => {
  describe('when all readiness checks pass', () => {
    let app: INestApplication;

    beforeAll(async () => {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
      app = moduleRef.createNestApplication();
      await app.init();
    });

    afterAll(async () => {
      await app.close();
    });

    it('returns 200 from /healthz', async () => {
      const res = await request(app.getHttpServer()).get('/healthz');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ status: 'ok' });
    });

    it('returns 200 from /readyz with per-check detail', async () => {
      const res = await request(app.getHttpServer()).get('/readyz');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ready');
      expect(Object.keys(res.body.checks).length).toBeGreaterThan(0);
    });
  });

  describe('when a readiness check fails', () => {
    let app: INestApplication;

    beforeAll(async () => {
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
        .overrideProvider(READINESS_CHECKS)
        .useValue([{ name: 'database', check: async () => false }])
        .compile();
      app = moduleRef.createNestApplication();
      await app.init();
    });

    afterAll(async () => {
      await app.close();
    });

    it('returns 503 from /readyz naming the failing check', async () => {
      const res = await request(app.getHttpServer()).get('/readyz');
      expect(res.status).toBe(503);
      expect(res.body).toEqual({
        status: 'not_ready',
        checks: { database: false },
      });
    });

    it('still returns 200 from /healthz (liveness is independent)', async () => {
      const res = await request(app.getHttpServer()).get('/healthz');
      expect(res.status).toBe(200);
    });
  });
});
