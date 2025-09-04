import React, {PureComponent} from "react";
import {
    Image,
    Text,
    View
} from "react-native";
import PropTypes from "prop-types";
import util from "../../../core/util";
import styles from "../../../core/styles";
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";
import ImageCache from "../../../component/ImageCache";
import api from "../../../core/api";
import imUtil from "../../util/imUtil";
import MenuPopUpView from "../../component/MenuPopUpView";

export default class IMShareLiveView extends PureComponent {

    constructor(props) {
        super(props);
    }

    componentWillMount() {
        const { data } = this.props;
        if (data.messageLoad) {
            this.sendLiveMessage(data);
        }
    }

    sendLiveMessage = (messageData) => {
        const { data, chatType, sessionId, shareSuccess, sendMsgCallback } = this.props;

        let liveData = null;
        try{
            if (data.text){
                liveData  = JSON.parse(data.text);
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
                        if (liveData && liveData.shareTextMessage && liveData.shareTextMessage != '') {
                            mesBody.type = 'text';
                            mesBody.text = liveData.shareTextMessage;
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

    openLiveDetails = (liveData) => {
        if (liveData && liveData.merchantCode) {
            api.merchantStatus(liveData.merchantCode, (status, resultCode, message, data) =>{
                if (data){
                    let lastData = Object.assign(liveData,data);
                    util.QueryEnterpriseLiveBroadcastList(lastData,1);
                }
            });
        }
    }

    render() {

        const { data , identity, longShare, onSelect } = this.props;

        let liveData = null;
        try{
            if (data.text){
                if (data.text.merchantCode) {
                    liveData = data.text;
                }else{
                    liveData = JSON.parse(data.text);
                }
            }
        }catch(e){}

        if (liveData == null || liveData == undefined){
            return null;
        }

        let merchantHeadimg = '';
        let watchNumber = '';
        let chatRoomBgUrl = '';
        let chatRoomName = '';
        let merchantName = '';
        try{
            watchNumber = liveData.watchNumber && liveData.watchNumber != undefined ? liveData.watchNumber + '' : '';
            chatRoomBgUrl = liveData.chatRoomBgUrl ? liveData.chatRoomBgUrl : liveData.liveBg && liveData.liveBg != undefined ?  liveData.liveBg : '';
            chatRoomName = liveData.chatRoomName ? liveData.chatRoomName : liveData.title ? liveData.title : '';
            merchantName = liveData.enterpriseName ? liveData.enterpriseName : liveData.merchantName ? liveData.merchantName : '';
            merchantHeadimg = liveData.merchantHeadimg ? liveData.merchantHeadimg :  '';
            if (chatRoomBgUrl == null || chatRoomBgUrl == '') {
                chatRoomBgUrl = merchantHeadimg;
            }
        }catch(e){}
        let disabled = imUtil.fetchTimeDifference(data && data.timestamp ? data.timestamp : '');
        return(
            <View style={[styles.line,styles.top, styles.right,
                {
                    width:Display.w1(184),
                    marginBottom:Display.w1(15),
                    marginRight:Display.w1(10),
                    marginLeft:identity == 'oneself' ? 0 : Display.w1(6),
                    marginTop: identity == 'oneself' ? 0 : 5,
                    backgroundColor:'#ffffff',
                    borderRadius:4,
                }]}>
                <View style={[{padding:Display.w1(8)}]}>
                    <View>
                        <View style={[styles.middle,styles.line]}>
                            <ImageCache width={Display.w1(18)} height={Display.w1(18)} borderRadius={9} source={api.toSource(merchantHeadimg)}/>
                            <TextView style={[{fontSize:11,color:"#37424D",marginLeft: 5, maxWidth: 126}]} numberOfLines={1}>{merchantName}</TextView>
                        </View>
                        <View style={[{marginTop: 8, borderRadius: 4}]}>
                            <ImageCache borderRadius={4} width={Display.w1(168)} height={Display.w1(224)} source={api.toSource(chatRoomBgUrl)}/>
                            <View style={[styles.absolute,{borderRadius: 4}]}>
                                <Image style={{width:Display.w1(168),height:Display.w1(224),borderRadius: 4}} source={require("../../../message/image/im_share_maskbg.png")} />
                            </View>
                            <View style={[styles.absolute,{width:'100%',height:'100%',padding:Display.w1(10),borderRadius: 4}]}>
                                {/*<View style={[styles.editLine, {height:Display.w1(16)}]}>*/}
                                {/*    <View style={[styles.absolute, {backgroundColor:'#333333', borderRadius:8, width:Display.w1(watchNumber != '' ? 86 : 50), height:Display.w1(16), opacity:0.8}]}>*/}
                                {/*    </View>*/}
                                {/*    <Image style={{width:Display.w1(50), height:Display.w1(16)}} source={require('../../../img/mainhome/living.gif')}/>*/}
                                {/*    {*/}
                                {/*        watchNumber != '' ?*/}
                                {/*            <View style={[styles.editLine, {height:Display.w1(16), marginLeft:Display.w1(4), marginRight:Display.w1(2)}]}>*/}
                                {/*                <Image style={{width:Display.w1(8), height:Display.w1(8)}} source={require('../../../img/mainhome/icon_hot.png')}/>*/}
                                {/*                <TextView style={{fontSize:10, color:"#F6F6F6", marginLeft:Display.w1(3)}}>{watchNumber}</TextView>*/}
                                {/*            </View> : null*/}
                                {/*    }*/}
                                {/*    <View style={styles.flex}/>*/}
                                {/*</View>*/}
                                <View style={[styles.centerView,styles.flex, {flexWrap:'wrap'}]}>
                                    <Image style={{width:Display.w1(32),height:Display.w1(32)}} source={require("../../../message/image/icon_circle_playvideo.png")}/>
                                </View>
                                {
                                    chatRoomName != '' ?
                                        <TextView numberOfLines={2} style={[{fontSize:10,color:"#ffffff",marginTop: 5, maxWidth: 140}]}>{chatRoomName}</TextView> : null
                                }
                            </View>
                        </View>
                        {
                            liveData.isMainStore && liveData.isMainStore != '' ?
                                <View style={[styles.line,{marginTop:12}]}>
                                    <Image style={{width:Display.w1(11),height:Display.w1(12)}} source={require("../../../message/image/icon_branchstore.png")}/>
                                    <TextView style={[{fontSize:10,color:"#D8D8D8",marginLeft: 5}]} numberOfLines={1}>{'旗舰智控推送'}</TextView>
                                </View> : null
                        }
                    </View>
                </View>
            </View>
        );
    }
}
IMShareLiveView.propTypes = {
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
IMShareLiveView.defaultProps = {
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
