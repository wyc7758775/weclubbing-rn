import * as TYPES from "./ActionType";

export function imSession(obj) {
    return (dispatch) => {
        dispatch(imSessionAction(obj))
    }
}

function imSessionAction(obj) {
    return {
        type: TYPES.IM_SESSION_LIST,
        data: obj,
    }
}
