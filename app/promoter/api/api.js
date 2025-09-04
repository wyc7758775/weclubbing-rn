"use strict";

import constant from "../../core/constant";
import http from "../../core/http";

/**
 * 推广员提现金额
 * @param success
 * @param error
 */
exports.promoterSettlement = function(success, error) {
    let params = {};
    let url = constant.REMOTE_URL + "/settlement/sum";
    http.get(
        url,
        params,
        success,
        error
    );
};

//企业银行卡详情
exports.merchantBankCard = function(success, error) {
    let params = {};
    let url = constant.REMOTE_URL + "/bankcard/merchantBankCard";
    http.get(
        url,
        params,
        success,
        error
    );
};

//企业银行卡详情
exports.saveMerchantBankCard = function(success, error) {
    let params = {};
    let url = constant.REMOTE_URL + "/bankcard/saveMerchantBankCard";
    http.post(
        url,
        params,
        success,
        error
    );
};

//待收入列表
exports.getIncomePage = function(params,success, error) {
    let url = constant.REMOTE_URL + "/biz/user/income/page/list";
    http.get(
        url,
        params,
        success,
        error
    );
};

//收入统计
exports.getIncomeCount = function(params,success, error) {
    let url = constant.REMOTE_URL + "/biz/user/income/count";
    http.get(
        url,
        params,
        success,
        error
    );
};

//获取推广优惠券列表
exports.getPromoterCoupons = function(params,success, error) {
    let url = constant.REMOTE_URL + "/biz/user/merchant/ticket/page/user";
    http.get(
        url,
        params,
        success,
        error
    );
};
