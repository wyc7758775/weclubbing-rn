"use strict";
import IndustryConstant from "../industry/IndustryConstant";

var Dimensions = require('Dimensions');
import moment from "moment";
import Toast from "react-native-root-toast";
import {
    AlertIOS,
    Alert,
    Linking,
    Platform,
    NativeModules,
    PermissionsAndroid,
    DeviceEventEmitter,
    PixelRatio
} from "react-native";
import api from "./api";
import DeviceInfo from 'react-native-device-info';
import Client from "../client/Client";
import * as OpenNativeModule from "../OpenNativeModule";
import MerchantTypeConstant from "./util/MerchantTypeConstant";
import MerchantTypePermission from "./util/MerchantTypePermission";
import constant
    from "./constant";
import {comStyle} from "../RealEstate/styles/comStyle";
import Camera
    from "react-native-camera";
import imUtil
    from "../message/util/imUtil";
import * as Display from "./Display";
import CheckinConstant from "../merchantCheckin/CheckinConstant";
import MerchantUpgradeRenew from "../merchantCheckin/MerchantUpgradeRenew";
import liveApi from "../liveplay/service";
import SpecialOfferEventPage from "../MainHome/SpecialOfferEventPage";
import * as WeChat from "react-native-wechat-lib";
import NewsUtil from "../merchantNews/NewsUtil";
const MessageModules = NativeModules.CalendarManager;
var isApplyToClick = true;
var createGroupChat = true;
var CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
//随机数
exports.random = function (n) {
    var res = "";
    for (var i = 0; i < n; i++) {
        var id = Math.ceil(Math.random() * 61);
        res += CHARS.charAt(id);
    }
    return res;
}
/**
 * timestamp转Date
 * @param time
 * @returns {Date}
 */
var date = function (timestamp) {
    if (timestamp) {
        return new Date(timestamp);
    }
    return new Date();
};
exports.date = date;

/**
 * date转timestamp
 * @param date
 * @returns {timestamp}
 */
var timestamp = function (date = new Date()) {
    return date.getTime();
};
exports.timestamp = timestamp;

/**
 * time格式化 YYYY-MM-DD HH:mm:ss
 * @param date
 * @returns {timestamp}
 */
var format = function (time, format = "YYYY-MM-DD") {
    return moment(time).format(format);
};
exports.format = format;

var simpleDay = function (time) {
    if (!time) {
        return "";
    }
    time = time.replace(/年/g, "-");
    time = time.replace(/月/g, "-");
    time = time.replace(/日/g, "");
    var day = format(date(), "YYYY-");
    time = time.replace(day, "");
    time = time.replace(day, "");
    return time;
};
exports.simpleDay = simpleDay;

var simpleTime = function (time) {
    if (!time) {
        return "";
    }
    time = time.replace(/年/g, "-");
    time = time.replace(/月/g, "-");
    time = time.replace(/日/g, "");
    var day = format(date(), "YYYY-MM-DD ");
    time = time.replace(day, "");
    time = time.replace(day, "");
    var times = time.split(" ");
    if (times && times[0] && times[0].length == 10) {
        time = time.replace(" " + times[0] + " ", " ");
    }
    return time;
};
exports.simpleTime = simpleTime;


//时间戳差转为天,time1时间戳1，time2时间戳2
var MonthTimeChange = function (time1, time2) {
    if (!time1 || !time2 || time1 > time2) {
        return "00";
    }
    var nTime = Math.abs(time2 - time1);
    var month = Math.floor(nTime / 2592000);
    if (month < 10) {
        month = "0" + month;
    }
    return month + "";
};
exports.MonthTimeChange = MonthTimeChange;

//时间戳差转为天,time1时间戳1，time2时间戳2
var dayTimeChange = function (time1, time2) {
    if (!time1 || !time2 || time1 > time2) {
        return "0";
    }
    var nTime = Math.abs(time2 - time1);
    var day = Math.floor(nTime % 2592000 / 86400);
    if (day < 10) {
        day = "0" + day;
    }
    return day + "";
};
exports.dayTimeChange = dayTimeChange;

//时间戳差转为天,time1时间戳1，time2时间戳2
var dayTimeChangeAll = function (time1, time2) {
    if (!time1 || !time2 || time1 > time2) {
        return "0";
    }
    var nTime = Math.abs(time2 - time1);
    var day = Math.floor(nTime / 86400);
    return day + "";
};
exports.dayTimeChangeAll = dayTimeChangeAll;


//时间戳转为小时,time1时间戳1，time2时间戳2
var hoursTimeChange = function (time1, time2) {
    if (!time1 || !time2 || time1 > time2) {
        return "00";
    }
    var nTime = Math.abs(time1 - time2);
    var hour = Math.floor(nTime % 86400 / 3600);
    if (hour < 10) {
        hour = "0" + hour;
    }
    return hour + "";
};

exports.hoursTimeChange = hoursTimeChange;

//时间戳转为分,time1时间戳1，time2时间戳2
var minTimeChange = function (time1, time2) {
    if (!time1 || !time2 || time1 > time2) {
        return "00";
    }
    var nTime = Math.abs(time2 - time1);
    var minute = Math.floor(nTime % 86400 % 3600 / 60);
    if (minute < 10) {
        minute = "0" + minute;
    }
    return minute + "";
};

exports.minTimeChange = minTimeChange;

//时间戳转为秒,time1时间戳1，time2时间戳2
var secondTimeChange = function (time1, time2) {
    if (!time1 || !time2 || time1 > time2) {
        return "00";
    }
    var nTime = Math.abs(time2 - time1);
    var second = nTime - Math.floor(nTime / 86400) * 86400 - Math.floor(nTime % 86400 / 3600) * 3600 - Math.floor(nTime % 86400 % 3600 / 60) * 60;
    if (second < 10) {
        second = "0" + second;
    }
    return second + "";
};

exports.secondTimeChange = secondTimeChange;

///时间戳转换为日期
var timeChangeDate = function (timestamp) {

    var unixtimestamp = new Date(timestamp);
    var year = 1900 + unixtimestamp.getYear();
    var month = "0" + (unixtimestamp.getMonth() + 1);
    var date = "0" + unixtimestamp.getDate();
    var hour = "0" + unixtimestamp.getHours();
    var minute = "0" + unixtimestamp.getMinutes();
    var second = "0" + unixtimestamp.getSeconds();
    return year + "年" + month.substring(month.length - 2, month.length) + "月" + date.substring(date.length - 2, date.length)
        + "日" + " " + hour.substring(hour.length - 2, hour.length) + ":"
        + minute.substring(minute.length - 2, minute.length) + ":"
        + second.substring(second.length - 2, second.length);
}
exports.timeChangeDate = timeChangeDate;

///时间戳转换为日期
var timeChangeDateWithHour = function (timestamp) {

    var unixtimestamp = new Date(timestamp);
    var year = 1900 + unixtimestamp.getYear();
    var month = "0" + (unixtimestamp.getMonth() + 1);
    var date = "0" + unixtimestamp.getDate();
    var hour = "0" + unixtimestamp.getHours();
    var minute = "0" + unixtimestamp.getMinutes();
    var second = "0" + unixtimestamp.getSeconds();
    return year + "年" + month.substring(month.length - 2, month.length) + "月" + date.substring(date.length - 2, date.length)
        + "日" + " " + hour.substring(hour.length - 2, hour.length) + ":"
        + minute.substring(minute.length - 2, minute.length);
}
exports.timeChangeDateWithHour = timeChangeDateWithHour;

///时间戳转换为日期没有字
var timeChangeDateNotZi = function (timestamp) {

    var unixtimestamp = new Date(timestamp);
    var year = 1900 + unixtimestamp.getYear();
    var month = "0" + (unixtimestamp.getMonth() + 1);
    var date = "0" + unixtimestamp.getDate();
    var hour = "0" + unixtimestamp.getHours();
    var minute = "0" + unixtimestamp.getMinutes();
    var second = "0" + unixtimestamp.getSeconds();
    return year + "-" + month.substring(month.length - 2, month.length) + "-" + date.substring(date.length - 2, date.length)
        + " " + hour.substring(hour.length - 2, hour.length) + ":"
        + minute.substring(minute.length - 2, minute.length) + ":"
        + second.substring(second.length - 2, second.length);
}
exports.timeChangeDateNotZi = timeChangeDateNotZi;

///时间戳转换为日期
var timeChangeDateNoTicket = function (timestamp) {

    var unixtimestamp = new Date(timestamp);
    var year = 1900 + unixtimestamp.getYear();
    var month = "0" + (unixtimestamp.getMonth() + 1);
    var date = "0" + unixtimestamp.getDate();
    return year + "年" + month.substring(month.length - 2, month.length) + "月" + date.substring(date.length - 2, date.length) + "日";
}
exports.timeChangeDateNoTicket = timeChangeDateNoTicket;


///时间戳转换为日期
var timeChangeDateNoZiYear = function (timestamp) {

    var unixtimestamp = new Date(timestamp);
    var year = 1900 + unixtimestamp.getYear();
    var month = "0" + (unixtimestamp.getMonth() + 1);
    var date = "0" + unixtimestamp.getDate();
    return year + "-" + month.substring(month.length - 2, month.length) + "-" + date.substring(date.length - 2, date.length);
}
exports.timeChangeDateNoZiYear = timeChangeDateNoZiYear;

var timeChangeDateNoZiYearPoint = function (timestamp) {

    var unixtimestamp = new Date(timestamp);
    var year = 1900 + unixtimestamp.getYear();
    var month = "0" + (unixtimestamp.getMonth() + 1);
    var date = "0" + unixtimestamp.getDate();
    var hour = "0" + unixtimestamp.getHours();
    var minute = "0" + unixtimestamp.getMinutes();
    return year + "." + month.substring(month.length - 2, month.length) + "." + date.substring(date.length - 2, date.length)
        + " " + hour.substring(hour.length - 2, hour.length) + ":"
        + minute.substring(minute.length - 2, minute.length)
}
exports.timeChangeDateNoZiYearPoint = timeChangeDateNoZiYearPoint;


///时间戳转换为日期
var timeChangeDateNoZiHour = function (timestamp) {

    var unixtimestamp = new Date(timestamp);
    var hour = "0" + unixtimestamp.getHours();
    var minute = "0" + unixtimestamp.getMinutes();
    return hour.substring(hour.length - 2, hour.length) + ":"
        + minute.substring(minute.length - 2, minute.length)
}
exports.timeChangeDateNoZiHour = timeChangeDateNoZiHour;
/**
 * 钱字符串
 * @param v
 * @returns {*}
 */
var yuan = function (v, n) {
    if (v === '')
        return;
    var s = v + "";
    n = n > 0 && n <= 20 ? n : 2;
    s = parseFloat(s.replace(/[^\d\.-]/g, "")).toFixed(n) + "";
    return s;
};
exports.yuan = yuan;

var kgStr = function (v, n) {
    if (v === '')
        return;
    var s = v + "";
    n = n > 0 && n <= 20 ? n : 3;
    s = parseFloat(s.replace(/[^\d\.-]/g, "")).toFixed(n) + "";
    return s;
};
exports.kgStr = kgStr;

var simpleYuan = function (v) {
    if (v.endsWith(".00")) {
        v = v.replace(".00", "");
    }
    // v = '' + parseFloat(v)
    return v;
};
exports.simpleYuan = simpleYuan;

/**
 * 真实人民币 分转元
 * 分转元 字符串
 * @param v 分
 * @param sample 是否去零
 */
var fen2yuan = function (v, sample = false) {
    if (v == null) {
        return '0';
    }

    var vy = v / 100;
    var y = yuan(vy);
    if (sample) {
        y = simpleYuan(y);
    }
    return y;
};
exports.fen2yuan = fen2yuan;

// 写代码实现一个 cut 函数cut(3123123123.123); //3,123,123,123.123
var priceStr = function (num) {
    var str = fen2yuan(num);
    var arr = str.split('.')
    var t1 = arr[0].toString().split('');
    var t2 = arr[1].toString();
    var result = [], counter = 0;
    for (var i = t1.length - 1; i >= 0; i--) {
        counter++;
        result.unshift(t1[i]);
        if ((counter % 3) == 0 && i != 0) {
            result.unshift(',');
        }
    }
    var t3 = result.join('')
    var t4 = t3 + '.' + t2;
    t4 = simpleYuan(t4);
    return t4
}
exports.priceStr = priceStr;

/**
 * 真实人民币 元转分
 * 元转分 字符串
 * @param v
 */
var yuan2fen = function (v) {
    if (v == null) {
        return 0;
    }

    var vf = mul(100, v);
    return integer(vf);
};
exports.yuan2fen = yuan2fen;

/**
 * 克 转 千克
 * @param v 克
 * @param sample 是否去零
 */
var g2kg = function (v, sample = false) {
    var vy = v / 1000;
    var y = kgStr(vy);
    if (sample) {
        y = '' + parseFloat(y)
    }
    return y;
};
exports.g2kg = g2kg;

/**
 * 千克 转克
 * @param v
 */
var kg2g = function (v) {
    var vf = mul(1000, v);
    return integer(vf);
};
exports.kg2g = kg2g;

/**
 * 系统使用元单位
 * 分转元 字符串
 * @param v 分
 * @param sample 是否去零
 * @param uint 是否带单位
 */
var moneyFen2yuan = function (v, sample = false) {
    var vy = 0;
    if (Client.client === 'android' || Client.client === 'ios.enterprise') {
        vy = v / 100;
    } else {
        sample = true;
        vy = v;
    }
    var y = yuan(vy);
    if (sample) {
        y = simpleYuan(y);
    }
    return y;
};
exports.moneyFen2yuan = moneyFen2yuan;

/**
 * 系统使用分单位
 * 元转分 字符串
 * @param v
 */
var moneyYuan2fen = function (v) {
    var vf = 0;
    if (Client.client === 'android' || Client.client === 'ios.enterprise') {
        vf = mul(100, v);
    } else {
        vf = v;
    }
    return integer(vf);
};
exports.moneyYuan2fen = moneyYuan2fen;


/**
 * 系统使用分单位
 * 元转分 字符串
 * @param v
 */
var numChangeAuto = function (v) {
    if (v == "" || v == null || v == undefined) {
        return "";
    }
    var vf = v;
    if (v > 10000) {
        vf = (v / 10000).toFixed(2) + "万";
    }
    return vf;
};
exports.numChangeAuto = numChangeAuto;
/**
 * 系统使用单位
 * @returns {string}
 */
var moneyMin = function () {
    // if(Client.client === 'android' || Client.client === 'ios.enterprise'){
    //     return 50;
    // } else {
    //     return 5000;
    // }
    return 50;
}
exports.moneyMin = moneyMin;

/**
 * 系统使用单位
 * @returns {string}
 */
var moneyWithdrawMin = function () {
    // if(Client.client === 'android' || Client.client === 'ios.enterprise'){
    //     return 2;
    // } else {
    //     return 200;
    // }
    return 2;
}
exports.moneyWithdrawMin = moneyWithdrawMin;

/**
 * 系统使用单位
 * @returns {string}
 */
