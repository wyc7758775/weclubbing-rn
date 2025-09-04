import * as TYPES from '../../ActionType'

const initState = {
    data: null,
    message : '',
}

const GoodManageListReducer = (state = initState, action) => {
    const newState = state

    switch (action.type) {
        case TYPES.ACTION_SUCCESS:
            return {
                ...newState,
                message: action.message,
                data: action.data
            }
            break
        case TYPES.ACTION_INIT:
            break
        default:
            return state // * 必须返回这个值 undefine也是不可以的
    }
}

export default GoodManageListReducer
