import constant  from '../../../core/constant'

const env = constant.SERVER_NAME_H5 == 'test' ? 'dev' : 'pro'
//console.log('当前环境接口环境：', env)
//const env = 'dev'
// 1. 电商主页
const SHOPMARCHANTURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/index',
    'pro': 'http://h5.vicpalm.com/weclubbing/index'
}
// 2. 房地产主页
const ESTATEMARCHANTURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/index',
    'pro': 'http://h5.vicpalm.com/weclubbing/index'
}
// 3. 普通商品
const EVENTURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/commodityShare',
    'pro': 'http://h5.vicpalm.com/weclubbing/commodityShare'
}

// 4. 房地产 - 户型
const LAYOUTURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/estateType',
    'pro': 'http://h5.vicpalm.com/weclubbing/estateType'
}

// 5. 房地产 - 项目详情
const ESTATEPROJECTURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/commodityShare',
    'pro': 'http://h5.vicpalm.com/weclubbing/commodityShare'
}
// 6. 名片 - 首页
const CLERKURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/cardsIndex',
    'pro': 'http://h5.vicpalm.com/weclubbing/cardsIndex'
}
// 7. 品牌商直播
const PUSHLIVEURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/flvLive',
    'pro': 'http://h5.vicpalm.com/weclubbing/flvLive'
}
// 8. 客户端观看
const PULLLIVEURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/flvLive',
    'pro': 'http://h5.vicpalm.com/weclubbing/flvLive'
}

// 9. 动态
const DYNAMICURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/dynamic',
    'pro': 'http://h5.vicpalm.com/weclubbing/dynamic'
}
// 10. 学习园地
const LEARNING = {
    'dev': 'https://h5.vicpalm.com/testprojectonline/learningClassify',
    'pro': 'https://h5.vicpalm.com/weclubbing/learningClassify'
}
// 10. 学习园地
const HELP_CANCER = {
    'dev': 'https://h5.vicpalm.com/testprojectonline/helpingInfo',
    'pro': 'https://h5.vicpalm.com/weclubbing/helpingInfo'
}
// 11.预播
const PRE_SOWING = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/flvLiveInfo',
    'pro': 'http://h5.vicpalm.com/weclubbing/flvLiveInfo'
}

/* @H5 */
export const MARCHANTURLS = {
    'estate': SHOPMARCHANTURL[env],
    'merchant': ESTATEMARCHANTURL[env],
    'estateProject': ESTATEPROJECTURL[env],
    'shopProduct': EVENTURL[env],
    'layout': LAYOUTURL[env],
    'clerk': CLERKURL[env],
    'pushLive': PUSHLIVEURL[env],
    'pullLive': PULLLIVEURL[env],
    'dynamic': DYNAMICURL[env],
    'learning_voice': LEARNING[env],
    'learning_url':  LEARNING[env],
    'helpCancer': HELP_CANCER[env],
    'presowing': PRE_SOWING[env]
}

/* @小程序链接*/
// 1. 商家主页列表 - 房地产 - 电商主页
export const MINIMERCHANT = {
    'estate': 'pages/tabBar_index/business_homepage/business_homepage',
    'merchant': 'pages/tabBar_index/business_homepage/business_homepage',
    'estateProject': 'pages/tabBar_index/business_detail/business_detail',
    'shopProduct': 'pages/tabBar_index/business_detail/business_detail',
    'layout': 'estatePackage/pages/houseLayout/houseLayout',
    'clerk': 'pages/clerk/show/show',
    'clerkShop': 'pages/clerk/clerk_good_list/clerk_good_list',
    'pushLive': 'livePackage/pages/live/live',
    'pullLive': 'livePackage/pages/live/live',
    'dynamic': 'pages/business/dynamic_detail/dynamic_detail',
    'learning_voice': 'pages/tabBar_user_center/learning_garden/learning_garden',
    'learning_url': 'pages/tabBar_user_center/learning_garden/learning_garden',
    'temporaryClerk': 'packages/clerk/pages/edit_365/edit_365',
    // 其他单独处理的小程序路径
    'invite': 'pages/tabBar_user_center/business_card_manage/business_card_apply/business_card_apply',
    'helpCancer': 'pages/tabBar_user_center/helpingCenter/helpingInfo',
    'presowing': '/livePackage/pages/liveInfo/liveInfo', // 不知道是啥玩意儿
}
// 2. 小程序2.0需要的地址
export const MINI_PROGRAMMER_URL = {
    'merchant': 'pages/transfer/index',
    'clerk': 'pages/transfer/index',
    'dynamic': 'pages/transfer/index',
    'clerkShop': 'pages/transfer/index',
    // 商品和房地产商品
    'shopProduct': 'pages/transfer/index',
    // 直播间
    'pushLive': 'pages/transfer/index',
    'pullLive': 'pages/transfer/index',
    'temporaryClerk': 'pages/transfer/index',
    'invite': 'pages/transfer/index', // 邀请客户
    /// 学习园地
    'learning_voice': 'pages/transfer/index',
    'learning_url': 'pages/transfer/index',
}
export const MINORIGIN = {
    'wx':'wx',
    'h5':'h5',
}
// 默认图片
export const DEFAULT_IMAGE = 'https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/miniProgramBusiness/assets/learning_garden.jpg'
