import CheckinConstant from "../../../merchantCheckin/CheckinConstant"
import api from '../../../core/api'
/*
*   到店核销的组合是： service 和 merchant   -> logistice 和 merchant
*   物流商品的组合是： logistice 和 user
* */
export const getProductType = (pathway) => {
    const ableStandards = [0, '0', 'service_service'] // 多个对于pathway的定义不一样，有时是0/1，有时是单词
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

const is365 = () => {
    return api.d.user && api.d.user.merchantType === CheckinConstant.personal365
}
const is365Store = () => {
    return api.d.user && api.d.user.merchantType === CheckinConstant.personal365store
}
const isSale365 = () => {
    return api.d.user && api.d.user.assetMark && (api.d.user.assetMark === 'data_analysis')
}
 
export const has365 = () => {
    return is365() || (is365Store() && isSale365())
}
