import * as TYPES from '../../ActionType'

const initState = {
    user: {},
    userCookie: '', // 用于判断是否切换了登录的用户，一般放入用户userId
}

const UserLoginReducer = (state = initState, action) => {
    const newState = state

    switch (action.type) {
        case TYPES.ACTION_SUCCESS:
            return {
                ...newState
            }
            break
        default:
            return state
    }
}

export default UserLoginReducer
