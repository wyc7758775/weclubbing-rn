import React, {PureComponent} from "react";
import {
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import PropTypes from "prop-types";
import styles from "../../../core/styles";
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";
import ImageCache from "../../../component/ImageCache";
import api from "../../../core/api";
import imUtil from "../../util/imUtil";
import NewsUtil from "../../../merchantNews/NewsUtil";
import Toast from "react-native-root-toast";
import MenuPopUpView from "../../component/MenuPopUpView";
import util from "../../../core/util";

export default class IMShareDynamicView extends PureComponent {

    constructor(props) {
        super(props);
    }
    componentWillMount() {
        const { data } = this.props;
        if (data.messageLoad) {
            this.sendDynamicMessage(data);
        }
    }

    sendDynamicMessage = (messageData) => {
        const { data, chatType, sessionId, shareSuccess, sendMsgCallback } = this.props;

        let DynamicData = null;
        try{
            if (data.text){
                DynamicData  = JSON.parse(data.text);
            }
        }catch(e){}

        if (messageData && messageData != null && messageData != undefined){
            let mesBody = null;
            if(chatType == 0){
                mesBody = messageData;
            }else {
                mesBody = Object.assign(messageData,{groupId:sessionId});
            }
            if (mesBody && mesBody.messageLoad) {
                delete mesBody.messageLoad;
                let jsonStr = JSON.stringify(mesBody);
                imUtil.sendaMessage(jsonStr, sessionId, chatType, (msgData) => {
                    if (msgData) {
                        if (sendMsgCallback) {
                            sendMsgCallback(msgData);
                        }
                        // 分享成功的同时判断有没有想说的话
                        if (DynamicData && DynamicData.shareTextMessage && DynamicData.shareTextMessage != '') {
                            mesBody.type = 'text';
                            mesBody.text = DynamicData.shareTextMessage;
                            mesBody.sendTime = imUtil.getCurrentDate();
                            mesBody.timestamp = new Date().getTime();
                            let jsonStr = JSON.stringify(mesBody);
                            let jsonTxt = {text: jsonStr};
                            shareSuccess(jsonTxt);
                            this.timer = setTimeout(() => {
                                imUtil.sendaMessage(jsonStr, sessionId, chatType, (value) => {
                                })
                                this.timer && clearTimeout(this.timer);
                            }, 1000);

                        }
                    } else {
                        if (sendMsgCallback) {
                            sendMsgCallback(false);
                        }
                    }
                })
            }
        }
    }

    openDynamicDetails = (newsData) =>{
        const { identity } = this.props;
        if(newsData && newsData.id){
            let params = {newsId: newsData.id};
            api.bizUserMerchantNewInfo(params, (status, resultCode, message, data) => {
                if (data && data.status != -1 || (data && identity =='oneself')){
                    NewsUtil.newsItemOpenView(data);
                } else {
                    Toast.show('该条动态不存在或已被发布者删除', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }

            }, (status, resultCode, message, data) => {
                Toast.show('该条动态不存在或已被发布者删除', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            });
        }
    }

    render() {

        const { data , identity, longShare, onSelect } = this.props;

        let DynamicData = null;
        try{
            if (data.text){
                if (data.text){
                    if (data.text.id){
                        DynamicData = data.text;
                    } else {
                        DynamicData  = JSON.parse(data.text);
                    }
                }
            }
        }catch(e){}

        if (DynamicData == null || DynamicData == undefined){
            return null;
        }

        let merchantName = '';
        let merchantUrl = '';
        let imageUrl = '';
        let title = '';
        let description = '';

        try{
            merchantName = DynamicData.merchant && DynamicData.merchant.name ? DynamicData.merchant.name + '的动态' : DynamicData.merchantName ? DynamicData.merchantName  + '的动态' :  '';
            merchantUrl = DynamicData.merchant && DynamicData.merchant.heading ? DynamicData.merchant.heading : DynamicData.merchant && DynamicData.merchant.bgUrls && DynamicData.merchant.bgUrls.length > 0 ? DynamicData.merchant.bgUrls[0] : DynamicData.headimg ? DynamicData.headimg : '';
            imageUrl = DynamicData.imgUrl ? DynamicData.imgUrl : '';
            if (imageUrl == ''){
                let fileArr = DynamicData && DynamicData.fileUrls && DynamicData.fileUrls.length > 0 ? DynamicData.fileUrls : [];
                if (fileArr.length > 0){
                    if (util.isImage(fileArr[0])) {
                        imageUrl = fileArr[0];
                    }else if (util.isVideo(fileArr[0])) {
                        let dataUrl = api.toSource(fileArr[0]);
                        imageUrl = api.toSource(util.videoShotImg(dataUrl.uri)).uri;
                    }
                }
            }
            title = DynamicData.title ? DynamicData.title : '';
            description = DynamicData.description ? DynamicData.description : '';
        }catch(e){}
        let disabled = imUtil.fetchTimeDifference(data && data.timestamp ? data.timestamp : '');
        return(
            <View style={[styles.line,styles.top,
                {
                    width:Display.w1(232),
                    marginBottom:Display.w1(15),
                    marginRight:Display.w1(10),
                    marginLeft:identity == 'oneself' ? 0 : Display.w1(6),
                    marginTop: identity == 'oneself' ? 0 : 5,
                    backgroundColor:'#ffffff',
                    borderRadius: 4
                }]}>
                <View style={[{padding:Display.w1(8)}]}>
                    <View>
                        <View style={[styles.middle,styles.line]}>
                            <ImageCache width={Display.w1(18)} height={Display.w1(18)} borderRadius={9} source={api.toSource(merchantUrl)}/>
                            <TextView style={[{fontSize:11,color:"#37424D",marginLeft: 5, maxWidth: 170}]} numberOfLines={1}>{merchantName}</TextView>
                        </View>
                        {
                            description && description != '' ?
                                <View style={[styles.center,{marginTop: 5, maxWidth: 210}]}>
                                    <TextView style={[{fontSize:14,color:"#37424D"}]} numberOfLines={2}>{description}</TextView>
                                </View> : null
                        }
                        {
                            imageUrl != '' && imageUrl != undefined && imageUrl != null ?
                                <View style={[{marginTop: 8, borderRadius: 4}]}>
                                    <ImageCache borderRadius={4} width={Display.w1(216)} height={Display.w1(216)} source={api.toSource(imageUrl)}/>
                                </View> : null
                        }
                        {
                            DynamicData.isMainStore && DynamicData.isMainStore != '' ?
                                <View style={[styles.line,{marginTop:12}]}>
                                    <Image style={{width:Display.w1(11),height:Display.w1(12)}} source={require("../../../message/image/icon_branchstore.png")}/>
                                    <TextView style={[{fontSize:10,color:"#D8D8D8",marginLeft: 5}]} numberOfLines={1}>{DynamicData.isMainStore}</TextView>
                                </View> : null
                        }
                    </View>
                </View>
            </View>
        );
    }

}
IMShareDynamicView.propTypes = {
    data:PropTypes.object,
    identity:PropTypes.string,
    chatType:PropTypes.number,
    othersData:PropTypes.object,
    backTextData:PropTypes.object,
    longShare:PropTypes.func,
    shareSuccess:PropTypes.func,
    sessionId:PropTypes.string,
    onSelect:PropTypes.func,
    sendMsgCallback:PropTypes.func,
}
IMShareDynamicView.defaultProps = {
    identity:'',
    data:null,
    chatType:0,
    othersData:null,
    backTextData:null,
    longShare:null,
    shareSuccess:null,
    sessionId:'',
    onSelect:null,
    sendMsgCallback:null,
}
