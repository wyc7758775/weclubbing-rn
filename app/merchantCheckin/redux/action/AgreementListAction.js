import * as TYPES from "./ActionType";

export function agreementListAction(obj) {
    return (dispatch) => {
        dispatch(agreementListSuccess(obj))
    }
}

function agreementListSuccess(obj) {
    return {
        type: TYPES.AGREEMENT_LIST,
        data: obj,
    }
}