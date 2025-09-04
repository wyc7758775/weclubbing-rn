
import constant from "../../core/constant";
import http from "../../core/http";
import util from "../../core/util";
import IndustryConstant from "../../industry/IndustryConstant";
import api from "../../core/api";
import crypto from "../../core/crypto";


/**
 * 初始化用户
 * @param key AES解密秘钥
 * @param data 用户
 */
function init(key, data, func){
    var salt = crypto.aesDecrypt(key, data.salt);
    if(salt == null || salt.length == 0){
        func(true);
    } else {
        var h = {};
        h.principal = data.principal;
        h.digestKey = salt;
        h.safety = data.safety;
        //api.d['http'] = h;
        api.save('http', h, func);
    }
}



var wxMinLogin = function (openId,unionId,success,error) {
    let params = {};
    var key = util.random(16);
    params.key = api.encryPt(key);
    params.appId = IndustryConstant.wxAppId;
    params.openId = openId;
    params.unionId = unionId;
    http.post(
        constant.REMOTE_URL + '/miniprogram/login',
        params,
        (st, re, me, da) => {
            init(
                key,
                da,
                (err) => {
                    if(!err){
                        api.profile(
                            (status, resultCode, message, data) => {
                                if(success){
                                    success(status, resultCode, message, data);
                                }
                            },
                            error,
                            da.id
                        );
                    } else {
                        error(500, 'login.error', "登录失败!", null);
                    }
                },
                false
            );
        },
        error
    );
}

/**
 * 新的微信登录接口
 * @param params
 * @param success
 * @param error
 */
exports.wxLogin = function(openId,unionId,success,error){
    if(api.d.rsaKey){
        wxMinLogin(openId,unionId,success,error);
    } else {
        api.rsa(
            (status, resultCode, message, data) => {
                wxMinLogin(openId,unionId,success,error);
            },
            error
        );
    }
}



var wxMinLoginPhone = function (params,success,error) {
    if(params){
        var key = util.random(16);
        params.key = api.encryPt(key);
        params.appId = IndustryConstant.wxAppId;
        http.post(
            constant.REMOTE_URL + '/miniprogram/login',
            params,
            (st, re, me, da) => {
                init(
                    key,
                    da,
                    (err) => {
                        if(!err){
                            api.profile(
                                (status, resultCode, message, data) => {
                                    if(success){
                                        success(status, resultCode, message, data);
                                    }
                                },
                                error,
                                da.id
                            );
                        } else {
                            error(500, 'login.error', "登录失败!", null);
                        }
                    },
                    false
                );
            },
            error
        );
    }

}


exports.wxLoginPhone = function(params,success,error){
    if(api.d.rsaKey){
        wxMinLoginPhone(params,success,error);
    } else {
        api.rsa(
            (status, resultCode, message, data) => {
                wxMinLoginPhone(params,success,error);
            },
            error
        );
    }
}

/**
 * 修改绑定微信
 * @param params
 * @param success
 * @param error
 */
exports.wxUpdateOpenId = function (params,success,error) {
    http.post(
        constant.REMOTE_URL + '/miniprogram/updateOpenId',
        params,
        success,
        error
    );
}


/**
 * 获取用户信息
 * @param params
 * @param success
 * @param error
 */
exports.userInfo = function (params,success,error) {
    http.get(
        constant.REMOTE_URL + '/miniprogram/userInfo',
        params,
        success,
        error
    );
}

/**
 * 获取登录需要的openId和unionId
 * @param params
 * @param success
 * @param error
 */
exports.getOpenId = function (params,success,error) {
    http.post(
        constant.REMOTE_URL + '/wechat/authorization_app',
        params,
        success,
        error
    );
}


/**
 * 用户 的账户是否设置过密码
 * @param params
 * @param success
 * @param error
 */
exports.personCountChange = function (phone,success,error) {
    let params = {};
    params.code = 'password';
    params.phone = phone;
    http.get(
        constant.REMOTE_URL + '/personal/has/change',
        params,
        success,
        error
    );
}