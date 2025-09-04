import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    Image,
    Platform,
    Text,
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
import MenuPopUpView from "../../component/MenuPopUpView";

export default class IMShareCardView extends PureComponent {

    constructor(props) {
        super(props);
    }

    componentWillMount() {
        const { data } = this.props;
        if (data.messageLoad) {
            this.sendCardMessage(data);
        }
    }

    sendCardMessage = (messageData) => {
        const { data, chatType, sessionId, shareSuccess, sendMsgCallback } = this.props;
        let cardDataSource  = null;
        try{
            if (data.text){
                cardDataSource = JSON.parse(data.text);
            }
        }catch(e){}

        if (cardDataSource == null || cardDataSource == undefined){
            return null;
        }
        let cardData = cardDataSource.data;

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
                imUtil.sendaMessage(jsonStr,sessionId,chatType,(msgData)=>{
                    if (msgData) {
                        if (sendMsgCallback) {
                            sendMsgCallback(msgData);
                        }
                        // 分享成功的同时判断有没有想说的话
                        if (cardData && cardData.shareTextMessage && cardData.shareTextMessage != '') {
                            mesBody.type = 'text';
                            mesBody.text = cardData.shareTextMessage;
                            mesBody.sendTime = imUtil.getCurrentDate();
                            mesBody.timestamp = new Date().getTime();
                            let jsonStr = JSON.stringify(mesBody);
                            let jsonTxt = {text:jsonStr};
                            shareSuccess(jsonTxt);
                            this.timer = setTimeout(()=>{
                                imUtil.sendaMessage(jsonStr,sessionId,chatType,(value)=>{})
                                this.timer && clearTimeout(this.timer);
                            },1000);

                        }
                    }else {
                        if (sendMsgCallback) {
                            sendMsgCallback(false);
                        }
                    }
                })
            }
        }
    }

    openCardDetails = (data) =>{
        if (data){
            imUtil.personalBusinessCardDetails(data);
        }
    }

    render() {

        const { data , identity, longShare, onSelect } = this.props;

        let cardDataSource  = null;
        try{
            if (data.text){
                cardDataSource = JSON.parse(data.text);
            }
        }catch(e){}

        if (cardDataSource == null || cardDataSource == undefined){
            return null;
        }
        let cardData = cardDataSource.data;
        let merchantName = '';
        let merchantHeadimg = '';
        let cardName = '';
        let headimg = '';
        let position = '';
        try{
            merchantName = cardData.merchantName ? cardData.merchantName : cardData.companyName ? cardData.companyName : '';
            merchantHeadimg = cardData.merchantHeadimg ? cardData.merchantHeadimg : cardData.bg && cardData.bg.length > 0 ? cardData.bg[0] : '';
            cardName = cardData.name ? cardData.name :  cardData.clerkName ? cardData.clerkName : '';
            headimg = cardData.headimg ? cardData.headimg : '';
            position = cardData.position ? cardData.position : '';
        }catch(e){}
        let disabled = imUtil.fetchTimeDifference(data && data.timestamp ? data.timestamp : '');
        return(
            <View style={[styles.line,styles.top, styles.right,
                {
                    width:Display.w1(240),
                    marginBottom:Display.w1(15),
                    marginRight:Display.w1(10),
                    marginLeft:identity == 'oneself' ? 0 : Display.w1(6),
                    marginTop: identity == 'oneself' ? 0 : 5 ,
                    backgroundColor:'#ffffff',
                    borderRadius:4
                }]}>
                <View style={[{padding:Display.w1(10)}]}>
                    <TextView style={[styles.fontTitle15]} numberOfLines={2}>{merchantName}</TextView>
                    <View style={[{marginTop:Display.w1(8)}]}>
                        <ImageCache width={Display.w1(220)} height={Display.w1(180)} source={api.toSource(merchantHeadimg)}/>
                        <View style={[styles.absolute]}>
                            <Image style={{width:Display.w1(220),height:Display.w1(180)}} source={require("../../../message/image/im_share_maskbg.png")}/>
                        </View>
                        <View style={[styles.absolute,{marginLeft:Display.w1(6),marginRight:Display.w1(6),bottom:6,width:Display.w1(208),padding: Display.w1(6),backgroundColor:'#ffffff',borderRadius:4}]}>
                            <View style={[styles.line,styles.middle]}>
                                <ImageCache width={Display.w1(30)} height={Display.w1(30)} source={api.toSource(headimg)}/>
                                <View style={[styles.center,{marginLeft:Display.w1(5)}]}>
                                    <View style={[styles.line,styles.bottom]}>
                                        <TextView style={[{maxWidth:Display.w1(60),fontSize:12,color:"#323232"}]} numberOfLines={1}>{cardName}</TextView>
                                        <TextView style={[{maxWidth:Display.w1(60),fontSize:10,color:"#A0A0A0",marginLeft:4}]} numberOfLines={1}>{position}</TextView>
                                    </View>
                                    <TextView style={[{maxWidth:Display.w1(120),fontSize:10,color:"#A0A0A0",marginTop:5}]} numberOfLines={1}>{merchantName}</TextView>
                                </View>
                                <View style={[styles.flex]}/>
                                <Image style={{width:Display.w1(15),height:Display.w1(14),marginRight:Display.w1(10)}} source={require("../../../message/image/im_icon_call.png")}/>
                            </View>
                        </View>
                    </View>
                </View>
            </View>
        );
    }

}
IMShareCardView.propTypes = {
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
IMShareCardView.defaultProps = {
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
