import {DeviceEventEmitter} from 'react-native';

import Display from '../core/Display';
import util from "../core/util";
import api from "../core/api";

//默认企业头高度
const merchantHeadHeight = Display.w1(60);

//单图图片单行父view高度
const singleImageParentHeight = Display.w1(224);
//单图图片高度
const singleImageHeight = Display.w1(220);
exports.ex_singleImageHeight = singleImageHeight;

//多图图片单行父view高度
const imageParentHeight = Display.w1(105);
//多图图片高度
const imageHeight = Display.w1(101);
//单行文本高度
const textLineHeight = Display.w1(22);
exports.ex_textLineHeight = textLineHeight;
//每行文字数
const textNum = 25;

//间距高度
const marginTopImgHeight = Display.w1(8);
exports.ex_marginTopImgHeight = marginTopImgHeight;
const marginTopEventHeight = Display.w1(16);
exports.ex_marginTopEventHeight = marginTopEventHeight;
const marginTopLineHeight = Display.w1(16);
exports.ex_marginTopLineHeight = marginTopLineHeight;

//分割线高度
const LineHeight = 1;
exports.ex_LineHeight = LineHeight;

//商品item高度
const eventHeight = Display.w1(60);
exports.eventItemHeight = eventHeight;

//底部操作栏高度
const bottomViewHeight = Display.w1(41);
exports.ex_bottomViewHeight = bottomViewHeight;

/**
 * 默认item计算高度
 * @param data
 */
var defaultNewItemHeight = function (data) {
    let totalHeight = 0;
    let d = {};
    try{
        if(data){
            let text = getNewText(data);
            let tHeight = getNewTextHeight(text);
            let lineNum = getNewTextLineNum(text);
            let images = getNewImage(data);
            let imagesHeight = getNewImageHeight(images);
            let events = getNewsEvent(data);
            let eHeight = getNewsEventHeight(events);

            totalHeight = merchantHeadHeight + tHeight + imagesHeight + eHeight + bottomViewHeight + marginTopLineHeight + LineHeight;
            // //间距
            if(imagesHeight){
                totalHeight = totalHeight + marginTopImgHeight;
            }
            //间距
            if(eHeight){
                totalHeight = totalHeight + marginTopEventHeight;
            }
            d.textHeight = tHeight;
            d.lineNum = lineNum;
            d.imageHeight = images == 1 ? singleImageHeight : imageHeight;
            d.imageParentHeight = images == 1 ? singleImageParentHeight : imageParentHeight ;
            d.imageViewTotalHeight = imagesHeight;
            d.eventHeight = eHeight;
            d.totalHeight = totalHeight;
            d.bottomViewHeight = bottomViewHeight;
            d.merchantHeadHeight = merchantHeadHeight;
            return d;
        }
    }catch (e) {
    }
    return null;
}
exports.defaultNewItemHeight = defaultNewItemHeight;

/**
 * merchant item计算高度
 * @param data
 */
var merchantNewItemHeight = function (data) {
    let totalHeight = 0;
    let d = {};
    try{
        if(data){
            let text = getNewText(data);
            let tHeight = getNewTextHeight(text);
            let lineNum = getNewTextLineNum(text);
            let images = getNewImage(data);
            let imagesHeight = getNewImageHeight(images);
            totalHeight = merchantHeadHeight + tHeight + imagesHeight + marginTopLineHeight + LineHeight + bottomViewHeight;
            //间距
            if(imagesHeight){
                totalHeight = totalHeight + marginTopImgHeight;
            }
            d.textHeight = tHeight;
            d.lineNum = lineNum;
            d.imageHeight = images == 1 ? singleImageHeight : imageHeight;
            d.imageParentHeight = images == 1 ? singleImageParentHeight : imageParentHeight ;
            d.imageViewTotalHeight = imagesHeight;
            d.totalHeight = totalHeight;
            d.bottomViewHeight = bottomViewHeight;
            d.merchantHeadHeight = merchantHeadHeight;
            return d;
        }
    }catch (e) {
    }
    return null;
}
exports.merchantNewItemHeight = merchantNewItemHeight;

