import * as TYPES from "../action/ActionType";
import constant from "../../../core/constant";
/**
 * 端切换
 * @type {{data: null}}
 */
const initState = null;

const SwitchModeReducer = (state = initState, action) => {
    switch (action.type) {
        case TYPES.USER_SWITCH_MODE:
            let stateNew = {};
            stateNew = action.data;
            return stateNew
        default:
            return state
    }
}

export default SwitchModeReducer