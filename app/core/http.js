"use strict";

import {
    Platform,
    DeviceEventEmitter,
    NetInfo,
} from 'react-native';

import crypto from './crypto';
import util from './util';
import api from './api';
import IndustryConstant from "../industry/IndustryConstant";

var USERAGENT = (Platform.OS === 'ios' ? 'ios;iPhone;' + Platform.Version + ' like Mac OS X' : Platform.OS + ';' + Platform.Version) + ';react-native;vicpalm/http';
exports.USERAGENT = USERAGENT;
var timestamp1 = new Date().getTime();
var timestampFixed = timestamp1;
var fetchOk = function (mtype, responseText, success, error ) {
    var data = null;
    var status = 200;
    try {
        data = JSON.parse(responseText);
    } catch (e) {
        data = {};
        data.result = false;
        data.message = "返回data为null, 数据返回错误!"
        data.resultCode = 'json.error';
        status = 500;
    }
    //是否成功处理
    if (status == 200 && data.result == true) {
        if (success) {
            success(status, data.resultCode, data.message, data.data);
        }
    } else {
        if (error) {
            error(status, data.resultCode, data.message, data.data);
        }
    }

    // if (status == 401 || status == 402 || status == 403 || data.resultCode == "shiro.digest.error" || data.resultCode == "auth.login.required" || data.resultCode == "shiro.principal.unknown.error" || data.resultCode == "shiro.token.invalid.error") {
    //     //不管弹不弹登录页面，就先清除再说
    //     console.warn(url)
    //
    // }
    DeviceEventEmitter.emit('http', JSON.stringify({ timestamp: util.timestamp(), status: status, resultCode: data.resultCode, message: data.message }));
}

var fetchError = function (mtype, data, error) {
    if (error) {
        //错误消息(错误页面或json字符串)
        var msg = null;
        var message = null;
        var resultCode = null;
        var status = data.status;
        try {
            msg = JSON.parse(data.responseText);
            message = msg.message;
            resultCode = msg.resultCode;
        } catch (e) {
        }
        if (!message) {
            if (status == "401") {
                message = '请重新登录！';
            } else if (status == "403") {
                message = '没有相应权限！';
            } else if (status == "404") {
                message = '服务不存在！';
            } else if (status == "504") {
                message = '网络超时！';
            } else {
                if (data && (data instanceof String || (typeof data).toLowerCase() == 'string')) {
                    const [s, statusText] = data.split('-');
                    if (s && s == '504') {
                        //防止重复提示
                        if (timestamp1) {
                            let time = new Date().getTime();
                            if (time - timestamp1 > 100000) {
                                DeviceEventEmitter.emit('isWeaknet')
                                // Toast.show("网络请求超时,手机网络不稳定！", { duration: Toast.durations.LONG, position: Toast.positions.CENTER });
                                message = '网络超时！';
                                timestamp1 = time;
                            }
                        }

                    }
                }
            }
        }
        if (!message) {
            message = '网络服务错误！';
        }


        if (!resultCode) {
            resultCode = 'core.' + mtype + '.error';
        }
        error(data.status, resultCode, message, null);
        DeviceEventEmitter.emit('http', JSON.stringify({ timestamp: util.timestamp(), status: data.status, resultCode: resultCode, message: message }));
    }
}

var fetchOutTime = function () {
    NetInfo.isConnected.fetch().then(isConnected => {
        if (!isConnected) {
            //console.warn("网络不可用，是否打开网络？")
            //util.AlertDialog("提示","网络不可用，是否打开网络？",util.openSetting)
        }
    });
}

