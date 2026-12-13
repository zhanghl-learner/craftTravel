import type { LandmarkGuide } from './types'
const templeEvidence={sourceIds:['temple-beijing-parks'],reviewedAt:'2026-12-13'} as const
const summerEvidence={sourceIds:['summer-beijing-parks'],reviewedAt:'2026-12-13'} as const
export const templeGuide={
 cityId:'beijing',landmarkId:'temple-of-heaven',title:'祈年殿：从轮廓读到礼仪',introduction:'先看整体，再读用途，最后留意细部。真实建筑与纸艺表达请分开观察。',
 chapters:[
  {id:'temple-form',kind:'architecture',title:'一圈圈向上收拢',body:'真实祈年殿以圆形木构殿身、三重屋檐和三层石台组织整体。阅读外形时，可以先沿台基看向屋顶，体会一层层轮廓如何围绕中心展开。',evidence:templeEvidence,observations:[
   {id:'temple-round-base',kind:'cultural',title:'台基也是建筑的一部分',body:'大殿立在三层汉白玉圆台之上，观察时不妨把上下两部分一起看。',evidence:templeEvidence},
   {id:'temple-paper-tiers',kind:'papercraft',title:'模型的棱面',body:'本项目用三层折叠棱柱概括殿身。留意纸面棱角和层间错落，它们是这幅缩景的艺术表达。'}]},
  {id:'temple-ritual',kind:'history',title:'为祈谷而设的空间',body:'在清代，祈年殿承担祈谷典礼的功能。理解这段背景后，再看建筑便多了一层礼仪用途，而不只是欣赏一座形态鲜明的殿宇。',evidence:templeEvidence,observations:[
   {id:'temple-grain-ritual',kind:'cultural',title:'先记住用途',body:'这里是祈谷坛的中心建筑；祈谷典礼是理解它的线索。',evidence:templeEvidence}]},
  {id:'temple-colour',kind:'details',title:'屋檐与柱列相互承托',body:'蓝色琉璃瓦让重叠的屋檐格外醒目。大殿的木柱按内外圈排列，分别承托不同层次的屋檐；看屋顶，也是在读支撑它的秩序。',evidence:templeEvidence,observations:[
   {id:'temple-blue-roof',kind:'cultural',title:'蓝色的屋面',body:'真实屋面使用蓝色琉璃瓦。先辨认屋面的颜色，再观察三重檐的层次。',evidence:templeEvidence},
   {id:'temple-paper-construction',kind:'papercraft',title:'纸层逐段落定',body:'模型用分层下落表现纸艺搭建。展开节奏是本项目的动画选择，不作为建筑史或施工知识。'}]},
 ]
} as const satisfies LandmarkGuide
export const summerGuide={
 cityId:'beijing',landmarkId:'summer-palace',title:'颐和园：把湖山读成园景',introduction:'把视线放在湖、山与建筑之间，再区分真实园林和眼前的纸艺缩景。',
 chapters:[
  {id:'summer-landscape',kind:'architecture',title:'建筑与湖山一起入画',body:'昆明湖与万寿山共同组织园林空间。山前、山上的建筑并非孤立陈列；沿着湖面与山势观察，才能把建筑放回山水关系中。',evidence:summerEvidence,observations:[
   {id:'summer-lake-hill',kind:'cultural',title:'两种景观骨架',body:'昆明湖与万寿山是园区的主体框架。',evidence:summerEvidence},
   {id:'summer-paper-landscape',kind:'papercraft',title:'纸片中的湖山',body:'模型以印刷水面、错开的折层山体和小亭台组织前后层次，不是实地园区地图。'}]},
  {id:'summer-renaming',kind:'history',title:'从清漪园到颐和园',body:'园林早期名为清漪园，十九世纪经历破坏与修复，1888年改为颐和园。名字与修复的变化提醒我们，今日园景也包含不同时期留下的历史。',evidence:summerEvidence,observations:[
   {id:'summer-old-name',kind:'cultural',title:'旧名是一条线索',body:'清漪园是颐和园的旧名，1888年的改名与修复背景相联系。',evidence:summerEvidence}]},
  {id:'summer-built-layers',kind:'details',title:'在山脚与山间找层次',body:'长廊沿万寿山脚展开，山间又分布着不同的亭台楼阁。观察这些建筑与山势的关系，比把园林理解成一座单独的宫殿更有帮助。',evidence:summerEvidence,observations:[
   {id:'summer-corridor',kind:'cultural',title:'山脚的一道长廊',body:'长廊位于万寿山脚下，可作为理解园林层次的观察线索。',evidence:summerEvidence},
   {id:'summer-paper-pavilions',kind:'papercraft',title:'展开的亭台组合',body:'纸艺缩景中，小亭台在湖面与折层山体之后展开。数量和位置是本项目的构图选择，不对应真实路线。'}]},
 ]
} as const satisfies LandmarkGuide
