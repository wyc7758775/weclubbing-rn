import * as TYPES from "../action/ActionType";

/**
 * 用户数据
 * @type {{data: null}}
 */
const initState = {}

const SettlementSumReducer = (state = initState, action) => {
    switch (action.type) {
        case TYPES.USER_SETTLEMENT_SUM:
            let stateNew = {};
            stateNew = action.data;
            return stateNew
        default:
            return state
    }
}

export default SettlementSumReducer