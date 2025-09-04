"use strict";

import constant from "../../core/constant";
import http from "../../core/http";

//获取服务产品列表
exports.merchantPayServiceListProduct = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/user/merchant/pay/service/list/product',
        params,
        success,
        error
    );
};

//获取服务产品信息
exports.merchantPayServiceInfo = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/user/merchant/pay/service/info',
        params,
        success,
        error
    );
};

//获取企业购买的服务列表
exports.merchantHavePayServiceList = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/user/merchant/pay/service/list/merchant',
        params,
        success,
        error
    );
};

exports.merchantHavePayServiceListAsync = function (params, success, error) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/user/merchant/pay/service/list/merchant',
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

//获取服务列表
exports.merchantPayServiceList = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/user/merchant/pay/service/list',
        params,
        success,
        error
    );
};

exports.merchantPayServiceListAsync = function(params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/user/merchant/pay/service/list',
            params,
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:true})
            },
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:false})
            }
        )
    })
}

//企业入驻资费信息
exports.merchantPayCheckInInfo = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/user/merchant/pay/batch/checkin/fee/info',
        params,
        success,
        error
    );
};

//企业入驻资费列表
exports.merchantPayCheckInList = function (params, success, error) {
    http.get(
        constant.BIZ_USER_MERCHANT_PAY_CHECKIN_LIST,
        params,
        success,
        error
    );
};
//企业入驻资费列表
exports.merchantPayCheckInListAsync = function (params, success, error) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.BIZ_USER_MERCHANT_PAY_CHECKIN_LIST,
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
 * 商家入驻三方
 * @param frpCode
 * @param 按原入驻参数
 * @param
 * @param success
 * @param error
 */
exports.merchantCheckIn_unipay = function(params,success, error) {
    let url = constant.REMOTE_URL + "/biz/user/merchant/pay/batch/checkin/unipay_thirdpay";
    if(constant.PAY_OFF == "test"){
        url = constant.REMOTE_URL + "/atest/biz/user/merchant/pay/batch/checkin/unipay_thirdpay";
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

//企业升级资费列表
exports.merchantUpgradeFeeList = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + "/biz/user/merchant/pay/batch/upgrade/fee/list",
        params,
        success,
        error
    );
};

//企业升级资费信息
exports.merchantUpgradeFeeInfo = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + "/biz/user/merchant/pay/batch/upgrade/fee/info",
        params,
        success,
        error
    );
};

//企业续费列表（包含可升级的企业）
exports.merchantRenewFeeList = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + "/biz/user/merchant/pay/renew/fee/list",
        params,
        success,
        error
    );
};

exports.merchantRenewFeeListAsync = function (params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/user/merchant/pay/renew/fee/list',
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

//企业续费资费信息
exports.merchantRenewFeeInfo = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + "/biz/user/merchant/pay/batch/renew/fee/info",
        params,
        success,
        error
    );
};

/**
 * 商家续费三方
 * @param frpCode
 * @param 按原入驻参数
 * @param
 * @param success
 * @param error
 */
exports.merchantRenew_unipay = function(params,success, error) {
    let url = constant.REMOTE_URL + "/biz/user/merchant/pay/batch/renew/unipay_thirdpay";
    if(constant.PAY_OFF == "test"){
        url = constant.REMOTE_URL + "/atest/biz/user/merchant/pay/batch/renew/unipay_thirdpay";
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

/**
 * 商家升级三方
 * @param frpCode
 * @param 按原入驻参数
 * @param
 * @param success
 * @param error
 */
exports.merchantUpgrade_unipay = function(params,success, error) {
    let url = constant.REMOTE_URL + "/biz/user/merchant/pay/batch/upgrade/unipay_thirdpay";
    if(constant.PAY_OFF == "test"){
        url = constant.REMOTE_URL + "/atest/biz/user/merchant/pay/batch/upgrade/unipay_thirdpay";
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

/**
 * 取消线下支付
 */
exports.merchantPayOfflineCancel = function(params,success, error) {
    http.post(
        constant.BIZ_USER_MERCHANT_PAY_OFFLINE_CANCEL,
        params,
        success,
        error
    );
};

/**
 * 入驻取消支付
 */
exports.merchantPayCancel = function(params,success, error) {
    http.post(
        constant.BIZ_USER_MERCHANT_PAY_CANCEL,
        params,
        success,
        error
    );
};


/**
 * 获取线下支付信息
 */
exports.merchantPayOfflineInfo = function(params,success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/user/merchant/pay/batch/offline/info',
        params,
        success,
        error
    );
};

//增值服务资费信息
exports.merchantServicesFeeInfo = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/user/merchant/pay/batch/service/fee/info',
        params,
        success,
        error
    );
};

/**
 * 增值服务支付三方
 * @param success
* @param error
*/
exports.merchantServices_unipay = function(params,success, error) {
    let url = constant.REMOTE_URL + "/biz/user/merchant/pay/batch/service/unipay_thirdpay";
    if(constant.PAY_OFF == "test"){
        url = constant.REMOTE_URL + "/atest/biz/user/merchant/pay/batch/service/unipay_thirdpay";
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

/**
 * 分步支付
 * @param success
 * @param error
 */
exports.merchantStep_unipay = function(params,success, error) {
    let url = constant.REMOTE_URL + "/biz/user/merchant/pay/batch/step/unipay_thirdpay";
    if(constant.PAY_OFF == "test"){
        url = constant.REMOTE_URL + "/atest/biz/user/merchant/pay/batch/step/unipay_thirdpay";
    }
    http.post(
        url,
        params,
        success,
        error
    );
};

//支付信息
exports.merchantPayStepInfo = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/user/merchant/pay/batch/step/info',
        params,
        success,
        error
    );
};

exports.getMerchantInfoAsync = function(params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.BIZ_MERCHANT_INFO,
            params,
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:true})
            },
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:false})
            }
        )
    })
}

