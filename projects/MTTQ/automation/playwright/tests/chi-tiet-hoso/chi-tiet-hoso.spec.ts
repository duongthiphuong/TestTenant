import { test } from '../../fixtures/mttq.fixture';

/**
 * A_CT_01 nằm serial sau A_HS_02 trong tests/hoso/hoso.spec.ts
 * (tránh chạy alphabet chi-tiet trước hoso).
 * File này giữ chỗ feature folder theo WAVES.
 */
test.describe('W2 · Chi tiết hồ sơ', () => {
  test.skip(true, 'A_CT_01 chạy trong tests/hoso/hoso.spec.ts (serial với A_HS_02)');
});
