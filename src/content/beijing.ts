import { BEIJING_CITY_ID, TEMPLE_OF_HEAVEN_ID } from '../cities/beijing/data'
import type { LandmarkContent } from './types'

export const templeOfHeavenContent = {
  cityId: BEIJING_CITY_ID,
  landmarkId: TEMPLE_OF_HEAVEN_ID,
  title: '祈年殿',
  summary: '祈年殿是天坛最具代表性的建筑，也是明清皇帝举行孟春祈谷礼的核心场所。圆形殿身、蓝色琉璃瓦与三层汉白玉台基，共同表达了古代礼制中对天、时序与丰年的想象。',
  sections: [
    {
      id: 'architecture',
      heading: '建筑特点',
      body: '大殿采用圆形平面和三重檐攒尖顶，通高约三十八米。屋顶由深浅有别的蓝色琉璃瓦覆盖，以蓝色象征苍天；鎏金宝顶位于圆心上方，使层层收分的屋檐形成鲜明的向心秩序。',
    },
    {
      id: 'timber-symbolism',
      heading: '木构与象征',
      body: '殿内以二十八根主要木柱组织空间：中心四根“龙井柱”、中圈十二根金柱和外圈十二根檐柱，常被解读为四季、十二个月与十二时辰。构件通过中国传统木构方式层层承托，形成没有横向视线遮挡的宏大圆形空间。',
    },
    {
      id: 'history',
      heading: '历史沿革',
      body: '天坛始建于明永乐十八年（1420），明嘉靖时期经过扩建并形成分别祭天、祈谷的格局。祈年殿前身曾称“大祀殿”，清乾隆时期改建为今天所熟悉的形制。1889 年殿宇遭雷火焚毁，数年后依原有形制重建。1998 年，天坛被列入《世界遗产名录》。',
    },
  ],
  postmark: { overline: 'BEIJING', label: '天坛' },
  details: [
    {
      id: 'papercraft-structure',
      term: '纸艺结构',
      description: '印刷地基圆环 + 三层折叠棱柱 + 积木式下落搭建 + 地标路牌',
    },
    {
      id: 'prototype-scope',
      term: '本页定位',
      description: '艺术化技术验证，不代表真实比例',
    },
  ],
  tips: ['开放时间、票务与预约规则可能变化，请以出行前官方信息为准。'],
} as const satisfies LandmarkContent