/**
 * clerk item计算高度
 * @param data
 */
var clerkNewItemHeight = function (data) {
    return Display.w1(109);
}

exports.clerkNewItemHeight = clerkNewItemHeight;

/**
 * event item计算高度
 * @param data
 */
var eventNewItemHeight = function (data) {
    let iHeight = 0;
    let totalHeight = 0;
    let eventInfoHeight = Display.w1(50);
    let d = {};
    try{
        if(data){
            let text = getNewText(data);
            let tHeight = getNewTextHeight(text);
            let lineNum = getNewTextLineNum(text);
            let images = getNewImage(data);
            let imagesHeight = getNewImageHeight(images);

            totalHeight = merchantHeadHeight + tHeight + imagesHeight + marginTopLineHeight + eventInfoHeight + marginTopLineHeight + LineHeight + bottomViewHeight;
            //间距
            if(imagesHeight){
                totalHeight = totalHeight + marginTopImgHeight;
            }
            d.textHeight = tHeight;
            d.lineNum = lineNum;
            d.imageHeight = images == 1 ? singleImageHeight : imageHeight;
            d.imageParentHeight = images == 1 ? singleImageParentHeight : imageParentHeight ;
            d.imageViewTotalHeight = imagesHeight;
            d.totalHeight = totalHeight;
            d.bottomViewHeight = bottomViewHeight;
            d.merchantHeadHeight = merchantHeadHeight;
            d.eventInfoHeight = eventInfoHeight;
            return d;
        }
    }catch (e) {
    }

    return null;
}

exports.eventNewItemHeight = eventNewItemHeight;

/**
 * event item计算高度
 * @param data
 */
var platformNewItemHeight = function (data) {
    let headHeight = Display.w1(47);
    let marginViewHeight16 = Display.w1(16);
    let marginViewHeight12 = Display.w1(12);
    let totalHeight = 0;
    let d = {};
    try{
        if(data){
            let text = getNewText(data);
            let tHeight = getNewTextHeight(text);
            let lineNum = getNewTextLineNum(text);
            let images = getNewImage(data);
            let imagesHeight = getNewImageHeight(images);

            totalHeight = headHeight + LineHeight + marginViewHeight12 + tHeight + marginViewHeight12 + imagesHeight + bottomViewHeight  + marginTopLineHeight + LineHeight;
            //间距
            if(imagesHeight){
                totalHeight = totalHeight + marginViewHeight16;
            }
            d.textHeight = tHeight;
            d.lineNum = lineNum;
            d.imageHeight = images == 1 ? singleImageHeight : imageHeight;
            d.imageParentHeight = images == 1 ? singleImageParentHeight : imageParentHeight ;
            d.imageViewTotalHeight = imagesHeight;
            d.totalHeight = totalHeight;
            d.bottomViewHeight = bottomViewHeight;
            d.headHeight = headHeight;
            d.marginViewHeight12 = marginViewHeight12;
            d.marginViewHeight16 = marginViewHeight16;
            return d;
        }
    }catch (e) {
    }
    return null;
}

exports.platformNewItemHeight = platformNewItemHeight;

/**
 * event item计算高度
 * @param data
 */
var liveNewItemHeight = function (data) {
    return Display.w1(60);
}

exports.liveNewItemHeight = liveNewItemHeight;

var getNewTextLineNum = function (string) {
    let lineNum = 0;
    try{
        //预设每行的高度
        if(string && string.length>0 && string != null && string != undefined && string != ''){
            lineNum = Math.ceil(string.length / textNum);
            let nCount = string.split('\n').length - 1;
            lineNum += nCount;
            if(lineNum > 6){
                lineNum = 6;
            }
        }
    }catch(e){

    }
    return lineNum;
}

var getNewTextHeight = function (string) {
    let tHeight = 0;
    //预设每行的高度
    if(string && string.length>0){
        let hang = getNewTextLineNum(string);
        tHeight = hang * textLineHeight;
    }
    return tHeight;
}
exports.getNewTextHeight = getNewTextHeight;

