import imUtil from "./imUtil";
import {DeviceEventEmitter} from "react-native";
import util from "../../core/util";
import api from "../../core/api";
import NewsUtil from "../../merchantNews/NewsUtil";
import Toast from "react-native-root-toast";
import imApi from "../service";

// 菜单栏
exports.menuOptionsArr = function (data, messageData, identity) {
    let menuPopUpArr = [];
    if (messageData.type != 'redEnvelope') {
        if (messageData.type != 'audio'){
            menuPopUpArr.push({text:'转发'});
        }
        if (messageData.type == 'text'){
            menuPopUpArr.unshift({text:'复制'})
        }
        if (identity != 'others'){
            let timestamp = data && data.timestamp ? data.timestamp : messageData && messageData.timestamp ? messageData.timestamp : '';
            let disabled = imUtil.fetchTimeDifference(timestamp);
            if (disabled) {
                menuPopUpArr.push({text:'撤回'});
            }
        }
    }
    return menuPopUpArr;
}

// 菜单点击事件
exports.menuOptionsevent = function (data, messageData, identity, imageHistoryArr, callback) {
    switch (messageData.type) {
        case 'text':
            openUrl(messageData);
            break
        case 'image':
            openImageUrl(messageData, imageHistoryArr);
            break
        case 'shareUrl':
            openGraphicLinks(messageData);
            break
        case 'videos':
            openAliyunPlayView(messageData);
            break
        case 'goods':
            openGoodsDetails(messageData);
            break
        case 'Card':
            openCard(messageData);
            break
        case 'learn': case 'shareLearn':
            openLearnWeb(messageData);
            break
        case 'audio':

            break
        case 'shareGoods':
            openShareGoodsDetails(messageData);
            break
        case 'shareMerchant':
            openMerchantDetails(messageData);
            break
        case 'shareCard':
            openCard(messageData);
            break
        case 'shareLive':
            openLiveDetails(messageData);
            break
        case 'shareDynamic':
            openDynamicDetails(messageData,identity);
            break
        case 'redEnvelope':
            openRedEnvelope(messageData,callback);
            break
    }
}

// 网址
const openUrl = function (messageData) {
    if (messageData.text){
        let isUrl = imUtil.detectionIsHttpsUsl(messageData.text);
        if (isUrl) {
            let reg =/[\u4e00-\u9fa5]/g;
            let str = messageData.text;
            let resultUrl = str.replace(reg, "");
            let Urlindex = resultUrl.lastIndexOf("http");
            let sliceUrl = resultUrl.slice(Urlindex,resultUrl.length);
            let txtUrl = sliceUrl.replace(/\s+/g, "");
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'HtmlContent', options:{content:{title:'',url:txtUrl}}});
        }
    }
}


// 图片
const openImageUrl = function (messageData, imageHistoryArr) {
    if (messageData && messageData.text) {
        let imageUrl = messageData.text;
        let imageIndex = 0;
        imageHistoryArr.map((item,index)=>{
            if (item && imageUrl && item == imageUrl) {
                imageIndex = index;
            }
        });
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MediaPageView", options:{list:imageHistoryArr, index:imageIndex}});
    }
}

// 图文链接
const openGraphicLinks = function (messageData) {
    let cuImageData = null;
    let link = '';
    try{
        if (messageData.text) {
            if (messageData.text.cover) {
                cuImageData = messageData.text;
            }else {
                cuImageData = imUtil.parseTheMessage(messageData);
            }
            if (cuImageData) {
                if (cuImageData.url) {
                    link = cuImageData.url;
                    if (link != ''){
                        openUrl(link);
                    }
                }
            }
        }
    }catch(e){}
}

// 视频
const openAliyunPlayView = function (messageData) {
    if (messageData && messageData.text) {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"AliyunPlayView",options:{url:messageData.text}});
    }
}