var moneyWithdrawMax = function () {
    // if(Client.client === 'android' || Client.client === 'ios.enterprise'){
    //     return 20000;
    // } else {
    //     return 2000000;
    // }

    return 20000;
}
exports.moneyWithdrawMax = moneyWithdrawMax;


/**
 * 系统使用单位
 * @returns {string}
 */
var moneyCallPhone = function () {
    // if(Client.client === 'android' || Client.client === 'ios.enterprise'){
    //     return 1;
    // } else {
    //     return 100;
    // }
    return 1;
}
exports.moneyCallPhone = moneyCallPhone;
/**
 * 系统使用单位
 * @returns {string}
 */
var moneyUint = function () {
    // if(Client.client === 'android' || Client.client === 'ios.enterprise'){
    //     return '元';
    // } else {
    //     return '钻';
    // }
    return '元';
}
exports.moneyUint = moneyUint;
/**
 * 系统使用单位
 * @returns {string}
 */
var moneyUintSymbol = function () {
    // if(Client.client === 'android' || Client.client === 'ios.enterprise'){
    //     return '¥';
    // } else {
    //     return ;
    // }
    return '¥';
}
exports.moneyUintSymbol = moneyUintSymbol;


/**
 * 系统使用单位
 * @returns {string}
 */
var moneyUintLong = function () {
    // if(Client.client === 'android' || Client.client === 'ios.enterprise'){
    //     return '元';
    // } else {
    //     return '钻石';
    // }

    return '元';
}
exports.moneyUintLong = moneyUintLong;
/**
 * 系统使用单位提示
 * @returns {string}
 */
var moneyUintTips = function () {
    // if(Client.client === 'android' || Client.client === 'ios.enterprise'){
    //     return '金额';
    // } else {
    //     return '数量';
    // }

    return '金额';
}
exports.moneyUintTips = moneyUintTips;

//乘法
var mul = function (arg1, arg2) {
    var m = 0, s1 = arg1.toString(), s2 = arg2.toString();
    try { m += s1.split(".")[1].length } catch (e) { }
    try { m += s2.split(".")[1].length } catch (e) { }
    return Number(s1.replace(".", "")) * Number(s2.replace(".", "")) / Math.pow(10, m)
};

/**
 * 数字型字符串
 * @param v
 * @returns {*}
 */
var number = function (v) {
    var s = v + "";
    s = s.replace(/[^\d.]/g, "");
    //必须保证第一位为数字而不是.
    s = s.replace(/^\./g, "");
    //保证只有出现一个.而没有多个.
    s = s.replace(/\.{2,}/g, ".");
    //保证.只出现一次，而不能出现两次以上
    s = s.replace(".", "$#$").replace(/\./g, "").replace("$#$", ".");
    return s;
};
exports.number = number;

/**
 * 整型字符串
 * @param v
 * @returns {*}
 */
var integer = function (v) {
    //return number(v).replace(/\./g, "");
    return "" + parseInt(number(v));
};
exports.integer = integer;

