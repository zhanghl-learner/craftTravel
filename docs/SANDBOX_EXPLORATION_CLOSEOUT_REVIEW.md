# R2c-R1 performance closeout

> Latest status is consolidated in `docs/SANDBOX_FINAL_VERIFICATION_V3.md`. V3 documentation
> closeout is complete pending ChatGPT review; V1 engineering and V2 are accepted (V2 retains
> software-WebGL timing sensitivity). P22-A remains pending independent final visual sign-off.
> The older pending/failure sections below are preserved as historical records.

Baseline `22deaf0`; Art V1.0 and formal product unchanged. Spatial LOD now selects each complete tree
from player distance, orthographic projection, aspect, effective DPR and quality with hysteresis.
Visible instances are compacted in place into existing paired LOD buffers only when levels change;
no geometry/material/buffer allocation occurs. Out-of-frustum instances are removed except a
conservative shadow-safety radius. Pure tests cover proximity, target/camera movement, invalid input,
DPR and determinism. Cliff instances leave the shadow pass and only nearest-tree LOD casts shadows;
all visible geometry and tree shadows at the player remain. M4 samples before the final shadow
draw-budget adjustment: DPR2 standard 60 FPS, P95 16.7ms, DPR1.5/backing2160×1350, 254 draws;
high 60 FPS, P99 16.8ms, DPR2/backing2880×1800. The observed 254 exceeded budget, so the final shadow
subset was adjusted; final instantaneous DPR2 state is 243 draws/175,625 triangles. A final 30s M4
matrix and effective-route trace were not rerun after that adjustment, so hardware closeout remains
pending. Raw measurements are in `frames/p22a-r2c-review/performance-{m4,dpr2-m4}.json`.

Final source passed typecheck/lint, 385 unit tests, build, targeted browser route and two complete
77/77 regressions (21.3m/22.0m, zero retries). Production dist remains per-file identical to the
18-file/1,293,137-byte baseline. Status: **PENDING_HARDWARE_REVIEW**, not final closeout.

## Final verification follow-up (incomplete)

Follow-up source replaces the hard-coded 900px projection estimate with actual CSS viewport
height, reuses one scratch level array per spatial group, and projects a conservative complete
tree radius on both orthographic axes. Unit coverage now includes 1440×900, 1024×768, DPR and
viewport-height cases. After these source changes the earlier two E2E runs are historical and
must not be represented as final-source evidence. A 1440×900 device-DPR2 instantaneous state
after the correction measured 243 draws / 174,473 triangles, but the complete standard/high
exploration matrix did not finish. Task remains **PENDING_HARDWARE_REVIEW / REWORK_REQUIRED**;
final type/lint/unit pass is 385, while final full regression and hardware matrices remain open.
