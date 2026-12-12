# 官方地理数据与地图审核询问包（草案）

状态：**PENDING USER ACTION；Production Geography BLOCKED**。本目录仅供审阅和后续人工咨询；询问稿、口头答复均不是数据授权或地图审核批准。背景证据与 GEO-GATE-1～12 见 [DATA_SOURCES.md](../DATA_SOURCES.md)。

## 使用顺序

1. 用户确认申请主体类型，填写身份和联系方式占位符；核对项目用途、公开源码及未来商业化计划。
2. 选择相应官方数据提供方，发送 `DATA_PROVIDER_INQUIRY_CN.md`，附 `TECHNICAL_BRIEF_CN.md`；可并行向有权地图审核部门提交另一份 `MAP_REVIEW_INQUIRY_CN.md`。
3. 电话或在线客服使用 `CONSULTATION_SCRIPT_CN.md`；要求书面条款、正式答复或办理入口。
4. 使用 `MATERIAL_CHECKLIST_CN.md` 整理材料和答复；把正式书面证据交给 ChatGPT 重新评估各 Gate。任何 Gate 不能仅凭口头答复升级为 PASS。

未发送邮件或表单、未拨打电话、未注册账号、未申请 API key、未获取数据、未提交地图审核。官方联系入口如需使用，应在联系当日从官方网页核实，不使用旧联系人信息。

## 答复证据记录模板

```text
Response ID:
Organization / department:
Channel and responder:
Date:
Evidence class: WRITTEN OFFICIAL | WRITTEN PROVIDER | PHONE / VERBAL | UNVERIFIED
Written response available? File or official reference:
Question and exact answer scope:
Dataset/version/CRS:
Permission and distribution channels:
Conditions, attribution, expiry:
Mapped GEO-GATE IDs:
Follow-up needed:
```

电话答复用于确定下一步咨询对象；书面答复仍需逐项核对数据版本、商业及公开分发范围、有效期和条件。数据许可与地图审核分别评估，二者通过前不接入生产数据。

答复映射：产品/版本→Gate 1–2；CRS→3；下载与保存→4；重投影/简化→5；纸艺派生→6；客户端、仓库与商业分发→7；署名→8；主管部门审核→9；区域完整性→10；共享边拓扑→11；处理记录→12。下一阶段需带回提供方书面条款/回复、准确数据标识与 CRS、获取/派生/再分发权利、署名条件、地图审核部门书面答复及送审材料要求，再由 ChatGPT 重新评估各 Gate。
