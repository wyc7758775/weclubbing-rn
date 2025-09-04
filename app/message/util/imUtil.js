import api from "../../core/api";
import {
    DeviceEventEmitter,
    NativeModules,
    Platform,
    StatusBar
} from "react-native";
import * as OpenNativeModule from "../../OpenNativeModule";
import Toast from "react-native-root-toast";
import moment from "moment";
import React from "react";
import GraphemeSplitter from "./grapheme-splitter";
import util from "../../core/util";
import operaFile from "../../huanxinim/operaFile";
import Display from "../../core/Display";
import constant from "../../core/constant";
import CheckinConstant
    from "../../merchantCheckin/CheckinConstant";
import MerchantTypePermission
    from "../../core/util/MerchantTypePermission";
import MerchantTypeConstant
    from "../../core/util/MerchantTypeConstant";
import imApi
    from "../service";

const MessageModules = NativeModules.CalendarManager;
const { StatusBarManager } = NativeModules;
var imTime = null;
var reconnectionCount = 0;
var reconnectionCallback = true;
//获取当前日期
var getCurrentDate = function () {
    let date = new Date();
    let year = date.getFullYear().toString();
    let month = (date.getMonth()+1).toString();
    let day = date.getDate().toString();
    let hour =  date.getHours().toString();
    let minute = date.getMinutes().toString();
    return year+'年'+month+'月'+day+'日'+' '+hour+':'+minute;
}
exports.getCurrentDate = getCurrentDate;

//获取当前日期
let GetDateStr = function(AddDayCount) {
    var dd = new Date();
    dd.setDate(dd.getDate()+AddDayCount);//获取AddDayCount天后的日期
    var y = dd.getFullYear();
    var m = dd.getMonth()+1;//获取当前月份的日期
    var d = dd.getDate();
    return y+"-"+m+"-"+d;
}

var timeShift = function (m) {
    return m<10?'0'+m:m
}
// 时间戳转化时间 (分)
var timestampTransformDate = function (timestamp) {
    var time = new Date(parseInt(timestamp));
    var y = time.getFullYear();
    var m = time.getMonth()+1;
    var d = time.getDate();
    var h = time.getHours();
    var mm = time.getMinutes();
    var s = time.getSeconds();
    // return y+'-'+timeShift(m)+'-'+timeShift(d)+' '+timeShift(h)+':'+timeShift(mm)+':'+timeShift(s);
    return y+'-'+timeShift(m)+'-'+timeShift(d)+' '+timeShift(h)+':'+timeShift(mm);
}
exports.timestampTransformDate = timestampTransformDate;

// 时间戳转化时间 (秒)
var timestampTransformSecondsDate = function (timestamp) {
    var time = new Date(parseInt(timestamp));
    var y = time.getFullYear();
    var m = time.getMonth()+1;
    var d = time.getDate();
    var h = time.getHours();
    var mm = time.getMinutes();
    var s = time.getSeconds();
    return y+'-'+timeShift(m)+'-'+timeShift(d)+' '+timeShift(h)+':'+timeShift(mm)+':'+timeShift(s);
}
exports.timestampTransformSecondsDate = timestampTransformSecondsDate;

// 秒转化时分秒
var formatSeconds = function (value) {
    let result = parseInt(value)
    let h = Math.floor(result / 3600) < 10 ? '0' + Math.floor(result / 3600) : Math.floor(result / 3600);
    let m = Math.floor((result / 60 % 60)) < 10 ? '0' + Math.floor((result / 60 % 60)) : Math.floor((result / 60 % 60));
    let s = Math.floor((result % 60)) < 10 ? '0' + Math.floor((result % 60)) : Math.floor((result % 60));

    let res = '';
    if(h !== '00') res += `${h}h`;
    if(m !== '00') res += `${m}min`;
    // res += `${s}s`;
    res = `${h}:` + `${m}:` + `${s}`;
    return res;
}
exports.formatSeconds = formatSeconds;

//过去时间与当前时间对比值
var formatDate = function (timestamp) {
    let time = timestamp;
    if(timestamp.length == 10){
        time = parseInt(timestamp * 1000);
    }
    let date = new Date(time);//时间戳为10位需*1000，时间戳为13位的话不需乘1000
    let Y = date.getFullYear();
    let M = (date.getMonth()+1 < 10 ? '0'+(date.getMonth()+1) : date.getMonth()+1);
    let D = date.getDate();
    let h = date.getHours();
    let m = date.getMinutes();
    let s = date.getSeconds();

    var date3 = GetDateStr(-1);//昨天
    var str3=date3.split("-");
    str3[1]=str3[1].length == 1 ? '0'+str3[1]:str3[1];
    str3[2]=str3[2].length == 1 ? '0'+str3[2]:str3[2];

    var date0 = GetDateStr(0);//今天
    var str0=date0.split("-");
    str0[1]=str0[1].length == 1 ? '0'+str0[1]:str0[1];
    str0[2]=str0[2].length == 1 ? '0'+str0[2]:str0[2];

    var date1 = GetDateStr(1);//明天
    var str1=date1.split("-");
    str1[1]=str1[1].length == 1 ? '0'+str1[1]:str1[1];
    str1[2]=str1[2].length == 1 ? '0'+str1[2]:str1[2];

    var date2 = GetDateStr(2);//后天
    var str2=date2.split("-");
    str2[1]=str2[1].length == 1 ? '0'+str2[1]:str2[1];
    str2[2]=str2[2].length == 1 ? '0'+str2[2]:str2[2];

    let minute = m;
    if (minute < 10){
        minute = "0" + m;
    }
    if(Y == str3[0] && M == str3[1] && D == str3[2]){
        return "昨天"+ " "+h+":"+minute;
    }else if(Y == str0[0] && M == str0[1] && D == str0[2]){
        // return "今天"+ " "+h+":"+minute;
        return h+":"+minute;
    }else if(Y == str1[0] && M == str1[1] && D == str1[2]){
        return "明天"+ " "+h+":"+minute;
    }else if(Y == str2[0] && M == str2[1] && D == str2[2]){
        return "后天"+ " "+h+":"+minute;
    }else{
        //return M +'月'+D+'日'+' '+h+":"+ minute;
        return M +'月'+D+'日';
    }
}
exports.formatDate = formatDate;

//日期转化时间戳
var dateConversionTimestamp = function (data) {
    let dateTime = data.replace('年','-').replace('月','-').replace('日','');
    let time = dateTime + ':00';
    let timearr =time.replace(" ",":").replace(/\:/g,"-").split("-");
    let Year = timearr[0];
    let Month = timearr[1] < 10 && timearr[1].length <= 1?  '0'+ timearr[1] : timearr[1];
    let Date = timearr[2] < 10 && timearr[2].length <= 1?  '0'+ timearr[2] : timearr[2];
    let hours = timearr[3] < 10 && timearr[3].length <= 1?  '0'+ timearr[3] : timearr[3];
    let minutes = timearr[4] < 10 && timearr[4].length <= 1?  '0'+ timearr[4] : timearr[4];
    let seconds = timearr[5];
    let  lastTime = Year + '-' + Month +'-'+ Date +' '+ hours +":"+ minutes+":"+seconds;
    return moment(lastTime).valueOf() / 1000;
}
exports.dateConversionTimestamp = dateConversionTimestamp;

