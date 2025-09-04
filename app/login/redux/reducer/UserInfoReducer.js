import * as TYPES from "../action/ActionType";

/**
 * 用户数据
 * @type {{data: null}}
 */
const initState = null

const UserInfoReducer = (state = initState, action) => {
    switch (action.type) {
        case TYPES.USER_INFO:
            let stateNew = {};
            stateNew = action.data;
            return stateNew
        default:
            return state
    }
}

export default UserInfoReducer