import * as TYPES
    from "../action/ActionType";

/**
 * IM 会话列表
 * key，切换用户的时候防止出错
 * @type {{data: null}}
 */

//到时候init状态去获取本地存储

const initState = []

const ImSessionCache = (state = initState, action) => {
    var newState = state
    switch (action.type) {
        case TYPES.IM_SESSION_LIST:
            let stateNew = newState ? JSON.parse(JSON.stringify(newState)) : [];
            stateNew = action.data
            return stateNew
            break
        default:
            return state
    }
}

export default ImSessionCache
