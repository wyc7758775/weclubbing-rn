import * as TYPES from "./ActionType";

export function userInfoAction(obj) {
    return (dispatch) => {
        dispatch(userInfoSuccess(obj))
    }
}

function userInfoSuccess(obj) {
    return {
        type: TYPES.USER_INFO,
        data: obj,
    }
}


export function switchModeAction(obj) {
    return (dispatch) => {
        dispatch(switchModeSuccess(obj))
    }
}

function switchModeSuccess(obj) {
    return {
        type: TYPES.USER_SWITCH_MODE,
        data: obj,
    }
}


export function merchantInfoAction(obj) {
    return (dispatch) => {
        dispatch(merchantInfoSuccess(obj))
    }
}

function merchantInfoSuccess(obj) {
    return {
        type: TYPES.MERCHANT_INFO,
        data: obj,
    }
}

export function settlementSumAction(obj) {
    return (dispatch) => {
        dispatch(settlementSumSuccess(obj))
    }
}

function settlementSumSuccess(obj) {
    return {
        type: TYPES.USER_SETTLEMENT_SUM,
        data: obj,
    }
}

export function cartCountAction(obj) {
    return (dispatch) => {
        dispatch(cartCountSuccess(obj))
    }
}

function cartCountSuccess(obj) {
    return {
        type: TYPES.CART_COUNT,
        data: obj,
    }
}