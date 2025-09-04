import React, {PureComponent} from "react";
import imUtil
    from "../../util/imUtil";
import {
    DeviceEventEmitter,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import api from "../../../core/api";
import styles from "../../../core/styles";
import Display from "../../../core/Display";
import ImageCache from "../../../component/ImageCache";
import TextView from "../../../component/TextView";
import press from "../../../core/press";
import PropTypes from "prop-types";
import AliyunOSS
    from "react-native-aliyun-oss-cp";

export default class IMRedEnvelopeView extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {
        };
        this.record = null;
    }

    componentWillMount() {
        const { redData } = this.props;
        // if (redData && redData.messageLoad){
        //     this.sendRedEnvelopeMessge(redData);
        // }
    }

    sendRedEnvelopeMessge = (data) => {
        const { redData , chatType, sessionId, imageHistoryArr, sendMsgCallback } = this.props;
        if (redData) {
            let mesBody = null;
            if(chatType == 0){
                mesBody = redData;
            }else {
                mesBody = Object.assign(redData,{groupId:sessionId});
            }
            delete mesBody.messageLoad;
            if (mesBody) {
                let jsonStr = JSON.stringify(mesBody);
                imUtil.sendaMessage(jsonStr,sessionId,chatType,(msgData)=>{
                    if (msgData) {
                        if (sendMsgCallback) {
                            sendMsgCallback(msgData);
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

    onPressDetails = (data) => {
        if (data){
            imUtil.personalBusinessCardDetails(data);
        }
    }

    openQrcode = (data) =>{
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantClerkQrcode", options:{data:data}});
    }

    timeStampContrast = (timeStamp) => {
        let isOverdue = false;
        let cuTimestamp = new Date().getTime();
        let num_day = (cuTimestamp-timeStamp)/(1000*60)
        if (num_day > 5) {
            isOverdue = true;
        }
        return isOverdue;
    }

    render() {

        const { redData, identity, chatType, othersData, onSelect, redEnvelopeRecordData, recordCallbackData } = this.props;

        let contentText = redData.contentText ? redData.contentText : '恭喜发财';
        let recordData = null;
        if (redData && redData.relationCode && redEnvelopeRecordData) {
            recordData = redEnvelopeRecordData[redData.relationCode];
        }
        let receiveStatus = 1;
        let didReceiveText = '未领取';
        if (recordData && recordData != undefined  && recordData.status) {
            receiveStatus = recordData.status;
            if (receiveStatus == 1) {
                didReceiveText = '未领取';
            }else if (receiveStatus == 2) {
                // 2=已领取, 没有data已被领完
                if (recordData.data && recordData.data.amount) {
                    didReceiveText = '已领取';
                }else {
                    didReceiveText = '已被领完';
                }
            }else if (receiveStatus == 3) {
                didReceiveText = '已过期';
            }
        }
        let redType = '普通红包';
        if (redData && redData.attachedType && redData.attachedType != '') {
            redType = '任务红包';
        }
        return(
            <View
                ref={(ref) => { this.clerkView = ref; }}
                activeOpacity={0.9}  style={[{
                borderRadius:8,
                backgroundColor: '#FF9D2D',
                // shadowOffset: {
                //     width: 0,
                //     height: 1
                // },
                // shadowColor: "rgba(0, 0, 0, 0.16)",
                // shadowRadius: 2,
                // shadowOpacity: 1,
                // elevation:5,
                opacity: receiveStatus == 1 ? 1 : 0.4,
                marginTop:Display.w1( identity == 'oneself' ? 0 : 5),
                marginRight:Display.w1( identity == 'oneself' ? 10 : 5),
                marginLeft:identity == 'oneself' ? 0 : Display.w1(6),
                width:Display.w1(230),
                height:Display.w1(86),
                marginBottom:Display.w1(10),
                padding:Display.w1(10),
            }]}>
                <View style={[styles.line,{width:Display.w1(175),marginTop:Display.w1(0),marginLeft:Display.w1(0)}]}>
                    <Image style={{width:Display.w1(36),height:Display.w1(41)}} source={require("../../image/icon_redEnvelope.png")} />
                    <View style={[styles.center,{height:Display.w1(40), marginLeft:Display.w1(4)}]}>
                        <View style={[styles.center,{height:Display.w1(20), maxWidth: Display.w1(102)}]}>
                            <TextView style={{fontSize:15, color:'#FFFFFF'}} ellipsizeMode={"tail"} numberOfLines={1}>{contentText}</TextView>
                        </View>
                        <View style={[styles.center,{height:Display.w1(20)}]}>
                            <TextView style={{fontSize:12, color:'#FFFFFF'}} ellipsizeMode={"tail"} numberOfLines={1}>{didReceiveText}</TextView>
                        </View>
                    </View>
                </View>
                <View style={[{width:'100%',height:Display.w1(1),marginTop:Display.w1(8),backgroundColor: '#F98500',opacity: receiveStatus == 1 ? 0.8 : 0.2}]}/>
                <View style={[styles.center,{marginLeft:2,marginTop:Display.w1(5)}]}>
                    <TextView style={{fontSize:12, color:'#ffffff'}} ellipsizeMode={"tail"} numberOfLines={1}>{redType}</TextView>
                </View>
            </View>
        );
    }
}

IMRedEnvelopeView.propTypes = {
    data:PropTypes.object,
    identity:PropTypes.string,
    chatType:PropTypes.number,
    othersData:PropTypes.object,
    sessionId:PropTypes.string,
    onSelect:PropTypes.func,
    redEnvelopeRecordData:PropTypes.object,
    recordCallbackData:PropTypes.object,
}
IMRedEnvelopeView.defaultProps = {
    data:null,
    identity:'',
    chatType:0,
    othersData:null,
    sessionId:'',
    onSelect:null,
    redEnvelopeRecordData:null,
    recordCallbackData:null
}
