"use strict";

import constant from "../../core/constant";
import http from "../../core/http";
import api from "../../core/api";

//用户订单列表，订单合并
exports.batch_member_orders = function (params, success, error) {
    if(api.d.user == null) {
        if(error) {
            error();
            return;
        }
    }
    http.get(
        constant.ORDER_URL + "/batchOrder/memberOrders",
        params,
        success,
        error
    );
};

//企业管理订单列表，订单合并
exports.batch_store_orders = function (params, success, error) {
    if(api.d.user == null) {
        if(error) {
            error();
            return;
        }
    }
    http.get(
        constant.ORDER_URL + "/batchOrder/storeOrders",
        params,
        success,
        error
    );
};

//提交物流编号，订单合并
exports.batch_tracking_number = function (params, success, error) {
    if(api.d.user == null) {
        if(error) {
            error();
            return;
        }
    }
    http.post(
        constant.ORDER_URL + "/batchOrder/submitTrackingNumber",
        params,
        success,
        error
    );
};


//提交完成订单，订单合并
exports.batch_order_finish = function (params, success, error) {
    if(api.d.user == null) {
        if(error) {
            error();
            return;
        }
    }
    http.post(
        constant.ORDER_URL + "/batchOrder/batchOrder/finish",
        params,
        success,
        error
    );
};


//三方支付，订单合并
exports.batch_unipay_thirdpay = function (params, success, error) {
    if(api.d.user == null) {
        if(error) {
            error();
            return;
        }
    }
    http.post(
        constant.ORDER_URL + "/batchOrder/batchOrder/unipay_thirdpay",
        params,
        success,
        error
    );
};





//商家订单
exports.customer_order_store_page = function (params, success, error) {
    if(api.d.user == null) {
        if(error) {
            error();
            return;
        }
    }

    http.get(
        constant.CUSTOMER_ORDER_STORE_MYPAGE,
        params,
        success,
        error
    );
};

/*
//获取用户订单
//status状态,分页page
 */
exports.customer_order_my_page = function(params,success, error) {
    if(api.d.user == null) {
        if(error) {
            error();
            return;
        }
    }

    http.get(
        constant.CUSTOMER_ORDER_MY_PAGE,
        params,
        success,
        error
    );
};

/*
//取消订单
//orderCode
 */
exports.customer_order_cancel = function(orderCode, success, error) {
    var params = {};
    params.orderCode = orderCode;
    http.post(
        constant.CUSTOMER_ORDER_CANCEL,
        params,
        success,
        error
    );
};

/*
//完成订单
//orderCode
 */
exports.customer_order_finish = function(orderCode, success, error) {
    var params = {};
    params.orderCode = orderCode;
    http.post(
        constant.CUSTOMER_ORDER_FINISH,
        params,
        success,
        error
    );
};

/*
//隐藏订单
//orderCode
 */
exports.customer_order_hide = function(orderCode, success, error) {
    var params = {};
    params.orderCode = orderCode;
    http.post(
        constant.CUSTOMER_ORDER_HIDE,
        params,
        success,
        error
    );
};

/*
//企业待办订单列表
//orderCode
 */
exports.customer_order_storetask_page = function(params, success, error) {
    http.get(
        constant.CUSTOMER_FAST_ORDER_STORETASK_PAGE,
        params,
        success,
        error
    );
};
