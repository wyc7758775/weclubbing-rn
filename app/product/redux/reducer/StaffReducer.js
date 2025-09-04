import * as TYPES from "../ActionType";

/**
 * 商品详情，判断是否是旗下合伙人
 * 用企业code和userId拼接key，怕同时打开几个页面的时候有问题
 * @type {{data: null}}
 */
const initState = {}

const stallReducer = (state = initState, action) => {
    var newState = state
    switch (action.type) {
        case TYPES.PRODUCT_DT_STAFF:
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

export default stallReducer