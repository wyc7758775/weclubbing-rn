"use strict";

import constant from "../../core/constant";
import http from "../../core/http";
import {
    actionDetailSuccess,
    actionDetailError,
    staffSuccess,
    specListSuccess,
    couponListSuccess
} from "../redux/action/DetailDataAction"
/**
 * 获取商品详情
 * @param success
 * @param error
 */
exports.getEventInfo = function(params,dispatch,success,error) {
    let url = constant.ORDER_URL + '/event/info';
    http.get(
        url,
        params,
        (status, resultCode, message, data)=>{
            dispatch(actionDetailSuccess({data:data,message:message}));
            if(success){
                success(data);
            }
        },
        (status, resultCode, message, data)=>{
            dispatch(actionDetailError({data:data,message:message}));
            if(error){
                error(status, resultCode, message, data)
            }
        }
    );
};


/**
 * 获取个人对企业状态
 */
exports.clerk_apply_check_status = function(params,dispatch) {
    let url = constant.ORDER_URL + '/biz/user/merchant/clerk/status';
    http.get(
        url,
        params,
        (status, resultCode, message, data)=>{
            dispatch(staffSuccess({data:data,code:params.merchantCode + "" + params.userId}));
        },
        (status, resultCode, message, data)=>{
        }
    );
};

/**
 * 获取productskulist
 */
exports.productSpecList = function(params,dispatch,success) {
    let url = constant.ORDER_URL + "/product/specList";
    http.get(
        url,
        params,
        (status, resultCode, message, data)=>{
            dispatch(specListSuccess({data:data,code:params.productCode}));
            success(data);
        },
        (status, resultCode, message, data)=>{
        }
    );
};

/**
 * 优惠券数组
 * @param productCode
 * @param success
 * @param error
 */
exports.couPonListAsync = function(params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.ORDER_URL + "/coupon/myCouponList",
            params,
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:true})
            },
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:false})
            }
        )
    })
};

/**
 * 优惠券数组
 * @param productCode
 * @param success
 * @param error
 */
exports.couPonList = function(onshelfCode,skuProperties, dispatch, callback) {
    var params = {};
    if(onshelfCode){
        params.onshelfCode = onshelfCode;
        params.skuProperties = skuProperties;
    }
    let url = constant.ORDER_URL + "/coupon/myCouponList";
    http.get(
        url,
        params,
        (status, resultCode, message, data)=>{
            dispatch(couponListSuccess({data:data,code:onshelfCode}));
            callback && callback(data);
        },
        (status, resultCode, message, data)=>{
            callback && callback();
        }
    );
};


/**
 * 获取会余额
 * @param productCode
 * @param success
 * @param error
 */
exports.getMemberBalance = function(params, success, error) {

    let url = constant.ORDER_URL + "/merchantMemberBalance/getByMerchantCode";
    http.get(
        url,
        params,
        success,
        error
    );
};

/**
 * 使用余额支付
 * @param productCode
 * @param success
 * @param error
 */
exports.payMemberByBalance = function(params, success, error) {

    let url = constant.ORDER_URL + "/merchantMemberBalance/unipay";
    http.post(
        url,
        params,
        success,
        error
    );
};
