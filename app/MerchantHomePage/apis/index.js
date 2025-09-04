
import http from '../../core/http'
import constant from '../../core/constant'

export const getMerchantInfo = function(params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.MERCHANT_INFO,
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

export const getMerchantStatus = function(params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.MERCHANT_STATUS,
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

export const getMerchantConfig = function(params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.BIZ_MERCHANT_CONFIG_VALUE_GET,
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

exports.eventFastHomePageAsync = function (params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.EVENT_FAST_HOMEPAGE,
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

exports.merchantNewsPageAsync = function (params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.BIZ_MERCHANT_NEWS_PAGE,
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