var checkInterger = function (str, tips) {
    var cs = str.trim();
    var cv = integer(str);
    if (cs != cv) {
        Toast.show(tips, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        return null;
    }
    return parseInt(cv);
};
exports.checkInterger = checkInterger;

var checkYuan = function (str, checkZero = true) {
    var cs = str.trim();
    var cv = number(str);

    if (cs != cv || cs.length == 0) {
        Toast.show("请填写正确的" + moneyUintTips() + "！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        return null;
    }
    var yuan = parseFloat(cv);
    if (yuan < 0) {
        Toast.show(moneyUintTips() + "不能负数！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        return null;
    } else if (checkZero && yuan == 0) {
        Toast.show(moneyUintTips() + "不能为0！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        return null;
    }
    return yuan;
};
exports.checkYuan = checkYuan;

function checkAmount(amount, checkZero = true, checkNull = true) {
    if(amount != null && amount != "" && amount!="0"){
        var exp = /(^[1-9]([0-9]+)?(\.[0-9]{1,2})?$)|(^(0){1}$)|(^[0-9]\.[0-9]([0-9])?$)/;
        if(!exp.test(amount)){
            Toast.show('金额格式不对', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return false;
        }
    }else{
        if (amount == "0" && checkZero) {
            Toast.show('金额不能为0', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return false;
        }else if ((amount == "" || amount == null) && checkNull) {
            Toast.show('金额不能为空', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return false;
        }
    }
    return true;
}
exports.checkAmount = checkAmount;

var rad = function (d) {
    return d * Math.PI / 180.0;
};

function km(lng1, lat1, lng2, lat2) {
    if (!lng1 || !lng2 || !lat1 || !lat2 || lng2 == 5e-324) {
        return 0;
    }
    var radLat1 = rad(lat1);
    var radLat2 = rad(lat2);
    var a = radLat1 - radLat2;
    var b = rad(lng1) - rad(lng2);
    var s = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin(a / 2), 2)
        + Math.cos(radLat1) * Math.cos(radLat2)
        * Math.pow(Math.sin(b / 2), 2)));
    s = s * 6378.137;
    s = (Math.round(s * 10000) / 10000).toFixed(2);
    return s;
}
exports.km = km;

function distance(lng1, lat1, lng2, lat2, empty = '未定位', prefix = '', suffix = '') {

    //lng2 == 5e-324 是未定位
    if (!lng1 || !lng2 || !lat1 || !lat2 || lng2 == 5e-324) {
        return empty;
    }
    var s = km(lng1, lat1, lng2, lat2);
    if (s > 500) {
        return prefix + ">500km" + suffix;
    }

    if (s < 1) {
        s = s * 1000 + "m";
    } else if (s > 10) {
        s = parseInt(s) + "km";
    } else {
        s = s + "km";
    }
    return prefix + s + suffix;
}
exports.distance = distance;


function disfix(dis, lng2, lat2, empty = '未定位') {
    //lng2 == 5e-324 是未定位
    if (!lng2 || !lat2 || lng2 == 5e-324) {
        return empty;
    }
    var s = dis;
    s = Math.round(s, 0);
    //大于500公里不显示
    if (s > 500000) {
        return empty;
    }

    if (s > 1000) {
        s = s / 1000;
        s = s.toFixed(2) + "km";
    } else {
        s = s + "m";
    }
    // if( s < 1){
    //     s = s * 1000 + "m";
    // } else if(s > 10){
    //     s = parseInt(s) + "km";
    // } else {
    //     s = s + "km";
    // }
    return s;
}
exports.disfix = disfix;

exports.isAudio = function (url) {
    if (!url || typeof url != 'string') {
        return false;
    }
    var f = url.toLowerCase();
    return f.endsWith(".mp3");
};
exports.isHTML = function (url) {
    if (!url || typeof url != 'string') {
        return false;
    }
    var f = url.toLowerCase();
    return f.endsWith(".html");
};

function endsWith(string, endsStr) {
    if (!string || typeof string != 'string') {
        return false;
    }
    if (!endsStr || typeof endsStr != 'string') {
        return false;
    }

    let stringIndex = string.length - 1;
    for (let i = endsStr.length - 1; i >= 0; i--) {
        if (string[stringIndex] !== endsStr[i]) {
            return false;
        }
        stringIndex--;
    }
    return true;
}

const isVideo = function (url) {
    if (!url || typeof url != 'string') {
        return false;
    }
    //转换小写
    var f = url.toLowerCase();
    return endsWith(f, ".mp4") || endsWith(f, ".3gp") || endsWith(f, ".avi") || endsWith(f, ".mpeg") || endsWith(f, ".mov") || endsWith(f, ".m4v") || endsWith(f, ".flv") || endsWith(f, ".mp3");
};
exports.isVideo = isVideo
const isImage = function (url) {
    if (!url || typeof url != 'string') {
        return false;
    }
    var f = url.toLowerCase();
    return endsWith(f, ".jpg") || endsWith(f, ".png") || endsWith(f, ".jpeg") || endsWith(f, ".bmp") || endsWith(f, ".heic") || endsWith(f, ".jfif");
};
exports.isImage = isImage

///时间戳差值转为xx小时，xx分，xx秒
exports.MillisecondToDate = function (msd) {
    var time = parseFloat(msd) / 1000;
    var hour = Math.floor(time / 3600);
    var min = Math.floor((time % 3600) / 60);
    var miao = Math.floor(time - hour * 3600 - min * 60);
    var times = (hour < 10 ? "0" + hour : hour) + ":" + (min < 10 ? "0" + min : min) + ":" + (miao < 10 ? "0" + miao : miao);
    return times;
}

//打电话
exports.TellCall = function (phoneA, phoneB, outId, expiration) {
    if (phoneA.length != 11 || phoneB.length != 11) {
        Toast.show("无效的手机号码！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        return;
    }
    api.dyplsInfo(
        phoneA,
        phoneB,
        outId,
        format(expiration, "YYYY-MM-DD HH:mm:ss"),
        (status, resultCode, message, data) => {
            if (data && data.length == 11) {
                let url = "tel:" + data;
                Linking.canOpenURL(url).then(supported => {
                    if (supported) {
                        return Linking.openURL(url);
                    }
                }).catch((err) => {
                });
            } else {
                Toast.show("服务忙，请稍后再拨...", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            }
        },
        (status, resultCode, message, data) => {
            Toast.show("服务忙，请稍后再拨...", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    );
}

//价格
exports.BiddinPrice = function (type) {


    if (type == 0) {
        return moneyFen2yuan(5000, true);
    } else if (type == 1) {
        return moneyFen2yuan(10000, true);
    } else if (type == 2) {
        return moneyFen2yuan(20000, true);
    } else if (type == 3) {
        return moneyFen2yuan(50000, true);
    } else {
        return moneyFen2yuan(5000, true);
    }

}

//价格
// exports.GetNum = function (num) {
//
//     if (num == 0) {
//         return require("../img/bidding/num_0.png");
//     } else if (num == 1) {
//         return require("../img/bidding/num_1.png");
//     } else if (num == 2) {
//         return require("../img/bidding/num_2.png");
//     } else if (num == 3) {
//         return require("../img/bidding/num_3.png");
//     } else if (num == 4) {
//         return require("../img/bidding/num_4.png");
//     } else if (num == 5) {
//         return require("../img/bidding/num_5.png");
//     } else if (num == 6) {
//         return require("../img/bidding/num_6.png");
//     } else if (num == 7) {
//         return require("../img/bidding/num_7.png");
//     } else if (num == 8) {
//         return require("../img/bidding/num_8.png");
//     } else if (num == 9) {
//         return require("../img/bidding/num_9.png");
//     } else if (num == 10) {
//         return require("../img/bidding/num_10.png");
//     }
//
// }

var isPad = function () {
    var deviceId = DeviceInfo.getDeviceId().toLowerCase();
    var deviceName = DeviceInfo.getDeviceName().toLowerCase();
    return deviceId.indexOf("ipad") >= 0 || deviceName.indexOf("ipad") >= 0;
}
exports.isPad = isPad;

exports.iphoneStatusBarHeight = function () {
    let dimen = Dimensions.get('window');
    if (
        Platform.OS === 'ios' &&
        !Platform.isPad &&
        !Platform.isTVOS &&
        (dimen.height === 812 || dimen.width === 812)
    ) {
        return 50;
    } else if (Platform.OS === 'ios' &&
        !Platform.isPad &&
        !Platform.isTVOS &&
        (dimen.height === 896 || dimen.width === 896)) {

        return 55;

    } else if (Platform.OS === 'ios' &&
        Platform.isPad &&
        !Platform.isTVOS &&
        (dimen.height > 1000)) {
        if (isPad()) {
            return 30;
        } else {
            return 20;
        }
    } else {

        if (isPad()) {
            return 0;
        } else {
            return 20;
        }

    }
}

/*
  * resizeImg 阿里云图片缩略
  指定缩略的模式：
    lfit：等比缩放，限制在设定在指定w与h的矩形内的最大图片。
    mfit：等比缩放，延伸出指定w与h的矩形框外的最小图片。
    fill：固定宽高，将延伸出指定w与h的矩形框外的最小图片进行居中裁剪。
    pad：固定宽高，缩略填充
    fixed：固定宽高，强制缩略
*/
exports.resizeImg = function (uri, width, height, m) {
    if (!uri) {
        return '';
    }
    if (typeof uri != 'string') {
        return '';
    }

    if (uri.indexOf('x-oss-process=image/resize') >= 0) {
        return uri;
    }
    let resizestr = `?x-oss-process=image/format,jpg/quality,q_70/resize,m_${m || 'mfit'},`;
    if(uri.indexOf('?')>=0){
        resizestr = `&x-oss-process=image/format,jpg/quality,q_70/resize,m_${m || 'mfit'},`;
    }
    const dwh = 80;
    const w = `w_${width && !isNaN(width) ? width : dwh},`;
    const h = `h_${height && !isNaN(height) ? height : dwh},`;

    var url = uri + resizestr + w + h;
    if (height == null || height == undefined) {
        url = uri + resizestr + w;
    }
    return url;
};



//图片超过大小，设置不缩放
exports.resizeImgUnResize = function (uri, width, height, m) {
    if (!uri) {
        return '';
    }

    if (uri.indexOf('x-oss-process=image/resize') >= 0) {
        return uri;
    }
    const resizestr = `?x-oss-process=image/format,jpg/quality,q_70/auto-orient,0/resize,m_${m || 'mfit'},`;
    const dwh = 80;
    const w = `w_${width && !isNaN(width) ? width : dwh},`;
    const h = `h_${height && !isNaN(height) ? height : dwh},`;

    var url = uri + resizestr + w + h;
    if (height == null || height == undefined) {
        url = uri + resizestr + w;
    }
    return url;
};


exports.thumbnailImg = function (url, width) {
    if (!url) {
        return '';
    }
    var n_url
    n_url = url + (url.lastIndexOf("?") > 0 ? "&" : "?") + "x-oss-process=image/resize,w_" + width + "/quality,Q_" + 50 + "/format,jpg";
    return n_url;
}

/*
  * resizeImg 阿里云图片缩略
  设置裁剪的原点位置，由九宫格的格式，一共有九个地方可以设置，每个位置位于每个九宫格的左上角
    [nw, north, ne, west, center, east, sw, south, se]
*/
exports.resizeImgCro = function (uri, x, y, width, height, mode) {
    if (!uri) {
        return '';
    }
    if (uri.indexOf('x-oss-process=image') >= 0) {
        return uri;
    }
    const resizestr = `?x-oss-process=image/crop,`;
    const dxy = 0;
    const p_x = `x_${x && !isNaN(x) ? x : dxy},`;
    const p_y = `y_${y && !isNaN(y) ? y : dxy},`;
    const dwh = 500;
    const w = `w_${width && !isNaN(width) ? width : dwh},`;
    const h = `h_${height && !isNaN(height) ? height : dwh},`;
    const q = `g_` + mode;
    return uri + resizestr + p_x + p_y + w + h + q;
};



/*
  * 取图片第 x 帧
*/
exports.videoShotImg = function (uri, x = 1) {
    if (!uri) {
        return '';
    }
    let videoImageFrame = x * 1000
    return uri + '?x-oss-process=video/snapshot,t_' + videoImageFrame + ',f_jpg,ar_auto';
};

exports.iphoneHomeBgHeight = function () {
    let dimen = Dimensions.get('window');
    if (
        Platform.OS === 'ios' &&
        !Platform.isPad &&
        !Platform.isTVOS &&
        (dimen.height === 812 || dimen.width === 812)
    ) {
        return 30;
    } else if (Platform.OS === 'ios' &&
        !Platform.isPad &&
        !Platform.isTVOS &&
        (dimen.height === 896 || dimen.width === 896)) {

        return 35;

    } else {
        return 0;
    }
}

exports.iphoneBottomHeight = function () {
    let dimen = Dimensions.get('window');
    if (
        Platform.OS === 'ios' &&
        !Platform.isPad &&
        !Platform.isTVOS &&
        (dimen.height === 812 || dimen.width === 812)
    ) {
        return 34;

    } else if (Platform.OS === 'ios' &&
        !Platform.isPad &&
        !Platform.isTVOS &&
        (dimen.height === 896 || dimen.width === 896)) {

        return 36;

    } else {
        return 0;
    }
}


var AlertDialog = function (title, content, confirmBack, cancelBack, confirmText = '确认', cancelText = '取消') {

    if (Platform.OS === 'ios') {
        AlertIOS.alert(title, content, [
            {
                text: cancelText,
                onPress: cancelBack,
            },
            {
                text: confirmText,
                onPress: confirmBack
            },
        ])
    } else {
        Alert.alert(title, content,
            [
                {
                    text: cancelText,
                    onPress: cancelBack,
                },
                {
                    text: confirmText,
                    onPress: confirmBack
                },
            ]
        );
    }

}

exports.AlertDialog = AlertDialog;

exports.AlertDialogNotice = function (title, content, confirmBack,cancelable = true) {

    if (Platform.OS === 'ios') {
        AlertIOS.alert(title, content, [
            {
                text: '确认',
                onPress: confirmBack,

            }]
            )
    } else {
        Alert.alert(title, content,
            [
                {
                    text: "确认",
                    onPress: confirmBack,
                },

            ],
            {
                cancelable:cancelable
            }
        );
    }

}

exports.AlertDialogSave = function (title, content, confirmBack, cancelBack) {

    if (Platform.OS === 'ios') {
        AlertIOS.alert(title, content, [
            {
                text: '不保留',
                onPress: cancelBack,
            },
            {
                text: '保留',
                onPress: confirmBack
            },
        ])
    } else {
        Alert.alert(title, content,
            [
                {
                    text: "不保留",
                    onPress: cancelBack,
                },
                {
                    text: "保留",
                    onPress: confirmBack
                },
            ]
        );
    }

}

exports.AlertDialogBill = function (title, content, confirmBack, cancelBack) {

    if (Platform.OS === 'ios') {
        AlertIOS.alert(title, content, [
            {
                text: '不查看',
                onPress: cancelBack,
            },
            {
                text: '查看',
                onPress: confirmBack
            },
        ])
    } else {
        Alert.alert(title, content,
            [
                {
                    text: "不查看",
                    onPress: cancelBack,
                },
                {
                    text: "查看",
                    onPress: confirmBack
                },
            ]
        );
    }

}

exports.CheckPermissionAndroidLocation = async function () {
    //
    // if(Platform.OS === 'android'){
    //     try {
    //         const granted = await PermissionsAndroid.request(
    //             PermissionsAndroid.PERMISSIONS.CAMERA,
    //             {
    //                 'title': 'Cool Photo App Camera Permission',
    //                 'message': 'Cool Photo App needs access to your camera ' +
    //                 'so you can take awesome pictures.'
    //             }
    //         )
    //         if (granted === PermissionsAndroid.RESULTS.GRANTED) {
    //             console.log("You can use the camera")
    //         } else {
    //             console.log("Camera permission denied")
    //         }
    //     } catch (err) {
    //         console.warn(err)
    //     }
    //
    // }
}

//隐藏电话号码字符串
exports.hiddenString = function (str, frontLen, endLen) {
    var len = str.length - frontLen - endLen;
    var xing = '';
    for (var i = 0; i < len; i++) {
        xing += '*';
    }
    var newStr = str.substring(0, frontLen) + xing + str.substring(str.length - endLen);
    return newStr;
}

exports.textNameLenght = function (name) {

    var n = name;
    // if(n.length > 11){
    //     n = v.substring(0,3)+ "****" + v.substring(7);
    // }
    return n;
}

exports.phoneString = function (string) {
    var phoneStr = string.replace(/[^0-9]/ig, "");
    return phoneStr;
}

exports.校验电话 = function (tel) {
    const 手机正则 = /^[1][3,4,5,6,7,8,9][0-9]{9}$/;
    const 座机正则 = /([0-9]{2,4}-)?[0-9]{7,8}/
    return 手机正则.test(tel) || 座机正则.test(tel)
}
exports.isRealPhone = function (string) {
    const patrn = /^[1][3,4,5,6,7,8,9][0-9]{9}$/;
    return patrn.exec(string);
}

exports.textRemovePhone = function (string) {
    //var checkVX = string.replace(/([a-zA-Z])[a-zA-Z0-9_-]{5}([a-zA-Z0-9_-]{0,14})/g,"$1*****");
    let textEmpty = '';
    try{
        if(string){
            var charArr = string.split("");
            var regNumber = /\d+/;
            var numArr = [];

            for (var i = 0; i < charArr.length; i++) {
                if (regNumber.test(charArr[i])) {
                    numArr.push(i);
                }
            }
            //先去掉字符
            var num = string.replace(/[^0-9]/ig, "");
            var change = "";
            var str = string;

            if (num && num.length > 10) {
                change = num;
                for (var i = 0; i < num.length - 10; i++) {
                    change = change.replace(/(1[3|4|5|6|7|8|9][0-9])\d{5}(\d{3})/g, "$1*****$2");
                }
                for (var i = 0; i < change.length; i++) {
                    var before = str.substring(0, numArr[i]);
                    var after = string.substring(numArr[i] + 1, string.length);
                    if (before && after) {
                        str = before + change[i] + after;
                    }
                }
            }
            if (str) {
                return str;
            } else {
                var text = string.replace(/(1[3|4|5|7|8|9][0-9])\d{5}(\d{3})/g, "$1*****$2");
                return text;
            }
        }
    }catch (e) {
    }
    return textEmpty;

}


exports.openSetting = function () {
    if (Platform.OS === "ios") {
        Linking.openURL('app-settings:')
            .catch(err => console.log('error', err));
    } else if (Platform.OS === "android") {
        NativeModules.OpenSettings.openNetworkSettings(data => {
            //console.log('call back data', data)
        })
    }
}


exports.getLength = function (str) {
    ///<summary>获得字符串实际长度，中文2，英文1</summary>
    ///<param name="str">要获得长度的字符串</param>
    if (str && str.length > 0) {
        var realLength = 0, len = str.length, charCode = -1;
        for (var i = 0; i < len; i++) {
            charCode = str.charCodeAt(i);
            if (charCode >= 0 && charCode <= 128) realLength += 1;
            else realLength += 2;
        }
        return realLength;
    } else {
        return 0;
    }
};


/**
 * 字符串验证
 */
exports.stringValidate = function (str, length, name) {
    if (str != null && str != undefined) {
        if (length && name) {
            if (str.trim().length === 0) {
                Toast.show(name + "长度不能为0或者全部空格", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return false;
            } else if (str.trim().length > length) {
                Toast.show(name + "长度不能大于" + length + '字', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return false;
            } else {
                return true;
            }
        }
        return true;
    } else {
        if (name) {
            Toast.show(name + "不能为空", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        } else {
            Toast.show("字符串不能为空", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
        return false;
    }
}


/**
 * 获取url的参数值
 * @param url
 * @param name 参数的名字
 * @returns {*}
 */
exports.getUrlParam = function (url, name) {
    if (url) {
        var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)", "i");
        var r = url.match(reg);
        if (r != null)
            return unescape(r[2]);
    }
    return null;
};

/**
 *判断扫一扫Url类型
 * @param url
 * @param name
 * @returns {*}
 */
exports.getUrlType = function (url) {
    if (url) {
        var str = url.split("?")[0];
        if (str) {
            if (str == IndustryConstant.minCode_sceneJoin) {
                return "occasion";
            } else if (str == IndustryConstant.minCode_clerkShop) {
                return "clerk";
            } else if (str == IndustryConstant.minCode_home) {
                return "merchant";
            } else if (str == IndustryConstant.minCode_promoter) {
                return "promoter";
            } else if (str == IndustryConstant.minCode_clerkApply){
                return "clerk_apply";
            }
        }
    }
    return null;
};


/**
 * 下载网络图片
 * @param url
 * @param name 参数的名字
 * @returns {*}
 */
exports.downloadUrl = function (url, success, error) {
    if (url) {

    }
};


/**
 * 获取保存商家的tagCode
 * @param merchantCode
 */
exports.getIsPublicMerchant = function () {
    if (api.d.user && api.d.user.merchantTagCode) {
        if (api.d.tagMerchantList && api.d.tagMerchantList.subs && api.d.tagMerchantList.subs.length > 0) {
            var official = null;
            for (var i = 0; i < api.d.tagMerchantList.subs.length; i++) {
                var item = api.d.tagMerchantList.subs[i];
                if (item.code == "official") {
                    official = item;
                    break;
                }
            }
            if (official && official.subs && official.subs.length > 0) {
                var isPublic = false;
                for (var i = 0; i < official.subs.length; i++) {
                    var item = official.subs[i];
                    if (item.code == api.d.user.merchantTagCode) {
                        isPublic = true;
                        break;
                    }
                }
                api.d.isPublicTagCode = isPublic;
                api.save("isPublicTagCode", isPublic);
            }
        }
    }
};

const IsOfficeMerchant = function (tagCode) {
    var isOffice = false;
    if (api.d.tagMerchantList) {
        var subs = api.d.tagMerchantList.subs;
        for (var i = 0; i < subs.length; i++) {
            if (subs[i].code == "official") {
                var item = subs[i].subs;
                for (var j = 0; j < item.length; j++) {
                    if (item[j].code == tagCode) {
                        isOffice = true;
                        break;
                    }
                }
            }
        }
    }

    return isOffice;
}
exports.IsOfficeMerchant = IsOfficeMerchant;

/**
 * 获取商家最高级别的状态（过期，品牌厂家，团长）
 * @param merchantData(商家信息)
 * @returns status:0(不是渠道商) status:1(通过) status:2(审核中) status:3(过期) status:4(被拒) status:-1(注销)
 */
const getMerchantStatus = function (merchantData) {
    if (merchantData) {
        if (merchantData.ultimate > 0) {
            return { isUltimate:true, isChannel: false, status: merchantData.ultimate, checkInType:'ultimate'};
        }else if (merchantData.channel > 0) {
            return { isUltimate:false, isChannel: true, status: merchantData.channel, checkInType:'channel'};
        } else {
            return { isUltimate:false, isChannel: false, status: merchantData.status, checkInType:'merchant'};
        }

    }
    return null;
};
exports.getMerchantStatus = getMerchantStatus;

/**
 * 判断商家状态（过期，品牌厂家，团长）
 * @param merchantData
 * status:0(不是渠道商) status:1(通过) status:2(审核中) status:3(过期) status:4(被拒) status:-1(注销)
 */
/**
    @description: 最后一个status == 5 改为 -1 ，如果上面的注释没有错的话
    @author: 吴雨村
    @time: 2020-09-23 15:16:07
**/
exports.getMerchantStatusString = function (merchantData) {
    let statusString = '企业状态正常';
    if (merchantData) {
        let status = merchantData.status;
        if (status != null && status != undefined) {
            if (status == 2) {
                statusString = '企业审核中'
            } else if (status == 3) {
                statusString = '企业已过期'
            } else if (status == 4) {
                statusString = '企业已被拒'
            } else if (status == -1) {
                statusString = '企业已注销'
            }
        }
    }
    return statusString;
}

exports.getMaxPriceFen = function () {
    return 99000000;
};

exports.sendMessege = function (userId, canTouch, nickName) {
    if (userId) {
        api.HuanXinImUserInfo(userId, (status, resultCode, message, data) => {
            if (data) {
                if (canTouch) {
                    canTouch();
                }
                DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "IMSingleChatPage", options: { data: data, titleName: nickName } });
            }
        }, (status, resultCode, message, data) => {
            Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            if (canTouch) {
                canTouch();
            }
        });
    }
};

exports.jumpHTMLDetail = function (data) {
    if (data) {
        if (data) {
            let url = "https://h5.vicpalm.com/weclubbing/learningClassify";
            if (constant.SERVER_NAME_H5 == "test") {
                //测试暂时用，后续去掉
                url = "https://h5.vicpalm.com/testprojectonline/learningClassify";
            }

            if (data.id) {
                url = url + "?pageId=" + data.id;
            } else {
                return;
            }
            if (api.d.user && api.d.user.code && api.d.user.id) {
                url = url + "&higherLevelCode=" + api.d.user.code + '&userId=' + api.d.user.id;
            }

            return url;
        }
    }
}

// 学习园地二级分类
exports.learningCornerHTML = function (data) {
    if (data) {
        let url = "http://h5.vicpalm.com/weclubbing/learningCornerNew";
        if (constant.SERVER_NAME_H5 == "test") {
            //测试暂时用，后续去掉
            url = "http://h5.vicpalm.com/testprojectonline/learningCornerNew";
        }
        let isUrl = false;
        if (data.id) {
            // url = url + "?pageId=" + data.id;
            if (data.jumpUrl && data.jumpUrl != '') {
                // 判断是不是Url
                isUrl = imUtil.detectionIsHttpsUsl(data.jumpUrl);
                if (isUrl) {
                    url = data.jumpUrl;
                }else {
                    url = url + "?pageId=" + data.jumpUrl;
                }
            }else {
                url = url + "?pageId=" + data.id;
            }
        } else {
            return;
        }

        if (api.d.user && api.d.user.code && !isUrl) {
            url = url + "&higherLevelCode=" + api.d.user.code;
        }

        return url;
    }
};

var applyGroupIdWithId = function (groupId, applyInfo, callback) {


    if (Platform.OS === 'ios') {
        AlertIOS.alert('你还不是该群成员', '是否申请加入该群', [
            {
                text: '取消',
                onPress: function () {
                    isApplyToClick = true;
                }
            },
            {
                text: '申请加入',
                onPress: function () {

                    if (api.d.user && api.d.user.id) {
                        let userId = api.d.user.id;
                        api.ImGroupAddmembedr(groupId, userId, (status, resultCode, message, data) => {

                            Toast.show('入群成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });

                        }, (status, resultCode, message, data) => {

                            Toast.show('入群失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });

                        });
                    }


                    isApplyToClick = true;
                    // let parameter = {};
                    // parameter.groupId = groupId;
                    // parameter.userId = applyInfo.userId;
                    // parameter.info = applyInfo;
                    // let info = JSON.stringify(parameter);
                    // MessageModules.applyForGroupMembership(groupId,info)
                    //     .then(events =>{
                    //         if (events == 'successful'){
                    //             Toast.show('申请成功，请耐心等待', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    //         }
                    //     }).catch(error=>{
                    //          if (error){
                    //              Toast.show('申请失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    //          }
                    // });

                }
            },
        ])
    } else {
        Alert.alert('你还不是该群成员', '是否申请加入该群', [
            {
                text: "取消",
                onPress: function () {

                }
            },
            {
                text: "申请加入",
                onPress: function () {


                    if (api.d.user && api.d.user.id) {
                        let userId = api.d.user.id;
                        api.ImGroupAddmembedr(groupId, userId, (status, resultCode, message, data) => {

                            Toast.show('入群成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });

                        }, (status, resultCode, message, data) => {

                            Toast.show('入群失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });

                        })
                    }


                    // let parameter = {};
                    // parameter.groupId = groupId;
                    // parameter.userId = applyInfo.userId;
                    // parameter.name = applyInfo.name;
                    // parameter.headimg = applyInfo.headimg;
                    // let info = JSON.stringify(parameter)
                    //
                    //  OpenNativeModule.imApplyJoinToGroup(groupId,info,events=>{
                    //      if (events == 'successful') {
                    //          Toast.show('申请成功，请耐心等待', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    //      }
                    //  },err=>{
                    //      if (err == 'fail') {
                    //          Toast.show('申请失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    //      }
                    //  })
                }
            },
        ]
        );
        isApplyToClick = true;
    }

}

exports.queryThereEnterpriseGroup = function (userId) {
    if (api.d.user) {
        api.huanXinImGroupJoinedgroups(api.d.user.id,
            (status, resultCode, message, data) => {
                if (data && data.length > 0) {
                    let isEnterprise = false;
                    let groudData = null;
                    for (let i = 0; i < data.length; i++) {
                        let datasou = data[i];
                        if (datasou.type == 1 && datasou.owner == api.d.user.id) {
                            groudData = datasou;
                            isEnterprise = true;
                        }
                    }
                    if (groudData && isEnterprise && groudData.verify == 0) {
                        api.ImGroupAddmembedr(groudData.groupId, userId, (status, resultCode, message, data) => {

                            Toast.show('加入群成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });

                        }, (status, resultCode, message, data) => {

                            Toast.show('入群失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });

                        });
                    }
                }
            },
            (status, resultCode, message, data) => {

            }
        );
    }
}

//跳转群聊
exports.businessCardGroup = function (type, itemData, imageArr, canTouchSelectDoctor, messageHistory) {
    try{
        if (itemData){
            let historyMessage = messageHistory ? messageHistory : [];
            if (itemData.merchantUserId && api.d.user && api.d.user.id) {
                // let params = {
                //     owner:itemData.merchantUserId,
                //     userId:api.d.user.id,
                // }
                // api.getMultipleGroupsUserInGroupList(params,(data)=>{
                //     console.warn(data)
                //     if (data && data.list && data.list.length > 0) {
                //         // 有企业群
                //         console.warn(data)
                //     } else {
                //         // 没有企业群
                //         if (type == 0) {
                //
                //         }else {
                //
                //         }
                //     }
                //
                // },(error)=>{
                //     console.warn(error)
                // });
            }

            if (type == 0) {
                // 群主
                if (itemData.groupId && itemData.groupId != null && itemData.groupId != undefined){
                    //已有群
                    api.HuanXinImGroupInfo(itemData.groupId, (status, resultCode, message, data) => {
                        if (data){
                            let groudData = data;
                            api.load('groupId' + groudData.groupId, (error, clerkData) => {
                                DeviceEventEmitter.emit('NavView', {
                                    func: 'navigate', name: "IMGroupChatPage", options: {
                                        data: groudData, MerchantData: itemData, imageArr: imageArr, checkListArr: clerkData, messageHistory:historyMessage, selectDoctorCallBack: (() => {
                                            if (canTouchSelectDoctor) {
                                                canTouchSelectDoctor();
                                            }
                                        })
                                    }
                                });
                            });
                        }
                    }, (status, resultCode, message, data) => {
                        console.warn(message, data);
                    });
                } else {
                    //无群
                    if (createGroupChat) {
                        let createGroupName = itemData && itemData.merchantName ? itemData.merchantName : itemData && itemData.name ? itemData.name : '我的企业群';
                        let groupImage = itemData && itemData.merchantBgUrls && itemData.merchantBgUrls.length > 0 ? itemData.merchantBgUrls[0] : 'https://oss.vicpalm.com/upload/merchant/bgUrl/2019/10/17/19/32/01/433_53gvXr.jpg';
                        createGroupChat = false;
                        //无群
                        let params = {
                            groupname: createGroupName,
                            owner: api.d.user.id,//群主的环信ID
                            desc: "未设置",//群描述
                            headimg: groupImage,
                            public: true, //是否公开群
                            maxusers: 2000, //最大人数，默认200，最大2000
                            members_only: true, // 申请入群是否需要审核
                            allowinvites: false, // 是否允许群成员邀请别人入群
                            tags: "未设置",//群标签1
                            type: 1
                        };
                        let data = JSON.stringify(params);
                        if(api.d.user && MerchantTypePermission.hasIMPermission(api.d.user.merchantType)){
                            if (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_AUDIT || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA) {
                                api.huanXinImGroupCreate(data, (status, resultCode, message, groupId) => {
                                    if (groupId && groupId != ''){
                                        api.save('mainGroupId', groupId);
                                    }
                                    createGroupChat = true;
                                    DeviceEventEmitter.emit('GroupCreatedSuccessfully',null);
                                    let groudData = { groupId: groupId, name: createGroupName };
                                    DeviceEventEmitter.emit('NavView', {
                                        func: 'navigate', name: "IMGroupChatPage", options: {
                                            data: groudData, MerchantData: itemData, selectDoctorCallBack: (() => {
                                                if (canTouchSelectDoctor) {
                                                    canTouchSelectDoctor();
                                                }
                                            })
                                        }
                                    });

                                }, (status, resultCode, message, data) => {
                                    createGroupChat = true;
                                    Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                });
                            }else {
                                Toast.show('您还未入驻，无法创建企业群', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                            }
                        }else {
                            Toast.show('当前企业角色暂无权限创建企业群', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                        }
                    }
                }
            }else {
                //成员
                if (itemData.groupId && itemData.groupId != null && itemData.groupId != undefined){
                    //该企业有群
                    api.HuanXinImGroupInfo(itemData.groupId, (status, resultCode, message, data) => {
                        if (data && data.affiliations && data.affiliations.length > 0 && api.d.user && api.d.user.id){
                            let affiliations = data.affiliations;
                            let index = affiliations.indexOf(api.d.user.id);
                            // 判断在不在该企业群内
                            if (index != -1){
                                api.load('groupId' + data.groupId, (error, clerkData) => {
                                    DeviceEventEmitter.emit('NavView', {
                                        func: 'navigate', name: "IMGroupChatPage", options: {
                                            data: data, MerchantData: itemData, imageArr: imageArr, checkListArr: clerkData, messageHistory:historyMessage, selectDoctorCallBack: (() => {
                                                if (canTouchSelectDoctor) {
                                                    canTouchSelectDoctor();
                                                }
                                            })
                                        }
                                    });
                                });
                            }else {
                                if (api.d.user && api.d.user.id) {
                                    let userId = api.d.user.id;
                                    api.ImGroupAddmembedr(itemData.groupId, userId, (status, resultCode, message, data) => {

                                        api.HuanXinImGroupInfo(itemData.groupId, (status, resultCode, message, data) => {
                                            if (data && data.affiliations && data.affiliations.length > 0 && api.d.user && api.d.user.id){
                                                let affiliations = data.affiliations;
                                                let index = affiliations.indexOf(api.d.user.id);
                                                if (index != -1){
                                                    api.load('groupId' + data.groupId, (error, clerkData) => {
                                                        DeviceEventEmitter.emit('NavView', {
                                                            func: 'navigate', name: "IMGroupChatPage", options: {
                                                                data: data, MerchantData: itemData, imageArr: imageArr, checkListArr: clerkData, messageHistory:historyMessage, selectDoctorCallBack: (() => {
                                                                    if (canTouchSelectDoctor) {
                                                                        canTouchSelectDoctor();
                                                                    }
                                                                })
                                                            }
                                                        });
                                                    });
                                                }
                                            }
                                        }, (status, resultCode, message, data) => {
                                            if (message && message == '无此群信息!'){
                                                Toast.show('该群已解散，请刷新后重试！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                            }else {
                                                Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                            }
                                        });
                                    }, (status, resultCode, message, data) => {
                                        Toast.show('入群失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                                    });
                                }
                            }
                        }
                    }, (status, resultCode, message, data) => {
                        if (message && message == '无此群信息!'){
                            Toast.show('该群已解散，请刷新后重试！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                        }else {
                            Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                        }
                    });
                } else {
                    //该企业无群
                    Toast.show('该企业暂无企业群', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                }
            }
        }
    }catch(e){}
}


/*
//跳转直播间
*userId 商家userId 必须
*code 商家code 必须
*data内必须有，{isPrivate:0私密/1私密，password：非私密返回null/私密返回密码值} 必须
*/
exports.QueryEnterpriseLiveBroadcastList = function (data, type, canTouchSelectDoctor, resetCallback,shareData) {
    if (data) {
        let userId = data.userId && data.userId != undefined ? data.userId : data.merchantUserId && data.merchantUserId != undefined  ? data.merchantUserId : null;
        let code = data.code && data.code != undefined ? data.code : data.merchantCode && data.merchantCode != undefined ? data.merchantCode : null;
        if (userId && userId != undefined && code && code != undefined) {
            if (data.isPrivate && data.isPrivate == 1) {
                DeviceEventEmitter.emit('showAlertInputPopups', { item: data, userId: userId, code: code, title: '房间密码', placeholder: '请输入0~6位密码', pageType: 'live' });
            } else {
                if (userId && code) {
                    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "LivePalyRoomView", options: { data: data, userId: userId, code: code , shareData:shareData } });
                }
            }
        }
    }
}

const TNTITY_TYPE = ['logistics', 'service', 'baking']
const VIRTUAL_TYPE = ['virtual', 'deposit', 'estate']

exports.getTypeCodeType = function (typeCode) {
    var type = "";
    if (VIRTUAL_TYPE.includes(typeCode)) {
        type = 'VirtualProduct';
    } else if (TNTITY_TYPE.includes(typeCode)) {
        type = 'EntityProduct';
    } else if (typeCode == 'fresh') {
        type = 'FreshProduct';
    }
    return type;
};

// 只能用于商品（活动）
exports.getEventTypeName = function (productTypeCode, addressType) {
    var typeCodeName = "";
    if (productTypeCode == 'virtual') {
        typeCodeName = '虚拟商品';
    } else if (productTypeCode == 'deposit') {
        typeCodeName = '定金商品';
    } else if (productTypeCode == 'fresh') {
        typeCodeName = '生鲜商品';
    } else if (productTypeCode == 'logistics') {
        if (addressType == 'user') {
            typeCodeName = '物流商品';
        } else if (addressType == 'merchant') {
            typeCodeName = '到店商品';
        }
    } else if (productTypeCode == 'service') {
        typeCodeName = '到店商品';
    } else if (productTypeCode == 'estate') {
        typeCodeName = '定金商品'
    }
    return typeCodeName;
};

//商品玩法名字（活动）
exports.getEventTypeCodeName = function (eventTypeCode) {
    var typeCodeName = "";
    if (eventTypeCode == 'original') {
        typeCodeName = '原价商品';
    } else if (eventTypeCode == 'universalRebate') {
        typeCodeName = '全民赚佣';
    } else if (eventTypeCode == 'inreward') {
        typeCodeName = '名片商城';
    }
    return typeCodeName;
};

//只能用于货源
exports.getProductTypeCodeName = function (typeCode) {
    var typeCodeName = "";
    if (typeCode == 'virtual') {
        typeCodeName = '虚拟商品';
    } else if (typeCode == 'deposit') {
        typeCodeName = '定金';
    } else if (typeCode == 'logistics') {
        typeCodeName = '物流商品';
    } else if (typeCode == 'service') {
        typeCodeName = '到店商品';
    } else if (typeCode == 'fresh') {
        typeCodeName = '生鲜商品';
    } else if (typeCode === 'estate') {
        typeCodeName = '定金商品'
    }
    return typeCodeName;
};

//两个时间戳相差几天(pTime2 > pTime1) 单位：时间戳（毫秒）
exports.getDifferentTimeDay = function (pTime1, pTime2) {
    //获取0时0分0秒
    var time1 = new Date(new Date(pTime1).toLocaleDateString()).getTime();
    var time2 = new Date(new Date(pTime2).toLocaleDateString()).getTime();
    var difDays = (time2 - time1) / 1000 / 24 / 60 / 60;
    return difDays;
};

//物流计费
exports.logisticsCharging = function (logistics, provinceCode, buyNum, sku) {
    var price = 0;
    var logistic = false;
    var provinceName = null;
    var decribe = '';
    var num = buyNum ? buyNum : 0;
    if (logistics && provinceCode) {
        //付费的
        var payAreaList = logistics.chargerDetailList;
        if (payAreaList) {
            for (var i = 0; i < payAreaList.length; i++) {
                var item = payAreaList[i];
                if (item.provinceCode && item.provinceCode == provinceCode) {
                    provinceName = item.provinceName;
                    if (item.areaType) {
                        if (item.areaType == 1) { //包邮
                            price = 0;
                            logistic = true;
                        } else if (item.areaType == 2) {//付费
                            logistic = true;
                            price = item.basicPrice;
                            if (logistics.chargeType && logistics.chargeType == 1) {
                                var weight = 1;
                                if (sku && sku.weight) {
                                    weight = sku.weight;
                                    if (item.increasePrice && item.increaseNum && item.proBasicNum && weight * num > item.proBasicNum) {
                                        var increasePrice = Math.ceil((weight * num - item.proBasicNum) / item.increaseNum) * item.increasePrice;
                                        price = price + increasePrice;
                                    }
                                    //满件包邮
                                    //判断是否是满件包邮
                                    if (item.freePostageNum > 0) {
                                        if (num * weight >= item.freePostageNum) {
                                            price = 0;
                                            decribe = '满' + g2kg(item.freePostageNum, true) + '公斤包邮'
                                        } else {
                                            if(decribe){
                                                decribe = '满' + g2kg(item.freePostageNum, true) + '公斤包邮,不满' + decribe;
                                            }else{
                                                decribe = '满' + g2kg(item.freePostageNum, true) + '公斤包邮';
                                            }
                                        }
                                    }
                                } else {
                                    //数据出错，不支持购买
                                    logistic = false;
                                }

                                if (provinceName && item.proBasicNum && item.basicPrice && item.increaseNum && item.increasePrice && sku.weight) {
                                    decribe = "(单件商品重" + g2kg(sku.weight, true) + "kg，配送到" + provinceName + "在" + g2kg(item.proBasicNum, true) + "kg内" + fen2yuan(item.basicPrice, true) + "元" + "每增" + g2kg(item.increaseNum, true) + "kg增加" + fen2yuan(item.increasePrice, true) + "元)";
                                }

                            } else if (logistics.chargeType && logistics.chargeType == 2) {

                                if (item.increasePrice && item.increaseNum && item.proBasicNum && num > item.proBasicNum) {
                                    var increasePrice = Math.ceil((num - item.proBasicNum) / item.increaseNum) * item.increasePrice;
                                    price = price + increasePrice;
                                }

                                if (provinceName && item.proBasicNum && item.basicPrice) {
                                    if (item.increasePrice && item.increaseNum) {
                                        decribe = "(商品配送到" + provinceName + "运费在" + item.proBasicNum + "件内" + fen2yuan(item.basicPrice, true) + "元";
                                        if (item.freePostageNum) {
                                            if (item.increaseNum + item.proBasicNum < item.freePostageNum) {
                                                decribe = ',不满' + decribe;
                                                decribe += "，每增加" + item.increaseNum + "件增加" + fen2yuan(item.increasePrice, true) + "元)";
                                            }else {
                                                if (item.increaseNum == 1) {
                                                    decribe += ")";
                                                }else {
                                                    decribe += "，超过" + item.proBasicNum + "件增加" + fen2yuan(item.increasePrice, true) + "元)";
                                                }
                                            }
                                        }else {
                                            decribe += "，每增加" + item.increaseNum + "件增加" + fen2yuan(item.increasePrice, true) + "元)";
                                        }
                                    }else {
                                        decribe = "(商品配送到" + provinceName + "运费" + fen2yuan(item.basicPrice, true) + "元)";
                                    }
                                }

                                //满件包邮
                                //判断是否是满件包邮
                                if (item.freePostageNum > 0) {
                                    if (num >= item.freePostageNum) {
                                        price = 0;
                                        decribe = '满' + item.freePostageNum + '件包邮'
                                    } else {
                                        if(decribe){
                                            decribe = '满' + item.freePostageNum + '件包邮' + decribe;
                                        }else{
                                            decribe = '满' + item.freePostageNum + '件包邮';
                                        }
                                    }
                                }


                            }

                        } else if (item.areaType == 3) {//不支持配送
                            logistic = false;
                            price = 0;
                        }
                    }


                    break;
                }
            }
        }
    }
    return { price: price, logistic: logistic, provinceName: provinceName, decribe: decribe };
};

//购物车物流计费
exports.logisticsCartCharging = function (logistics, num, sku) {
    var price = 0;
    var logistic = false;
    var provinceName = null;
    if (logistics && num) {
        //付费的
        provinceName = logistics.provinceName;
        if (logistics.areaType) {
            if (logistics.areaType == 1) { //包邮
                price = 0;
                logistic = true;
            } else if (logistics.areaType == 2) {//付费
                logistic = true;
                price = logistics.basicPrice;
                var temple = logistics.logisticsTemple;
                if (temple && temple.chargeType && temple.chargeType == 1) {
                    var weight = 1;
                    if (sku && sku.weight) {
                        weight = sku.weight;
                        //判断是否是满件包邮
                        if (logistics.freePostageNum && logistics.freePostageNum > 0 && num * weight >= logistics.freePostageNum) {
                            logistic = true;
                            price = 0;
                        }else if (logistics.increasePrice && logistics.increaseNum && logistics.proBasicNum && weight * num > logistics.proBasicNum) {
                            let increasePrice = Math.ceil((weight * num - logistics.proBasicNum) / logistics.increaseNum) * logistics.increasePrice;
                            price = price + increasePrice;
                        }
                    } else {
                        //数据出错，不支持购买
                        logistic = false;
                    }
                } else if (temple && temple.chargeType && temple.chargeType == 2) {
                    //判断是否是满件包邮
                    if (logistics.freePostageNum && logistics.freePostageNum > 0 && num >= logistics.freePostageNum) {
                        logistic = true;
                        price = 0;
                    } else { //如果不是满件包邮则按原来的计算
                        if (logistics.increasePrice && logistics.increaseNum && logistics.proBasicNum && num > logistics.proBasicNum) {
                            let increasePrice = Math.ceil((num - logistics.proBasicNum) / logistics.increaseNum) * logistics.increasePrice;
                            price = price + increasePrice;
                        }
                    }
                }
            } else if (logistics.areaType == 3) {//不支持配送
                logistic = false;
                price = 0;
            }
        }
    }
    return { price: price, logistic: logistic, provinceName: provinceName };
};

//获取客服接口ID
exports.getCustomerMessage = function (data) {
    let learnData = data;
    api.HuanXinImUserGetCSID((status, resultCode, message, data) => {
        if (data && data.newId) {
            api.HuanXinImUserInfo(data.newId, (status, resultCode, message, data) => {
                if (data){
                    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "IMSingleChatPage", options: { data: data, learnData: learnData, kfName: IndustryConstant.Customer_NAME } });
                }
            });
        }
    });
};

//是否包含表情符
exports.isEmojiCharacter = function (substring) {
    for (var i = 0; i < substring.length; i++) {
        var hs = substring.charCodeAt(i);
        if (0xd800 <= hs && hs <= 0xdbff) {
            if (substring.length > i + 1) {
                var ls = substring.charCodeAt(i + 1);
                var uc = ((hs - 0xd800) * 0x400) + (ls - 0xdc00) + 0x10000;
                if (0x1d000 <= uc && uc <= 0x1f77f) {
                    return true;
                }
            }
        } else if (substring.length > i + 1) {
            var ls = substring.charCodeAt(i + 1);
            if (ls == 0x20e3) {
                return true;
            }
        } else {
            if (0x2100 <= hs && hs <= 0x27ff) {
                return true;
            } else if (0x2B05 <= hs && hs <= 0x2b07) {
                return true;
            } else if (0x2934 <= hs && hs <= 0x2935) {
                return true;
            } else if (0x3297 <= hs && hs <= 0x3299) {
                return true;
            } else if (hs == 0xa9 || hs == 0xae || hs == 0x303d || hs == 0x3030
                || hs == 0x2b55 || hs == 0x2b1c || hs == 0x2b1b
                || hs == 0x2b50) {
                return true;
            }
        }
    }
    return false;
}

exports.emojiStringArrayFrom = function (str) {
    // console.warn('length:'+str.length);
    var index = 0;
    var array = [];
    for (var i = 0; i < str.length; i++) {
        if (index >= str.length) {
            break;
        }
        var strWord = '';
        if (str.codePointAt(index) > 0xFFFF) {
            //两个字节字符
            strWord = str.slice(index, index + 2);
            index += 2;
        } else {
            strWord = str.slice(index, index + 1);
            index++;
        }
        array.push(strWord);
    }
    return array;

}

//切割带表情符的字符串 es6 支持Array.from (不能在TextInput里面进行实时切割)
exports.truncatedString = function (str, num) {
    // return Array.from(str).slice(0, num).join('');
    var index = 0;
    var wordIndex = 0;
    var emojiString = '';
    if (str) {
        for (var i = 0; i < str.length; i++) {
            if (wordIndex + 1 > num) {
                break;
            }
            var strWord = '';
            // console.warn(str.codePointAt(index).toString(16));
            if (str.codePointAt(index) > 0xFFFF) {
                //两个字节字符
                strWord = str.slice(index, index + 2);
                index += 2;
            } else {
                strWord = str.slice(index, index + 1);
                index++;
            }
            emojiString += strWord;
            wordIndex++;
        }
    }
    return emojiString;
}

//名片状态判断
exports.clerkStatus = function (data) {
    var accept = true;
    var discript = "";
    if (!data) {
        accept = false;
        discript = "名片数据错误";
        return { accept: accept, discript: discript };
    } else {
        if (data.merchantCode && data.merchantCode == "temporary") {
            accept = false;
            discript = "临时名片";
            return { accept: accept, discript: discript };
        }
        if (data.merchantStatus != undefined && data.merchantStatus != null) {
            if (data.merchantStatus == -1) {
                accept = false;
                discript = "名片所属企业待支付";
                return { accept: accept, discript: discript };
            } else if (data.merchantStatus == 0) {
                accept = false;
                discript = "名片所属企业已失效";
                return { accept: accept, discript: discript };
            } else if (data.merchantStatus == 2) {
                accept = false;
                discript = "名片所属企业审核中";
                return { accept: accept, discript: discript };
            } else if (data.merchantStatus == 3) {
                accept = false;
                discript = "名片所属企业已过期";
                return { accept: accept, discript: discript };
            } else if (data.merchantStatus == 4) {
                accept = false;
                discript = "名片所属企业被拒绝";
                return { accept: accept, discript: discript };
            }
        }

        if (data.status != undefined && data.status != null) {
            if (data.status == 0) {
                accept = false;
                discript = "名片已失效";
                return { accept: accept, discript: discript };
            } else if (data.status == 2) {
                accept = false;
                discript = "名片待审核";
                return { accept: accept, discript: discript };
            }
        }
    }
    return { accept: accept, discript: discript };
}

//名片跳转
var onPressMerchantCardDetails = function (data) {
    global_currentIsShowRelateMerchant = false
    if (data) {
        let bIsDefaultCard = false
        if (data.styleType && data.styleType == "default") {
            bIsDefaultCard = true
        } else if (data.styleType && data.styleType == "business") {
            let parmas = {merchantCode: data.merchantCode, data: data, keyRouter: 'IMMerchantClerksManager'}
            if (Platform.OS === 'ios' && data.isSecondPage) {
                // DeviceEventEmitter.emit('keyInIMMerchantClerks', parmas)
            }
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'WorkCard', options: parmas });
        } else if (data.styleType && data.styleType == "video") {
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'MediaCard', options: { data: data } });
        } else if (data.styleType && data.styleType == "festival") {
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'GreetingCard', options: { data: data } });
        } else if (data.styleType && data.styleType == "placard") {
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'PosterCard', options: { data: data } });
        } else {
            bIsDefaultCard = true
        }
        //默认跳workCard
        if (bIsDefaultCard) {
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'WorkCard', options: {merchantCode:data.merchantCode,data: data } });
        }
    }
}
exports.onPressMerchantCardDetails = onPressMerchantCardDetails;

//json解析
const jsonParse = function (data) {
    let d = '';
    if (data) {
        try {
            d = JSON.parse(data)
        } catch (e) {

        }
    }
    return d
}
exports.jsonParse = jsonParse
//json

exports.jsonStringify = function (data) {
    let d = '';
    if (data) {
        try {
            d = JSON.stringify(data)
        } catch (e) {

        }
    }
    return d
}

exports.maxMerchantNameLength = 20;

// 结束时间距离现在还有 XXX 结束 单位时间戳，毫秒
exports.getEndTimeSrt = function (endTime, nowTime, preName = '') {
    if (!nowTime) {
        nowTime = new Date().getTime();
    }
    var strEndTime = "";

    var days = 0;
    var hours = 0;
    var minutes = 0;
    var seconds = 0;

    if (endTime) {
        if (nowTime < endTime) {
            days = Math.floor((endTime - nowTime) / (24 * 3600 * 1000));

            //计算出小时数
            var leave1 = (endTime - nowTime) % (24 * 3600 * 1000);//计算天数后剩余的毫秒数
            hours = Math.floor(leave1 / (3600 * 1000));
            //计算相差分钟数
            var leave2 = leave1 % (3600 * 1000);        //计算小时数后剩余的毫秒数
            minutes = Math.floor(leave2 / (60 * 1000));
            //计算相差秒数
            var leave3 = leave2 % (60 * 1000);      //计算分钟数后剩余的毫秒数
            seconds = Math.floor(leave3 / 1000);
            var dayStr = days > 0 ? days + '天 ' : '';
            var hourStr = hours < 10 ? '0' + hours : hours;
            var minStr = minutes < 10 ? '0' + minutes : minutes;
            var secStr = seconds < 10 ? '0' + seconds : seconds;
            if (seconds == 60) {
                minutes += 1;
                seconds = 0;
            }
            if (minutes == 60) {
                hours += 1;
                minutes = 0;
            }
            if (hours == 24) {
                days += 1;
                hours = 0;
            }

            if (days > 365) {
                strEndTime = '长期有效';
            } else {
                strEndTime = dayStr + hourStr + " : " + minStr + " : " + secStr;
            }
        } else {
            strEndTime = preName + '已结束';
        }
    }
    return { strEndTime: strEndTime, day: days, hour: hours, minute: minutes, second: seconds };

}

//获取X日0点时间戳
exports.getNextDateTime = function (dateDiffValue) {
    let day3 = new Date();
    let today = new Date(day3.getFullYear(), day3.getMonth(), day3.getDate())
    let finalDate = new Date(today)
    finalDate.setDate(today.getDate() + dateDiffValue);
    return finalDate.getTime();
}

// 获取当月的月初的时间戳
exports.getTimeByCurrentDay = function() {
    let curDay = new Date()
    let curYear = curDay.getFullYear()
    let curMonth = curDay.getMonth() + 1
    let time =  new Date( `${curYear}/${curMonth}/01 00:00:00`)
    return time.getTime()
}
//广告跳转
exports.adsJumpPage = function (data) {
    try {
        if (data && data.pageUrl) {
            if (data.pageType == "app") {
                var d = api.d.user;
                if (data.pageUrl == "sourcePlaza") {
                    if (d) {
                        jumpProductPlazaPage();
                    } else {
                        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "Login" });
                    }
                } else if (data.pageUrl == "channelUpgrade") {
                    if (d) {
                        if (MerchantTypePermission.merchantCanUpgrade()) {
                            merchantUpgradePage();
                        }else {
                            Toast.show('当前角色不能升级', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                        }
                    } else {
                        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "Login" });
                    }
                } else if (data.pageUrl == "learningGarden") {
                    if(d){
                        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "MineLearningGarden" });
                    }else{
                        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "Login" });
                    }
                } else if (data.pageUrl == 'merchant') {
                    if (data.pageParam) {
                        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "GuideRealEstate", options: { code: data.pageParam } });
                    }
                } else if (data.pageUrl == 'productRecommend') {
                    if (data.pageParam) {
                        DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "Recommend", options: { typeCode: 'recommend', recommendData: data.pageParam } });
                    }
                } else if (data.pageUrl == "productDetail") {
                    if (data.pageParam) {
                        var obj = JSON.parse(data.pageParam);
                        var eventCode = obj.eventCode;
                        if (eventCode) {
                            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "MerchantProduct", options: { eventCode: eventCode } });
                        }
                    }
                } else if (data.pageUrl == "recommendMerchant") {
                    //跳到标杆企业
                    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "RecommendMerchant"});

                } else if (data.pageUrl == "specialOfferEvent") {
                    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "SpecialOfferEventPage"});
                }
            } else if (data.pageType == "web") {
                let params = JSON.parse(data.pageParam);
                let img = '';
                let h5Url = '';
                let wxUrl = '';
                if(params){
                    img = params.img;
                    h5Url = params.h5Url;
                    wxUrl = params.wxUrl;
                }

                DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "Html5Advert", options: { img:img,h5Url:h5Url,wxUrl:wxUrl, content: { title: data.title, url: data.pageUrl } } });
            }
        }
    } catch (e) {

    }

}

