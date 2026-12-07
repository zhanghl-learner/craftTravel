# CraftTravel agent guide

## Product

CraftTravel（纸间旅行）是一款以中国城市文化为主题的互动立体纸艺旅行 Web 应用。当前只实施 Phase 0：北京局部测试场景和核心交互验证。

## Stack and commands

- React + TypeScript + Vite：界面与应用外壳。
- Three.js + vendored Papercraft 0.7.0：场景、纸片结构、镜头、光影、行走。
- Vitest：纯逻辑测试。
- Commands: `npm run dev`, `npm run build`, `npm run preview`, `npm run typecheck`, `npm run test`, `npm run lint`.

## Architecture constraints

- React UI and Three.js scene stay separate. React communicates through DOM `crafttravel:*` events and the read-only `window.__craftTravel` debug surface.
- Keep `src/papercraft/harness.js` and `src/vendor/papercraft/lib/` identical to upstream. Add behavior in `src/papercraft/scene.js` or adapters.
- Never import Papercraft countryside example content into CraftTravel.
- New cities must be data-driven; core travel/rendering logic may not contain city-specific branches.
- Geographic coordinates and artistic local scene positions are distinct data domains.

## Papercraft visual laws

- Everything visible in-world is matte cardstock with thickness; no glossy PBR surfaces.
- Upright rounded objects use slotted crosses; buildings use folded volumes; the hero is a multi-card 3D model.
- Pop-ups rotate around creases with restrained overshoot. Never substitute scale-from-zero.
- Use coloured shadows, a 24–32° macro lens, 40–55° camera pitch, and ground beyond every frame edge.
- Prints need 3+ value steps, contrasting motifs, paper fibre, cut edge, and contact shadow.

## Quality and current status

- Do not claim a test or visual check passed unless it was executed.
- Capture settled, mid-rise, close, and walking frames after meaningful visual changes.
- Phase 0 is complete only when click movement, keyboard movement, proximity unfolding, landmark click card, build, typecheck, unit tests, and a browser preview have all been verified.
- Current status is tracked in `docs/ROADMAP.md` and `docs/DEV_LOG.md`.