/**
 * 获取动态文本函数
 * @param data
 * @returns {string}
 */
var getNewText = function (data) {
    let description = "";
    try {
        // if (data && data.description) {
        //     description = data.description;
        // }
        if (data && data.json && data.json.length > 0) {
            let jsonArr = util.jsonParse(data.json);
            for (let i = 0; i < jsonArr.length; i++) {
                let item = jsonArr[i];
                if (item.type == 'text') {
                    description = item.value;
                    break;
                }
            }
        }
    }catch (e) {
    }
    return description;
}

var getNewImageHeight = function (images) {
    let totalHeight = 0;
    if(images > 0){
        if(images == 1){
            totalHeight = singleImageParentHeight;
        }else if(images<4){
            totalHeight = imageParentHeight;
        }else if(images<7){
            totalHeight = imageParentHeight*2;
        }else{
            totalHeight = imageParentHeight*3;
        }
    }
    return totalHeight;
}

/**
 * 获取动态图片集合
 * @param data
 * @returns {[]}
 */
var getNewImage = function (data) {
    let imagesNum = 0;
    try {
       if (data && data.json) {
            var jsonDataArr = util.jsonParse(data.json);
            if (jsonDataArr && jsonDataArr.length > 0) {
                for (let i = 0; i < jsonDataArr.length; i++) {
                    if (jsonDataArr[i].type == 'image' && util.isImage(jsonDataArr[i].value)) {
                        imagesNum++;
                    }else if (jsonDataArr[i].type == 'video' || (jsonDataArr[i].type == 'image' && util.isVideo(jsonDataArr[i].value))) {
                        imagesNum++;
                    }else if (jsonDataArr[i].type == 'link') {
                        imagesNum++;
                    }else if (jsonDataArr[i].type == 'web' && jsonDataArr[i].value && jsonDataArr[i].value.value && jsonDataArr[i].value.image) {
                        imagesNum++;
                    }
                }
            }
       }else if (data && data.fileUrls && data.fileUrls.length) {
            for (let i = 0; i < data.fileUrls.length; i++) {
                imagesNum++;
            }
       }
    }catch (e) {

    }
    return imagesNum;
}

var getNewsEventHeight = function (events) {
    let eHeight = 0;

    if(events && events.length>0){
        eHeight = eventHeight;
    }
    return eHeight;
}

/**
 * 获取是否有商品
 * @param data
 * @returns {number}
 */
var getNewsEvent = function (data) {
    let events = 0;
    if (data && data.eventList && data.eventList.length) {
        events = data.eventList;
    }
    return events;
}

// 直播类型动态item跳转
var newLiveItemOpenView = function (live, merchantUserId, merchantCode) {
    if (live) {
        util.QueryEnterpriseLiveBroadcastList({userId:merchantUserId, code:merchantCode},0);
    }else {
        //DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GuideRealEstate', options:{userId:merchantUserId, code:merchantCode}});
        util.touchRouterWechat(merchantCode,'home',  {userId:merchantUserId, code:merchantCode});
    }
}

/**
 * 动态 item跳转
 * @param data
 */