exports.titlePayRecord = function (data) {
    let title = '';
    if (data) {
        try {
            if (data.type == 'type_refund') {
                let type = data.relationType;
                if (type == 'relation_type_customer_order') {
                    title = '订单退款';
                } else if (type == "relation_type_merchant_pay") {
                    title = '入驻续费退款';
                } else if (type == 'relation_type_gift') {
                    title = '打赏退款';
                } else if (type == 'relation_type_pay_user') {
                    title = '个人代理';
                }
            } else if (data.type == 'type_income') {
                let type = data.relationType;
                if (type == 'relation_type_customer_order') {
                    title = '订单收益';
                } else if (type == "relation_type_merchant_pay") {
                    title = '入驻续费收益';
                } else if (type == 'relation_type_gift') {
                    title = '打赏收益';
                } else if (type == 'relation_type_merchant_service') {
                    title = '增值服务';
                } else if (type == 'relation_type_member_balance_refund') {
                    title = '预充值退款';
                } else if (type == 'relation_type_pay_user') {
                    title = '个人代理';
                }
            } else if (data.type == 'type_pay') {
                let type = data.relationType;
                if (type == 'relation_type_customer_order') {
                    title = '订单购买';
                } else if (type == "relation_type_merchant_pay") {
                    title = '入驻续费支付';
                } else if (type == 'relation_type_gift') {
                    title = '打赏消费';
                } else if (type == 'relation_type_token_recharge') {
                    title = '会员充值';
                } else if (type == 'relation_type_pay_user') {
                    title = '个人代理';
                }
            }
        } catch (e) {

        }
    }
    return title
}

