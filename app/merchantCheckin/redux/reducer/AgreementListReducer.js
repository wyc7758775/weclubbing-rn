import * as TYPES from "../action/ActionType";

/**
 * 协议列表
 */
const initState = null

const AgreementListReducer = (state = initState, action) => {
    switch (action.type) {
        case TYPES.AGREEMENT_LIST:
            let stateNew = {};
            stateNew = action.data;
            return stateNew
        default:
            return state
    }
}

export default AgreementListReducer