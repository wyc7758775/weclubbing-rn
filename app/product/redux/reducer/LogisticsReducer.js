import * as TYPES from "../ActionType";

/**
 * 商品详情，物流地址信息Reducer
 * @type {{data: null}}
 */
const initState = {
    // linkman:'',
    // phone:'',
    // provinceName:'',
    provinceCode:'',
    // cityName:'',
    // cityCode:'',
    // areaName:'',
    // areaCode:'',
    // XXAddress:'',
}

const logisticsReducer = (state = initState, action) => {
    var newState = state
    switch (action.type) {
        case TYPES.PRODUCT_DT_LOGISTICS:
            let stateNew = newState ? JSON.parse(JSON.stringify(newState)) : {};
            // stateNew.linkman = action.linkman;
            // stateNew.phone = action.phone;
            // stateNew.provinceName = action.provinceName;
            stateNew.provinceCode = action.provinceCode;
            // stateNew.cityName = action.cityName;
            // stateNew.cityCode = action.cityCode;
            // stateNew.areaName = action.areaName;
            // stateNew.areaCode = action.areaCode;
            // stateNew.XXAddress = action.XXAddress;
            // stateNew.areaArrId = action.areaArrId;
            return stateNew
            break
        case TYPES.PRODUCT_DT_INIT:
            return state
            break
        default:
            return state
    }
}

export default logisticsReducer