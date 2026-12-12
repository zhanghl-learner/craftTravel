# Latest handoff

Updated: 2026-12-12
Task: `CT-P16-SUMMER-VISUAL-001`
Starting baseline: `db3d3d9153e7e5d8f481eda15296b02bdbf56902` on `main` (matched `origin/main` before work; worktree clean).
Delivery state: P16 implementation and verification complete on `main`; Git publication result is recorded below. Determine the live commit with `git log -1` and the remote state with `git rev-parse origin/main`.

## Delivered

- `src/cities/beijing/scene.js`: rebuilt the Summer Palace paper miniature with shaped two-tone printed lake cards and ripples, three staggered hill silhouettes, two red/teal folded-volume pavilions, bridge, detail flap and sign. Its ground ring is clear of stray printed drifts, and the adjacent pine moved away. The existing Beijing camera subject now takes the midpoint of the Temple and Summer X positions; pitch, distance, FOV and follow remain unchanged.
- `src/papercraft/scene.js`, `src/cities/beijing/summerUnfold.ts`: five stages use explicit timings and per-piece delays. Completion is 4.65 seconds, after every part settles; restored Summer uses that same final pose. No lifecycle state, discovery schema, shared harness or other city runtime changed.
- `tests/summerUnfold.test.ts`: pure tests cover zero-to-final bounds, monotonic stages, deterministic output and restored completion.
- Updated `.ai/ISSUES.md`, `.ai/PROGRESS.md`, `.ai/TASK.md` and this handoff. ISSUE-014 is **PARTIALLY MITIGATED**: the near view now has identifiable lake/hill/pavilions, while the distant initial silhouette is still small and blurred by the macro lens.

## Browser acceptance

Isolated headless Chrome with software WebGL at 1440×900 and 1024×768. Captures, kept outside Git:

| Checkpoint | 1440×900 | 1024×768 | Observed result |
| --- | --- | --- | --- |
| Initial | `/private/tmp/crafttravel-p16-final-initial-1440x900.png` | `/private/tmp/crafttravel-p16-final-initial-1024x768.png` | Site visible inside both frames; far miniature remains soft/small. |
| Mid-rise | `/private/tmp/crafttravel-p16-final-mid-1440x900.png` | `/private/tmp/crafttravel-p16-final-mid-1024x768.png` | Water and hills lift in separate phases; pavilions still folded. |
| Revealed | `/private/tmp/crafttravel-p16-final-revealed-1440x900.png` | `/private/tmp/crafttravel-p16-final-revealed-1024x768.png` | Lake, three hill cards and upright pavilions visible; ring does not cross road. |
| Reload restored | `/private/tmp/crafttravel-p16-final-restored-1440x900.png` | `/private/tmp/crafttravel-p16-final-restored-1024x768.png` | Same completed arrangement after reload, one canvas. |

No obvious clipping, z-fighting or paper penetration was visible in captured frames. The 1440×900 Temple near view (`/private/tmp/crafttravel-p16-temple-near-1440x900.png`) retained its built tiers and road separation; the camera subject adjustment did not visibly degrade it. The hero reached the Summer interaction radius. Actual CDP pointer clicks on the Summer pavilion and Temple tier opened their respective cards, with correct Summer official provenance; no direct `crafttravel:landmark` dispatch was used. The existing by-ID radius and unrevealed hit rules remain covered by unit tests.

Both discovery orders completed with independent V1 records and one canvas; one landmark remained RESTING while the other became REVEALED. Four reload combinations (none, Temple only, Summer only, both) restored exactly as expected. Travel Desk showed Beijing 0/2, 1/2 and 2/2, and Guangzhou 0/1 and 1/1. In-app Beijing → Desk → Guangzhou → Desk → Beijing navigation settled with zero canvases on Desk and one in each city. Synthetic World Map loaded one canvas. Browser capture and regression sessions recorded no page exceptions or console errors. Early ad hoc navigation scripts clicked disabled transition buttons and timed out; waiting until buttons enabled produced the passing navigation result, with no app error observed.

## Build and limits

- `npm run typecheck`: passed.
- `npm run test`: 190/190 tests passed across 28 files (P15: 188/188 across 27).
- `npm run lint`: passed.
- `npm run build`: passed, 82 modules transformed. Beijing chunk 21.27 kB / 8.96 kB gzip (P15: 19.45 / 8.28); shared harness 870.44 / 241.68. Existing Vite >500 kB shared chunk warning remains.
- `git diff --check`: passed before commit.
- Remaining visual risk: distant Summer silhouette still reads as a small soft paper site; ISSUE-014 remains open as PARTIALLY MITIGATED. Existing direct-steering pathfinding and shared bundle-size issues are unchanged.
- Production Geography: **BLOCKED — pending P13 official written evidence**. No geography or content-source work was done in P16.

## Git delivery

P16 changed only the Beijing visual module, Summer timing helper, Beijing reveal controller, related timing test and the four `.ai/` context files. No dependency, vendor, shared harness, Guangzhou, Progress schema, content, geography or navigation files changed. The P16 commit was pushed to `origin/main`; the final verification confirmed local `HEAD == origin/main` and a clean working tree. No next task has started.
