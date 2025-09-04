import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    Image,
    Platform,
    Text,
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
import util from "../../../core/util";

export default class IMShareMerchantView extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {

        };
    }

    componentWillMount() {
        const { data } = this.props;
        if (data.messageLoad) {
            this.sendMerchantMessage(data);
        }
    }

    sendMerchantMessage = (messageData) => {
        const { data, chatType, sessionId, shareSuccess, sendMsgCallback } = this.props;
        let merchantData = null;
        try{
            if (data.text){
                if (data.text.name){
                    merchantData = data.text;
                }else {
                    merchantData  = JSON.parse(data.text);
                }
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
                        if (merchantData && merchantData.shareTextMessage && merchantData.shareTextMessage != '') {
                            mesBody.type = 'text';
                            mesBody.text = merchantData.shareTextMessage;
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

    openMerchantDetails = (data) =>{
        if (data){
            //DeviceEventEmitter.emit('NavView',{func:'navigate', name:"GuideRealEstate", options:{userId:data.userId, code:data.code}});
            util.touchRouterWechat(data.code,'home',  {userId:data.userId, code:data.code});
        }
    }

    render() {

        const { data , identity, longShare, onSelect } = this.props;

        let merchantData = null;
        try{
            if (data.text){
                if (data.text.name){
                    merchantData = data.text;
                } else {
                    merchantData  = JSON.parse(data.text);
                }
            }
        }catch(e){}

        if (merchantData == null || merchantData == undefined){
            return null;
        }

        let merchantImg = '';
        let merchantName = '';
        let merchantIntro = '';
        let tagName = '';
        let addr = '';
        let hot = 0;
        let country = 0;
        let tagRank = 0;
        try{
            merchantImg = merchantData.headimg ? merchantData.headimg : '';
            merchantName = merchantData.name ? merchantData.name : '';
            merchantIntro = merchantData.intro ? merchantData.intro : '';
            tagName = merchantData.tagName ? merchantData.tagName : '';
            hot = merchantData.hot ? merchantData.hot : '';
            country  = merchantData.hotRankLocal ? merchantData.hotRankLocal:'';
            tagRank  = merchantData.tagRankLocal ? merchantData.tagRankLocal:'';
            addr = merchantData.addr ? merchantData.addr:'';
        }catch(e){}
        let disabled = imUtil.fetchTimeDifference(data && data.timestamp ? data.timestamp : '');
        return(
            <View style={[styles.line,styles.top, styles.right,
                {
                    width:Display.w1(232),
                    marginBottom:Display.w1(15),
                    marginRight:Display.w1(10),
                    marginTop: identity == 'oneself' ? 0 : 5,
                    backgroundColor:'#ffffff',
                    marginLeft:identity == 'oneself' ? 0 : Display.w1(6),
                    borderRadius: 4
                }]}>
                <View style={[{padding:Display.w1(8)}]}>
                    <View>
                        <View style={[styles.middle,styles.line]}>
                            <ImageCache width={Display.w1(18)} height={Display.w1(18)} borderRadius={9} source={api.toSource(merchantImg)}/>
                            <TextView style={[{fontSize:11,color:"#37424D",marginLeft: 5, maxWidth: 170}]} numberOfLines={1}>{merchantName}</TextView>
                        </View>
                        <View style={[{marginTop: 8, borderRadius: 4}]}>
                            <ImageCache borderRadius={4} width={Display.w1(216)} height={Display.w1(216)} source={api.toSource(merchantImg)}/>
                            <View style={[styles.absolute,{borderRadius: 4}]}>
                                <Image style={{width:Display.w1(216),height:Display.w1(216),borderRadius: 4}} source={require("../../../message/image/im_share_maskbg.png")} />
                            </View>
                            <View style={[styles.absolute,{width:'100%',height:'100%',padding:Display.w1(10),borderRadius: 4}]}>
                                <View style={styles.flex}/>
                                <View style={[styles.line,styles.middle, {flexWrap:'wrap'}]}>
                                    <Text style={[{fontSize:10,color:'#ffffff',lineHeight:13}]} numberOfLines={2}>{tagName}</Text>
                                    <View style={[styles.centerView,{width:Display.w1(1),height:Display.w1(8),backgroundColor:'#EEEEEE',marginLeft:Display.w1(5),marginRight:Display.w1(5)}]}/>
                                    <Image style={{width:Display.w1(8),height:Display.w1(10),tintColor:'#ffffff'}} source={require("../../../message/image/im_fire.png")}/>
                                    <TextView style={[{fontSize:10,color:"#ffffff",marginLeft:2}]}>{hot}</TextView>
                                </View>
                                {
                                    addr != '' ?
                                        <TextView numberOfLines={2} style={[{fontSize:10,color:"#ffffff",marginTop: 5}]}>{addr}</TextView> : null
                                }
                            </View>
                        </View>
                        {
                            merchantData.isMainStore && merchantData.isMainStore != '' ?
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
IMShareMerchantView.propTypes = {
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
IMShareMerchantView.defaultProps = {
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