exports.locationArea = (func, lat, lng) => {
    if (lat && lng) {
        try {
            let url = "https://apis.map.qq.com/ws/place/v1/search?key=5U4BZ-HWQAP-LATDH-VQBRP-3XGSV-WVF6C" + "&boundary=nearby(" + lat + "," + lng + "," + 6000 + ")&orderby=_distance";
            return new Promise((resolve, reject) => {
                fetch(url).then((response) => response.json())
                    .then((responseData) => {
                        if (responseData && responseData.status == 0) {
                            let data = responseData.data;
                            if (data && data.length > 0) {
                                func(data[0]);
                            }
                        }
                    })
                    .catch((error) => {
                        reject(error);
                    })
                    .done();
            });
        } catch (e) {

        }

    }
}

/**
 * 一进来就定位
 */
exports.locationPCArea = (func) => {
    if (api.d.lat && api.d.lng) {
        try {
            let url = "https://apis.map.qq.com/ws/place/v1/search?key=5U4BZ-HWQAP-LATDH-VQBRP-3XGSV-WVF6C" + "&boundary=nearby(" + api.d.lat + "," + api.d.lng + "," + 6000 + ")&orderby=_distance";
            return new Promise((resolve, reject) => {
                fetch(url).then((response) => response.json())
                    .then((responseData) => {
                        if (responseData && responseData.status == 0) {
                            let data = responseData.data;
                            if (data && data.length > 0) {
                                func(data[0]);
                            }
                        }
                    })
                    .catch((error) => {
                        reject(error);
                    })
                    .done();
            });
        } catch (e) {

        }

    }
}

