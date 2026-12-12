import { CANTON_TOWER_ID, GUANGZHOU_CITY_ID } from '../cities/guangzhou/data'
import type { LandmarkContent } from './types'

export const cantonTowerContent = {
  cityId: GUANGZHOU_CITY_ID,
  landmarkId: CANTON_TOWER_ID,
  title: '广州塔',
  summary: '广州塔以细长的竖向轮廓和中部收紧的造型成为珠江沿岸的城市标志。在这幅纸艺场景中，它由多层卡纸构件向上翻起、逐段装配而成。',
  sections: [
    {
      id: 'architecture',
      heading: '建筑特点',
      body: '塔身的上下两端较为舒展，中部收紧，形成轻盈而有辨识度的轮廓。外部结构的斜向网格感和内部竖向核心相互叠合，强化了向上延伸的视觉节奏。',
    },
    {
      id: 'waterfront',
      heading: '滨水城市意象',
      body: '广州塔与珠江沿岸的开阔视野、现代城市天际线共同构成广州的当代城市形象。场景以浅青纸带表现水面，用珠光白与暖灰纸雕表现沿岸城市。',
    },
    {
      id: 'papercraft-mechanism',
      heading: '纸艺展开',
      body: '地面圆环首先标记地标位置，随后底部、收腰、上部与冠部纸片依次沿折痕竖起。这种“竖向装配”不模拟真实施工，而是用立体书的节奏表达城市地标的出现。',
    },
  ],
  postmark: { overline: 'GUANGZHOU', label: '珠江滨水' },
  details: [
    { id: 'papercraft-structure', term: '纸艺结构', description: '地面圆环 + 多层竖向卡纸 + 顺序折起装配 + 地标路牌' },
    { id: 'prototype-scope', term: '本页定位', description: '艺术化多城市架构验证，不代表真实比例或地理位置' },
  ],
  tips: ['实际游览信息可能变化，出行前请以地标运营方发布的官方信息为准。'],
} as const satisfies LandmarkContent
