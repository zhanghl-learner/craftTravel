# CraftTravel（纸间旅行）

一款把中国城市旅行做成立体纸艺绘本的交互式 Web 原型。当前版本聚焦 Phase 0：一张原创北京主题局部测试卡，用于验证哑光纸材质、纸片厚度、纸艺营建、多片纸艺角色、点击移动和距离触发。

## Run

```bash
npm install
npm run dev
npm run typecheck
npm run test
npm run build
npm run preview
```

浏览器中点击纸质地面移动旅行者，也可使用 WASD 或方向键。第一次进入天坛外围营建范围时，三层纸艺结构会依次落下完成搭建，建成后持续保留；点击已建成地标可打开介绍卡。拖动场景可轻微调整观察角度。

## Phase 0 boundaries

本场景是明确标注的北京局部艺术化测试地形，不是中国行政区地图，也不提供真实导航。全国地图、城市数据全集、路径规划、旅行手账和声音系统属于后续阶段。

Papercraft 的来源与许可见 `THIRD_PARTY_NOTICES.md`，视觉规格和验收记录见 `docs/`。
