# Beijing paper specification

```text
BRIEF      北京秋晨的局部旅行测试卡；温暖、克制、精致；必须有天坛轮廓、银杏、松树、朱砂道路、旅行者；不得冒充全国地图或真实导航。
SUBJECT    旅行者走向偏左上方的天坛，建筑由平面纸片分阶段折起。
STOCK      暖米色棉质卡纸；安静纤维 1.0–1.5；厚度 0.08 世界单位（角色约 3.6）。
PALETTE    page #F5EAD2, ground #D9C89E/#C8B783, red #A93B2F/#7A2825,
           roof #3E746F/#2D5858, gold #D7A23A, pine #49634A,
           gingko #D8A83F, ink #3A2318, shadow/leak #8B5433, haze #CFB98E.
LIGHT      key #FFD7AA from [-0.8,0.95,0.55], fill/key 0.27, amber shadow leak #8B5433.
LENS       27° FOV, 48° pitch, sharp band 36–45%, max blur 16 px@1080; foreground foliage overlaps bottom edge.
FORMAT     interactive desktop 16:9 primary; responsive browser; reduced-motion honored by UI and proximity timings.
GROUND     flat layered cardstock plaza with curved vermilion ribbon and printed paving marks; no water.
LAYOUT     one S-curve road; landmark at (-6,-13), hero at (10,8); clustered trees frame, not a grid.
MOTION     hinge rotations only; 0.05–0.10 s stage stagger, 8–12% overshoot, settle by ~1 s.
LIFE       very slow cloud-shadow suggestion and restrained tree sway; no busy particles in Phase 0.
TYPES      Temple: folded prism + hinged layered roofs; trees: full crosses; shrubs: layered cards; hero: 12+ cards in T constructions.
SOUND      none in Phase 0; browser audio integration remains deferred.
BANNED     gloss, grey/black shadows, zero-thickness planes, scale pop, sticker halo, flat single-card hero, copied countryside assets.
QA         overview settled, mid-rise at 0.8 s, landmark close-up, click-walk frame, 1600×900.
```
