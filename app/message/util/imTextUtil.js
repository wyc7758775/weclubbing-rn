//单行文本高度
import imUtil
    from "./imUtil";
import api
    from "../../core/api";
import util
    from "../../core/util";

const textHeight = 20;
//每行文字数
const textNum = 13;
//解析消息
let parseTheMessage = function (data) {
    let obj = null;
    if (data){
        try{
            if(data.ext){
                obj = data.ext;
            }else{
                if (data.text != null && data.text != undefined && data.text.replace(/\s*/g,"") != "") {
                    obj = JSON.parse(data.text);
                }else{
                    obj =  {type:'text',text:''}
                }
            }
        }catch (e) {}
    }
    return obj;
}

// 计算文本有多少
let getNewTextLineNum = function (data) {
    let lineNum = 1;
    if (data) {
        let msgData = parseTheMessage(data);
        if (msgData && msgData.text && msgData.type) {
            let string = msgData.text;
            try{
                // 给出每一个消息体的高度
                if (msgData.type == 'text'){
                    //预设每行的高度
                    if(string && string.length>0 && string != null && string != undefined && string != ''){
                        lineNum = Math.ceil(string.length / textNum);
                        let nCount = string.split('\n').length;
                        lineNum += nCount;
                    }
                } else if (msgData.type == 'image') {
                    lineNum = 150;
                } else if (msgData.type == 'goods') {
                    lineNum = 150;
                } else if (msgData.type == 'Card') {
                    lineNum = 150;
                } else if (msgData.type == 'learn') {
                    lineNum = 150;
                } else if (msgData.type == 'audio') {
                    lineNum = 150;
                } else if (msgData.type == 'shareGoods') {
                    lineNum = 150;
                } else if (msgData.type == 'shareCard') {
                    lineNum = 150;
                } else if (msgData.type == 'shareGoods') {
                    lineNum = 150;
                } else if (msgData.type == 'shareMerchant') {
                    lineNum = 150;
                } else if (msgData.type == 'shareLive') {
                    lineNum = 150;
                } else if (msgData.type == 'shareDynamic') {
                    lineNum = 150;
                } else if (msgData.type == 'shareLearn') {
                    lineNum = 150;
                } else if (msgData.type == 'joinGroup') {
                    lineNum = 150;
                }
            }catch(e){

            }
        }
    }
    return lineNum;
}
exports.calculateHeightMessageBody = function (data) {
    let tHeight = 0;
    //预设每行的高度
    if(data){
        let msgData = parseTheMessage(data);
        // 给出每一个消息体的高度
        if (msgData.type == 'text'){
            let hang = getNewTextLineNum(data);
            tHeight = hang * textHeight;
        } else if (msgData.type == 'image') {
            tHeight = 150;
        } else if (msgData.type == 'goods') {
            tHeight = 150;
        } else if (msgData.type == 'Card') {
            tHeight = 150;
        } else if (msgData.type == 'learn') {
            tHeight = 150;
        } else if (msgData.type == 'audio') {
            tHeight = 150;
        } else if (msgData.type == 'shareGoods') {
            tHeight = 150;
        } else if (msgData.type == 'shareCard') {
            tHeight = 150;
        } else if (msgData.type == 'shareGoods') {
            tHeight = 150;
        } else if (msgData.type == 'shareMerchant') {
            tHeight = 150;
        } else if (msgData.type == 'shareLive') {
            tHeight = 150;
        } else if (msgData.type == 'shareDynamic') {
            tHeight = 150;
        } else if (msgData.type == 'shareLearn') {
            tHeight = 150;
        } else if (msgData.type == 'joinGroup') {
            tHeight = 150;
        }
    }
    return tHeight;
}

