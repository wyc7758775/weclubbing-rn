
import constant from "./EmptyConstant";

exports.typeFile = function (type) {
    let image = require("../img/empty/merchantNomalEmpty.png")
    if(type){
        switch (type) {
            case constant.EMPTY_NOMAL:
                image = require("../img/empty/merchantNomalEmpty.png")
                break;
            case constant.EMPTY_CLERK:
                image = require("../img/empty/clerkEmpty.png")
                break;
            case constant.EMPTY_SHOPPING:
                image = require("../img/empty/default_page_goods.png")
                break;
            case constant.EMPTY_MESSAGE:
                image = require("../img/empty/default_page_no_message.png")
                break;
            case constant.EMPTY_ORDER:
                image = require("../img/empty/default_page_news.png")
                break;
            case constant.EMPTY_COLLECT:
                image = require("../img/empty/default_page_merchants.png")
                break;
            case constant.ERROR_NOMAL:
                image = require("../img/empty/default_page_network.png")
                break;
            case constant.ERROR_NETWORK:
                image = require("../img/empty/default_page_network.png")
                break;
            default:
                image = require("../img/empty/default_page_network.png")
                break;
        }
    }

    return image;
}

exports.typeText = function (type) {
    let msg = '数据空空如也'
    if(type){
        switch (type) {
            case constant.EMPTY_NOMAL:
                msg = '数据空空如也'
                break;
            case constant.EMPTY_CLERK:
                msg = '其他企业名片数据空空如也'
                break;
            case constant.EMPTY_SHOPPING:
                msg = '购物车数据空空如也'
                break;
            case constant.EMPTY_MESSAGE:
                msg = '消息数据空空如也'
                break;
            case constant.EMPTY_ORDER:
                msg = '订单数据空空如也'
                break;
            case constant.EMPTY_COLLECT:
                msg = '收藏数据空空如也'
                break;
            case constant.ERROR_NOMAL:
                msg = '页面数据出错'
                break;
            case constant.ERROR_NETWORK:
                msg = '网络请求出错'
                break;
            default:
                msg = '数据空空如也'
                break;
        }
    }

    return msg;
}