/**
 * 腾讯地图返回数据
 * @param data
 * @returns {{}}
 */
exports.addressSortOut = function (data) {
    let d = {};
    try{
        if (data) {
            let info = data.ad_info;
            let location = data.location;
            let address = data.address;
            let pCityArea = '';

            let provinceName = '';
            let cityName = '';
            let areaName = '';
            let areaCode =  '';
            if(info){
                provinceName = info.province;
                cityName = info.city;
                areaName = info.district;
                areaCode = info.adcode + '';
            }else{
                provinceName = data.province;
                cityName = data.city;
                areaName = data.district;
                areaCode = data.adcode + '';
            }
            if (areaCode) {
                if (provinceName && cityName && areaName) {
                    if (provinceName == cityName) {
                        pCityArea = cityName + areaName;
                    } else {
                        pCityArea = provinceName + cityName + areaName;
                    }
                } else if (!cityName) {
                    pCityArea = provinceName;
                } else if (!areaName) {
                    if (provinceName == cityName) {
                        pCityArea = cityName
                    } else {
                        pCityArea = provinceName + cityName;
                    }
                }
                let provinceCode = areaCode;
                let cityCode = areaCode;
                if (areaCode && areaCode.length == 6) {
                    provinceCode = areaCode.substring(0, 2) + '0000';
                    cityCode = areaCode.substring(0, 4) + '00';
                }
                if (address && address.indexOf(pCityArea) == 0) {
                    address = address.substring(pCityArea.length, address.length);
                }
                d.XXAddress = address;
                d.PCityArea = pCityArea;
                d.provinceName = provinceName;
                d.provinceCode = provinceCode;
                d.cityName = cityName;
                d.cityCode = cityCode;
                d.areaName = areaName;
                d.areaCode = areaCode;
                d.lat = location && location.lat ? location.lat : 0;
                d.lng = location && location.lng ? location.lng : 0;
            }
        }
    }catch (e) {

    }

    return d;
}


exports.txMapCheck = function (data, txData) {
    let d = {};
    try{
        if (data && txData) {
            if (txData.areaCode && data[txData.areaCode] && data[txData.areaCode].value) {
                d.areaName = data[txData.areaCode].label;
                d.areaCode = data[txData.areaCode].value;
            }
            if (txData.cityCode && data[txData.cityCode] && data[txData.cityCode].value) {
                d.cityName = data[txData.cityCode].label;
                d.cityCode = data[txData.cityCode].value;
            }
            if (txData.provinceCode && data[txData.provinceCode] && data[txData.provinceCode].value) {
                d.provinceName = data[txData.provinceCode].label;
                d.provinceCode = data[txData.provinceCode].value;
            }
            if (d.areaCode && d.cityCode && d.provinceCode) {
                d.XXAddress = txData.XXAddress;
                if (d.provinceName && d.cityName && d.areaName) {
                    d.PCityArea = d.provinceName + d.cityName + d.areaName;
                } else if (!d.cityName) {
                    d.PCityArea = d.provinceName;
                } else if (!d.areaName) {
                    d.PCityArea = d.provinceName + d.cityName;
                }
            }
        }
    }catch (e) {

    }
    return d;

}

/**
 * 城市地区整理
 * @param data
 * @returns {{}}
 */
exports.addressProvinceCityArea = function (callback) {
    api.citylistChildren((status, resultCode, message, data) => {
        let d = {};
        let td = {};
        try{
            if (data) {
                let provinceArr = [];
                let cityArr = [];
                let areaArr = [];
                for (let i = 0; i < data.length; i++) {

                    let addData = data[i];

                    if (addData.code.length == 5) {
                        let provinceData = {};
                        provinceData.children = [];
                        provinceData.label = addData.name;
                        provinceData.value = addData.code;
                        provinceArr.push(provinceData);
                        if (addData.txCode) {
                            td[addData.txCode] = provinceData;
                        }
                    }

                    if (addData.code.length == 8) {
                        let cityData = {};
                        cityData.children = [];
                        cityData.label = addData.name;
                        cityData.value = addData.code;
                        cityData.pcodeStr = addData.pcodeStr;
                        cityArr.push(cityData);
                        if (addData.txCode) {
                            td[addData.txCode] = cityData;
                        }
                    }

                    if (addData.code.length == 11) {
                        let areaData = {};
                        areaData.label = addData.name;
                        areaData.value = addData.code;
                        areaData.cityCode = addData.cityCode;
                        areaData.pcodeStr = addData.pcodeStr;
                        areaArr.push(areaData);
                        if (addData.txCode) {
                            td[addData.txCode] = areaData;
                        }
                    }

                }
                let cityAreaArr = [];
                for (let j = 0; j < cityArr.length; j++) {
                    let cityData = cityArr[j];
                    for (let k = 0; k < areaArr.length; k++) {
                        let areaData = areaArr[k];
                        if (cityData.value == areaData.pcodeStr) {
                            cityData.children.push(areaData);
                        }
                    }
                    cityAreaArr.push(cityData);
                }

                let addressArr = [];
                for (let i = 0; i < provinceArr.length; i++) {
                    let provinceData = provinceArr[i];
                    for (let j = 0; j < cityAreaArr.length; j++) {
                        let cityAreaData = cityAreaArr[j];
                        if (provinceData.value == cityAreaData.pcodeStr) {
                            provinceData.children.push(cityAreaData);
                        }
                    }
                    addressArr.push(provinceData);
                }
                // d = addressArr;
                //let xd = {};
                d['shipAddress'] = addressArr;
                d['txMapAddress'] = td;
                api.save('shippingAddress01', d, (error) => {
                });
                if (callback) {
                    callback(d);
                }
                // api.save('shippingAddressTxMap',td,(error)=>{
                // });
            }
        }catch (e) {

        }
    });
}

// 将数组等比的拆分
exports.splitArray = function (array, subGroupLength) {
    let index = 0;
    let newArray = [];
    while (index < array.length) {
        newArray.push(array.slice(index, index += subGroupLength));
    }
    return newArray;
}
// 数组拆分前8后其他
exports.arrayFront = function (array, subNum) {
    let frontArray = array.slice(0, subNum)
    let afterArray = array.slice(subNum, array.length)
    let newArray = []
    newArray.push(frontArray)
    newArray.push(afterArray)
    return newArray
}

exports.isName = function (name) {
    //判断是否全是空格
    if (name.trim().length === 0) {
        return false;
    } else {
        return true;
    }
    return true;
    // const reg = /^[\u4E00-\u9FA5\uf900-\ufa2d·s]{2,20}$/;
    // if (name && (reg.test(name))) {
    //     return true;
    // } else {
    //     return false;
    // }
}

exports.isPhone = function (value, textMob) {
    //手机
    const reg = /(^1[3|4|5|6|7|8|9]\d{9}$)|(^09\d{8}$)/;
    if (value && (reg.test(value) && value.length === 11)) {
        return true;
    } else {
        //座机
        var isMob=/^([0-9]{3,4}-)?[0-9]{7,8}$/;
        if (textMob && isMob.test(value) && value.length <= 12) {
            return true;
        }
        return false;
    }
}

//去掉手机空格
exports.removeEmpty = function (phone) {
    let p = phone;
    if (phone) {
        p = phone.replace(/\s+/g, "");
    }
    return p;
}

/**
 * 判断货源状态
 * @status -1：删除  0：无效  1： 上架 2：下架 3：过期 4:强制下架
 */
exports.getSourProductStatusString = function (status) {
    let statusString = '状态正常'
    switch (status) {
        case -1:
            statusString = '该货源已删除'
            break
        case 0:
            statusString = '该货源无效'
            break
        case 1:
            statusString = '该货源已上架'
            break
        case 2:
            statusString = '该货源已下架'
            break
        case 3:
            statusString = '该货源已过期'
            break
        case 4:
            statusString = '该货源已被强制下架'
            break
        default:
            break
    }
    return statusString;
}

exports.getMerchantInfoHeadimg = function (merchantData) {
    if (merchantData) {
        if (merchantData.headimg) {
            return merchantData.headimg;
        }else if (merchantData.bgUrls && merchantData.bgUrls[0]) {
            return merchantData.bgUrls[0];
        }
    }

    return "";
}

//  判断是否进入的是房地产相关页面 - 取消企业的判断，仅有商品（活动）
var judgeIsEstate = function(typeCode) {
    let tempString = 'MerchantProduct'
    if (typeCode && typeCode === 'estate') {
        tempString = 'RealEstateGoodDetail'
    }
    return tempString
}

exports.judgeIsEstate = judgeIsEstate;

exports.diaplayTime = function (dateTimeStamp) {
    var result = "";
    var minute = 1000 * 60;
    var hour = minute * 60;
    var day = hour * 24;
    var halfamonth = day * 15;
    var month = day * 30;
    var now = new Date().getTime();//有些特殊 不能使用 new Date()
    var diffValue = now - dateTimeStamp;

    if (diffValue < 0) {
        return "";
    }

    var monthC = diffValue / month;
    var weekC = diffValue / (7 * day);
    var dayC = diffValue / day;
    var hourC = diffValue / hour;
    var minC = diffValue / minute;
    if (monthC >= 1) {
        result = "" + parseInt(monthC) + "月前";
    }
    else if (weekC >= 1) {
        result = "" + parseInt(weekC) + "周前";
    }
    else if (dayC >= 1) {
        result = "" + parseInt(dayC) + "天前";
    }
    else if (hourC >= 1) {
        result = "" + parseInt(hourC) + "小时前";
    }
    else if (minC >= 1) {
        result = "" + parseInt(minC) + "分钟前";
    } else
        result = "刚刚";
    return result;
}
exports.leaveGroupManager = (groupId) => {
    if (groupId && groupId != "" && groupId != null && groupId != undefined) {
        // 退出群聊
        if(Platform.OS === "ios"){
            MessageModules.leaveGroupManager(groupId)
                .then(events =>{
                    if (events == 'successful') {
                        // 退出成功，删除会话列表
                        MessageModules.DeleteTheSession(groupId)
                            .then(events =>{
                                if (events == 'successful') {
                                    DeviceEventEmitter.emit('GroupCreatedSuccessfully',null);
                                }
                            }).catch(error=>{
                        });
                        // Toast.show('已退出该企业群', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                }).catch(error=>{
                // Toast.show('退出失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            });
        }else{
            OpenNativeModule.imLeaveGroup(groupId,events=>{
                if (events == 'successful') {
                    // 退出成功，删除会话列表
                    OpenNativeModule.imDeleteConversation(groupId,events => {
                        if (events == 'successful') {
                            DeviceEventEmitter.emit('GroupCreatedSuccessfully',null)
                        }
                    }, err => {
                        if (err == 'fail') {
                        }
                    })
                    // Toast.show('已退出该企业群', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            },erro=>{
                // Toast.show('退出失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            });
        }
    }
}

/*
* 获取分享的随机数: 随机数是1 -8 位的随机数，不是固定8位
* */
exports.getBatchShare = ({userId}) => {
    let startTimestamp = new Date().getTime() // 时间戳
    let randomNum = Math.floor(Math.random() * 100000000) // 随机数 -
    let batchShare = `app_${userId}_${startTimestamp}_${randomNum}`
    return batchShare
}

const MERCHANT_STATUS_NOT = MerchantTypeConstant.MERCHANT_STATUS_NOT;
const MERCHANT_STATUS_PSAA = MerchantTypeConstant.MERCHANT_STATUS_PSAA;
const MERCHANT_STATUS_AUDIT = MerchantTypeConstant.MERCHANT_STATUS_AUDIT;
const MERCHANT_STATUS_PASTDUE = MerchantTypeConstant.MERCHANT_STATUS_PASTDUE;
const MERCHANT_STATUS_FAIL = MerchantTypeConstant.MERCHANT_STATUS_FAIL;
const MERCHANT_STATUS_LOGOUT = MerchantTypeConstant.MERCHANT_STATUS_LOGOUT;

const merchantTypeBuyPage = function (options) {
    let user = api.d.user
    if (user) {
        if (user.myBuy365) {
            DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "MerchantTypeBuy", options: options});
        }else {
            Toast.show('当前无法购买智能名片', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        }
    }
}
exports.merchantTypeBuyPage = merchantTypeBuyPage;

const merchantCheckInPage = function () {
    // 判断是否跳转线下支付
    let user = api.d.user
    if (user && user.stepInfo && user.stepInfo.status !== 1) {
        if (user.stepInfo.stepType == CheckinConstant.stepOfflineOnce || user.stepInfo.stepType == CheckinConstant.stepDeposit) {
            Toast.show('您有未支付的线下支付订单', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "CorporateAccountInformation"});
            return
        } else if (user.stepInfo.stepType == CheckinConstant.stepOnlineMore || user.stepInfo.stepType == CheckinConstant.stepOnlineOnce) {
            Toast.show('您有未完成的线上支付订单', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: "PaymentStepInfo",
                options: {
                    payCompleteFunc: (merchantType) => {
                        if (merchantType !== CheckinConstant.personal365) {
                            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "CheckinPictureExample"});
                        }
                    }
                }
            });
            return
        }
    }
    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "MerchantCheckinSelect"});
}
exports.merchantCheckInPage = merchantCheckInPage;

