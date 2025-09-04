//Tab切换方法
import constant from "../core/constant";
import constannt from "./constant";
import React from "react";
import api from "../core/api";
import configureStore from "../core/redux/store/Store";

const store = configureStore();

exports.navigateTab = function (navigation, tabName) {
    if (navigation && tabName) {
        navigation.navigate(tabName)
    }
}

//Tab切换方法 -1不显示，0显示C端切B端按钮，1 显示B端切C端按钮
exports.getMode = function (user, currentMode) {
    let mode = -1;
    if (user && user.merchants && user.merchants.length > 0) {
        mode = 0;
        if (currentMode) {
            if (currentMode == constant.SHOPPING) {
                mode = 0;
            } else if (currentMode == constant.BUSINESS) {
                mode = 1;
            }
        }
    }

    return mode;
}

//0切换的是constant.BUSINESS，1切换的是0
exports.getModeName = function (mode) {
    let modeName = constant.SHOPPING;
    if (mode == 0) {
        modeName = constant.BUSINESS;
    }
    return modeName;
}


var routerStatus = (type) => {


}
/**
 * 传入功能类型，返回跳转的页面配置
 * 还得处理一些企业状态
 *
 * 登录状态
 * 用户身份
 * 企业状态
 *
 * -1不显示，0显示提示文字，1正常跳转
 * noticeRouter提示跳转的页面
 *
 * @param type
 * @returns {string}
 */