// 判断是不是表情符
exports.isEmojiCharacter = function (substring) {
    for ( let i = 0; i < substring.length; i++) {
        let hs = substring.charCodeAt(i);
        if (0xd800 <= hs && hs <= 0xdbff) {
            if (substring.length > 1) {
                let ls = substring.charCodeAt(i + 1);
                let uc = ((hs - 0xd800) * 0x400) + (ls - 0xdc00) + 0x10000;
                if (0x1d000 <= uc && uc <= 0x1f77f) {
                    return true;
                }
            }
        } else if (substring.length > 1) {
            let ls = substring.charCodeAt(i + 1);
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
}

//删除字符串最后一个字符
exports.deleteLastChar = function(str) {
    let graphemes = new GraphemeSplitter(str);
    graphemes.pop();//删除数组中最后一个元素
    return graphemes.join('');//将数组还原成字符串
}

//解析消息
var parseTheMessage = function (data) {
    let obj = null;
    if (data){
        try{
            if(data.ext){
                if (data.ext.type && data.ext.type == 'redEnvelope' && data.ext.text) {
                    try{
                        if(data.ext.relationCode){
                            obj = data.ext
                        }else{
                            if(data.ext.text && data.ext.text.relationCode){
                                obj = data.ext.text;
                            }else{
                                obj = JSON.parse(data.ext.text);
                            }
                        }
                    }catch(e){}
                } else {
                    obj = data.ext;
                }

            }else{
                if (data.text != null && data.text != undefined && data.text.replace(/\s*/g,"") != "") {
                    obj = JSON.parse(data.text);
                }
            }
        }catch (e) {

        }
    }
    return obj;
}
exports.parseTheMessage = parseTheMessage;

//获取环信的账号密码
var requestAccountPassword = function () {
    if (api.d.user && api.d.user.id) {
        api.getImAccountPassword((status, resultCode, message, data) => {
            if (data) {
                api.save('IMAccountAndPassword' + api.d.user.id  + constant.DOMAIN, data, (error) => {});
                if (data.isCustomer) {
                    api.save('isCustomer', 1, (error) => {});
                } else {
                    /// 原本是客服，假设有一天不是了
                    api.save('isCustomer', 0, (error) => {});
                }
            }
        });
    }
}

//环信登陆，先强制退出登陆
var huanxinlogin = function (callback) {
    if(reconnectionCallback) {
        reconnectionCallback = false;
        requestAccountPassword();
        // 必须先退出环信登陆
        if (api.d.user && api.d.user.id) {
            // 强制退出环信IM
            api.HuanXinImUserDisconnect(api.d.user.id,(status, resultCode, message, data)=>{
                localImLogOut(callback);
            }, (status, resultCode, message, data)=>{
                localImLogOut(callback);
            });
        }
    }
}
exports.huanxinlogin = huanxinlogin;

// 环信退出登陆
var localImLogOut = function (callback) {
    if (Platform.OS === 'ios') {
        // 本地也要退出
        MessageModules.LoggedOutCallback((error, events) => {
            // 退出后登陆
           localImLogin(callback);
        })
    }else{
        OpenNativeModule.imLogOut();
            // 退出后登陆
            localImLogin(callback);
    }
}

// 环信登陆
var localImLogin = function (callback) {
    if (api.d.user && api.d.user.id) {
        /// 先取缓存
        api.load('IMAccountAndPassword' + api.d.user.id + constant.DOMAIN,(error, userData) =>{
            if (userData){
                imSdkLogin(userData,callback);
            } else {
                api.getImAccountPassword((status, resultCode, message, data) => {
                    api.save('IMAccountAndPassword' + api.d.user.id + constant.DOMAIN, data, (error) => {});
                    if (data.isCustomer) {
                        api.save('isCustomer', data.isCustomer, (error) => {});
                    }
                    //判空，防止出错
                    if(data && data.userId && data.password){
                        imSdkLogin(data,callback);
                    }else {
                        Toast.show('账号不存在', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                    }
                }, (status, resultCode, message, data) => {
                    reconnectionCallback = true;
                    Toast.show('读取数据失败，错误原因==='+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                });
            }
        });
    }
}

var imSdkLogin = function (data,callback) {
    if (Platform.OS === 'ios') {
        MessageModules.loginWithUserName(data.userId + '',data.password + '')
            .then(result =>{
                if (callback) {
                    callback(result);
                }
                reconnectionCallback = true;
                reconnectionCount = 0;
                imTime && clearTimeout(imTime);
                // Toast.show('已为您重新连接', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            })
            .catch(error=>{
                if (callback) {
                    callback("failure");
                }
                reconnectionCallback = true;
                // 重新连接
                if (error && error.code) {
                    // 轮询登陆
                    reconnectionImLogin(error.code);
                }
            });
    }else{
        OpenNativeModule.imLogin(data.userId + '',data.password + '',msg=>{
            if (callback) {
                callback("success");
            }
            reconnectionCallback = true;
            reconnectionCount = 0;
            imTime && clearTimeout(imTime);
            // Toast.show('已为您重新连接', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        },error=>{
            if (callback) {
                callback("failure");
            }
            reconnectionCallback = true;
            // 重新连接
            if (error) {
                // 轮询登陆
                reconnectionImLogin(error);
            }
        });
    }
}

// 假设登陆失败，轮询登陆，成功为止
var reconnectionImLogin = function (code) {
    imTime && clearTimeout(imTime);
    imTime = setTimeout(() => {
        reconnectionCount = reconnectionCount + 1;
        if (reconnectionCount == 1 || reconnectionCount == 50) {
            if (reconnectionCount == 50) {
                reconnectionCount = 0;
            }
            Toast.show('消息重连失败，错误码==='+code, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
        huanxinlogin();
    }, 300);
}

// 判断消息文本是不是url
exports.detectionIsHttpsUsl = function (str_url) {
    if (str_url) {
        let strRegex = "((https|http|ftp|rtsp|mms)?://)"
            + "(([0-9a-z_!~*'().&=+$%-]+: )?[0-9a-z_!~*'().&=+$%-]+@)?" //ftp的user@
            + "(([0-9]{1,3}\\.){3}[0-9]{1,3}" // IP形式的URL- 199.194.52.184
            + "|" // 允许IP和DOMAIN（域名）
            + "([0-9a-z_!~*'()-]+\\.)*" // 域名- www.
            + "([0-9a-z][0-9a-z-]{0,61})?[0-9a-z]\\." // 二级域名
            + "[a-z]{2,6})" // first level domain- .com or .museum
            + "(:[0-9]{1,4})?" // 端口- :80
            + "((/?)|" // a slash isn't required if there is no file name
            + "(/[0-9a-z_!~*'().;?:@&=+$,%#-]+)+/?)";
        let re=new RegExp(strRegex);
        //re.test()
        if (re.test(str_url)){
            return (true);
        }else{
            return (false);
        }
    }
    return (false);
}

/*
im消息标记为已读
*sessionId 会话ID
*chatType 会话类型0=单聊，1=群聊
*/
var markAllMessagesAsRead = function (sessionId,chatType) {
    if(Platform.OS === "ios"){
        MessageModules.markAllMessagesAsRead(sessionId,chatType + '')
            .then(events =>{
                //标记哪个会话为已读

            }).catch(error=>{
        });
    }else{
        OpenNativeModule.imMarkAllMessagesAsRead(sessionId,chatType,events=>{},err=>{})
    }
}
exports.markAllMessagesAsRead = markAllMessagesAsRead;

/*
im创建消息会话
*sessionId 会话ID
*chatType 会话类型0=单聊，1=群聊
*messageHistory 判断是否有消息缓存
*callback 回调
*/
exports.createaMessageSession = function (sessionId,chatType,messageHistory,callback) {
    if (sessionId){
        if(Platform.OS === "ios"){
            MessageModules.CreateaSessionId(sessionId,chatType + '')
                .then(events =>{
                    markAllMessagesAsRead(sessionId,chatType + '');
                    if (messageHistory && messageHistory.length == 0) {
                        MessageModules.getsTheMessageHistory(sessionId,null,chatType + '',15)
                            .then(events =>{
                                let arr = events;
                                if (arr.length > 0) {
                                    if (callback) {
                                        callback(arr);
                                    }
                                    if (api.d.user && api.d.user.id) {
                                        api.save('saveMessageHistory' + sessionId + api.d.user.id, arr, (error) => {});
                                    }
                                }else {
                                    if (callback) {
                                        callback([]);
                                    }
                                }
                            }).catch(error=>{
                            if (callback) {
                                callback([]);
                            }
                            Toast.show("获取不到记录,错误码====" + error.code, {duration: Toast.durations.SHORT, position: -120});
                        });
                    }else {
                        if (api.d.user && api.d.user.id) {
                            api.save('saveMessageHistory' + sessionId + api.d.user.id, messageHistory, (error) => {});
                        }
                        if (callback) {
                            callback([]);
                        }
                    }
                }).catch(error=>{
                if (callback) {
                    callback([]);
                }
                Toast.show("加载失败,错误码====" + error.code, {duration: Toast.durations.SHORT, position: -120});
                //重新登陆环信
                huanxinlogin();
            });
        }else{
            OpenNativeModule.imCreateConversation(sessionId,chatType,events=>{
                markAllMessagesAsRead(sessionId,chatType);
                if (messageHistory && messageHistory.length <= 0) {
                    OpenNativeModule.imGetChatHistory(sessionId,'',15,succMsg=>{
                        if (succMsg !== 'error') {
                            let arr = succMsg;
                            if (arr.length > 0) {
                                if (callback) {
                                    callback(arr);
                                }
                            }else {
                                if (callback) {
                                    callback([]);
                                }
                            }
                        }
                    },err=>{
                        if (callback) {
                            callback([]);
                        }
                        Toast.show("获取不到记录,错误码====" + err, {duration: Toast.durations.SHORT, position: -120});
                        //重新登陆环信
                        huanxinlogin();
                    })
                }else {
                    if (callback) {
                        callback([]);
                    }
                }
            },error=>{
                if (callback) {
                    callback([]);
                }
                Toast.show("加载失败,错误码====" + error, {duration: Toast.durations.SHORT, position: -120});
                //重新登陆环信
                huanxinlogin();
            })
        }
    }
}

/*
im发送消息
*jsonStr 消息内容
*sessionId 会话ID
*messageType 会话类型
*callback 回调
*/
var sendaMessage = function (jsonStr,sessionId,messageType,callback) {
    if (jsonStr && sessionId){
        if(Platform.OS === "ios"){
            MessageModules.SendaMessage(jsonStr,sessionId,messageType + '')
                .then(mesData =>{
                    if (mesData) {
                        if (callback) {
                            callback(mesData);
                        }
                    }
                }).catch(error=>{
                if (callback) {
                    callback(false);
                }
                if (error.code == '201'){
                    huanxinlogin();
                }else if (error.code == '602'){
                    Toast.show('你尚未加入该群或已被移除', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            });
        }else{
            OpenNativeModule.imSendMessage(jsonStr,sessionId,messageType,mesData=>{
                if (mesData) {
                    if (callback) {
                        callback(mesData);
                    }
                }
            },err=>{
                if (callback) {
                    callback(false);
                }
                if (err == '201') {
                    huanxinlogin();
                }
            })
        }
    }
}
exports.sendaMessage = sendaMessage;

/*
获取im聊天历史记录
*sessionId 会话ID
*messageId 消息ID
*number 获取条数
*callback 回调
*sessionType 会话类型（安卓不需要）
*/
exports.getsTheMessageHistory = function (sessionId,messageId,number,sessionType,callback) {

    if (sessionId){
        if(Platform.OS === "ios"){
            MessageModules.getsTheMessageHistory(sessionId,messageId,sessionType + '',number)
                .then(events =>{
                    if (events.length > 0) {
                        if (callback){
                            callback({type:'data',list:events});
                        }
                    }else {
                        if (callback){
                            callback({type:'empty',list:[]});
                        }
                    }
                }).catch(error=>{
                if (callback){
                    callback({type:'err',list:[]});
                }
            });
        }else{
            OpenNativeModule.imGetChatHistory(sessionId,messageId,number,succMsg=>{
                if (succMsg !== 'error' && succMsg.length > 0) {
                    if (callback){
                        callback({type:'data',list:succMsg});
                    }
                }else {
                    if (callback){
                        callback({type:'empty',list:[]});
                    }
                }
            },err=>{
                if (callback){
                    callback({type:'err',list:[]});
                }
            })
        }
    }
}

/*
消息体
*sessionType 会话类型0单聊，1群聊
*messageType 消息类型
*content 消息内容
*callback 回调
*/
exports.messageBody = function (messageData) {

    let timestamp = new Date().getTime();
    let currentTime = getCurrentDate();
    let parameter = {};
    parameter.from = api.d.user.id;
    parameter.sendTime = currentTime;
    parameter.timestamp = timestamp;
    if (messageData.type != 'redEnvelope') {
        parameter.messageLoad = 'send';
    }

    // 主要为了取发送人昵称
    if (messageData && messageData.groupId && messageData.groupId != null && messageData.groupId != undefined) {
        if (messageData.information) {
            parameter.groupName = messageData && messageData.information && messageData.information.groupName ? messageData.information.groupName : '';
            parameter.userName = messageData && messageData.information && messageData.information.name ?  messageData.information.name : messageData && messageData.information && messageData.information.nickname ? messageData.information.nickname : '';
            parameter.headimg = messageData && messageData.information && messageData.information.headimg && messageData.information.headimg ? messageData.information.headimg : '';
        }else {
            parameter.userName = api.d.user && api.d.user.nickname ? api.d.user.nickname : '';
            parameter.headimg = api.d.user && api.d.user.headimg ? api.d.user.headimg : '';
        }
    }else {
        parameter.userName = api.d.user && api.d.user.nickname ? api.d.user.nickname : '';
        parameter.headimg = api.d.user && api.d.user.headimg ? api.d.user.headimg : '';
    }
    let lastData  = Object.assign(parameter,messageData);
    delete lastData.information ? lastData.information : null;
    let jsonStr = JSON.stringify(lastData);
    let jsonTxt = {text:jsonStr};
    return  jsonTxt;
}

//获取两个时间差
exports.fetchTimeDifference = function (messageTime) {
    if (messageTime == null || messageTime == ''){
        return false;
    }
    let mesTime = parseInt(messageTime);
    let timestamp = new Date().getTime();
    let total = (timestamp - mesTime)/1000;
    let day = parseInt(total / (24*60*60));//计算整数天数
    let afterDay = total - day*24*60*60;//取得算出天数后剩余的秒数
    let hour = parseInt(afterDay/(60*60));//计算整数小时数
    let afterHour = total - day*24*60*60 - hour*60*60;//取得算出小时数后剩余的秒数
    let min = parseInt(afterHour/60);//计算整数分
    let differ = true;
    if (min > 2){
        differ = false;
    }
    return differ;
}

//隔8分钟显示时间
exports.whetherToDisplayTime = function (list,item,index) {
    let data = item;
    if(item && item.ext && item.ext.timestamp){
        data = item.ext;
    }
    if(data && data.timestamp) {
        let end_Tamp = parseInt(data.timestamp);
        if (index > 0 && list.length > 0) {
            let timedata = list[index-1];
            if(list[index-1].ext && list[index-1].ext.timestamp){
                timedata = list[index-1].ext;
            }
            if (timedata && timedata.timestamp) {
                let start_time =  parseInt(timedata.timestamp);
                let timeDiff = end_Tamp - start_time;
                let minute = Math.round(timeDiff / 1000 / 60);
                if (minute > 8){
                    let showTime = formatDate(end_Tamp);
                    return showTime;
                }
            }
        }else{
            let oneShowTime = formatDate(end_Tamp);
            return oneShowTime;
        }
    }else {
        return null;
    }
}
// 获取会话列表
exports.getTheSessionList = function (callback) {
    if(Platform.OS === "ios"){
        MessageModules.getAllConversations()
            .then(events =>{
                if (events && events.length > 0) {
                    if (callback){
                        callback(events);
                    }
                }else {
                    if (callback){
                        callback([]);
                    }
                }
            }).catch(error=>{
        });
    }else{
        OpenNativeModule.imGetAllConversations(events =>{
            if (events && events.length > 0) {
                if (callback){
                    callback(events);
                }
            }else {
                if (callback){
                    callback([]);
                }
            }
        },error=>{

        });
    }
}

// 分享类型
let judgeShareType = function (type) {
    let shareType = 'clerk'
    const shareTypeArray = [
        {
            shareType: 'shareCard',
            redFruits: ['clerk']
        }, {
            shareType: 'shareMerchant',
            redFruits: ['estate', 'merchant']
        }, {
            shareType: 'shareLive',
            redFruits: ['pullLive', 'pushLive']
        }, {
            shareType: 'shareGoods',
            redFruits: ['shopProduct', 'estateProject', 'layout']
        }, {
            shareType: 'shareDynamic',
            redFruits: ['dynamic']
        }, {
            shareType: 'shareLearn',
            redFruits: ['learning_voice']
        }
    ]
    function judge(type) {
        return shareTypeArray.filter(e => e.redFruits.includes(type))
    }
    shareType = judge(type).length > 0? judge(type)[0].shareType: '';
    return shareType
}
exports.judgeShareType = judgeShareType;

/*
分享的消息体
*shareTextMessage 表示分享时附带的文字
*/
exports.shareMessageBody = function (shareData) {

    let shareParameter = {};
    if (shareData) {

        let data = shareData.data ? shareData.data : null;
        let shareType = '';
        if (shareData.type){
            shareType = judgeShareType(shareData.type);
        }

        let imageUrl = shareData.imgUrl ? shareData.imgUrl : '';
        if (imageUrl == '' || imageUrl == undefined || imageUrl == null){
            imageUrl = shareData && shareData.data && shareData.data.merchant &&  shareData.data.merchant.headimg && shareData.data.merchant.headimg != undefined ? shareData.data.merchant.headimg : '';
            if (imageUrl == '' || imageUrl == undefined || imageUrl == null && shareType == 'shareDynamic'){
                imageUrl = shareData && shareData.data && shareData.data.fileUrls && shareData.data.fileUrls.length > 0 ?  shareData.data.fileUrls[0]: shareData.imgUrl ? shareData.imgUrl : '';
            }
            if (imageUrl == '' || imageUrl == undefined || imageUrl == null && shareType == 'shareCard'){
                imageUrl = shareData && shareData.data && shareData.data.headimg  ? shareData.data.headimg : '';
            }
        }

        if (util.isVideo(imageUrl)){
            let dataUrl = api.toSource(imageUrl);
            imageUrl = api.toSource(util.videoShotImg(dataUrl.uri)).uri;
            shareParameter.media = "video";
        }

        shareParameter.titleString = shareData.titleString ? shareData.titleString : '';
        shareParameter.type = shareData.type ? shareData.type : '';
        shareParameter.imgUrl = imageUrl;
        shareParameter.sharePage = shareData.goBackKey ? shareData.goBackKey : '';
        shareParameter.shareType = shareType;
        shareParameter.shareTextMessage = shareData.shareTextMessage ? shareData.shareTextMessage : '';
        if (shareData && shareData.userCode) {
            shareParameter.userCode = shareData.userCode;
        }

        if(shareType == 'shareGoods'){

            shareParameter.typeCodeName =  data && data.typeCodeName ? data.typeCodeName : '';
            shareParameter.name = data && data.merchant && data.merchant.name ? data.merchant.name : data.storeName ? data.storeName : '';
            shareParameter.title = data.title ? data.title : '';
            shareParameter.minPrice = data.minPrice ? data.minPrice : data.onshelf && data.onshelf.onshelfSkus && data.onshelf.onshelfSkus.length > 0 && data.onshelf.onshelfSkus[0].price ? data.onshelf.onshelfSkus[0].price : 0;
            shareParameter.product = data.product ? data.product : null;
            if (shareParameter.product && shareParameter.product.orderLogisticsTemple) {
                // 存在特殊字符，json无法解析，所以删掉
                delete shareParameter.product.orderLogisticsTemple;
            }
            shareParameter.merchant =  data.merchant ? data.merchant: null;
            shareParameter.code = data.code ? data.code : '';
            if (shareData.type == 'estateProject'){
                shareParameter.depositPrice = data.onshelf && data.onshelf.onshelfSkus.length > 0 ? util.fen2yuan(data.onshelf.onshelfSkus[0].price, true) : 999999;
            }
            shareParameter.eventCode = shareData.eventCode?shareData.eventCode:'';
            shareParameter.clerkCode = shareData.clerkCode?shareData.clerkCode:'';

        }else if(shareType == 'shareMerchant'){

            shareParameter.headimg = data.headimg ? data.headimg : '';
            shareParameter.name = data.name ? data.name : '';
            shareParameter.intro = data.intro ? data.intro : '';
            shareParameter.hot = data.hot ? data.hot : '';
            shareParameter.hotRankLocal  = data.hotRankLocal ? data.hotRankLocal:'';
            shareParameter.tagRankLocal  = data.tagRankLocal ? data.tagRankLocal:'';
            shareParameter.userId  = data.userId ? data.userId:'';
            shareParameter.code = data.code ? data.code:'';
            shareParameter.addr = data.addr ? data.addr:'';
            shareParameter.tagName = data.tagName ? data.tagName:'';

        }else if(shareType == 'shareCard'){

            shareParameter.data = data;
            shareParameter.data['shareTextMessage'] = shareData.shareTextMessage ? shareData.shareTextMessage : '';

        }else if(shareType == 'shareLive'){

            let lastData = {};
            if (shareData.data && shareData.extraData){
                lastData = Object.assign(shareParameter,shareData.data,shareData.extraData);
            } else {
                lastData = Object.assign(shareParameter);
            }
            shareParameter = lastData;

        }else if(shareType == 'shareDynamic'){

            shareParameter.title = data.title ? data.title : '';
            shareParameter.description = data.description ? data.description : '';
            shareParameter.id = data.id ? data.id : '';
            shareParameter.merchantCode = data.merchantCode ? data.merchantCode:'';
            shareParameter.headimg = data.merchant && data.merchant.headimg ?  data.merchant.headimg : shareData && shareData.extraData && shareData.extraData.headimg ? shareData.extraData.headimg:'';
            shareParameter.merchantName =  data.merchant && data.merchant.name ?  data.merchant.name :  shareData && shareData.extraData && shareData.extraData.name ? shareData.extraData.name:'';

        }else if(shareType == 'shareLearn'){

            if (shareData.data.data){
                shareParameter.id = shareData.data.data.id ? shareData.data.data.id : '';
                shareParameter.title = shareData.data.data.title ? shareData.data.data.title : '';
                shareParameter.media = shareData.data.data.media ? shareData.data.data.media : '';
                shareParameter.reading = shareData.data.data.reading ? shareData.data.data.reading : '';
                shareParameter.icon = shareData.data.data.icon ? shareData.data.data.icon : '';
                shareParameter.jumpUrl = shareData.data.data.jumpUrl ? shareData.data.data.jumpUrl : '';
                shareParameter.context = shareData.data.data.context ? shareData.data.data.context : '';
                shareParameter.pid = shareData.data.data.pid ? shareData.data.data.pid : '';
            }
            shareParameter['shareTextMessage'] = shareData.shareTextMessage ? shareData.shareTextMessage : '';
        }
    }
    return shareParameter;
}

// 不同类型显示不同的图片
exports.showShowImageUrl = function (shareData) {
    let imageUrl = '';
    let shareType = '';
    if (shareData.type){
        shareType = judgeShareType(shareData.type);
    }
    if (shareType == 'shareCard'){
        imageUrl = shareData && shareData.data && shareData.data.merchantHeadimg ? shareData.data.merchantHeadimg : shareData && shareData.data && shareData.data.headimg  ? shareData.data.headimg : '';;
    }else if(shareType == 'shareDynamic'){
        imageUrl = shareData && shareData.data && shareData.data.fileUrls && shareData.data.fileUrls.length > 0 ?  shareData.data.fileUrls[0]: shareData.imgUrl ? shareData.imgUrl : '';
    }else {
        imageUrl = shareData && shareData.imgUrl ? shareData.imgUrl : '';
    }
    if (imageUrl == '' || imageUrl == undefined || imageUrl == null || util.isVideo(imageUrl)){
        if (util.isVideo(imageUrl)){
            let dataUrl = api.toSource(imageUrl);
            imageUrl = api.toSource(util.videoShotImg(dataUrl.uri)).uri;
        } else {
            imageUrl = shareData && shareData.data && shareData.data.merchant &&  shareData.data.merchant.headimg && shareData.data.merchant.headimg != undefined ? shareData.data.merchant.headimg : '';
        }

    }
    return imageUrl;
}

// 不同类型显示不同的图片
exports.showShowImageUrlMp4 = function (shareData) {
    let imageUrl = '';
    let shareType = '';
    if (shareData.type){
        shareType = judgeShareType(shareData.type);
    }
    if (shareType == 'shareCard'){
        imageUrl = shareData && shareData.data && shareData.data.merchantHeadimg ? shareData.data.merchantHeadimg : '';
    }else {
        imageUrl = shareData && shareData.imgUrl ? shareData.imgUrl : '';
    }
    if (imageUrl == '' || imageUrl == undefined || imageUrl == null){
        imageUrl = shareData && shareData.data && shareData.data.merchant &&  shareData.data.merchant.headimg && shareData.data.merchant.headimg != undefined ? shareData.data.merchant.headimg : '';
    }
    return imageUrl;
}

// 显示消息类型
exports.showMessageType = function (type) {
    let textType = '';
    if (type == 'text') {

    }else if(type == 'image'){
        textType = '[图片]';
    }else if(type == 'goods'){
        textType = '[宝贝]';
    }else if(type == 'Card'){
        textType = '[名片]';
    }else if(type == 'audio'){
        textType = '[语音]';
    }else if(type == 'learn'){
        textType = '[学习]';
    }else if(type == 'shareGoods'){
        textType = '[分享商品]';
    }else if(type == 'shareMerchant'){
        textType = '[分享企业]';
    }else if(type == 'shareCard'){
        textType = '[分享名片]';
    }else if(type == 'shareLive'){
        textType = '[分享直播]';
    }else if(type == 'shareDynamic'){
        textType = '[动态]';
    }else if(type == 'shareLearn'){
        textType = '[分享学习]';
    }else if(type == 'shareUrl'){
        textType = '[链接]';
    }else if(type == 'videos'){
        textType = '[视频]';
    }else if(type == 'customer'){
        textType = '有问题可以咨询我哦！';
    }else if(type == 'redEnvelope'){
        textType = '[红包]';
    }
    return textType;
}

// 解散自己的企业群
exports.dissolutionChatting = function () {
    api.huanXinImGroupJoinedgroups(api.d.user.id, (status, resultCode, message, data) => {
        if (data && data.length > 0) {
            let groudData = null;
            for (let i = 0; i < data.length; i++) {
                let datasou = data[i];
                if (datasou.type == 1 && datasou.owner == api.d.user.id) {
                    groudData = datasou;
                }
            }
            if (groudData && groudData.groupId) {
                api.ImGroupDelete(groudData.groupId, (status, resultCode, message, data) => {
                    DeviceEventEmitter.emit('GroupCreatedSuccessfully',null);
                });
            }
        }
    });
}

exports.getUserGroupInformation = function () {

}

/*
获取企业群成员信息列表
*/
exports.getGroupMemberInfoList = function (cardArr,groupMemberArr) {
    let listArr = [];
    if (cardArr.length > 0 && groupMemberArr.length > 0) {
        for(let i = 0;i<cardArr.length;i++){
            let checkdata = cardArr[i];
            for(let j = 0;j<groupMemberArr.length;j++){
                let gdata = groupMemberArr[j];
                if (checkdata.userId == gdata) {
                    listArr.push(checkdata);
                }
            }
        }
    }
    return listArr;
}

/*
获取不在企业名片旗下精英中的群成员
*/
exports.notInTheEnterprise = function (cardArr,groupMemberArr) {
    let listArr = [];
    if (cardArr.length > 0 && groupMemberArr.length > 0) {
        for(let i = 0;i< groupMemberArr.length;i++){
            let memberUserId = groupMemberArr[i];
            let isExist = false;
            for(let j = 0;j<cardArr.length;j++){
                let checkdata = cardArr[j];
                if (checkdata.userId == memberUserId) {
                    isExist = true;
                    break;
                }
            }
            if (!isExist) {
                listArr.push(memberUserId);
            }
        }
    }
    return listArr;
}

/*
获取所有聊天记录照片
sessionId 会话ID
sessionType 会话类型
*/
exports.getAllMessageImageHistory =  function (sessionId,sessionType,callback) {
    if(Platform.OS === "ios"){
        MessageModules.getsTheMessageHistory(sessionId,null,''+sessionType,100000)
            .then(events =>{
                if (events) {
                    let imageHistory = [];
                    let messageHistory = events;
                    messageHistory.map((item, index) => {
                        let data = parseTheMessage(item);
                        if(data && data.text && data.type && data.type == 'image'){
                            imageHistory.push(data.text)
                        }
                    });
                    if (callback){
                        callback(imageHistory);
                    }
                }
            }).catch(error=>{});

    }else{
        OpenNativeModule.imGetChatHistory(sessionId,'',1000000,succMsg=>{
            if (succMsg !== 'error') {
                let imageHistory = [];
                let messageHistory = succMsg;
                messageHistory.map((item, index) => {
                    let data = parseTheMessage(item);
                    if(data && data.text && data.type && data.type == 'image'){
                        imageHistory.unshift(data.text)
                    }
                });
                if (callback){
                    callback(imageHistory);
                }
            }
        },err=>{})
    }
}

/*
消息撤回
*sessionId 会话ID
*messageId 消息ID
*number 获取条数
*callback 回调
*sessionType 会话类型（安卓不需要）
*/
exports.recallRNMessageWithMessageId = function (sessionId,messageId,chatType,callback) {

    if (messageId){
        if(Platform.OS === "ios"){
            MessageModules.recallRNMessageWithMessageId(sessionId,messageId,chatType)
                .then(events =>{
                    if (events == 'successful') {
                        if (callback){
                            callback('suc');
                        }
                    }
                }).catch(error=>{
                    if (error && error.code && error.code == 504){
                        if (callback){
                            callback('超过两分钟,无法撤回');
                        }
                    }
            });
        }else{
            OpenNativeModule.recallMessage(sessionId,messageId,succMsg=>{
                if (succMsg !== 'error') {
                    if (callback){
                        callback('suc');
                    }
                }
            },err=>{
                if (err && err == "504"){
                    if (callback){
                        callback('超过两分钟,无法撤回');
                    }
                }
            })
        }
    }
}

/*
入群欢迎词
*JoinData 群信息
*text 欢迎词内容
*/
exports.joinTheGroupChat = function (JoinData,text,callback) {
    // if (JoinData.owner && api.d.user && JoinData.owner == api.d.user.id && text){
    if (api.d.user && api.d.user.id && text){
        let timestamp = new Date().getTime();
        let currentTime = getCurrentDate();
        let parameter = {};
        parameter.type = 'joinGroup';
        parameter.text =  text;
        parameter.groupId = JoinData.groupId;
        parameter.from = api.d.user.id;
        parameter.sendTime = currentTime;
        parameter.timestamp = timestamp;
        let jsonStr = JSON.stringify(parameter);
        sendaMessage(jsonStr,JoinData.groupId,1,(value)=>{
            if (value) {
                if (callback){
                    callback(jsonStr);
                }
            }else {
                if (callback){
                    callback(null);
                }
            }
        })
    }
}

/*
点击群头像进入名片详情页
*data 名片数据
*/
exports.personalBusinessCardDetails = function (data) {
    if (data && data != null) {
        let isMine = true;
        if(data && data.userId && data.userId != api.d.user.id){
            isMine = false;
        }
        let cardId = data.cardId ? data.cardId : data.id ? data.id : null;
        if(cardId){
            api.clerk_info(cardId, (status, resultCode, message, d)=>{
                if(d && d != null  && d != undefined && d != "-1"){
                    util.touchRouterWechat(d.merchantCode,'clerk', {...data, ...d});
                    // if (d.styleType && d.styleType == "business") {
                    //     let parmas = {isMind:isMine,merchantCode:d.merchantCode,data: d, keyRouter: 'IMMerchantClerksManager'}
                    //     if (Platform.OS === 'ios') {
                    //         DeviceEventEmitter.emit('keyInIMMerchantClerks', parmas)
                    //     }
                    //     DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'WorkCard', options: parmas });
                    // } else if (d.styleType && d.styleType == "video") {
                    //     DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'MediaCard', options: { isMind:isMine,data: d } });
                    // } else if (d.styleType && d.styleType == "festival") {
                    //     DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'GreetingCard', options: { isMind:isMine, data: d } });
                    // } else if (d.styleType && d.styleType == "placard") {
                    //     DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'PosterCard', options: {isMind:isMine, data: d } });
                    // } else {
                    //     DeviceEventEmitter.emit('NavView', { func: 'navigate', name: 'WorkCard', options: {isMind:isMine,merchantCode:d.merchantCode,data: d } });
                    // }
                }else if(d == '-1'){
                    Toast.show("该名片已删除", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }

            }, ()=>{
                Toast.show("获取名片数据失败", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            });
        }
    }
}

// 获取企业群本地缓存头像
exports.loadLocalImage = function (callback) {
    let imageArr = [];
    try{
        operaFile.getLocalImgMap(function (localImgMap) {
            //User localImg to render
            //使用本地图片渲染
            if (localImgMap){
                for(let k in localImgMap){
                    //console.warn(key+"=2=",valueArray[key]);
                    let imageName = k;
                    let urlImage = localImgMap[k];
                    let index = imageName.lastIndexOf('_:_');
                    let index2 = imageName.lastIndexOf(".");
                    let userId = imageName.slice(index+3,index2);
                    let merchantCode =  imageName.slice(0,index);
                    let obj = {
                        userId, imageName, urlImage, merchantCode
                    }
                    imageArr.push(obj);
                }
                if (imageArr.length > 0) {
                    if (callback){
                        callback(imageArr)
                    }
                    // rets.imageArr = imageArr;
                    // DeviceEventEmitter.emit('localImageNotice',imageArr);
                }else {
                    if (callback){
                        callback([])
                    }
                }
            }
        });
    }catch (e) {
    }
}

// 获取合伙人群本地缓存头像
exports.loadLocalBusinessManager = function (callback) {
    try{
        // let rets = this;
        operaFile.getLocalGroupMembersImgMap(function (localImgMap) {
            //User localImg to render
            //使用本地图片渲染
            if (localImgMap){
                let imageArr = [];
                for(let k in localImgMap){
                    //console.warn(key+"=2=",valueArray[key]);
                    let imageName = k;
                    let urlImage = localImgMap[k];
                    let index = imageName.lastIndexOf('_::_');
                    let index2 = imageName.lastIndexOf(".");
                    let userId = imageName.slice(index+4,index2);
                    let groupId =  imageName.slice(0,index);
                    let obj = {};
                    obj.userId = userId;
                    obj.imageName = imageName;
                    obj.urlImage = urlImage;
                    obj.groupId = groupId;
                    imageArr.push(obj);
                }
                if (imageArr.length > 0) {
                    if (callback){
                        callback(imageArr)
                    }
                    // rets.businessimageArr = imageArr;
                    // DeviceEventEmitter.emit('localImageNotice',imageArr);
                }else {
                    if (callback){
                        callback([])
                    }
                }
                //get server img and compare with local
            }
        });
    }catch (e) {

    }
}

//消息合并
exports.messageTomergeList = function (hxSessionList,newSessionInfoList,sessionList) {
    let mergeArr = [];
    for (let i = 0; i < newSessionInfoList.length; i++)  {
        let data = newSessionInfoList[i];
        let dataSource = {};
        for (let j = 0; j < hxSessionList.length; j++)  {
            let sessionData = hxSessionList[j];
            if (data.userId && sessionData.userId && data.userId == sessionData.userId) {
                if (sessionData.type) {
                    sessionData.type = data.type;
                } else {
                    sessionData.type = 0;
                }
                dataSource = Object.assign(data,sessionData);
            }
        }
        mergeArr.push(dataSource);
    }
    let concatArr = [];
    if (sessionList.length > 0){
        concatArr = mergeArr.concat(sessionList);
    } else {
        concatArr = mergeArr;
    }

    //删除arr中的重复对象
    let newArr= [];
    let arrId = [];
    for(let item of concatArr){
        let userId = parseInt(item['userId']);
        if(arrId.indexOf(userId) == -1){
            arrId.push(userId);
            newArr.push(item);
        }
    }
    return newArr;
}

var haveCustomerService = function (sessionList,kfUserId) {
    let thereAre = true;
    for (let i = 0; i < sessionList.length; i++)  {
        if (sessionList[i].userId && kfUserId == sessionList[i].userId) {
            thereAre = false;
        }
    }
    return thereAre;
}

// 消息排序
exports.messageOrderingList = function (hxSessionList,cuSessionList,kfUserId) {
    let sortingList = [];
    let newCuSessionList = [];
    for (let i = 0; i < hxSessionList.length; i++)  {
        let hxData = hxSessionList[i];
        for (let j = 0; j < cuSessionList.length; j++)  {
            if (cuSessionList[j].userId && hxData.userId == cuSessionList[j].userId) {
                sortingList.splice(i,0,cuSessionList[j]);
            }
        }
    }

    // 客服置顶
    for (let i = 0; i < sortingList.length; i++)  {
        let sortingData = sortingList[i];
        if (sortingData && sortingData.userId && sortingData.userId == kfUserId) {
            sortingData.headimg = 'https://oss.vicpalm.com/upload/merchant/bgUrl/2021/06/08/17/17/48/4173_xtPlv5.jpg';
            sortingData.name = '掌创客服';
            newCuSessionList.unshift(sortingData);
        }else {
            newCuSessionList.push(sortingData);
        }
    }

    // 修改数据
    let arr = [];
    try{

        for (let i = 0; i < newCuSessionList.length; i++)  {
            let data = newCuSessionList[i];
            for (let j = 0; j < hxSessionList.length; j++)  {
                let sessionData = hxSessionList[j];
                if (data.userId && sessionData.userId && data.userId == sessionData.userId) {
                    data.count = sessionData.count;
                    if (sessionData.text){
                        data['text'] = sessionData.text;
                    }
                    if (sessionData.ext){
                        data['ext'] = sessionData.ext;
                    }
                    if (data.text && data.ext) {
                        let obj = JSON.parse(data.text);
                        if (obj.timestamp && data.ext.timestamp){
                            // 一山不能容二虎
                            if (obj.timestamp > data.ext.timestamp) {
                                delete data.ext
                            }else {
                                delete data.text
                            }
                        }
                    }
                    data.timestamp = sessionData.timestamp;
                }
            }
            arr.push(data);
        }

    }catch(e){

    }

    return arr;
}

exports.navigationBarHeight = function () {
    let topHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight() :  Display.w1(44);
    if (Platform.OS === "ios") {
        StatusBarManager.getHeight(height => {
            topHeight = height + Display.w1(6);
        });
        topHeight = topHeight + 44;
    }else {
        let statusBarHeight = StatusBar.currentHeight;
        //拿到状态栏高度后状态栏加上一个间距
        if(statusBarHeight && statusBarHeight > 0){
            topHeight = statusBarHeight + Display.w1(6);
        }
    }
    return topHeight;
}

exports.messageInterfaceHeight = function () {

}

// 群成员用户信息缓存
exports.groupMemberDatasCache = function (groupMembersData,groupId,list) {
    // let shishiArr = [];
    // list.map((item)=>{
    //     if (item && item.userId == '433') {
    //         item.name = '乱七八糟';
    //     }
    //     shishiArr.push(item);
    // })
    let lastData = null;
    if ( list && list.length > 0){
        let datas = {};
        list.map((item)=>{
            if (item && item.userId) {
                let userId = item.userId + '';
                if (groupMembersData) {
                    if (groupMembersData[userId] == null || groupMembersData[userId] == undefined){
                        if (item.userId) {
                            datas[userId] = item;
                        }
                    }else if(groupMembersData[userId].userId == item.userId){
                        if (groupMembersData[userId].name != item.name) {
                            groupMembersData[userId] = item;
                        }
                    }
                } else {
                    if (item.userId) {
                        datas[userId] = item;
                    }
                }
            }
        })
        if (JSON.stringify(groupMembersData) != "{}" && groupMembersData != null) {
            if(JSON.stringify(datas) != "{}"){
                lastData = Object.assign(groupMembersData,datas);
            }else {
                lastData = groupMembersData;
            }
        }else {
            if(JSON.stringify(datas) != "{}"){
                lastData = datas;
            }
        }
        let saveKey = "groupMemberDataCache"+ groupId + constant.DOMAIN + api.d.user.id;
        api.save(saveKey, lastData, (error) => {});
    }
    return lastData;
}

// 企业是否有雷达权限,不包括分店
exports.hasRaderPermission = (merchantType) => {
    if (merchantType == 'ultimate' || merchantType == 'mainStore') {
        return true;
    }
    return false;
}

/*
消息撤回
*/
exports.openRNURLAppStore = function (appId) {
    if (appId){
        MessageModules.openURLAppStore(appId)
            .then(events =>{

            })
            .catch(error=>{

            });
    }
}

// 名片跳转
exports.pushGroupCard = function (type, itemData, callback) {
    try{
        if (itemData){
            if (itemData.merchantUserId && api.d.user && api.d.user.id) {
                let params = {
                    owner:itemData.merchantUserId,
                    userId:api.d.user.id,
                }
                api.load('groupUserInGroupList' + itemData.merchantUserId, (error, groupsList) => {
                    if (groupsList != null && groupsList.length > 0) {
                        if (groupsList.length > 1) {
                            if (callback) {
                                callback({'type':'list',list:groupsList});
                            }
                        } else {
                            let groupData = groupsList[0];
                            if (groupData){
                                api.load('groupId' + groupData.groupId, (error, clerkList) => {
                                    DeviceEventEmitter.emit('NavView', {
                                        func: 'navigate', name: "IMGroupChatPage", options: {
                                            data: groupData, MerchantData: itemData, checkListArr: clerkList, selectDoctorCallBack: (() => {

                                            })
                                        }
                                    });
                                });
                            }
                        }
                        imApi.getMultipleGroupsUserInGroupList(params,(data)=>{
                            api.save('groupUserInGroupList' + itemData.merchantUserId, data, (error) => {
                            });
                        });
                    } else {
                        if (callback) {
                            callback({'type':'loading'});
                        }
                        imApi.getMultipleGroupsUserInGroupList(params,(data)=>{
                            api.save('groupUserInGroupList' + itemData.merchantUserId, data, (error) => {
                            });
                            if (callback) {
                                callback({'type':'successful'});
                            }
                            if (data && data.length > 0) {
                                if (data.length > 1) {
                                    if (callback) {
                                        callback({'type':'list',list:data});
                                    }
                                } else {
                                    let groupData = data[0];
                                    if (groupData){
                                        api.load('groupId' + groupData.groupId, (error, clerkList) => {
                                            DeviceEventEmitter.emit('NavView', {
                                                func: 'navigate', name: "IMGroupChatPage", options: {
                                                    data: groupData, MerchantData: itemData, checkListArr: clerkList, selectDoctorCallBack: (() => {

                                                    })
                                                }
                                            });
                                        });
                                    }
                                }
                            } else {
                                // 没有企业群
                                if (type == 0) {
                                    if (callback) {
                                        callback({'type':'create',item:itemData});
                                    }
                                }else {
                                    if (callback) {
                                        callback({'type':'apply',item:itemData});
                                    }
                                }
                            }
                        },(status, resultCode, message, data)=>{
                            if (callback) {
                                callback({'type':'failure','ToastShow':message});
                            }
                            Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                        });

                    }
                });

            }
        }
    }catch(e){}
}

// 创建新的企业群
exports.createGroupMerchants = function (groupName, merchantCode, callback) {
    if(api.d.user && api.d.user.id && groupName && merchantCode){
        let headimg = 'https://oss.vicpalm.com/upload/merchant/bgUrl/2019/10/17/19/32/01/433_53gvXr.jpg';
        let params = {
            groupname: groupName ? groupName : '未命命',
            owner: api.d.user.id + '',//群主的环信ID
            desc: "未设置",//群描述
            headimg: headimg,
            maxusers: 3000, //最大人数，默认200，最大2000
            tags: "未设置",//群标签1
            type: 1,
            merchantCode:merchantCode,
        };
        imApi.postMultipleGroupsCreate(params,(data)=>{
            if (data && callback) {
                callback(data);
            }
        },(status, resultCode, message, data)=>{
            if (callback) {
                callback(null);
            }
            Toast.show(message, { duration: Toast.durations.SHORT, position: -120 });
        });
    }
}

exports.pushGroupPage = function (groupData) {
    if (groupData){
        api.load('groupId' + groupData.groupId, (error, clerkList) => {
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate', name: "IMGroupChatPage", options: {
                    data: groupData, checkListArr: clerkList, selectDoctorCallBack: (() => {

                    })
                }
            });
        });
    }
}

// 过滤数组重复
exports.deteleObject = function (arr) {
    var newArr= [];
    var arrId = [];
    for(var item of arr){
        if(arrId.indexOf(item['userId']) == -1){
            arrId.push(item['userId']);
            newArr.push(item);
        }
    }
    return newArr;
}

// 移除不是旗下精英的成员
exports.delGroupsMembers = function (userIdArr,groupId,callback) {
    if (userIdArr.length > 0){
        let ids = JSON.stringify(userIdArr);
        //api.ImGroupRemovemembers(this.groupData.groupId,ids, this.ImGroupRemovemembersSuccess, this.ImGroupRemovemembersError);
        // 多企业群暂时隐藏
        imApi.postMultipleGroupsDelMembers({ids:ids,groupId:groupId},()=>{
            console.warn('chengg gong')
        },()=>{
            console.warn('shibai')
        });
    }
}

// 管理员
exports.groupAdmins = function (groupId,callback) {
    imApi.im_group_groupAdmins(groupId, (status, resultCode, message, data) => {
        if (callback) {
            callback(data);
        }
    });
}

