import * as TYPES from "../ActionType";

/**
 * 商品详情数据
 * @type {{data: null}}
 */
const initState = {}

const detailDataReducer = (state = initState, action) => {
    let newState = state
    switch (action.type) {
        case TYPES.PRODUCT_DT_SUCCESS:
            let stateNew = newState ? JSON.parse(JSON.stringify(newState)) : {};
            stateNew[action.code] = action.data
            return stateNew
        case TYPES.PRODUCT_DT_INIT:
            return newState
        default:
            return newState
    }
}

export default detailDataReducer