exports.getRouterArray = function (type) {
    let array = [];
    const state = store.getState();
    const userInfo = state.UserInfoReducer;
    const switchMode = api.d.switchMode;
    const merchantInfo = state.MerchantInfoReducer;
    const official = merchantInfo && merchantInfo.official && merchantInfo.official == 1 ? 1 : 0;

    if (type) {
        switch (type) {
            case constannt.DYNAMIC://企业动态
                if (userInfo && userInfo.merchantCode && switchMode && switchMode == constant.BUSINESS && !official) {
                    if(merchantInfo && merchantInfo.merchantType && merchantInfo.merchantType == '365'){
                        array.push({
                            name: 'PageSelfGoods',
                            params: {showTitle: true},
                            text: '商品管理',
                            source: require('./img/icon_spread.png'),
                            status: 1,
                            noticeString: '',
                            noticeRouter: '',
                        })
                    }else{
                        array.push({
                            name: 'GroupGoodsManagement',
                            params: null,
                            text: '商品管理',
                            source: require('./img/icon_spread.png'),
                            status: 1,
                            noticeString: '',
                            noticeRouter: '',
                        })
                    }

                }
                break;
            case constannt.PRODUCT_MANAGE://企业商品管理
                if (userInfo && userInfo.merchantCode && switchMode && switchMode == constant.BUSINESS) {
                    array.push({
                        name: 'MerchantNewsAdd',
                        params: null,
                        text: '发布动态',
                        source: require('./img/icon_spread1.png'),
                        status: 1,
                        noticeString: '',
                        noticeRouter: '',
                    })
                }
                break;
            case constannt.ORDER_MERCHANT://企业订单
                if (userInfo) {
                    array.push({
                        name: 'CustomerOrderManager',
                        params: null,
                        text: '个人订单',
                        source: require('./img/icon_merchant_order.png'),
                        status: 1,
                        noticeString: '',
                        noticeRouter: '',
                    })
                }

                break;
            case constannt.ORDER_PERSONAL://个人订单
                if (userInfo && userInfo.merchantCode && switchMode && switchMode == constant.BUSINESS && !official) {
                    array.push({
                        name: 'MerchantOrderManager',
                        params: null,
                        text: '商家订单',
                        source: require('./img/icon_merchant_order.png'),
                        status: 1,
                        noticeString: '',
                        noticeRouter: '',
                    })
                }
                break;
            case constannt.RENEW://企业续费
                if (userInfo && userInfo.merchantCode && switchMode && switchMode == constant.BUSINESS && !official) {
                    array.push({
                        name: 'MerchantAddServices',
                        params: null,
                        text: '增值服务',
                        source: require('./img/icon_value_added.png'),
                        status: 1,
                        noticeString: '',
                        noticeRouter: '',
                    })
                }

                array.push({
                    name: 'MerchantRecommendSearch',
                    params: null,
                    text: '企业搜索',
                    source: require('./img/iocn_search.png'),
                    status: 1,
                    noticeString: '',
                    noticeRouter: '',
                })
                break;
            case constannt.ADD_SERVICES://企业增值服务
                array.push({
                    name: 'MerchantRecommendSearch',
                    params: null,
                    text: '企业搜索',
                    source: require('./img/iocn_search.png'),
                    status: 1,
                    noticeString: '',
                    noticeRouter: '',
                })
                break;
            case constannt.MERCHANT_LIST://标杆企业
                array.push({
                    name: 'MineLearningGarden',
                    params: null,
                    text: '学习园地',
                    source: require('./img/icon_enterprise.png'),
                    status: 1,
                    noticeString: '',
                    noticeRouter: '',
                })
                break;
            case constannt.SOURCE_SQUARE://货源广场
                if (userInfo && userInfo.merchantCode && !official) {
                    array.push({
                        name: 'HomeMerchantNewsPage',
                        params: {type: 'recruit'},
                        text: '企业招聘',
                        source: require('./img/icon_enterprise.png'),
                        status: 1,
                        noticeString: '',
                        noticeRouter: '',
                    })

                    array.push({
                        name: 'FolderIndex',
                        params: null,
                        text: '资料库',
                        source: require('./img/icon_material_warehouse.png'),
                        status: 1,
                        noticeString: '',
                        noticeRouter: '',
                    })
                }

                break;
            case constannt.FILE_LIBRARY://资料库
                array.push({
                    name: 'HomeMerchantNewsPage',
                    params: {type: 'recruit'},
                    text: '企业招聘',
                    source: require('./img/icon_enterprise.png'),
                    status: 1,
                    noticeString: '',
                    noticeRouter: '',
                })
                if (userInfo && userInfo.merchantCode && !official) {
                    array.push({
                        name: 'GroupCommanderSourcePlaza',
                        params: null,
                        text: '货源广场',
                        source: require('./img/icon_source_square.png'),
                        status: 1,
                        noticeString: '',
                        noticeRouter: '',
                    })
                }

                break;
            case constannt.STUDY://学习 园地
                array.push({
                    name: 'RecommendMerchant',
                    params: null,
                    text: '企业标杆',
                    source: require('./img/icon_enterprise.png'),
                    status: 1,
                    noticeString: '',
                    noticeRouter: '',
                })
                break;
            case constannt.MERCHANT_SEARCH://企业搜索
                if (userInfo && userInfo.merchantCode && switchMode && switchMode == constant.BUSINESS && !official) {
                    array.push({
                        name: 'MerchantAddServices',
                        params: null,
                        text: '增值服务',
                        source: require('./img/icon_renew.png'),
                        status: 1,
                        noticeString: '',
                        noticeRouter: '',
                    })
                    array.push({
                        name: 'MerchantRenew',
                        params: null,
                        text: '企业续费',
                        source: require('./img/icon_renew.png'),
                        status: 1,
                        noticeString: '',
                        noticeRouter: '',
                    })
                }

                break;
            case constannt.MERCHANT_RECRUIT://企业招聘
                if (userInfo && userInfo.merchantCode && switchMode && switchMode == constant.BUSINESS && !official) {
                    array.push({
                        name: 'GroupCommanderSourcePlaza',
                        params: null,
                        text: '货源广场',
                        source: require('./img/icon_source_square.png'),
                        status: 1,
                        noticeString: '',
                        noticeRouter: '',
                    })
                }
                if (userInfo && userInfo.merchantCode && switchMode && switchMode == constant.BUSINESS) {
                    array.push({
                        name: 'FolderIndex',
                        params: null,
                        text: '资料库',
                        source: require('./img/icon_enterprise.png'),
                        status: 1,
                        noticeString: '',
                        noticeRouter: '',
                    })
                }
                break;
            default:
                break;
        }
    }

    const name = switchMode == constant.BUSINESS ? '名片': '首页';
    array.push({
        name: 'Main',
        params: null,
        text: name,
        source: require('./img/home-blue.png'),
        status: 1,
        noticeString: '',
        noticeRouter: '',
    })

    return array;
}