var newsItemOpenView = function (data, externParams, permissionData) {
    if (data) {
        let scene = 'news';
        let sceneDT = data.id ? data.id : '';
        if (data.action) {
            if (data.action == 'merchant') {
                if (api.d.user && data.merchantCode) {
                    if(api.d.user && api.d.user.merchantCode && api.d.user.merchantCode == data.merchantCode){
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GuideRealEstate', options:{userId:data.userId, code:data.merchantCode, scene:scene, sceneDT:sceneDT}});
                    }else if(api.d.user && api.d.user.merchantCode && permissionData && permissionData.code && permissionData.code == api.d.user.merchantCode ){
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GuideRealEstate', options:{userId:data.userId, code:data.merchantCode, scene:scene, sceneDT:sceneDT}});
                    }else{
                        util.touchRouterWechat(data.merchantCode,'home',  {userId:data.userId, code:data.merchantCode, scene:scene, sceneDT:sceneDT});
                    }
                }else{
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GuideRealEstate', options:{userId:data.userId, code:data.merchantCode, scene:scene, sceneDT:sceneDT}});
                }
            }else if (data.action == 'clerk' || data.action == 'clerkHot' || data.action == 'clerkNew') {
                //暂时无跳转
            }else if (data.action == 'event') {
                if (data.params) {
                    var jsonData = util.jsonParse(data.params);
                    if (jsonData && jsonData.productTypeCode && jsonData.eventCode) {
                        let externData = jsonData.productTypeCode === 'estate' ? {
                            eventCode:jsonData.eventCode,
                        }: {
                            eventCode:jsonData.eventCode
                        }
                        DeviceEventEmitter.emit('NavView', {
                            func: 'navigate',
                            name: util.judgeIsEstate(jsonData.productTypeCode),
                            options: externData
                        })
                        //util.touchRouterWechat(data.merchantCode, 'event', externData);

                        if (api.d.user && data.merchantCode) {
                            if(api.d.user && api.d.user.merchantCode && api.d.user.merchantCode == data.merchantCode){
                                DeviceEventEmitter.emit('NavView', {
                                    func: 'navigate',
                                    name: util.judgeIsEstate(jsonData.productTypeCode),
                                    options: externData
                                })
                            }else if(api.d.user && api.d.user.merchantCode && permissionData && permissionData.code && permissionData.code == api.d.user.merchantCode ){
                                DeviceEventEmitter.emit('NavView', {
                                    func: 'navigate',
                                    name: util.judgeIsEstate(jsonData.productTypeCode),
                                    options: externData
                                })
                            }else{
                                util.touchRouterWechat(data.merchantCode, 'event', externData);
                            }
                        }else{
                            DeviceEventEmitter.emit('NavView', {
                                func: 'navigate',
                                name: util.judgeIsEstate(jsonData.productTypeCode),
                                options: externData
                            })                        }

                    } else if (jsonData && jsonData.eventCode) {
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{eventCode:jsonData.eventCode, scene:scene, sceneDT:sceneDT}});
                    }
                }
            }else if (data.action == 'live') {
                if (data.params) {
                    var paramsData = null;
                    paramsData = util.jsonParse(data.params);

                    if (paramsData && paramsData.merchantCode && paramsData.merchantUserId) {
                        //直播中进直播间，不直播进企业主页
                        if (externParams) {
                            newLiveItemOpenView(externParams.live, paramsData.merchantUserId, paramsData.merchantCode);
                        }else {
                            api.merchantStatus(paramsData.merchantCode,
                                (status, resultCode, message, apiData)=>{
                                    if (apiData) {
                                        newLiveItemOpenView(apiData.live, paramsData.merchantUserId, paramsData.merchantCode);
                                    }else{
                                        newLiveItemOpenView(0, paramsData.merchantUserId, paramsData.merchantCode);
                                    }
                                },
                                ()=>{
                                    newLiveItemOpenView(0, paramsData.merchantUserId, paramsData.merchantCode);
                                },
                            );
                        }
                    }
                }
            }else if (data.action == 'h5' || data.action == 'news') {
                if (data.params) {
                    var paramsData = util.jsonParse(data.params);
                    if (paramsData && paramsData.url) {
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'HtmlContent', options:{content:{title:"",url:paramsData.url}}});
                    }
                }
            }else {
                // console.warn('动态'+JSON.stringify(data))
                //
                //util.touchRouterWechat(data.merchantCode,'news',{data:data, permissionData:permissionData})

                if (api.d.user && data.merchantCode) {
                    if(api.d.user && api.d.user.merchantCode && api.d.user.merchantCode == data.merchantCode){
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantNewsDetail', options:{data:data, permissionData:permissionData}});
                    }else if(api.d.user && api.d.user.merchantCode && permissionData && permissionData.code && permissionData.code == api.d.user.merchantCode ){
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantNewsDetail', options:{data:data, permissionData:permissionData}});
                    }else{
                        util.touchRouterWechat(data.merchantCode,'news',{data:data, permissionData:permissionData})
                    }
                }else{
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantNewsDetail', options:{data:data, permissionData:permissionData}});
                }
            }
        }else {
            //util.touchRouterWechat(data.merchantCode,'news',{data:data, permissionData:permissionData})
             //DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantNewsDetail', options:{data:data, permissionData:permissionData}});
            // console.warn('动态'+JSON.stringify(data))
            if (api.d.user && data.merchantCode) {
                if(api.d.user && api.d.user.merchantCode && api.d.user.merchantCode == data.merchantCode){
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantNewsDetail', options:{data:data, permissionData:permissionData}});
                }else if(api.d.user && api.d.user.merchantCode && permissionData && permissionData.code && permissionData.code == api.d.user.merchantCode ){
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantNewsDetail', options:{data:data, permissionData:permissionData}});
                }else{
                    util.touchRouterWechat(data.merchantCode,'news',{data:data, permissionData:permissionData})
                }
            }else{
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantNewsDetail', options:{data:data, permissionData:permissionData}});
            }

        }
    }
}
exports.newsItemOpenView = newsItemOpenView;

