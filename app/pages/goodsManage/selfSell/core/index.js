/*
* @discount 活动类型 - 删
* @reward 分享佣金 - 删
* @inreward 名片商城
* @original 零售价
* @universalRebate 全民赚佣
* @inneraddrebate 多玩法活动
* */
import React, {Component} from 'react'
import Toast from "react-native-root-toast"
import {checkNumber} from "../../../../group/config/util"
import util from "../../../../core/util"
import api from '../../../../core/api'

const TOASTVALUE = TOASTVALUE

export function checkStock(str, tipsStr = '库存') {
    let cs = str.trim()
    let cv = checkNumber(str)
    cv = cv.replace(".", "")
    if (cs != cv || cs.length == 0) {
        Toast.show("请填写正确的" + tipsStr + "！", TOASTVALUE)
        return null
    }
    let yuan = parseFloat(cv)
    if (yuan < 0) {
        Toast.show(tipsStr + "不能负数！", TOASTVALUE)
        return null
    }

    if (yuan > 100000000) {
        Toast.show(tipsStr + "不能大于1亿！", TOASTVALUE)
        return null
    }

    return yuan
}

export function comVerifyEmpty(
    {
        merchantData, tagCode = '', title = '', description = '',
        pictureList = [], videoList = [], detailPictureList, pathway
    }) {
    if (!merchantData) {
        Toast.show('未获取到企业信息', TOASTVALUE)
        return false
    }
    if (tagCode.length == 0) {
        Toast.show('未获取到商品分类，请选择', TOASTVALUE)
        return false
    }
    if (title.length == 0) {
        Toast.show('请填写商品标题', TOASTVALUE)
        return false
    }
    if (title.length > 0 && util.isEmojiCharacter(title)) {
        Toast.show('商品标题不能包含表情符', TOASTVALUE)
        return false
    }
    if (description.length > 0 && util.isEmojiCharacter(description)) {
        Toast.show('内容详情不能包含表情符', TOASTVALUE)
        return false
    }
    if (pictureList.length === 0) {
        Toast.show('请上传商品轮播图', TOASTVALUE)
        return false
    }
    if (videoList.length > 0 && !util.isVideo(videoList[0])) {
        Toast.show('商品视频不能为图片', TOASTVALUE)
        return false
    }
    if (detailPictureList.length === 0) {
        Toast.show('请上传商品详情图', TOASTVALUE)
        return false
    }
    if (pathway.length == 0) {
        Toast.show('请选择商品途径', TOASTVALUE)
        return false
    }
    return true
}

export function checkDiscountPrice({switchDiscounts, discountPrice}) {
    // 优惠金额检查
    if (switchDiscounts) {
        if (discountPrice.length == 0) {
            Toast.show('请填写优惠金额', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (!util.checkYuan(discountPrice)) {
            return false;
        }
        let discountPriceFen = parseFloat(discountPrice);
        discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);
        discountPriceFen = parseInt(discountPriceFen);
        if (discountPriceFen < 1) {
            Toast.show('优惠金额不能小于0.01元', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
    }
    return true
}

export function comVerifyPrice(
    {
        data, priceStr, isBatchSet = false, activityType, pathway = null, switchSalesReturn = null,
        switchDiscounts, discountPrice
    }) {
    if (!data.price || data.price.length === 0) {
        Toast.show('请填写' + priceStr, TOASTVALUE)
        return {result: false, type: 'price'}
    }
    if (!util.checkYuan(data.price)) {
        return {result: false, type: 'price'}
    }
    let priceFen = parseFloat(data.price)
    priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen)
    priceFen = parseInt(priceFen)
    const maxFen = util.getMaxPriceFen()
    if (priceFen > maxFen) {
        Toast.show(priceStr + '不能超过' + util.fen2yuan(maxFen, true), TOASTVALUE)
        return {result: false, type: 'price'}
    }

    if (!data.stock || data.stock.length == 0) {
        Toast.show('请填写库存数量', TOASTVALUE)
        return {result: false, type: 'stock'}
    }
    if (checkStock(data.stock) === null) {
        return {result: false, type: 'stock'}
    }

    if (!checkDiscountPrice({switchDiscounts: switchDiscounts, discountPrice: discountPrice})) {
        return {result: false, type: ''}
    }

    if ((activityType === 'universalRebate') && !isBatchSet) {
        if (!data.universalRebate_bonus || data.universalRebate_bonus.length == 0) {
            Toast.show('请填写佣金金额', TOASTVALUE)
            return {result: false, type: ''}
        }
        if (!util.checkYuan(data.universalRebate_bonus)) {
            return {result: false, type: ''}
        }
    }

    if (activityType === 'inreward' && api.d.user &&  api.d.user.merchantType !== '365') {
        if (!data.bonus || data.bonus.length == 0) {
            Toast.show('请填写共享合伙人佣金', TOASTVALUE)
            return {result: false, type: 'bonus'}
        }
        if (!data.managerBonus || data.managerBonus.length === 0) {
            Toast.show('请填写事业合伙人佣金', TOASTVALUE)
            return {result: false, type: 'managerBonus'}
        }

        // if (Number(data.bonus) < 0) {
        //     return {result: false, type: ''}
        // }

        // if (Number(data.managerBonus) < 0) {
        //     return {result: false, type: ''}
        // }
    }
    if (pathway === 'deposit' && switchSalesReturn === 1) {
        if (!data.damagePrice || data.damagePrice.length == 0) {
            Toast.show('请填写违约金', TOASTVALUE);
            return {result: false, type: 'damagePrice'}
        }
        if (util.checkYuan(data.damagePrice, false) === null) {
            return {result: false, type: 'damagePrice'}
        }
        let damangePriceFen = util.yuan2fen(data.damagePrice);
        damangePriceFen = parseInt(damangePriceFen);
        if (damangePriceFen > priceFen) {
            Toast.show('违约金不能超过零售价' + util.fen2yuan(priceFen, true), {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
            return {result: false, type: 'damagePrice'};
        }
    }

    return {result: true, type: ''}
}

/**
 * autoFinishTime 的值只能为整数且必须零
 * */

 export const ableFinitshTime = (data) => {
     if (!data) {
         Toast.show('核销时间必填且不能为0', TOASTVALUE)
         return false
     }
    let n = parseInt(data)
    if (isNaN(n)) {
        Toast.show('核销时间必须为数字', TOASTVALUE)
        return false
    }

    if (data <= 0) {
        Toast.show('核销时间必须大于0', TOASTVALUE)
        return false
    }

    return n
 }