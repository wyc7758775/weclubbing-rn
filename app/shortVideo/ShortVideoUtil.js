import util from "../core/util";
import {DeviceEventEmitter, NativeModules, PermissionsAndroid, Platform} from "react-native";

/**
 * ShortVideoUtil
 * 获取动态图片集合
 * @param data
 * @returns {[]}
 */
var getDataFormJson = function (data) {
    let title = "";
    let videoUrl = "";
    let videoImg = "";
    try {
        if (data && data.jsonUrl) {
            var jsonDataArr = util.jsonParse(data.jsonUrl);
            if (jsonDataArr && jsonDataArr.length > 0) {
                for (let i = 0; i < jsonDataArr.length; i++) {
                    let item = jsonDataArr[i];
                    if (item.type == 'text') {
                        title = item.value;
                    }else if (jsonDataArr[i].type == 'video') {
                        videoUrl = item.value;
                        videoImg = item.image;
                    }
                }
            }
       }
    }catch (e) {

    }
    if (!videoImg && videoUrl) {
        videoImg = util.videoShotImg(videoUrl);
    }
    return {title:title, videoUrl:videoUrl, videoImg:videoImg};
}
exports.getDataFormJson = getDataFormJson;

var openShortVideoMgrFunc = async (bIsFront, func) => {
    if(Platform.OS == "android"){
        const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
            PermissionsAndroid.PERMISSIONS.CAMERA,
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ])
        if (granted['android.permission.WRITE_EXTERNAL_STORAGE'] !== PermissionsAndroid.RESULTS.GRANTED || granted['android.permission.READ_EXTERNAL_STORAGE'] !== PermissionsAndroid.RESULTS.GRANTED) {
            util.AlertDialog('存储权限被禁止',"请在-应用设置-权限-中，开启存储权限，否则无法使用该功能,开启后关闭并重新打开该功能",()=>{
                NativeModules.OpenSettings.openNetworkSettings(data => {
                })
            })
            return;
        }
        if (granted['android.permission.CAMERA'] !== PermissionsAndroid.RESULTS.GRANTED) {
            util.AlertDialog("相机权限被禁止","请在-应用设置-权限-中，开启相机权限，否则无法使用该功能,开启后关闭并重新打开该功能",()=>{
                NativeModules.OpenSettings.openNetworkSettings(data => {
                })
            })
            return;
        }
        if (granted['android.permission.RECORD_AUDIO'] !== PermissionsAndroid.RESULTS.GRANTED) {
            util.AlertDialog("录音权限被禁止","请在-应用设置-权限-中，开启录音权限，否则无法使用该功能,开启后关闭并重新打开该功能",()=>{
                NativeModules.OpenSettings.openNetworkSettings(data => {
                })
            })
            return;
        }

        DeviceEventEmitter.emit('NavView', {func: 'navigate', name: 'ShortVideoManager'});
    }else{
        util.iosPermissionsToDetect('Camera',()=>{
        },(access)=>{
            if(access){
                DeviceEventEmitter.emit('NavView', {func: 'navigate', name: 'ShortVideoManager'});
            }
        });
    }
}
exports.openShortVideoManager = openShortVideoMgrFunc;

exports.getPlayVolumeString = function (num) {
    let numStr = '0';
    if (num) {
        if (num >= 10000) {
            num = (num / 10000).toFixed(1)
            let newNumStr = num.toString();
            if (newNumStr.indexOf('.') > -1) {
                let pointNumStr = newNumStr.split(".")[1];
                if (pointNumStr == '0') {
                    newNumStr = newNumStr.split(".")[0];
                }
            }
            numStr = '' + newNumStr + 'w';
        }else {
            numStr = '' + num;
        }
    }
    return numStr
}

///商品转动态
exports.exchangeData = function (data) {
    let d = {};
    try{
        if (data) {
            //商品数据
            d.orderEvent = data;
            d.orderEvent.image = data.fileJson;
            d.title = data.title;
            d.description = data.description;

            ///视频数据
            let video = null;
            let videoJson = [];
            let vobj = {};
            if(data.fileJson){
                let fileUrls = JSON.parse(data.fileJson)
                if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
                    if (util.isVideo(fileUrls.illustration[fileUrls.illustration.length - 1])) {
                        video = fileUrls.illustration[fileUrls.illustration.length - 1];
                        vobj.type = 'video';
                        vobj.value = video;
                        videoJson.push(vobj);
                    }
                }
            }
            d.jsonUrl = JSON.stringify(videoJson);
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
