import * as TYPES from "../ActionType";

/**
 * 商品详情，获取商品优惠券列表
 * 用skuProperties 为key，怕同时打开几个页面的时候有问题
 * @type {{data: null}}
 */
const initState = {}

const couPonListReducer = (state = initState, action) => {
    var newState = state
    switch (action.type) {
        case TYPES.PRODUCT_DT_COUPONLIST:
            let stateNew = newState ? JSON.parse(JSON.stringify(newState)) : {};
            stateNew[action.code] = action.data
            return stateNew
            break
        case TYPES.PRODUCT_DT_INIT:
            return state
            break
        default:
            return state
    }
}

export default couPonListReducer