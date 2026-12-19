// @vitest-environment node
import { describe, expect, test } from 'vitest';

import {
  NEARBY_PAIRING_REQUIRES_PREMIUM,
  isNearbyPairingAllowed,
  isNearbyPairingInPlan,
} from '@/utils/access';

describe('isNearbyPairingInPlan', () => {
  test('any paid plan can pair Nearby BookDrop devices', () => {
    expect(isNearbyPairingInPlan('plus', false)).toBe(true);
    expect(isNearbyPairingInPlan('pro', false)).toBe(true);
    // A storage-only buyer reports `purchase` without being entitled.
    expect(isNearbyPairingInPlan('purchase', false)).toBe(false);
  });

  test('free plan cannot', () => {
    expect(isNearbyPairingInPlan('free', false)).toBe(false);
  });
});

describe('isNearbyPairingAllowed (premium paywall disabled)', () => {
  // Account login and the plan paywalls were removed from this fork, so the
  // master switch is off and every caller is entitled; `isNearbyPairingInPlan`
  // stays as the plan-shaped predicate the switch would fall back to.
  test('the paywall is switched off', () => {
    expect(NEARBY_PAIRING_REQUIRES_PREMIUM).toBe(false);
  });

  test('every plan can pair, including free and storage-only buyers', () => {
    expect(isNearbyPairingAllowed('free', false)).toBe(true);
    expect(isNearbyPairingAllowed('plus', false)).toBe(true);
    expect(isNearbyPairingAllowed('pro', false)).toBe(true);
    expect(isNearbyPairingAllowed('purchase', false)).toBe(true);
  });
});