// 商品
const openGoodsDetails = function (messageData) {
    let goodsData = null;
    try{
        if (messageData.text){
            if (messageData.text.code || messageData.text.imgUrl){
                goodsData = messageData.text;
            } else {
                goodsData  = JSON.parse(messageData.text);
            }
        }
    }catch(e){}
    let typeCode = goodsData && goodsData.typeCode ? goodsData.typeCode : goodsData && goodsData.product && goodsData.product.typeCode ? goodsData.product.typeCode : null;
    if (goodsData && typeCode && goodsData.code){
        let externData =  typeCode === 'estate'?  {
            eventCode: goodsData.code
        }: {}
        let options = Object.assign({data: goodsData}, externData )
        // DeviceEventEmitter.emit('NavView', {
        //     func: 'navigate',
        //     name: util.judgeIsEstate(typeCode),
        //     options: options
        // })

        if(goodsData.merchant){
            util.touchRouterWechat(goodsData.merchant.code, 'event', options);
        }else{
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: util.judgeIsEstate(typeCode),
                options: options
            })
        }
    }
}

// 名片
const openCard = function (messageData) {
    let cardData = imUtil.parseTheMessage(messageData);
    if (cardData && cardData.userCode) {
        cardData.data['userCode'] = cardData.userCode;
    }
    if (cardData.data){
        imUtil.personalBusinessCardDetails({...cardData.data, ...{customMessage: cardData.titleString}});
    } else {
        imUtil.personalBusinessCardDetails(cardData);
    }

}

// 学习园地
const openLearnWeb = function (messageData) {
    let learnData = null;
    try{
        if (messageData && messageData.text) {
            learnData  = JSON.parse(messageData.text);
        }
    }catch(e){}
    if (learnData){
        let url = '';
        let typePage = 'details';
        if (learnData.jumpUrl && learnData.jumpUrl !== null){
            if (api.d.user && api.d.user.code) {
                if (learnData.jumpUrl != ''){
                    url = learnData.jumpUrl;
                    typePage = 'class';
                } else {
                    url = util.learningCornerHTML(learnData);
                }
            }
        }else {
            if (learnData.media && learnData.media != ''){
                url = util.jumpHTMLDetail(learnData);
            } else {
                url = util.learningCornerHTML(learnData);
                typePage = 'class';
            }
        }
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MineLearningHtml', options:{content:{title:learnData.title, url:url,levelPage:1,data:learnData,typePage:typePage}}});
    }
}

// 分享商品
const openShareGoodsDetails = function (messageData) {
    let goodsData = null;
    try{
        if (messageData.text){
            if (messageData.text.imgUrl){
                goodsData = messageData.text;
            }else {
                goodsData  = JSON.parse(messageData.text);
            }
        }
    }catch(e){}
    if (goodsData && goodsData.product && goodsData.product.typeCode && goodsData.product.typeCode && goodsData.code){
        let externData = goodsData.product.typeCode === 'estate'?  {
            eventCode: goodsData.code
        }: {clerk_node:goodsData.clerkCode?goodsData.clerkCode:''}
        let options = Object.assign({data: goodsData}, externData )
        // DeviceEventEmitter.emit('NavView', {
        //     func: 'navigate',
        //     name: util.judgeIsEstate(goodsData.product.typeCode),
        //     options: options
        // })

        if(goodsData.merchant){
            util.touchRouterWechat(goodsData.merchant.code, 'event', options);
        }else{
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: util.judgeIsEstate(goodsData.product.typeCode),
                options: options
            })
        }
    }
}

// 分享企业
const openMerchantDetails = function (messageData) {
    if (messageData){
        let merchantData = null;
        try{
            if (messageData.text){
                if (messageData.text.name){
                    merchantData = messageData.text;
                } else {
                    merchantData  = JSON.parse(messageData.text);
                }
            }
        }catch(e){}
        if (merchantData.userCode) {
            console.warn(merchantData.userCode)
        }
        let userCode = merchantData && merchantData.userCode ? merchantData.userCode : '';
        //DeviceEventEmitter.emit('NavView',{func:'navigate', name:"GuideRealEstate", options:{userId:merchantData.userId, code:merchantData.code, userCode:userCode}});
        util.touchRouterWechat(merchantData.code,'home',  {userId:merchantData.userId, code:merchantData.code, userCode:userCode});

    }
}

const openLiveDetails = function (messageData) {
    let liveData = null;
    try{
        if (messageData.text){
            if (messageData.text.merchantCode) {
                liveData = messageData.text;
            }else{
                liveData = JSON.parse(messageData.text);
            }
        }
    }catch(e){}
    if (liveData) {
        util.QueryEnterpriseLiveBroadcastList(liveData,1);
    }
}

