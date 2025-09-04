import * as TYPES from "../ActionType";

/**
 * 商品详情的事件
 * @param obj
 * @returns {function(...[*]=)}
 */
export function actionDetailSuccess(obj) {
    return (dispatch) => {
        dispatch(success(obj))
    }
}
export function actionDetailError(obj) {
    return (dispatch) => {
        dispatch(error(obj))
    }
}
function init(obj) {
    return {
        type: TYPES.PRODUCT_DT_INIT,
        message: obj.message,
        data: obj.data,
        code: obj.data ? obj.data.code:'',
    }
}

function success(obj) {
    return {
        type: TYPES.PRODUCT_DT_SUCCESS,
        message: obj.message,
        data: obj.data,
        code: obj.data ? obj.data.code:'',
    }
}

function error(obj) {
    return {
        type: TYPES.PRODUCT_DT_SUCCESS,
        message: obj.message,
        data: obj.data,
        code: obj.data ? obj.data.code:'',
    }
}

/**
 * 获取职位事件
 * @param obj
 * @returns {function(...[*]=)}
 */
export function staffSuccess(obj) {
    return (dispatch) => {
        dispatch(stallActionSuccess(obj))
    }
}

function stallActionSuccess(obj) {
    return {
        type: TYPES.PRODUCT_DT_STAFF,
        message: obj.message,
        data: obj.data,
        code: obj.code ? obj.code:'',
    }
}

/**
 * 获取产品skulist
 * @param obj
 * @returns {function(...[*]=)}
 */
export function specListSuccess(obj) {
    return (dispatch) => {
        dispatch(specListActionSuccess(obj))
    }
}

function specListActionSuccess(obj) {
    return {
        type: TYPES.PRODUCT_DT_SPECLIST,
        message: obj.message,
        data: obj.data,
        code: obj.code ? obj.code:'',
    }
}


/**
 * 获取产品优惠券列表
 * @param obj
 * @returns {function(...[*]=)}
 */
export function couponListSuccess(obj) {
    return (dispatch) => {
        dispatch(couponListActionSuccess(obj))
    }
}

function couponListActionSuccess(obj) {
    return {
        type: TYPES.PRODUCT_DT_COUPONLIST,
        message: obj.message,
        data: obj.data,
        code: obj.code ? obj.code:'',
    }
}



/**
 * 点击切换sku
 * @param obj
 * @returns {function(...[*]=)}
 */
export function changeSku(obj) {
    return (dispatch) => {
        dispatch(changeSkuActionSuccess(obj))
    }
}

function changeSkuActionSuccess(obj) {
    return {
        type: TYPES.PRODUCT_DT_SPEC_CHANGE,
        otherSelectMap : obj.otherSelectMap,
        selectMap: obj.selectMap,
        discountPrice: obj.discountPrice,
        buyNum: obj.buyNum,
        selectStockNum: obj.selectStockNum,
        selectPropertiesStr: obj.selectPropertiesStr,
        rebateeventBonus : obj.rebateeventBonus,
        minBonus : obj.minBonus,
        maxBonus :  obj.maxBonus,
        minManagerBonus : obj.minManagerBonus,
        maxManagerBonus : obj.maxManagerBonus,
        code:obj.code,
    }
}


/**
 * 物流信息参数
 * @param obj
 * @returns {function(...[*]=)}
 */
export function logisticsChange(obj) {
    return (dispatch) => {
        dispatch(logisticsAction(obj))
    }
}

function logisticsAction(obj) {
    return {
        type: TYPES.PRODUCT_DT_LOGISTICS,
        // linkman: obj.linkman,
        // phone: obj.phone,
        // provinceName: obj.provinceName,
        provinceCode: obj.provinceCode,
        // cityName: obj.cityName,
        // cityCode : obj.cityCode,
        // areaName : obj.areaName,
        // areaCode :  obj.areaCode,
        // XXAddress : obj.XXAddress,
    }
}

/**
 * 物流信息参数
 * @param obj
 * @returns {function(...[*]=)}
 */
export function logisticsTemple(obj) {
    return (dispatch) => {
        dispatch(logisticsTempleAction(obj))
    }
}

function logisticsTempleAction(obj) {
    return {
        type: TYPES.PRODUCT_DT_LOGISTICS_TEMPLE,
        data: obj.data,
        code: obj.code,
    }
}

/**
 * 优惠券价格
 * @param obj
 * @returns {function(...[*]=)}
 */
export function couponCount(obj) {
    return (dispatch) => {
        dispatch(couponCountAction(obj))
    }
}

function couponCountAction(obj) {
    return {
        type: TYPES.PRODUCT_DT_COUPONCOUNT,
        data: obj.data,
        code: obj.code,
    }
}

/**
 * 优惠券价格
 * @param obj
 * @returns {function(...[*]=)}
 */
export function useBalance(obj) {
    return (dispatch) => {
        dispatch(useBalanceAction(obj))
    }
}

function useBalanceAction(obj) {
    return {
        type: TYPES.PRODUCT_DT_USE_BALANCE,
        data: obj.data,
        code: obj.code,
    }
}
