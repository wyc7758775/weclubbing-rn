import * as TYPES from "../action/ActionType";

/**
 * 购物车数量
 * @type {{data: null}}
 */
const initState = null

const CartCountReducer = (state = initState, action) => {
    switch (action.type) {
        case TYPES.CART_COUNT:
            let stateNew = {};
            stateNew = action.data;
            return stateNew
        default:
            return state
    }
}

export default CartCountReducer