exports.getAgreementList = function(params, success, error) {
    http.get(
        constant.ESIGN_URL + '/esign/remote/tow/getAgreementList',
        params,
        success,
        error
    )
}

exports.getFlowDownLoadUrl = function(params, success, error) {
    http.get(
        constant.ESIGN_URL + '/esign/createFlow/getFlowDownLoadUrl',
        params,
        success,
        error
    )
}

exports.createdSignFlow = function(params, success, error) {
    http.post(
        constant.ESIGN_URL + '/esign/remote/createdSignFlow',
        params,
        success,
        error
    )
}

exports.createdFile = function(params, success, error) {
    http.post(
        constant.ESIGN_URL + '/esign/remote/createdFile',
        params,
        success,
        error
    )
}

exports.storeCreatedOrChangeFlow = function(params, success, error) {
    http.post(
        constant.ESIGN_URL + '/esign/remote/tow/store/createdOrChangeFlow',
        params,
        success,
        error
    )
}

exports.personCreatedOrChangeFlow = function(params, success, error) {
    http.post(
        constant.ESIGN_URL + '/esign/remote/tow/person/createdOrChangeFlow',
        params,
        success,
        error
    )
}

exports.getJudgeStatus = function(params, success, error) {
    http.get(
        constant.ESIGN_URL + '/esign/remote/tow/judgeStatus',
        params,
        success,
        error
    )
}

exports.getJudgeStoreSign = function(params, success, error) {
    http.get(
        constant.ESIGN_URL + '/esign/remote/tow/judgeStoreSign',
        params,
        success,
        error
    )
}

exports.postSignFlowVoucher = function(params, success, error) {
    http.post(
        constant.ESIGN_URL + '/esign/remote/postSignFlowVoucher',
        params,
        success,
        error
    )
}

exports.getFlowByUserIdAndFileId = function(params, success, error) {
    http.get(
        constant.ESIGN_URL + '/esign/remote/getFlowByUserIdAndFileId',
        params,
        success,
        error
    )
}

exports.getUserPayFeeInfo = function(params, success, error) {
    http.get(
        constant.REMOTE_URL + '/pay/user/fee/info',
        params,
        success,
        error
    )
}

exports.userPayFee = function(params, success, error) {
    let url = constant.REMOTE_URL + "/pay/user/unipay_thirdpay";
    if(constant.PAY_OFF == "test"){
        url = constant.REMOTE_URL + "/atest/pay/user/unipay_thirdpay";
    }
    http.post(
        url,
        params,
        success,
        error
    )
}

exports.getFlowVoucher = function(params, success, error) {
    http.get(
        constant.ESIGN_URL + '/esign/remote/getFlowVoucherByUserIdAndFileId',
        params,
        success,
        error
    )
}

exports.getProtocolFileIdAsync = function(params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.ESIGN_URL + '/esign/remote/getFileIdByTemplateIdAndUserId',
            params,
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:true})
            },
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:false})
            }
        )
    })
}

exports.getFlowByUserIdAndFileIdAsync = function(params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.ESIGN_URL + '/esign/remote/getFlowByUserIdAndFileId',
            params,
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:true})
            },
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:false})
            }
        )
    })
}

exports.getFlowVoucherAsync = function(params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.ESIGN_URL + '/esign/remote/getFlowVoucherByUserIdAndFileId',
            params,
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:true})
            },
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:false})
            }
        )
    })
}

exports.getSignInfoPerson = function(params, success, error) {
    http.get(
        constant.ESIGN_URL + '/esign/remote/tow/person/getSignInfo',
        params,
        success,
        error
    );
}

exports.getSignInfoStore = function(params, success, error) {
    http.get(
        constant.ESIGN_URL + '/esign/remote/tow/store/getSignInfo',
        params,
        success,
        error
    );
}

exports.personInfoAsync = function(params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.PERSONAL_INFO,
            params,
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:true})
            },
            (status, resultCode, message, data) => {
                resolve({status, resultCode, message, data, success:false})
            }
        )
    })
}

/// 365名片企业入驻
exports.personClerkMerchantUnipay = function (params, success, error) {
    let url = constant.REMOTE_URL + "biz/user/merchant/pay/batch/personal/checkin/unipay_thirdpay";
    if(constant.PAY_OFF == "test"){
        url = constant.REMOTE_URL + "/atest/biz/user/merchant/pay/batch/personal/checkin/unipay_thirdpay";
    }
    http.post(
        url,
        params,
        success,
        error
    )
}


//企业购买服务信息
exports.merchantTypeBuyInfo = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/user/merchant/pay/batch/buy/fee/info',
        params,
        success,
        error
    );
};

//企业购买服务
exports.merchantTypeBuyUnipay = function (params, success, error) {
    let url = constant.REMOTE_URL + '/biz/user/merchant/pay/batch/buy/unipay_thirdpay';
    if(constant.PAY_OFF == "test"){
        url = constant.REMOTE_URL + "/atest/biz/user/merchant/pay/batch/buy/unipay_thirdpay";
    }
    http.post(
        url,
        params,
        success,
        error
    );
};