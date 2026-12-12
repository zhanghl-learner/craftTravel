import { BEIJING_CITY_ID, SUMMER_PALACE_ID, TEMPLE_OF_HEAVEN_ID } from '../cities/beijing/data'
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
      body: '大殿采用圆形平面和三重檐攒尖顶。屋顶覆盖蓝色琉璃瓦，以蓝色象征苍天；鎏金宝顶位于圆心上方，使层层收分的屋檐形成鲜明的向心秩序。',
    },
    {
      id: 'timber-symbolism',
      heading: '木构与象征',
      body: '殿内以二十八根主要木柱组织空间：中心四根“龙井柱”、中圈十二根金柱和外圈十二根檐柱，常被解读为四季、十二个月与十二时辰。构件通过中国传统木构方式层层承托，形成没有横向视线遮挡的宏大圆形空间。',
    },
    {
      id: 'history',
      heading: '历史沿革',
      body: '天坛始建于明永乐十八年（1420）。明嘉靖时期，祭天与祭地礼仪分开，天坛逐步形成今天的空间格局；此后建筑群经历重建与修缮。1998 年，天坛被列入《世界遗产名录》。',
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
  tips: ['靠近建筑后，可从不同角度观察层层叠起的纸艺结构。'],
} as const satisfies LandmarkContent

export const summerPalaceContent = {
  cityId: BEIJING_CITY_ID,
  landmarkId: SUMMER_PALACE_ID,
  title: '颐和园',
  summary: '颐和园是清代皇家园林，以昆明湖和万寿山构成山水骨架。湖面、山体和亭台楼阁相互映衬，展现了中国古典园林将建筑与自然景观结合的方式。',
  sections: [
    { id: 'landscape', heading: '湖山格局', body: '昆明湖与万寿山是颐和园的主体框架。湖面广阔，山前和山上分布着寺庙、轩堂与楼阁；游览时，建筑与水岸、山势共同构成连续的景观。' },
    { id: 'history', heading: '历史沿革', body: '颐和园原名清漪园，始建于清乾隆时期。园林曾在十九世纪遭到破坏，后经修复并于 1888 年改名颐和园。1998 年列入《世界遗产名录》。' },
    { id: 'paper-art', heading: '纸间园景', body: '这里以纸质湖面、折层山体与小型亭台概括园林层次。纸艺缩景是艺术化表达，不对应真实园区的尺寸、方位或游览路线。' },
  ],
  postmark: { overline: 'BEIJING', label: '颐和园' },
  details: [
    { id: 'landscape-elements', term: '园林要素', description: '昆明湖、万寿山、亭台楼阁' },
    { id: 'prototype-scope', term: '本页定位', description: '艺术化纸艺缩景，不代表真实地理布局' },
  ],
  tips: ['观察湖面与山体的纸层如何依次展开。'],
} as const satisfies LandmarkContent
