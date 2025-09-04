"use strict";

import constant from "../../core/constant";
import http from "../../core/http";

//会员商家卡片分页(用户端)
exports.vip_store_card_user_list = function (params, success, error) {
    http.get(
        constant.VIP_URL + '/vip/store/card/pageListForUser',
        params,
        success,
        error
    );
};

//会员卡信息详情
exports.vip_store_card_user_info = function (params, success, error) {
    http.get(
        constant.VIP_URL + '/vip/store/card/cardInfoForUser',
        params,
        success,
        error
    );
};

//商家/用户获取已下发的优惠价列表
exports.vip_coupon_couponPageList = function (params, success, error) {
    http.get(
        constant.VIP_URL + '/vip/coupon/issue/couponPageList',
        params,
        success,
        error
    );
};

//删除已失效优惠券
exports.vip_coupon_deleteInvalidCoupon = function (params, success, error) {
    http.get(
        constant.VIP_URL + '/vip/coupon/template/delInvalidationCoupon',
        params,
        success,
        error
    );
};

//单个会员用户获取成长/积分历史
exports.vip_system_getOneVipUserHistory = function (params, success, error) {
    http.get(
        constant.VIP_URL + '/vip/system/getOneVipUserHistory',
        params,
        success,
        error
    );
};

//获取商户会员余额变动记录
exports.memberBalanceOperationRecord = function (params, success, error) {
    http.get(
        constant.ORDER_URL + '/merchantMemberBalance/listMemberBalanceOperation',
        params,
        success,
        error
    );
};

//获取会员余额变动类型
exports.getBalanceType = function (params, success, error) {
    http.get(
        constant.ORDER_URL + '/merchantMemberBalance/getOperationType',
        params,
        success,
        error
    );
};

//按月份获取商户会员余额变动记录
exports.getBalanceRecordListByMonth = function (params, success, error) {
    http.get(
        constant.ORDER_URL + '/merchantMemberBalance/listBalanceRecordByMonth',
        params,
        success,
        error
    );
};

//获取会员余额
exports.getMemberBalance = function (params, success, error) {
    http.get(
        constant.ORDER_URL + '/merchantMemberBalance/getByMerchantCode',
        params,
        success,
        error
    );
};

//商户会员充值
exports.memberBalanceRecharge = function (params, success, error) {
    let url = constant.ORDER_URL + "/merchantMemberBalance/recharge";
    if(constant.PAY_OFF == "test"){
        url = constant.ORDER_URL + "/atest/merchantMemberBalance/recharge";
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

//获取用户可用的预充值优惠券列表
exports.checkPreChangeReturnCouponList = function (params, success, error) {
    http.get(
        constant.VIP_URL + '/vip/coupon/issue/checkPreChangeReturnCouponList',
        params,
        success,
        error
    );
};

//根据预充值金额推荐得到优惠金额
exports.checkPreChangeReturnCouponPrice = function (params, success, error) {
    http.get(
        constant.VIP_URL + '/vip/coupon/issue/checkPreChangeReturnCouponPrice',
        params,
        success,
        error
    );
};

//根据SKU和优惠券code检查返回可优惠卷列表
exports.checkSkuReturnCouponList = function (params, success, error) {
    http.get(
        constant.VIP_URL + '/vip/coupon/issue/checkSkuReturnCouponList',
        params,
        success,
        error
    );
};

//根据SKU和优惠券code检查返回可优惠金额
exports.checkSkuReturnCouponPrice = function (params, success, error) {
    http.get(
        constant.VIP_URL + '/vip/coupon/issue/checkSkuReturnCouponPrice',
        params,
        success,
        error
    );
};

//检查该用户是否可在该商家首页签到
exports.memberSigninCheckStatus = function (params, success, error) {
    http.get(
        constant.VIP_URL + '/vip/system/signInCheckStatus',
        params,
        success,
        error
    );
};

//用户在商家首页签到
exports.memberSignin = function (params, success, error) {
    http.get(
        constant.VIP_URL + '/vip/system/signIn',
        params,
        success,
        error
    );
};

//购物车跳转到结算页后以商家为单位的购物车列表【自动/主动】计算优惠券的最优价格
exports.shoppingCartCouponCalculation = function (params, success, error) {
    http.get(
        constant.VIP_URL + '/vip/coupon/calculationCartCoupon',
        params,
        success,
        error
    );
};