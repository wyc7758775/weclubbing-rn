"use strict";

import constant from "../../core/constant";
import http from "../../core/http";

exports.eventFastPageAsync = function (params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.ORDER_URL+'/fastevent/homePage',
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

exports.merchantLiveListAsync = function (params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.IM_MERCHANT_LIVE_LIST,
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

exports.eventFastSpecialPageAsync = function (params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.EVENT_FAST_SPECIAL_PAGE,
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

exports.getVideoListAsync = function (params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/video/getVideoList',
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