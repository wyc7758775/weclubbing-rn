


const SKIN_CONFIG = {
  'mainStore': {
    bgImg: 'http://izsyue.com/assets/h5-project/img/mainStore/list_bg1.png', // list背景图片
    headerImg: 'http://izsyue.com/assets/h5-project/img/mainStore/title_bg1.png', // 可拖动位置背景图片
    itemTopBgColor: '#ffffff', // item上面的背景颜色
    itemBottomBgColor: '#d8dCF0', // item下面的背景颜色
    titleFontColor: '#000', // 标题字体颜色
    subFontColor: '#10334E', // 小标题字体颜色
    bottomStoreTypeBgColor: '#333333', // 总店、分店 背景颜色
    storeTypeFontColor: '#FFFFFF', // 店铺字体颜色
    bottomMainFontColor: '#346287', // 下面主要颜色
    headerTitleFont: '#FFE9BE', // 头部title字体 颜色
    tagData: { // 旗下合伙人、
      bgImg: require('../pages/html/images/app_img_bg_black_gold.png'),
      titleIcon: require('../pages/html/images/icon_data_golden.png'),
      icon1: require('../pages/html/images/icon_number_elites_golden.png'),
      icon2: require('../pages/html/images/icon_single_quantity_golden.png'),
      icon3: require('../pages/html/images/icon_sales_volume_golden.png'),
      icon4: require('../pages/html/images/icon_customer_golden.png'),
      itemBg: require('../pages/html/images/img_background_box_golden.png')
    }
  },
  'branchStore': {
    'card_control': {
      bgImg: 'http://izsyue.com/assets/h5-project/img/mainStore/list_bg1.png', // list背景图片
      headerImg: 'http://izsyue.com/assets/h5-project/img/mainStore/title_bg1.png', // 可拖动位置背景图片
      itemTopBgColor: '#ffffff', // item上面的背景颜色
      itemBottomBgColor: '#d8dCF0', // item下面的背景颜色
      titleFontColor: '#000', // 标题字体颜色
      subFontColor: '#10334E', // 小标题字体颜色
      bottomStoreTypeBgColor: '#333333', // 总店、分店 背景颜色
      storeTypeFontColor: '#FFFFFF', // 店铺字体颜色
      bottomMainFontColor: '#346287', // 下面主要颜色
      headerTitleFont: '#FFE9BE', // 头部title字体 颜色
      tagData: {
        bgImg: require('../pages/html/images/app_img_bg_black_gold.png'),
        titleIcon: require('../pages/html/images/icon_data_golden.png'),
        icon1: require('../pages/html/images/icon_number_elites_golden.png'),
        icon2: require('../pages/html/images/icon_single_quantity_golden.png'),
        icon3: require('../pages/html/images/icon_customer_golden.png'),
        icon4: require('../pages/html/images/icon_sales_volume_golden.png'),
        itemBg: require('../pages/html/images/img_background_box_golden.png')
      }
    },
    'card_51': {
      bgImg: 'http://izsyue.com/assets/h5-project/img/mainStore/list_bg2.png', // list背景图片
      headerImg: 'http://izsyue.com/assets/h5-project/img/mainStore/title_bg2.png', // 可拖动位置背景图片
      itemTopBgColor: '#ffffff', // item上面的背景颜色
      itemBottomBgColor: '#d8dCF0', // item下面的背景颜色
      titleFontColor: '#000', // 标题字体颜色
      subFontColor: '#10334E', // 小标题字体颜色
      bottomStoreTypeBgColor: '#333333', // 总店、分店 背景颜色
      storeTypeFontColor: '#FFFFFF', // 店铺字体颜色
      bottomMainFontColor: '#346287', // 下面主要颜色
      headerTitleFont: '#FFE9BE', // 头部title字体 颜色
      tagData: {
        bgImg: require('../pages/html/images/app_img_bg_black.png'),
        titleIcon: require('../pages/html/images/icon_data_pu_lan.png'),
        icon1: require('../pages/html/images/icon_number_elites_pu_lan.png'),
        icon2: require('../pages/html/images/icon_single_quantity_pu_lan.png'),
        icon3: require('../pages/html/images/icon_sales_volume_pu_lan.png'),
        icon4: require('../pages/html/images/icon_customer_pu_lan.png'),
        itemBg: require('../pages/html/images/img_background_pu_lan.png')
      }
    },
    'card_52': {
      bgImg: 'http://izsyue.com/assets/h5-project/img/mainStore/list_bg3.png', // list背景图片
      headerImg: 'http://izsyue.com/assets/h5-project/img/mainStore/title_bg3.png', // 可拖动位置背景图片
      itemTopBgColor: '#ffffff', // item上面的背景颜色
      itemBottomBgColor: '#d8dCF0', // item下面的背景颜色
      titleFontColor: '#000', // 标题字体颜色
      subFontColor: '#10334E', // 小标题字体颜色
      bottomStoreTypeBgColor: '#333333', // 总店、分店 背景颜色
      storeTypeFontColor: '#FFFFFF', // 店铺字体颜色
      bottomMainFontColor: '#346287', // 下面主要颜色
      headerTitleFont: '#FFE9BE', // 头部title字体 颜色
      tagData: {
        bgImg: require('../pages/html/images/app_img_bg_black.png'),
        titleIcon: require('../pages/html/images/icon_data.png'),
        icon1: require('../pages/html/images/icon_number_elites_rose_gold.png'),
        icon2: require('../pages/html/images/icon_single_quantity_golden.png'),
        icon3: require('../pages/html/images/icon_single_quantity_rose_gold.png'),
        icon4: require('../pages/html/images/icon_customer_rose_gold.png'),
        itemBg: require('../pages/html/images/img_background_rose_gold.png')
      }
    }
  }
}
/**
 * 暂时是三套皮肤，但是总店的话都是一个样子
 */
const TEST_ARRAY = ['card_control', 'card_51', 'card_52']
export const getPointsConfig = ({ storeType, skinId }) => {
  let tempSkinId = TEST_ARRAY.includes(skinId) ? skinId : 'card_control'
  let tempConfig = storeType === 'mainStore' ? SKIN_CONFIG[storeType] : SKIN_CONFIG[storeType][tempSkinId]

  // 又有变化，而且变化了还不知道。
  return tempConfig
}

