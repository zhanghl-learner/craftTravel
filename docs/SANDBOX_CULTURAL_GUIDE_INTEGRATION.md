# B4A Beijing sandbox cultural Guide integration

Task `CT-P22B4A-CULTURAL-GUIDE-INTEGRATION-001` began from clean, origin-equal
`9a1d28baa36a1d8d64810f5854a6eeee87634df4` on
`codex/p22a-sandbox-prototype`; main baseline was
`ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`. The B4A intake records
independent B3 acceptance. Delivery is engineering complete, pending separate
visual/video review. Determine the delivery commit from live Git history.

## Product behavior and boundary

The formal `?city=beijing&runtime=sandbox` scene shows “翻开文化手册” only after
the Temple has completed construction, restored from Progress or completed in
the current session when saving failed. The button never appears during
loading, before discovery or during construction, and does not open by itself.
Its click handler checks the current SceneHost instance, generation, ACTIVE
interaction, mounted snapshot, Temple ID/lifecycle and Guide identity again.
It uses the one existing App-owned GuideSessionOwner and
SceneSuspensionLease. The existing Reader displays all three chapters and
source evidence. Normal close returns focus to the opener if it remains in
the scene; navigation closes without restoring focus into an old scene.

The Reader labels the existing “纸艺观察” copy as a paper expression and says
the sandbox has no corresponding 3D hotspots. There is no new cultural fact,
3D hotspot, Guide source, Progress/Journal write, scene event, debug writer or
network source. Default paper Beijing, Guangzhou, Travel Desk and isolated
previews retain their previous behavior. Frozen art/GLBs, camera, motion,
build timeline, Host/Lease contracts, Progress schema/store and dependencies
were not changed.

## Verification

`npm ci`, typecheck, lint, Vitest **397/397** in 47 files, build,
Papercraft patch verifier, `git diff --check` and `npm audit --omit=dev`
passed; the production-only audit found zero vulnerabilities. New scoped E2E
passed **4/4**; related B2/B3/Guide/hotspot checks passed **26/26**.
The 264 source/test/config/asset path freeze in
`frames/p22b4a-cultural-guide/frozen.sha256` has SHA256
`18441233e28e5cb6f8f3906167a7d36e95b3fe9206eb5bcd7e7ec16eec8a3b52`;
post-test file checks matched. Two consecutive canonical Playwright rounds on
port 4184, one worker, zero retries/skips, passed **110/110** each in **29.7**
and **30.3 minutes**. Logs, traces and HTML reports are under
`frames/p22b4a-cultural-guide/{round1,round2}/`. Evidence was copied into
the ignored `frames/` tree only after the Vite server stopped.

The full `npm audit` did not complete: attempts returned quick-audit HTTP
400 (“Invalid package tree”), ETIMEDOUT, then registry DNS ENOTFOUND. This
is an unavailable external gate, not a zero-finding full audit. `npm ci`
reported zero findings. No dependency or lockfile was changed.

## Production, performance and visual evidence

Fresh production preview request count / canvas / sandbox JS chunk / GLBs:

| Entry | Requests | Canvas | Sandbox chunk | GLBs |
| --- | ---: | ---: | ---: | ---: |
| Paper Beijing | 16 | 1 | 0 | 0 |
| Guangzhou | 16 | 1 | 0 | 0 |
| Travel Desk | 20 | 0 | 0 | 0 |
| Explicit sandbox | 49 | 1 | 1 | 11 |

The sandbox's 49 requests include its normal local asset loading; full URL
inventory is in `frames/p22b4a-cultural-guide/production/network.json`.
The Metal exploration script observed 55 requests across sandbox, Reader and
Desk navigation, so those totals have different spans.

Four Apple M4 ANGLE Metal scenarios explored for 30 seconds each:

| Quality / viewport | FPS | P95 frame | Max draws | Max triangles | DPR |
| --- | ---: | ---: | ---: | ---: | ---: |
| Standard 1440×900 | 60.00 | 16.7 ms | 207 | 174,473 | 1.5 |
| High 1440×900 | 60.00 | 16.8 ms | 207 | 177,889 | 2 |
| Standard 1024×768 | 60.00 | 16.8 ms | 215 | 153,473 | 1.5 |
| High 1024×768 | 59.97 | 16.7 ms | 215 | 169,249 | 2 |

All four loaded 11 GLBs / 5,485,952 asset bytes, stayed below 250 draws,
200,000 triangles and 15 MiB, and measured `SUSPENDED` with RAF off and
frozen simulation/player/camera during Reader. They returned to `ACTIVE` on
close and to zero canvases with no page errors at Desk. Raw matrix, screenshots
and run log are in `frames/p22b4a-cultural-guide/metal/`.

Local visual material:

- `frames/p22b4a-cultural-guide/visual/contact-b4a-entry.jpg` — undiscovered,
  building, completed and restored entry.
- `frames/p22b4a-cultural-guide/visual/contact-b4a-reader.jpg` — three
  chapters, sources and 1024×768 Reader.
- `frames/p22b4a-cultural-guide/visual/contact-b4a-lifecycle.jpg` — open,
  paused, closed and Desk states.
- `frames/p22b4a-cultural-guide/visual/guide-and-resume.webm` and
  `timeline.json` — real Reader chapters, Escape, fresh movement and Desk;
  raw PNGs are alongside.

Static contacts and the video are local engineering evidence, not independent
visual approval. Actual OS background/resume and cross-tab synchronization
were not tested. The existing unsaved and historical timing/request risks
remain described in `.ai/ISSUES.md`. ISSUE-021 stays open for B4B hotspots,
B4C Journal and broader migration. B4B/C have not started; main was not merged.