// 转发的标题与图片
exports.forwardingContent = function (messageData) {
    let titleAndImage = {};
    switch (messageData.type) {
        case 'text':
            titleAndImage.title = messageData.text;
            titleAndImage.image = '';
            break
        case 'image':
            titleAndImage.title = '';
            titleAndImage.image = messageData.text;
            break
        case 'shareUrl':
            let imaUrl = '';
            let title = '';
            let cuImageData = null;
            if (messageData.text) {
                if (messageData.text.cover) {
                    cuImageData = messageData.text;
                }else {
                    cuImageData = parseTheMessage(messageData);
                }
                if (cuImageData) {
                    if (cuImageData.cover){
                        imaUrl = cuImageData.cover;
                    }
                    if (cuImageData.title) {
                        title = cuImageData.title;
                    }
                }
            }
            titleAndImage.title = title;
            titleAndImage.image = imaUrl;
            break
        case 'videos':
            let videoImageUrl = '';
            try{
                if (messageData.text) {
                    //视频第一贞
                    let dataUrl = api.toSource(messageData.text);
                    videoImageUrl = api.toSource(util.videoShotImg(dataUrl.uri)).uri;
                }
            }catch(e){}
            titleAndImage.title = '';
            titleAndImage.image = videoImageUrl;
            break
        case 'goods':
            let goodsData = null;
            try{
                if (messageData.text){
                    if (messageData.text.code){
                        goodsData = messageData.text;
                    } else {
                        goodsData  = JSON.parse(messageData.text);
                    }
                }
            }catch(e){}

            if (goodsData == null || goodsData == undefined){
                return null;
            }
            let fileUrls = null;
            let fileImg = "";
            let goodsDataTitle = "";
            try{
                if (goodsData.fileJson) {
                    try{
                        if (goodsData.fileJson.illustration) {
                            fileUrls = goodsData.fileJson;
                        }else {
                            fileUrls  = JSON.parse(goodsData.fileJson);
                        }
                    }catch(e){}
                }
                if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
                    fileImg = fileUrls.illustration[0];
                }
                goodsDataTitle = goodsData.title ? goodsData.title : ''
            }catch(e){}
            titleAndImage.title = goodsDataTitle;
            titleAndImage.image = fileImg;
            break
        case 'Card':
            let cardData = null;
            try{
                cardData = JSON.parse(messageData.text);
            }catch(e){}
            titleAndImage.title = cardData.name + '的名片，请存惠！';
            titleAndImage.image = cardData.headimg;
            break
        case 'learn': case 'shareLearn':
            let learnData = null;
            try{
                learnData  = JSON.parse(messageData.text);
            }catch(e){}
            let learnTitle = '';
            let learnImage = '';
            if (learnData) {
                title = learnData && learnData.title ? learnData.title : "";
                if(title){
                    title = title.replace(/[\r\n]/g,"");
                }
                if (learnData && learnData.icon) {
                    learnImage = api.toSource(learnData.icon)
                }
            }
            titleAndImage.title = learnTitle;
            titleAndImage.image = learnImage;
            break
        case 'audio':

            break
        case 'shareGoods':
            let shareGoodsData = null;
            try{
                if (messageData.text){
                    if (messageData.text.imgUrl){
                        shareGoodsData = messageData.text;
                    }else {
                        shareGoodsData  = JSON.parse(messageData.text);
                    }
                }
            }catch(e){}

            if (shareGoodsData == null || shareGoodsData == undefined){
                return null;
            }
            let shareGoodsUrl = '';
            let shareGoodsTitle = '';
            try{
                shareGoodsTitle = shareGoodsData.title ? shareGoodsData.title : '';
                shareGoodsUrl = shareGoodsData.imgUrl  ? shareGoodsData.imgUrl : '';
            }catch(e){}
            titleAndImage.title = shareGoodsTitle;
            titleAndImage.image = shareGoodsUrl;
            break
        case 'shareMerchant':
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
            let merchantImg = '';
            let shareMerchantName = '';
            if (merchantData) {
                try{
                    merchantImg = merchantData.headimg ? merchantData.headimg : '';
                    shareMerchantName = merchantData.name ? merchantData.name : '';
                }catch(e){}
            }
            titleAndImage.title = shareMerchantName;
            titleAndImage.image = merchantImg;
            break
        case 'shareCard':
            let cardDataSource  = null;
            try{
                if (messageData.text){
                    cardDataSource = JSON.parse(messageData.text);
                }
            }catch(e){}

            if (cardDataSource == null || cardDataSource == undefined){
                return null;
            }
            let shareCardData = cardDataSource.data;
            let cardName = '';
            let shareCardImage = '';
            try{
                cardName = shareCardData.name ? shareCardData.name :  shareCardData.clerkName ? shareCardData.clerkName : '';
                shareCardImage = shareCardData.headimg ? shareCardData.headimg : shareCardData.imgUrl ? shareCardData.imgUrl : '';
            }catch(e){}
            titleAndImage.title = cardName;
            titleAndImage.image = shareCardImage;
            break
        case 'shareLive':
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
            let chatRoomBgUrl = '';
            let chatRoomName = '';
            if (liveData){
                try{
                    chatRoomBgUrl = liveData.chatRoomBgUrl ? liveData.chatRoomBgUrl : liveData.liveBg && liveData.liveBg != undefined ?  liveData.liveBg : '';
                    chatRoomName = liveData.chatRoomName ? liveData.chatRoomName : liveData.title ? liveData.title : '';
                }catch(e){}
            }
            titleAndImage.title = chatRoomName;
            titleAndImage.image = chatRoomBgUrl;
            break
        case 'shareDynamic':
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

            if (DynamicData == null || DynamicData == undefined){
                return null;
            }

            let merchantDynamicName = '';
            let merchantUrl = '';
            let imageUrlUrl = '';
            let titleDynam = '';
            let description = '';

            try{
                merchantDynamicName = DynamicData.merchant && DynamicData.merchant.name ? DynamicData.merchant.name + '的动态' : DynamicData.merchantName ? DynamicData.merchantName  + '的动态' :  '';
                merchantUrl = DynamicData.merchant && DynamicData.merchant.heading ? DynamicData.merchant.heading : DynamicData.merchant && DynamicData.merchant.bgUrls && DynamicData.merchant.bgUrls.length > 0 ? DynamicData.merchant.bgUrls[0] : DynamicData.headimg ? DynamicData.headimg : '';
                imageUrlUrl = DynamicData.imgUrl ? DynamicData.imgUrl : '';
                if (imageUrlUrl == ''){
                    let fileArr = DynamicData && DynamicData.fileUrls && DynamicData.fileUrls.length > 0 ? DynamicData.fileUrls : [];
                    if (fileArr.length > 0){
                        if (util.isImage(fileArr[0])) {
                            imageUrlUrl = fileArr[0];
                        }else if (util.isVideo(fileArr[0])) {
                            let dataUrl = api.toSource(fileArr[0]);
                            imageUrlUrl = api.toSource(util.videoShotImg(dataUrl.uri)).uri;
                        }
                    }
                }
                titleDynam = DynamicData.title ? DynamicData.title : '';
                description = DynamicData.description ? DynamicData.description : '';
            }catch(e){}
            titleAndImage.title = merchantDynamicName;
            titleAndImage.image = imageUrlUrl;
            break
    }
    return titleAndImage;
}
