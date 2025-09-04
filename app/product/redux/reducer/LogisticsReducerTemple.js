import * as TYPES from "../ActionType";

/**
 * 商品详情，物流地址信息Reducer
 * @type {{data: null}}
 */
const initState = {}

const logisticsReducerTemple = (state = initState, action) => {
    var newState = state
    switch (action.type) {
        case TYPES.PRODUCT_DT_LOGISTICS_TEMPLE:
            let stateNew = newState ? JSON.parse(JSON.stringify(newState)) : {};
            stateNew[action.code] = action.data;
            return stateNew
            break
        case TYPES.PRODUCT_DT_INIT:
            return state
            break
        default:
            return state
    }
}

export default logisticsReducerTemple