const jumpProductPlazaPage = function () {
    if (api.d.user) {
        if (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA) {
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "GroupCommanderSourcePlaza"});
        }else if (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_AUDIT || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_FAIL) {
            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "MineMerchantManage"});
        }else{
            merchantCheckInPage()
        }
    }
}
exports.jumpProductPlazaPage = jumpProductPlazaPage;

const merchantUpgradePage = function (params) {
    let optionsParams = params ? params : null;
    if (optionsParams) {
        optionsParams.isDefUpgrade = true;
    }else {
        optionsParams = {isDefUpgrade:true};
    }
    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "MerchantUpgradeRenew", options:optionsParams});
}
exports.merchantUpgradePage = merchantUpgradePage;

exports.merchantRenewPage = (params) => {
    let optionsParams = params ? params : null;
    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "MerchantUpgradeRenew", options:optionsParams});
}

const UltimateStringName = '品牌旗舰店';
exports.UltimateStringName = UltimateStringName;

exports.getFileUrls = (json, fileUrls) => {
    let imgUrls = []
    if (fileUrls) {
        imgUrls = fileUrls
    }
    if (json) {
        let jsonDataArr = jsonParse(json)
        if (jsonDataArr && jsonDataArr.length > 0) {
            for (var i = 0; i < jsonDataArr.length; i++) {
                if (jsonDataArr[i].type == 'image' && isImage(jsonDataArr[i].value)) {
                    imgUrls.push(jsonDataArr[i].value)
                } else if (jsonDataArr[i].type == 'video' || (jsonDataArr[i].type == 'image' && isVideo(jsonDataArr[i].value))) {
                    imgUrls.push(jsonDataArr[i].image)
                } else if (jsonDataArr[i].type == 'link') {
                    imgUrls.push(jsonDataArr[i].image)
                } else if (jsonDataArr[i].type == 'web' && jsonDataArr[i].value && jsonDataArr[i].value.value && jsonDataArr[i].value.image) {
                    // web类型是旧数据,3d全景图地址
                    imgUrls.push(jsonDataArr[i].value.image)
                }
            }
        }
    }
    return imgUrls
}
exports.getFileUrlsType = (json) => {
    let jsonDataArr = jsonParse(json)
    let currentArray = []
    if (jsonDataArr && jsonDataArr.length > 0) {
        jsonDataArr.map(item => {
            if (item.type === 'image' && isImage(item.value)) {
                currentArray.push('image')
            }
            else if (item.type === 'video') {
                currentArray.push('video')
            } else if (item.type === 'link' && item.is3D) {
                currentArray.push('link')
            }
        })
    }
    return currentArray[0]
}

/**
 * 判断如果是ios就返回展示的商品类别
 * */
exports.judgeProductType = () => {
    let typeCodes = ['original']
    if (Platform.OS === "ios") {
        if (api.d.event_hidden == 1) {
            typeCodes = JSON.stringify(["original"]);
        } else {
            typeCodes = JSON.stringify(["original", "universalRebate"]);
        }
    } else {
        typeCodes = JSON.stringify(["original", "universalRebate"]);
    }
    return typeCodes
}

/**
 *  公域流量提示语
 * */
exports.promptForPublicTraffic = (promptType,callback) => {

    api.merchantInfoAuditEvent((status, resultCode, message, data) => {
        let original,product,live,rank,advert,news,staffing,rebate = true;
        let originalData,productData,liveData,rankData,advertData,newsData,staffingData,rebateData = null;
        if (data && data.checkProducts && data.checkProducts.length > 0) {
            // 先检测是否有开放出来
            data.checkProducts.map((item)=>{
                if (item && item.code){
                    if (item.code == 'merchant.order.show.original') {
                        //平台商品展示—精品购物
                        original = false;
                        originalData = item;
                    }else if (item.code == 'merchant.order.show.product') {
                        //货源展示页、货源推荐页展示
                        product = false;
                        productData = item;
                    }else if (item.code == 'merchant.home.live') {
                        //首页、热门直播推荐页面展示
                        live = false;
                        liveData = item;
                    }else if (item.code == 'merchant.home.rank') {
                        //企业排行榜综合排名，企业知名度展示
                        rank = false;
                        rankData = item;
                    }else if (item.code == 'merchant.home.advert') {
                        //企业推广内容可在首页各广告图中展示
                        advert = false;
                        advertData = item;
                    }else if (item.code == 'merchant.home.news') {
                        //企业推广内容可在首页各动态、引流信息中展示
                        news = false;
                        newsData = item;
                    }else if (item.code == 'merchant.staffing') {
                        //企业发布的招聘信息可在首页“企业招聘”查看
                        staffing = false;
                        staffingData = item;
                    }else if (item.code == 'merchant.order.show.rebate') {
                        //上架的全民赚佣商品可在首页的全民赚佣展示页浏览查看
                        rebate = false;
                        rebateData = item;
                    }
                }
            });
        }
        if (data && data.products && data.products.length > 0){
            // 再检测有没有购买公域流量
            data.products.map((item)=>{
                if (item && item.code){
                    if (item.code == 'merchant.order.show.original') {
                        //平台商品展示—精品购物
                        original = true;
                    }else if (item.code == 'merchant.order.show.product') {
                        //货源展示页、货源推荐页展示
                        product = true;
                    }else if (item.code == 'merchant.home.live') {
                        //首页、热门直播推荐页面展示
                        live = true;
                    }else if (item.code == 'merchant.home.rank') {
                        //企业排行榜综合排名，企业知名度展示
                        rank = true;
                    }else if (item.code == 'merchant.home.advert') {
                        //企业推广内容可在首页各广告图中展示
                        advert = true;
                    }else if (item.code == 'merchant.home.news') {
                        //企业推广内容可在首页各动态、引流信息中展示
                        news = true;
                    }else if (item.code == 'merchant.staffing') {
                        //企业发布的招聘信息可在首页“企业招聘”查看
                        staffing = true;
                    }else if (item.code == 'merchant.order.show.rebate') {
                        //上架的全民赚佣商品可在首页的全民赚佣展示页浏览查看
                        rebate = true;
                    }
                }
            });

            // 买了就是true，没买就是false
            if (promptType){
                let showTime = 5000; //显示时间
                let showTop = -120; //显示位置
                let description = null;
                if (!original  && promptType == 'original') {
                    description = originalData && originalData.checkTips ? originalData.checkTips : '';
                }
                if (!product && promptType == 'product') {
                    description = productData && productData.checkTips ? productData.checkTips : '';
                }
                if (!live && promptType == 'live') {
                    description = liveData && liveData.checkTips ? liveData.checkTips : '';
                }
                if (!rank && promptType == 'rank') {
                    description = rankData && rankData.checkTips ? rankData.checkTips : '';
                }
                if (!advert && promptType == 'advert') {
                    description = advertData && advertData.checkTips ? advertData.checkTips : '';
                }
                if (!news && promptType == 'news') {
                    description = newsData && newsData.checkTips ? newsData.checkTips : '';
                }
                if (!staffing && promptType == 'staffing') {
                    description = staffingData && staffingData.checkTips ? staffingData.checkTips : '';
                }
                if (!rebate && promptType == 'rebate') {
                    description = rebateData && rebateData.checkTips ? rebateData.checkTips : '';
                }
                if (description && description != '' && description != undefined) {
                    Toast.show(description, {duration: showTime, position: showTop, textStyle:{fontSize:14,lineHeight:20,textAlign:'left'}});
                    if (callback){
                        callback(false);
                    }
                }
                if (callback){
                    callback(true);
                }
            }
        }
    });
}
/**
 * ios权限检测
 * */
exports.iosPermissionsToDetect = (permissionType,callback,callResult) => {
    let title = '';
    if (permissionType == 'Camera'){
        title = '相机权限没打开';
    } else if (permissionType == 'Audio'){
        title = '麦克风权限没打开';
    }
    if(Camera){
        Camera.checkDeviceAuthorizationStatus()
            .then(access => {
                if(callResult){
                    callResult(access)
                }
                if(!access) {
                    AlertIOS.alert(title, '请在iPhone的“设置-隐私”选项中,允许访问您的相机权限，否则无法使用该功能，开启后关闭并重新打开即可使用该功能', [
                        {
                            text: '取消',
                            onPress:()=>{
                                if (callback){
                                    callback();
                                }
                            }
                        },
                        {
                            text: '前往开启',
                            onPress:()=>{
                                Linking.openURL('app-settings:')
                                    .catch((err) => console.log('error', err));
                            }
                        },
                    ])
                }
            });
    }
}

//适配字体大小
var displayFontSize = function (size) {
    let fontSize = size;
    if(Platform.OS === 'android'){
        const fontSizeScaler = PixelRatio.getFontScale();
        if(fontSizeScaler){
            fontSize = size / fontSizeScaler;
        }
        fontSize = Display.fontDisplay(fontSize);
        // if(api.d.fontDisplay){
        //     fontSize = fontSize / api.d.fontDisplay;
        // }
    }
    return Math.round(fontSize);
}

exports.displayFontSize = displayFontSize;


//适配字体大小
var displayFontSizeLock = function (size) {
    let fontSize = size;
    fontSize = Display.fontDisplay(fontSize);
    return Math.round(fontSize);
}

exports.displayFontSizeLock = displayFontSizeLock;

//生成一个系数
var displayFontSizeH5Ratio = function () {
    let fontSize = 1;
    if(Platform.OS === 'android'){
        const fontSizeScaler = PixelRatio.getFontScale();
        if(fontSizeScaler){
            fontSize = fontSize / fontSizeScaler;
        }
        let currentWidth = constant.WINDOW.width
        if (constant.WINDOW.width > constant.WHEIGHT) {
            currentWidth = constant.WHEIGHT
        }
        fontSize = fontSize * (currentWidth / 375);
    }
    return fontSize;
}


exports.displayFontSizeH5Ratio = displayFontSizeH5Ratio;


exports.dealFontSize = function (style,propsFontSize) {
    try {
        let changeStyle = deepCopy(style);
        let fs = displayFontSize(propsFontSize);
        if(style && Array.isArray(style) === true && Array.prototype.isPrototypeOf(style) === true && isArrayFn(style)){
            let isFontSize = true;
            for(let i = 0; i < style.length; i++){
                let item = style[i];
                if(item && item.constructor == Object){
                    if(item.fontSize){
                        let fontSize = displayFontSize(item.fontSize);
                        changeStyle[i].fontSize = fontSize;
                        isFontSize = false;
                        break;
                    }
                }
            }
            if(isFontSize){
                return null;
            }
            return changeStyle;
        }else{
            return null;
        }
    }catch (e) {

    }
}

exports.dealFontSizeLock = function (style,propsFontSize) {
    try{
        let changeStyle = deepCopy(style);
        let fs = displayFontSizeLock(propsFontSize);
        if(style && Array.isArray(style) === true && Array.prototype.isPrototypeOf(style) === true && isArrayFn(style)){
            let isFontSize = true;
            for(let i = 0; i < style.length; i++){
                let item = style[i];
                if(item && item.constructor == Object){
                    if(item.fontSize){
                        let fontSize = displayFontSizeLock(item.fontSize);
                        changeStyle[i].fontSize = fontSize;
                        isFontSize = false;
                        break;
                    }
                }
            }
            if(isFontSize){
                return null;
            }
            return changeStyle;
        }else{
            return null;
        }
    }catch (e) {
    }
}

function isArrayFn (o) {
    return Object.prototype.toString.call(o) === '[object Array]';
}

function deepCopy(obj) {
    try {
        var result, oClass = getClass(obj);
        if (oClass == "Object") result = {}; //判断传入的如果是对象，继续遍历
        else if (oClass == "Array") result = []; //判断传入的如果是数组，继续遍历
        else return obj; //如果是基本数据类型就直接返回
        for (var i in obj) {
            var copy = obj[i];
            if (getClass(copy) == "Object") result[i] = deepCopy(copy); //递归方法 ，如果对象继续变量obj[i],下一级还是对象，就obj[i][i]
            else if (getClass(copy) == "Array") result[i] = deepCopy(copy); //递归方法 ，如果对象继续数组obj[i],下一级还是数组，就obj[i][i]
            else result[i] = copy; //基本数据类型则赋值给属性
        }

        return result;
    }catch (e) {
    }
}
exports.deepCopy = deepCopy;

function getClass(o) { //判断数据类型
    return Object.prototype.toString.call(o).slice(8, -1);
}

/*
* 订单备忘录拆分备忘和skus
* @Memos: string
* @skus: [[]] -> 二维数组
* */
exports.filterMero = (data) => {
    let Memos = null
    let customerSkus = []

    try {
        const onePack = () => {
            let a = data.split('&')
            Memos = a[a.length - 1]

            let b = a.splice(0, a.length - 1)
            twoPack(b)
        }
        const twoPack = (data) => {
            data.forEach(item => {
                let a = item.split(':')
                customerSkus.push(a)
            })
        }

        onePack()
    } catch (e) {
        console.warn(e)
    }

    return {Memos, customerSkus}
}

/*
* 下单时间是时间戳 当前时间也是时间戳, 返回的autoFinishTime是一个整数
*/
exports.getAutoFinishEndTime = () => {

}

//变暗变亮主方法
function LightenDarkenColor (col, amt) {
    var usePound = false;

    if (col[0] == "#") {
        col = col.slice(1);
        usePound = true;
    }

    var num = parseInt(col, 16);

    var r = (num >> 16) + amt;

    if (r > 255) r = 255;
    else if (r < 0) r = 0;

    var b = ((num >> 8) & 0x00FF) + amt;

    if (b > 255) b = 255;
    else if (b < 0) b = 0;

    var g = (num & 0x0000FF) + amt;

    if (g > 255) g = 255;
    else if (g < 0) g = 0;


    return (usePound ? "#" : "") + String("000000" + (g | (b << 8) | (r << 16)).toString(16)).slice(-6);
}

//16进制颜色转化为RGB颜色
function colorRgb(str) {
    var reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
    var sColor = str.toLowerCase();
    if (sColor && reg.test(sColor)) {
        if (sColor.length === 4) {
            var sColorNew = "#";
            for (var i = 1; i < 4; i += 1) {
                sColorNew += sColor.slice(i, i + 1).concat(sColor.slice(i, i + 1));
            }
            sColor = sColorNew;
        }
        //处理六位的颜色值
        var sColorChange = [];
        for (var i = 1; i < 7; i += 2) {
            sColorChange.push(parseInt("0x" + sColor.slice(i, i + 2)));
        }
        return "rgb(" + sColorChange.join(",") + ")";
    } else {
        return sColor;
    }
}