/**
 * 动态 item高度
 * @param data
 */
var getNewsItemViewHeight = function (data) {
    if (data) {
        if (data.action) {
            if (data.action == 'merchant') {
                let heightData = merchantNewItemHeight(data)
                return heightData && heightData.totalHeight ? heightData.totalHeight : 0;
            }else if (data.action == 'clerk' || data.action == 'clerkHot' || data.action == 'clerkNew') {
                return clerkNewItemHeight(data);
            }else if (data.action == 'event') {
                let heightData = eventNewItemHeight(data);
                return heightData && heightData.totalHeight ? heightData.totalHeight : 0;
            }else if (data.action == 'live') {
                return liveNewItemHeight();
            }else if (data.action == 'h5' || data.action == 'news') {
                let heightData = platformNewItemHeight(data);
                return heightData && heightData.totalHeight ? heightData.totalHeight : 0;
            }
        }
        let heightData = defaultNewItemHeight(data)
        return heightData && heightData.totalHeight ? heightData.totalHeight : 0;
    }
    return 0;
}
exports.getNewsItemViewHeight = getNewsItemViewHeight;

//判断是否能编辑该动态
var canEditNews = function (data) {
    //1、平台发布东动态不能编辑
    //2、app发布的旧数据不能编辑，不符合新版发布界面条件的数据
    var canEdit = true;
    if (!data) {
        return {result: false, message: ""};
    }

    if (data && data.syncId) {
        return {result: false, message: "分店无法编辑总店同步发布的动态"};
    }

    if (data.platform == 1) {
        canEdit = false;
    }else if (data.json) {
        var jsonDataArr = util.jsonParse(data.json);

        var isImage = false;
        var isVideo = false;
        var isOther = false;
        var is3D = false;
        var textNum = 0;    //文本数量
        for (var i = 0; i < jsonDataArr.length; i++) {
            if (jsonDataArr[i].type == 'image') {
                isImage = true;
            } else if (jsonDataArr[i].type == 'video') {
                isVideo = true;
            } else if (jsonDataArr[i].type == 'text') {
                textNum++;
            } else if (jsonDataArr[i].type == 'web') {
                is3D = true;
            } else if (jsonDataArr[i].type == 'link') {
                if (jsonDataArr[i].is3D) {
                    is3D = true;
                } else {
                    isOther = true;
                }
            } else {
                isOther = true;
            }
        }
        if (isOther || (isImage && isVideo) || textNum > 1) {
            canEdit = false;
        }
    }

    if (!canEdit) {
        return {result: false, message: "此条动态内容无法在APP编辑，请前往PC后台编辑"};
    }

    return {result: true, message: ""};
}
exports.canEditNews = canEditNews;
