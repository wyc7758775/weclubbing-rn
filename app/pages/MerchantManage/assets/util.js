import util from "../../../core/util";
import Toast from "react-native-root-toast"

/*
*   到店核销的组合是： service 和 merchant
*   物流商品的组合是： logistice 和 user
* */
export const getProductType = (pathway) => {
    const ableStandards = [0, '0', 'service_service', '到店商品'] // 多个对于pathway的定义不一样，有时是0/1，有时是单词
    let productTypeCode = 'logistics'
    let addressType = 'user'
    if (ableStandards.includes(pathway)) {
        productTypeCode = 'service'
        addressType = 'merchant'
    }

    return {
        productTypeCode, addressType
    }
}

export const getEarnings = ({price, universalRebate_bonus, manager_bonus, inreward_bonus, discountPrice, activityType}) => {
    let priceFen = parseFloat(price)
    let earningsFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen)

    // 全民赚佣
    if (activityType === 'universalRebate') {
        let universalRebate_bonusFen = parseFloat(universalRebate_bonus)
        universalRebate_bonusFen = isNaN(universalRebate_bonusFen) ? 0 : util.yuan2fen(universalRebate_bonusFen)
        earningsFen -= universalRebate_bonusFen
    }
    // 名片商城
    if (activityType === 'inreward') {
        let manager_bonusFen = parseFloat(manager_bonus)
        manager_bonusFen = isNaN(manager_bonusFen) ? 0 : util.yuan2fen(manager_bonusFen)
        earningsFen -= manager_bonusFen

        let bonusFen = parseFloat(inreward_bonus)
        bonusFen = isNaN(bonusFen) ? 0 : util.yuan2fen(bonusFen)
        earningsFen -= bonusFen
    }
    // 收益扣除优惠金额
    if (discountPrice) {
        let discountPriceFen = parseFloat(discountPrice)
        discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen)
        earningsFen -= discountPriceFen
    }

    return earningsFen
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
    let maxFen = util.getMaxPriceFen()
    let priceFen = parseFloat(data.price)
    priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen)
    priceFen = parseInt(priceFen)
    if (priceFen > maxFen) {
        Toast.show(this.priceStr + '不能超过' + util.fen2yuan(maxFen, true), TOASTVALUE)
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

    if (activityType === 'inreward') {
        if (!data.bonus || data.bonus.length == 0) {
            Toast.show('请填写共享合伙人佣金', TOASTVALUE)
            return {result: false, type: 'bonus'}
        }
        if (!data.managerBonus || data.managerBonus.length === 0) {
            Toast.show('请填写事业合伙人佣金', TOASTVALUE)
            return {result: false, type: 'managerBonus'}
        }

        if (Number(data.bonus) < 0) {
            return {result: false, type: ''}
        }
        
        if (Number(data.managerBonus) < 0) {
            return {result: false, type: ''}
        }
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