//判断是否为亮色
exports.getContrastYIQ = (hexcolor) => {
    var colorrgb = colorRgb(hexcolor);
    var colors = colorrgb.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
    var red = colors[1];
    var green = colors[2];
    var blue = colors[3];
    let aa = red * 0.299 + green * 0.578 + blue * 0.114;
    if (aa >= 192) { //浅色
        return "light";
    }else{  //深色
        return "dark";
    }
    // var brightness;
    // brightness = (red * 299) + (green * 587) + (blue * 114);
    // brightness = brightness / 255000;
    // if (brightness >= 0.5) {
    //     return "light";
    // } else {
    //     return "dark";
    // }
}


//判断是否为亮色
exports.updateMsgSetting = () => {
    if(api.d.user){
        api.messageTypeList({},
            (status, resultCode, message, data)=>{
                if(data){
                    let params = {};
                    for(let i = 0;i<data.length;i++){
                        let item = data[i];
                        if(item){
                            params[item.type] = item.status;
                        }
                    }
                    api.save('msgSetting',params)
                }
            },
            (status, resultCode, message, data)=>{
            },
        );
    }
}

//检测是否开启存储权限，用于保存到相册
exports.testStoragePermissions = async (callback) => {
    if(Platform.OS == 'android'){
        const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        ])
        if (granted['android.permission.WRITE_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED && granted['android.permission.READ_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED) {
            if(callback){
                callback();
            }
        } else {
            AlertDialog('存储权限被禁止',"请在-应用设置-权限-中，开启存储权限，否则无法使用该功能",()=>{
                NativeModules.OpenSettings.openNetworkSettings(data => {
                })
            })
        }
    }else{
        if(callback){
            callback();
        }
    }
}

exports.filter365Name = (merchantName) => {
    return (merchantName && merchantName.split('#')[0]) || '商家名称'
}

/// 包装一下是否展示入口
exports.checkIsShowEnter = function (data) {
    if(!data || !data.merchantType){
        return true
    }
    if(data.merchantType == "365"){
        return false;
    }

    return true;
}

/// 包装一下是否展示入口
exports.checkIs365Store = function (data) {
    if(!data || !data.merchantType){
        return false
    }
    if(data.merchantType == "365store"){
        return true;
    }

    return false;
}


/// 加载配置视频时长数据
exports.loadVideoConfig = function (code) {

    //商品时长
    // let params = {
    //     merchantCode:code ? code : '',
    //     type:'merchant',
    //     code:'merchant.video.time.goods'
    // }
    // liveApi.bizMerchantConfigValueGet(params,(status, resultCode, message, data) => {
    //     //返回视频限制的最大秒数,不管公共事务还是一般，只要配置就选配置
    //     if (data && data.value){
    //         api.save('videoTimeGoods',data.value);
    //     }
    // });
    // //动态时长
    // let params1 = {
    //     merchantCode:code ? code : '',
    //     type:'merchant',
    //     code:'merchant.video.time.news'
    // }
    // liveApi.bizMerchantConfigValueGet(params1,(status, resultCode, message, data) => {
    //     //返回视频限制的最大秒数,不管公共事务还是一般，只要配置就选配置
    //     if (data && data.value){
    //         api.save('videoTimeNews',data.value);
    //     }
    // });
    //一般时长
    let params2 = {
        merchantCode:code ? code : '',
        type:'merchant',
        code:'merchant.video.time'
    }
    console.log('data.value')
    liveApi.bizMerchantConfigValueGet(params2,(status, resultCode, message, data) => {
        //返回视频限制的最大秒数,不管公共事务还是一般，只要配置就选配置
        if (data && data.value){
            console.log('data.value'+data.value)
            api.save('videoTime',data.value);
        }
    });

    if(api.d.isPublicTagCode){
        api.d.videoUploadTime = 5;
    }else{
        api.d.videoUploadTime = 1;
    }
}


//跳转选择
var routerJump = function (type,params) {
    if(type == 'home'){
        routerMerchant(params);
    }else if(type == 'event'){
        routerProduct(params);
    }else if(type == 'clerk'){
        routerClerk(params);
    }else if(type == 'news'){
        routerNews(params);
    }
}

///企业跳转路由
var routerMerchant = function(params){
    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'GuideRealEstate', options: params });
}

///商品跳转路由
var routerProduct = function(params){
    //判断是否可以跳视频广场
    if(params && params.listData && params.checkVideo){

        let d = params.data;
        let fileUrls = null;
        try {
            if (d.fileJson) {
                fileUrls = JSON.parse(d.fileJson)
            }
        } catch (e) {
        }
        //是否存在视频
        let isDeal = false;
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            if (isVideo(fileUrls.illustration[fileUrls.illustration.length - 1])) {
                isDeal = true;
            }
        }
        if(isDeal){
            //处理筛选出有视频的商品
            let array = params.listData;
            let videoProduct = [];
            let index = params.index;
            let num = 0;
            for(let i = 0;i<array.length;i++){
                let item = exchangeData(array[i])
                if(item && item.id && item.jsonUrl && item.merchantCode && item.orderEvent && item.orderEvent.code){
                    videoProduct.push(item);
                }else{
                    if(index > i){
                        num ++;
                    }
                }
            }
            index = index - num;
            let options = {productMerchantCode:params.productMerchantCode,pageLimit:20,index:index,productLenght: array.length,data:videoProduct,productListType:params.productListType, uiType:'C'}
            //保证必要信息存在，才跳转
            if(videoProduct.length>0){
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ShortVideoDetailList', options:options});
                return;
            }
        }


    }
    //防止路由跳转不了
    if(params && params.navigation && Platform.OS === 'ios'){
        params.navigation.push(judgeIsEstate(params.typeCode),params)
    }else{
        if(params && (params.data || params.eventCode)){
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:judgeIsEstate(params.typeCode), options:params});
        }
    }
}


///商品转动态
var exchangeData = function (data) {
    let d = {};
    try{
        if (data) {
            //商品数据
            d.orderEvent = data;
            d.orderEvent.image = data.fileJson;
            d.orderEvent.name = data.title;
            d.orderEvent.typeCode = data.product ? data.product.typeCode:'';
            d.title = data.title;
            d.description = data.description;
            d.status = 1;
            d.id = data.id;

            ///视频数据
            let video = null;
            let videoJson = [];
            let vobj = {};
            if(data.fileJson){
                let fileUrls = JSON.parse(data.fileJson)
                if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
                    if (isVideo(fileUrls.illustration[fileUrls.illustration.length - 1])) {
                        video = fileUrls.illustration[fileUrls.illustration.length - 1];
                        vobj.type = 'video';
                        vobj.value = video;
                        videoJson.push(vobj);
                    }
                }
            }
            //不是视频
            if(videoJson.length == 0){
                d.jsonUrl = null;
            }else{
                d.jsonUrl = JSON.stringify(videoJson);
            }

            d.url = video;

            //企业数据
            if(data.merchant){
                if(data.merchant.bgUrls && data.merchant.bgUrls){
                    d.merchantHeadImg = data.merchant.bgUrls[0];
                }
                d.merchantName = data.merchant.name;
                d.merchantCode = data.merchant.code;
            }

            if(data.bizVideoOrderInfo){
                d.id = data.bizVideoOrderInfo.id;
                d.userId = data.bizVideoOrderInfo.userId;
                d.playVolume = data.bizVideoOrderInfo.playVolume;
            }
        }
    }catch (e) {

    }
    return d
}
exports.exchangeProductData = exchangeData

///名片跳转路由
var routerClerk = function(params){
    onPressMerchantCardDetails(params)
}

///动态跳转路由
var routerNews = function(params){
    if(params && params.externParams){
        console.warn(JSON.stringify(params))
        NewsUtil.newsItemOpenView(params, params.externParams, params.permissionData);
    }else{
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantNewsDetail', options:params});
    }
}

//独立小程序商家存储本地，mainLoading的时候也加载了
var wechatRouteStorage = () => {
    api.load('wechatRouteStorage',(error)=>{
    })
}

//独立小程序商家存储本地
var saveRouteStorage = (data) => {
    api.save('wechatRouteStorage',data,(error)=>{
    })
}

//获取是否是独立小程序跳转,后台直接生成batchId返回
exports.touchRouterWechat = function (merchantCode,type,options) {
    //空的时候去拿一次刷新，其他让点击事件驱动
    if(!api.d.wechatRouteStorage){
        wechatRouteStorage();
    }

    //企业code 为空就不请求了
    if(!type){
        return;
    }
    if(!merchantCode){
        routerJump(type,options)
        return;
    }

    let params = {};
    params.mwkey = 'merchantCode';
    params.value = merchantCode;
    params.goto = type;
    params.type = 'wxml';
    params.merchantCode = merchantCode;
    //console.warn('options'+JSON.stringify(options))
    if(options && options.clerk_code){
        params.clerk_code = options.clerk_code;
        params.clerkCode = options.clerk_code;
    }

    let key = "";

    if(type == 'home'){
        params.route = 'index';
        params.key = 'index';
        key = "index";
    }else if(type == 'event'){
        params.route = 'goodsDetail';
        params.key = 'goodsDetail';
        key = "goodsDetail";
        if(options.code){
            params.eventCode = options.code ;
            params.code = options.code ;
            key = "goodsDetail" + options.code;
        }else if(options.eventCode){
            params.eventCode = options.eventCode;
            params.code = options.eventCode;
            key = "goodsDetail" + options.eventCode;
        }else if(options.data && options.data.code){
            params.eventCode = options.data.code;
            params.code = options.data.code;
            key = "goodsDetail" + options.data.code;
        }else{
            routerJump(type,options)
            return;
        }


    }else if(type == 'clerk'){
        params.route = 'cardShow';
        params.key = 'businessCardDetail';
        key = "businessCardDetail";
        if(options.id){
            params.workerId = options.id;
            params.workId = options.id;
            params.cardId = options.id;
        }else{
            routerJump(type,options)
            return;
        }

    }else if(type == 'news'){
        params.route = 'dynamicDetail';
        params.key = 'dynamicDetails';
        key = "dynamicDetails";
        if(options.id){
            params.newsId = options.id
            key = "dynamicDetails" + options.id
        }else if(options.newsId){
            params.newsId = options.newsId
            key = "dynamicDetails" + options.newsId
        }else if(options.data && options.data.id){
            params.newsId = options.data.id
            key = "dynamicDetails" + options.data.id
        }else{
            routerJump(type,options)
            return;
        }

        routerJump(type,options)
        return;
    }
    console.log(JSON.stringify(params))
    //一样的刷新，然后刷新本地存储
    api.checkIndependentWechant(params,(status, resultCode, message, data)=>{
        console.log(JSON.stringify(data))
        if(data && data.mpId && data.page){
            var userName = data.mpId;
            var path = data.page;
            let paramsWechat = { userName: userName, path: path };
            //添加到存储
            if(api.d.wechatRouteStorage){
                api.d.wechatRouteStorage[merchantCode+key] = paramsWechat;
            }else{
                api.d.wechatRouteStorage = {};
                api.d.wechatRouteStorage[merchantCode+key] = paramsWechat;
            }
        }else{
            //请求过的都保存一个，空对象也保存
            api.d.wechatRouteStorage[merchantCode+key] = {};
        }
        saveRouteStorage(api.d.wechatRouteStorage)
    },(status, resultCode, message, data)=>{

    })

    //判断本地存在才跳转
    if(api.d.wechatRouteStorage && key != "businessCardDetail" &&  api.d.wechatRouteStorage[merchantCode+key] && api.d.wechatRouteStorage[merchantCode+key].userName){
        //服务器会组合好batchId参数，直接调用就好了
        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((installed) => {
                if (installed) {
                    WeChat.launchMiniProgram(api.d.wechatRouteStorage[merchantCode+key])
                        .then((res) => {
                            if (res && (res.errCode == 0 || res.errCode == "0")) {
                            } else {
                                routerJump(type,options)
                                this.wechatError(500, 'wechat.error', 'wechat.error', null);
                            }
                        })
                        .catch((err) => {
                            routerJump(type,options)
                            this.wechatError(500, 'wechat.error', 'wechat.error', null);
                        });
                } else {
                    if (!Client.checkWechatInstalled) {
                        routerJump(type,options)
                    }
                }
            })
            .catch((uninstalled) => {
                if (!Client.checkWechatInstalled) {
                    routerJump(type,options)
                }
            });
    }else{
        if(api.d.wechatRouteStorage && api.d.wechatRouteStorage[merchantCode+key]){
            routerJump(type,options)
        }else if(key != "businessCardDetail"){
            api.checkIndependentWechant(params,(status, resultCode, message, data)=>{
                if(data && data.mpId && data.page ){
                    var userName = data.mpId;
                    var path = data.page;
                    let paramsWechat = { userName: userName, path: path };
                    WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
                    WeChat.isWXAppInstalled()
                        .then((installed) => {
                            if (installed) {
                                WeChat.launchMiniProgram(paramsWechat)
                                    .then((res) => {
                                        if (res && (res.errCode == 0 || res.errCode == "0")) {
                                        } else {
                                            routerJump(type,options)
                                            this.wechatError(500, 'wechat.error', 'wechat.error', null);
                                        }
                                    })
                                    .catch((err) => {
                                        routerJump(type,options)
                                        this.wechatError(500, 'wechat.error', 'wechat.error', null);
                                    });
                            } else {
                                if (!Client.checkWechatInstalled) {
                                    routerJump(type,options)
                                }
                            }
                        })
                        .catch((uninstalled) => {
                            if (!Client.checkWechatInstalled) {
                                routerJump(type,options)
                            }
                        });
                }else{
                    routerJump(type,options)
                }
            },(status, resultCode, message, data)=>{
                routerJump(type,options)
            })
        }else{
            routerJump(type,options)
        }

    }
}

exports.jumpWechatIndicate = (params) => {
    if(params && params.userName){
        //服务器会组合好batchId参数，直接调用就好了
        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((installed) => {
                if (installed) {
                    WeChat.launchMiniProgram(params)
                        .then((res) => {
                            if (res && (res.errCode == 0 || res.errCode == "0")) {
                            } else {
                                this.wechatError(500, 'wechat.error', 'wechat.error', null);
                            }
                        })
                        .catch((err) => {
                            this.wechatError(500, 'wechat.error', 'wechat.error', null);
                        });
                } else {
                    if (!Client.checkWechatInstalled) {
                    }
                }
            })
            .catch((uninstalled) => {
                if (!Client.checkWechatInstalled) {
                }
            });
    }
}

exports.getDragonListItemHeight = (itemData, isWaterfallList = false) => {
    if (itemData && itemData.title && itemData.title.length > 10 && isWaterfallList) {
        return Display.w1(294);
    }
    return Display.w1(274);
}

// 判断对象是否为空
exports.isEmptyByObject = (obj) => {
    return !!Object.keys(obj).length
}