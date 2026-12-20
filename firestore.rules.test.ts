// Security Rules test specification for Sổ Giáo Án (/firestore.rules).
// Run against the Firebase Emulator Suite with @firebase/rules-unit-testing when configured locally.

export const SECURITY_RULE_SCENARIOS = [
  {
    id: 'deny-unauth-read-user',
    description: 'Unauthenticated client cannot get or list /users/{userId}',
    expected: 'DENY',
  },
  {
    id: 'deny-cross-user-lesson-read',
    description: 'Authenticated user A cannot get/list/update/delete user B lessonPlans',
    expected: 'DENY',
  },
  {
    id: 'deny-unverified-write',
    description: 'Authenticated user with email_verified=false cannot create or update profile or lessonPlans',
    expected: 'DENY',
  },
  {
    id: 'allow-verified-owner-crud',
    description: 'Verified owner can create/get/list(ownerId==uid)/update/delete own lessonPlans matching schema',
    expected: 'ALLOW',
  },
  {
    id: 'deny-immutable-owner-change',
    description: 'Owner cannot modify ownerId, planId, or createdAt on update',
    expected: 'DENY',
  },
  {
    id: 'deny-oversized-or-extra-fields',
    description: 'Create/update with unknown keys or oversized lessonTitle/sourceExcerpt is denied',
    expected: 'DENY',
  },
  {
    id: 'deny-global-fallback',
    description: 'Any path outside /users/{userId}(/lessonPlans/{planId}) is denied by catch-all',
    expected: 'DENY',
  },
] as const;
