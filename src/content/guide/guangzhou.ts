import type { LandmarkGuide } from './types'
const design={sourceIds:['canton-arup-innovation'],reviewedAt:'2026-12-13'} as const
const maintenance={sourceIds:['canton-haizhu-lightning'],reviewedAt:'2026-12-13'} as const
export const cantonGuide={
 cityId:'guangzhou',landmarkId:'canton-tower',title:'广州塔：曲线背后的工程',introduction:'从外形进入设计，再把注意力转向维护与纸艺表达，试着换一种方式阅读城市地标。',
 chapters:[
  {id:'canton-waist',kind:'architecture',title:'旋转带来的收腰轮廓',body:'广州塔的形态与上下楼板之间的旋转关系有关，中段因而呈现收窄的椭圆形腰部。观察时可以先找最窄处，再沿轮廓向上下两端追看。',evidence:design,observations:[
   {id:'canton-elliptical-waist',kind:'cultural',title:'中段的转折',body:'扭转与收窄的腰部共同形成广州塔的辨识特征。',evidence:design},
   {id:'canton-paper-waist',kind:'papercraft',title:'卡纸概括的曲线',body:'模型用收窄与外展的卡纸边缘概括轮廓，交错纹样是印刷装饰；构件分段和尺度仅服务纸艺表达。'}]},
  {id:'canton-digital-design',kind:'history',title:'当代设计工具的参与',body:'奥雅纳项目册把广州塔列为2010年的广州项目，并介绍了参数化软件在几何、结构模型与分析绘图之间的联系。理解这段工程背景，也是在读一座当代地标的形成。',evidence:design,observations:[
   {id:'canton-model-tools',kind:'cultural',title:'从参数到模型',body:'设计团队利用可变参数生成几何与结构模型。试着把眼前的轮廓想成一组可以推敲的形态关系。',evidence:design}]},
  {id:'canton-care',kind:'details',title:'视线之外的日常维护',body:'一座地标也需要持续维护。海珠区气象局的2020年记录介绍了广州塔的防雷检测，检查范围包括顶部、塔身和地面接地设施。读外形之外，也可以留意保护建筑的工作。',evidence:maintenance,observations:[
   {id:'canton-lightning-system',kind:'cultural',title:'从塔顶到地面',body:'防雷检测分为顶部接闪、塔身防侧击和地面接地部分。',evidence:maintenance},
   {id:'canton-paper-assembly',kind:'papercraft',title:'竖向装配的节奏',body:'本项目让底部、收腰、上部及冠部纸片沿折痕依次竖起，滨水纸带只营造氛围，不模拟真实施工或防雷系统。'}]},
 ]
} as const satisfies LandmarkGuide
