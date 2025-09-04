
import {
    Alert,
    AlertIOS,
    DeviceEventEmitter,
    NativeModules,
    Platform
} from "react-native";
import liveApi from "../service";
import api from "../../core/api";
import Toast from "react-native-root-toast";
const LivePlayViewNativeModule = NativeModules.LivePushView

exports.liveBannedPrompt = function(str,callback) {
    if (str && str != undefined && str != null && str != '')
    if (Platform.OS === 'ios'){
        AlertIOS.alert('提示', str, [
            {
                text: '关闭',
                textColor:'#ff0000',
                onPress:()=>{
                    if(callback){
                        callback();
                    }
                }
            },
        ])
    }else{
        Alert.alert('提示',str,
            [
                {
                    text:"关闭",
                    textColor:'#ff0000',
                    onPress:()=>{
                        if(callback){
                            callback();
                        }
                    }
                },
            ]
        );
    }
}

// 结束录屏弹窗
exports.AlertGeneralPopup = function (title, content, canceText, confirmText, confirmBack, cancelBack) {

    if (Platform.OS === 'ios') {
        AlertIOS.alert(title, content, [
            {
                text: canceText,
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
                    text: canceText,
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

/**
 *  已经录制的总数
 *  chatroomId 直播间播ID
 */
exports.numberRecordedVideos = function(chatroomId,callback) {
    liveApi.recordingHistoryPage(1,1000,chatroomId,(status, resultCode, message, data) => {
        if (data && data.list && data.list.length > 0){
            if (callback) {
                callback(data.list.length);
            }
        }else {
            if (callback) {
                callback(0);
            }
        }
    });
}

/**
 *  判断是否是录播状态
 *  chatroomId 直播间播ID
 */
exports.recordingTaskInfo = function(chatroomId) {
    if (chatroomId) {
        liveApi.recordingTaskInfo(chatroomId,(status, resultCode, message, data) => {
            if (data){
                liveApi.recordingTaskStop(chatroomId,(status, resultCode, message, data) => {
                    console.warn('停止成功',message, data)
                },(status, resultCode, message, data) => {
                    console.warn('停止失败',message, data)
                });
            }
        });
    }
}

/**
 *  推送的商品参数
 */
exports.merchanChange = function(data) {
    let callbackData = null;
    if (data){
        let fileUrls = null;
        let productHeading = '';
        if (data.fileJson) {
            try{
                fileUrls  = JSON.parse(data.fileJson);
            }catch(e){}
        }
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            productHeading = fileUrls.illustration[0];
        }
        let parameData = {};
        parameData.productHeading = productHeading != '' ? productHeading : null;
        parameData.title = data.title ? data.title : '';
        parameData.description = data.description ? data.description : '';
        parameData.total = data.total ? data.total : '';
        parameData.minPrice = data && data.onshelf && data.onshelf.onshelfSkus && data.onshelf.onshelfSkus.length > 0 ? data.onshelf.onshelfSkus[0].price ? data.onshelf.onshelfSkus[0].price : 0 : 0;
        parameData.code = data.code ? data.code : '';
        parameData.tagCode = data.tagCode ? data.tagCode : '';
        parameData.typeCode = data.typeCode ? data.typeCode : '';
        callbackData = parameData;
    }
    return callbackData;
}

// 直播间资料库显示图
exports.databaseType = function(filedata) {
    let imageurl = require("../../img/folder/usually.png");
    if (filedata) {
        let title = filedata.title;
        if (title) {
            let type = title.substr(title.lastIndexOf(".") + 1, title.length);
            if (type == "txt" || type == "rtf") {
                imageurl = require("../../img/folder/usually.png");
            } else if (type == "ppt" || type == "pptx") {
                imageurl = require("../../img/folder/ppt.png");
            } else if (type == "xls" || type == "xlsx") {
                imageurl = require("../../img/folder/excel.png");
            } else if (type == "doc" || type == "docx") {
                imageurl = require("../../img/folder/word.png");
            } else if (type == "pdf") {
                imageurl = require("../../img/folder/pdf.png");
            } else if (type == "bmp" || type == "tiff" || type == "gif" || type == "jpeg" || type == "jpg" || type == "png") {
                imageurl = require("../../img/folder/picture.png");
            } else if (type == "3gp" || type == "avi" || type == "mov" || type == "rmvb" || type == "rm" || type == "flv" || type == "mp4") {
                imageurl = require("../../img/folder/video.png");
            } else if (type == "mp3") {
                imageurl = require("../../img/folder/music.png");
            } else if (type == "of") {
                if (filedata.url) {
                    imageurl = require("../../img/folder/panorama.png");
                } else {
                    imageurl = require("../../img/folder/icon_gps.png");
                }
            }
        }
    }
    return imageurl;
}

// 检测直播间是否在开播
exports.liveToStop = function(merchantCode) {
    if (merchantCode){
        api.merchantStatus(merchantCode, (status, resultCode, message, data) => {
            if (data && data.live) {
                let param = {};
                param.bool = true;
                if(Platform.OS === "ios"){
                    LivePlayViewNativeModule.stopPush();
                }else {
                    NativeModules.LivePlayNativeModule.jsToJava("stopPush",param,events=>{});
                    NativeModules.LivePlayNativeModule.jsToJava("stopPreview",param,events=>{});
                }
            }
        });
    }
}

// 直接关闭直播间
exports.liveClose = function() {
    let param = {};
    param.bool = true;
    if(Platform.OS === "ios"){
        LivePlayViewNativeModule.stopPush();
    }else {
        NativeModules.LivePlayNativeModule.jsToJava("stopPush",param,events=>{});
    }
}

exports.openLiveRoom = function (infodata, resetCallback) {
    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "LiveStartSet"});
    // if (infodata) {
    //     //创建
    //     let obj = { name: infodata.name, description: '未设置', maxusers: 5000, merchantCode: infodata.code };
    //     let jsonStr = JSON.stringify(obj);
    //     api.ImCreateChatroom(jsonStr, (status, resultCode, message, data) => {
    //         // console.warn(message, data);LiveInfoEditor LiveStartSet
    //         if (data && data.id) {
    //             DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "LiveStartSet", options: { data: data, infodata: infodata, typePage:'live'} });
    //         }
    //         //清除防误点标志
    //         if (resetCallback) {
    //             resetCallback();
    //         }
    //     }, (status, resultCode, message, data) => {
    //         //清除防误点标志
    //         if (resetCallback) {
    //             resetCallback();
    //         }
    //         Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    //     });
    //
    // }

}

// 直播间剩余时长
exports.remainingTimeBroadcastRoom = function (chatroomData) {
    let remaining = '';
    if (api.d.user && api.d.user.merchantType && (api.d.user.merchantType == 'merchant' || api.d.user.merchantType == '365')){
        if (chatroomData) {
            if (chatroomData.timePack == -1){

            }else if (chatroomData.timePack != -1 && (chatroomData.timePack - chatroomData.liveDuration) > 0){
                // 剩余时长
                let subtractNum = chatroomData.timePack - chatroomData.liveDuration;
                remaining = subtractNum >= 60 ? subtractNum / 60 : subtractNum;
                remaining = subtractNum >= 60 ? remaining.toFixed(2) + '小时' : remaining + '分钟';

            }else if (chatroomData.timePack != -1 && (chatroomData.timePack - chatroomData.liveDuration) <= 0){
                // 用完了
                remaining = 0  + '分钟'
            }
        }
    }
    return remaining;
}