// restful
var restful = function (type, method, url, params, success, error) {

    if (type == null) {
        type = 'POST';
    }
    var mtype = type;

    if (type == 'GET') {
        method = null;
    }
    if (method) {
        method = method.toUpperCase();
        mtype = method;
    }

    mtype = mtype.toLowerCase();

    var p = Object.assign({}, params);

    //检查p是否有null的字段，有的话去掉,服务器接收null会有问题
    Object.keys(p).forEach(key=>{
        var v = p[key];
        if(v == undefined || v == null){
            delete p[key];
        }
    })


    let h = api.d.http || 全局_在名片列表这里再拿一次http;
    let user = api.d.user || 全局_在名片列表上从缓冲拿用户数据;
    // console.warn('h:', h)
    // console.warn('user:', user)
    var principal = null;
    var digestKey = null;

    p.ssdid = api.d.ssdid;
    p._version = api.d.deviceVersion;
    p._platform = Platform.OS;
    p._client = 'js.rn';
    p._app = IndustryConstant.httpType;


    if (h) {
        principal = h.principal;
        digestKey = h.digestKey;
        p.safety = h.safety;

    }
    //后续添加的用户登录数据
    if(user){
        p.principalId = user.principalId;
        //没有也需要加一个空字段
        if(!p.safety){
            p.safety = 'safety';
        }
    }

    let city = api.d.city;
    if (!p.cityId && city) {
        p.cityId = city.id;
    }

    let locationCity = api.d.locationCity;
    if (locationCity) {
        p.locationCityId = locationCity.id;
    }

    if (method && method != 'GET' && method != 'POST') {
        p._method = method;
    }
    var fetchParams = function () {
        var r = '';
        if (principal && principal.length > 0 && digestKey && digestKey.length > 0) {
            p.principal = principal;
            p.timestamp = util.timestamp();
            p.nonce = util.random(32);
            p.digest = crypto.digest(digestKey, p);
        }
        let paramsArray = [];
        Object.keys(p).forEach(key => {
            var pv = p[key];
            if (pv != undefined && pv != null) {
                if (pv instanceof Array) {
                    pv.forEach(pvv => {
                        paramsArray.push(key + '=' + encodeURIComponent(pvv));
                    });
                } else {
                    paramsArray.push(key + '=' + encodeURIComponent(pv));
                }
            }
        });
        r = paramsArray.join('&');
        return r;
    }

    var fetchUrl = function () {
        var r = url;
        if (type == 'GET') {
            if (r.search(/\?/) === -1) {
                r += '?' + fetchParams();
            } else {
                r += '&' + fetchParams();
            }
        }
        return r;
    }

    var fetchOption = function () {
        var r = {};
        r.method = type;
        r.headers = { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', 'user-agent': USERAGENT, 'X-Requested-With': 'XMLHttpRequest' };
        if (type == 'POST') {
            r.body = fetchParams();
        }
        r.timeout = 15;
        r.keepalive = false;
        return r;
    }

    // fetch(fetchUrl(), fetchOption())
    // .then((response) => response.text())
    // .then((responseText) => { fetchOk(mtype, responseText, success, error); })
    // .catch((err) => { fetchError(mtype, err, error); });
    Promise.race([
        fetch(fetchUrl(), fetchOption()),
        new Promise(function(resolve,reject){
            setTimeout(()=> reject(`${'504'}-${'request timeout'}`),10000)
        })])
        .then((response) => response.text())
        .then((responseText) => { fetchOk(mtype, responseText, success, error); })
        .catch((err) => { fetchError(mtype, err, error); });
};

//DELETE提交
exports.delete = function (url, params, success, error) {
    restful('POST', 'DELETE', url, params, success, error);
}

//GET获取数据
exports.get = function (url, params, success, error) {
    restful('GET', null, url, params, success, error);
}

//PATCH提交
exports.patch = function (url, params, success, error) {
    restful('POST', 'PATCH', url, params, success, error);
}

//POST提交
exports.post = function (url, params, success, error) {
    restful('POST', 'POST', url, params, success, error);
}

//PUT提交
exports.put = function (url, params, success, error) {
    restful('POST', 'PUT', url, params, success, error);
}

//上传
exports.upload = function (url, fileUrl, params, success, error) {
    let formData = new FormData();
    let file = { uri: fileUrl, type: 'multipart/form-data', name: fileUrl.substring(fileUrl.lastIndexOf('.')) };
    formData.append("file", file);
    Object.keys(params).forEach(key => formData.append(key, params[key]));
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'multipart/form-data', }, body: formData, })
        .then((response) => response.text())
        .then((responseText) => { fetchOk('post', responseText, success, error); })
        .catch((err) => { fetchError('post', err, error); });
}

//GET获取外部链接数据
exports.getOutSide = function (url, params, success, error) {
    restfulOutSide('GET', null, url, params, success, error);
}

//请求外部链接时候，返回数据格式不同，所以单独出来
var restfulOutSide = function (type, method, url, params, success, error) {

    if (type == null) {
        type = 'POST';
    }

    if (type == 'GET') {
        method = null;
    }
    if (method) {
        method = method.toUpperCase();
    }

    var p = Object.assign({}, params);

    if (method && method != 'GET' && method != 'POST') {
        p._method = method;
    }

    var fetchParams = function () {
        var r = '';
        let paramsArray = [];
        Object.keys(p).forEach(key => {
            var pv = p[key];
            if (pv != undefined && pv != null) {
                if (pv instanceof Array) {
                    pv.forEach(pvv => {
                        paramsArray.push(key + '=' + encodeURIComponent(pvv));
                    });
                } else {
                    paramsArray.push(key + '=' + encodeURIComponent(pv));
                }
            }
        });
        r = paramsArray.join('&');
        return r;
    }

    var fetchUrl = function () {
        var r = url;
        if (type == 'GET') {
            if (r.search(/\?/) === -1) {
                r += '?' + fetchParams();
            } else {
                r += '&' + fetchParams();
            }
        }
        return r;
    }

    var fetchOption = function () {
        var r = {};
        r.method = type;
        r.headers = { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' }
        if (type == 'POST') {
            r.body = fetchParams();
        }
        r.timeout = 15;
        r.keepalive = false;
        return r;
    }

    fetch(fetchUrl(), fetchOption())
        .then((response) => response.text())
        .then((responseText) => { fetchOk(mtype, responseText, success, error); })
        .catch((err) => { fetchError(mtype, err, error); });
    // Promise.race([
    //     fetch(fetchUrl(), fetchOption()),
    //     new Promise(function(resolve,reject){
    //         setTimeout(()=> reject(`${'504'}-${'request timeout'}`),30000)
    //     })])
    //     .then((response) => response.text())
    //     .then((responseText) => { success(responseText); })
    //     .catch((err) => { error(err); });
};
