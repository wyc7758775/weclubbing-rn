"use strict";

import constant from "../../core/constant";
import http from "../../core/http";

//编辑视频
exports.shortVideoEdit = function (params, success, error) {
    http.post(
        constant.REMOTE_URL + '/biz/video/editVideo',
        params,
        success,
        error
    );
};

//发布视频
exports.shortVideoPublish = function (params, success, error) {
    http.post(
        constant.REMOTE_URL + '/biz/video/publishVideo',
        params,
        success,
        error
    );
};

//删除视频
exports.shortVideoDelete = function (params, success, error) {
    http.post(
        constant.REMOTE_URL + '/biz/video/delete',
        params,
        success,
        error
    );
};

//获取商家视频草稿信息
exports.getMerchantDraftVideoInfo = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/video/getStoreDraftVideoInfo',
        params,
        success,
        error
    );
};

exports.getMerchantVideoList = function (params) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/video/getBVideoList',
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
exports.getVideoList = function (params) {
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

//获取视频信息
exports.getVideoInfoById = function (params, success, error) {
    http.get(
        constant.REMOTE_URL + '/biz/video/getVideoInfoById',
        params,
        success,
        error
    );
};

//获取视频信息
exports.getVideoInfoByIdAsync = function (params, success, error) {
    return new Promise((resolve, reject) => {
        http.get(
            constant.REMOTE_URL + '/biz/video/getVideoInfoById',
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