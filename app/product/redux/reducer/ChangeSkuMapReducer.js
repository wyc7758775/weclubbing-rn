import * as TYPES from "../ActionType";

/**
 * 商品详情，切换sku数据变化事件
 * 用productCode 为key，怕同时打开几个页面的时候有问题
 * @type {{data: null}}
 */
const initState = {
}

const changeSkuMapReducer = (state = initState, action) => {
    var newState = state
    switch (action.type) {
        case TYPES.PRODUCT_DT_SPEC_CHANGE:
            let obj = {};
            obj.otherSelectMap = action.otherSelectMap;
            obj.selectMap = action.selectMap;
            obj.discountPrice = action.discountPrice;
            obj.buyNum = action.buyNum;
            obj.selectStockNum = action.selectStockNum;
            obj.selectPropertiesStr = action.selectPropertiesStr;
            obj.rebateeventBonus = action.rebateeventBonus;
            obj.minBonus = action.minBonus;
            obj.maxBonus =  action.maxBonus;
            obj.minManagerBonus = action.minManagerBonus;
            obj.maxManagerBonus = action.maxManagerBonus;
            let stateNew = newState ? JSON.parse(JSON.stringify(newState)) : {};
            stateNew[action.code] = obj;
            return stateNew
            break
        case TYPES.PRODUCT_DT_INIT:
            return state
            break
        default:
            return state
    }
}

export default changeSkuMapReducer