const openDynamicDetails = function (messageData,identity) {
    let DynamicData = null;
    try{
        if (messageData.text){
            if (messageData.text){
                if (messageData.text.id){
                    DynamicData = messageData.text;
                } else {
                    DynamicData  = JSON.parse(messageData.text);
                }
            }
        }
    }catch(e){}
    if(DynamicData && DynamicData.id){
        let params = {newsId: DynamicData.id};
        api.bizUserMerchantNewInfo(params, (status, resultCode, message, data) => {
            if (data && data.status != -1 || (data && identity =='oneself')){
                if (DynamicData && DynamicData.userCode) {
                    data['userCode'] = DynamicData.userCode;
                }
                NewsUtil.newsItemOpenView(data);
            } else {
                Toast.show('该条动态不存在或已被发布者删除', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }

        }, (status, resultCode, message, data) => {
            Toast.show('该条动态不存在或已被发布者删除', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }
}

// 点开红包
const openRedEnvelope = function (messageData,callback) {
    if (messageData && messageData.attachedType && messageData.attachedCode){
        if (messageData.attachedType == 'dynamic') {
            let params = {newsId: messageData.attachedCode};
            if (callback) {
                callback({type:'redEnvelope',loading:true});
            }
            api.bizUserMerchantNewInfo(params, (status, resultCode, message, data) => {
                if (callback) {
                    callback({type:'redEnvelope',loading:false});
                }
                if (data && data.status != -1 && data.status != 2){
                    if (data && data.userCode) {
                        data['userCode'] = data.userCode;
                    }
                    data['messageData'] = messageData;
                    NewsUtil.newsItemOpenView(data);
                } else {
                    if ( messageData && messageData.merchantCode && messageData.merchantUserId) {
                        // DeviceEventEmitter.emit('NavView',{func:'navigate', name:"GuideRealEstate", options:{
                        //         userId:messageData.merchantUserId,
                        //         code:messageData.merchantCode,
                        //         messageData:messageData
                        //     }});
                        util.touchRouterWechat(messageData.merchantCode,'home',  {
                            userId:messageData.merchantUserId,
                            code:messageData.merchantCode,
                            messageData:messageData
                        });

                    }
                }
            }, (status, resultCode, message, data) => {
                if (callback) {
                    callback({type:'redEnvelope',loading:false});
                }
                if ( messageData && messageData.merchantCode && messageData.merchantUserId) {
                    // DeviceEventEmitter.emit('NavView',{func:'navigate', name:"GuideRealEstate", options:{
                    //         userId:messageData.merchantUserId,
                    //         code:messageData.merchantCode,
                    //         messageData:messageData
                    //     }});

                    util.touchRouterWechat(messageData.merchantCode,'home',  {
                        userId:messageData.merchantUserId,
                        code:messageData.merchantCode,
                        messageData:messageData
                    });
                }
            });
        }else if(messageData.attachedType == 'goods'){
            if (callback) {
                callback({type:'redEnvelope',loading:true});
            }
            imApi.getEventInfo({eventCode:messageData.attachedCode},
                (attachmentData)=>{
                    if (callback) {
                        callback({type:'redEnvelope',loading:false});
                    }
                    if (attachmentData && attachmentData.product && attachmentData.product.typeCode && attachmentData.product.typeCode && attachmentData.code){
                        let externData = attachmentData.product.typeCode === 'estate'?  {
                            eventCode: attachmentData.code
                        }: {clerk_node:attachmentData.clerkCode?attachmentData.clerkCode:''}
                        attachmentData['messageData'] = messageData;
                        let options = Object.assign({data: attachmentData}, externData )
                        // DeviceEventEmitter.emit('NavView', {
                        //     func: 'navigate',
                        //     name: util.judgeIsEstate(attachmentData.product.typeCode),
                        //     options: options
                        // })

                        if(attachmentData.merchant){
                            util.touchRouterWechat(attachmentData.merchant.code, 'event', options);
                        }else{
                            DeviceEventEmitter.emit('NavView', {
                                func: 'navigate',
                                name: util.judgeIsEstate(attachmentData.product.typeCode),
                                options: options
                            })
                        }
                    }
                },
                ()=>{
                    if (callback) {
                        callback({type:'redEnvelope',loading:false});
                    }
                });
        }
    }
}
