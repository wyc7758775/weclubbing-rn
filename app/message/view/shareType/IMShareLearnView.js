import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import Display from "../../../core/Display";
import press from "../../../core/press";
import styles from "../../../core/styles";
import TextView from "../../../component/TextView";
import ImageCache from "../../../component/ImageCache";
import api from "../../../core/api";
import PropTypes from "prop-types";
import imUtil from "../../util/imUtil";
import MenuPopUpView
    from "../../component/MenuPopUpView";
import util
    from "../../../core/util";

export default class IMShareLearnView extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {
            learnLoadType:'successful',
        };
    }

    componentWillMount() {
        const { data } = this.props;
        if (data.messageLoad) {
            this.sendLearnMessage(data);
        }
    }

    openLearnWeb = (data) => {
        // if(data){
        //     let url = '';
        //     let title = '';
        //     if (data.url) {
        //         url = data.url;
        //     }
        //     DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MineLearningHtml', options:{content:{title:title, url:url,data:data}}});
        // }
        if (data){
            let url = '';
            let typePage = 'details';
            if (data.jumpUrl && data.jumpUrl !== null && data.jumpUrl !== ''){
                if (api.d.user && api.d.user.code) {
                    url = util.learningCornerHTML(data);
                    typePage = 'class';
                }
            }else {
                url = util.jumpHTMLDetail(data);
            }
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MineLearningHtml', options:{content:{title:data.title, url:url,data:data,typePage:typePage}}});
        }
    }

    sendLearnMessage = (messageData) => {
        const { data, chatType, sessionId, shareSuccess, sendMsgCallback } = this.props;

        let learnData = null;
        try{
            learnData  = JSON.parse(data.text);
        }catch(e){

        }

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
                        if (learnData && learnData.shareTextMessage && learnData.shareTextMessage != '') {
                            mesBody.type = 'text';
                            mesBody.text = learnData.shareTextMessage;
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

    render() {

        const { data, identity, longShare, onSelect } = this.props;

        let learnData = null;
        try{
            learnData  = JSON.parse(data.text);
        }catch(e){

        }

        if (learnData == null && learnData == undefined){
            return null;
        }

        let title = learnData && learnData.title ? learnData.title : "";
        if(title){
            title = title.replace(/[\r\n]/g,"");
        }

        let bg = "";
        let media = '';
        let mediaType = '';
        let imageType = null;
        if(learnData && learnData.media && learnData.media == "editor"){
            mediaType = '阅读·';
        }else if(learnData && learnData.media && learnData.media == "image"){
            mediaType = '阅读·';
        }else if(learnData && learnData.media && learnData.media == "audio"){
            imageType = require('../../../img/empty/Learn_audio.png');
            mediaType = '播放·';
        }else if(learnData && learnData.media && learnData.media == "video"){
            imageType = require('../../../img/empty/Learn_video.png');
            mediaType = '播放·';
        }

        media = learnData.reading || learnData.reading != null || learnData.reading != undefined ? mediaType + learnData.reading : '';

        if (learnData && learnData.icon) {
            bg = api.toSource(learnData.icon)
        }
        let disabled = imUtil.fetchTimeDifference(data && data.timestamp ? data.timestamp : '');
        return(
            <View
                style={[
                    {
                        width:Display.w1(208),
                        marginRight:Display.w1(10),
                        marginLeft:identity == 'oneself' ? 0 : Display.w1(6),
                        marginTop: identity == 'oneself' ? 0 : 5 ,
                        backgroundColor:'#ffffff',
                        borderRadius: 4
                    }]}
            >
                <View style={[{padding:Display.w1(10)}]}>
                    <View style={[styles.line,styles.middle]}>
                        <Image style={{width:Display.w1(12),height:Display.w1(12)}} source={require("../../../img/empty/icon_study.png")} />
                        <View style={[styles.centerView,{width:Display.w1(48),height:Display.w1(14),backgroundColor:'#f4faff',borderRadius:20,marginLeft:Display.w1(2)}]}>
                            <TextView style={[{fontSize:10,color:global_mainColor.mainColor}]}>学习园地</TextView>
                        </View>
                    </View>
                    <View style={[{marginTop:Display.w1(8)}]}>
                        <ImageCache width={Display.w1(184)} height={Display.w1(184)} source={bg} borderRadius={12}/>
                        {
                            imageType ?
                                <View style={[styles.absolute,styles.centerView,{width:Display.w1(32), height:Display.w1(32),right:5}]}>
                                    <Image style={{width:Display.w1(24), height:Display.w1(24)}} source={imageType}/>
                                </View> : null
                        }
                    </View>
                    <View>
                        <TextView numberOfLines={2} style={[styles.fontTitle14,{color:'#323232',marginTop:Display.w1(8)}]}>{title}</TextView>
                        <TextView style={[styles.fontNomal10,{marginTop:Display.w1(8)}]} >{media}</TextView>
                    </View>
                </View>
            </View>
        );
    }
}
IMShareLearnView.propTypes = {
    data:PropTypes.object,
    identity:PropTypes.string,
    chatType:PropTypes.number,
    othersData:PropTypes.object,
    longShare:PropTypes.func,
    shareSuccess:PropTypes.func,
    sessionId:PropTypes.string,
    onSelect:PropTypes.func,
    sendMsgCallback:PropTypes.func,
}
IMShareLearnView.defaultProps = {
    data:null,
    identity:'',
    chatType:0,
    othersData:null,
    longShare:null,
    shareSuccess:null,
    sessionId:'',
    onSelect:null,
    sendMsgCallback:null,
}
