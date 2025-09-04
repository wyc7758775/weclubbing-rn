/**
 * @activeName: 新增
 * @description:
 * @Author: wuyucun
 * @Date: 1/15/21
 */
const SORT_COM = [
  {
    id: "0",
    index: 0,
    selcted: false,
    tagName: "综合排序",
    orderBy: "attention",
  },
  {
    id: "1",
    index: 1,
    selcted: false,
    tagName: "最新排序",
    orderBy: "time",
  },
  {
    id: "2",
    index: 2,
    selcted: false,
    tagName: "热门排序",
    orderBy: "hot",
  },
];
const SORT_TYPE = [
  {
    isYesShow: false,
    id: 0,
    typeName: "商务名片",
    styleType: "business",
  },
  {
    isYesShow: false,
    id: 1,
    typeName: "贺卡名片",
    styleType: "festival",
  },
  {
    isYesShow: false,
    id: 2,
    typeName: "视频名片",
    styleType: "video",
  },
  {
    isYesShow: false,
    id: 3,
    typeName: "海报名片",
    styleType: "placard",
  },
];
const SORT_IDENTITY = [
  {
    isYesShow: false,
    id: 0,
    typeName: "管理员",
    role: "2",
  },
  {
    isYesShow: false,
    id: 1,
    typeName: "事业合伙人",
    role: "1",
  },
  {
    isYesShow: false,
    id: 2,
    typeName: "共享合伙人",
    role: "0",
  },
];
const SORT_STORE_TYPE = [
  {
    isYesShow: false,
    id: 0,
    typeName: "企业商家",
    value: "merchant",
  },
  {
    isYesShow: false,
    id: 1,
    typeName: "品牌厂家",
    value: "channel",
  },
  {
    isYesShow: false,
    id: 2,
    typeName: "品牌旗舰",
    value: "ultimate",
  },
  {
    isYesShow: false,
    id: 3,
    typeName: "旗舰智控",
    value: "branchStore",
  },
];
/**
 * 当前支持的名片样式类别
 */
const CLERK_TYPE = [
  "card_common_01",
  "card_common_02",
  "card_spring_01",
  "card_spring_02",
  "card_0000_01",
  "card_0000_02",
  "card_1225",
  "card_black",
  "card_blue",
  "card_violet",
  "card_yellow",
  "card_control",
  "card_51",
  "card_52",
  "card_365",
];

export { SORT_COM, SORT_TYPE, SORT_IDENTITY, SORT_STORE_TYPE, CLERK_TYPE };
