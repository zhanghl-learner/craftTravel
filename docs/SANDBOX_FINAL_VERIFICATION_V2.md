# Sandbox final verification V2

Frozen business source: `34777d10bd72c2f44cd73b9a2437abb54fdb4930`.
Documentation baseline: `02dec15`.

## V2-A base checks

Protected-file manifest: 319 non-document files, SHA-256
`deb96817b8a3b3bd8cd93d96a8a3e4228795c95e166ab231a8537e0b041dc00d`.
Changes from frozen source to baseline were documentation/context only.

Commands exit 0: npm ci; Papercraft forward/reverse with six vendor files unchanged;
typecheck; lint; unit **385/385 in 46 files**; build; complete and production audits with zero
findings; E2E inventory **77 tests in 19 files**; git diff check. Build retained only the known
shared-chunk warning. Production dist is per-file identical to the protected baseline:
**18 files / 1,293,137 bytes**, diff 0.

Evidence: `frames/p22a-final-verify-003/post-batch-34777d1/v2/base/`.

## V2-B/C full regressions

## Round 1

Original configuration, one worker, zero retries, default Chromium software WebGL, no CT_E2E
overrides. Result: **77/77 passed in 22.0m**, exit 0, no skip/failure/retry. Protected manifest
unchanged. Evidence: `.../v2/round1/`.

## Round 2

First attempt (preserved as `round2-attempt1-failed/`): 76 passed, one software-WebGL timing
assertion in unchanged legacy `sandboxPrototype` failed because median interval was exactly
100ms while its expectation is `<100`; protected hashes were unchanged. This was not a
functional regression. With no code/config/assertion change and the extra local dev server
stopped, an independent complete rerun passed **77/77 in 22.5m**, exit 0, zero retries/skips.
Protected hashes before/between/after were identical.

**V2 COMPLETE pending ChatGPT review.** V3 NOT_RUN.
