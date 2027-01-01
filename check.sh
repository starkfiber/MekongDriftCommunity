#!/bin/sh
set -eu
for test in tests/adaptive.mjs tests/alpha7.mjs tests/invitations.mjs tests/helm.mjs tests/handling.mjs tests/precision.mjs tests/motor.mjs tests/school.mjs tests/gameplay.mjs tests/community.mjs tests/crew-route.mjs tests/drops.mjs tests/exchange.mjs tests/regatta.mjs tests/river-life.mjs studio/rivers.mjs studio/check.mjs engine/test-wake.mjs; do
  echo "$test"
  node "$test"
done
