import * as TYPES from "../action/ActionType";

/**
 * 账户的企业数据
 * @type {{data: null}}
 */
const initState = null

const MerchantInfoReducer = (state = initState, action) => {
    switch (action.type) {
        case TYPES.MERCHANT_INFO:
            let stateNew = {};
            stateNew = action.data;
            return stateNew
        default:
            return state
    }
}

export default MerchantInfoReducer