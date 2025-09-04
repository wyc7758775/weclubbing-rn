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
import MenuPopUpView from "../../component/MenuPopUpView";
import util from "../../../core/util";

export default class IMLearnView extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {
            learnLoadType:'successful',
        };
    }

    componentWillMount() {
        const { data } = this.props;
        if (data.messageLoad) {
            this.setState({learnLoadType:data.messageLoad});
        }
    }

    openLearnWeb = (data) => {
        if (data){
            let url = '';
            let typePage = 'details';
            if (data.jumpUrl && data.jumpUrl !== null){
                if (api.d.user && api.d.user.code) {
                    if (data.jumpUrl != ''){
                        url = data.jumpUrl;
                        typePage = 'class';
                    } else {
                        url = util.learningCornerHTML(data);
                    }
                }
            }else {
                if (data.media && data.media != ''){
                    url = util.jumpHTMLDetail(data);
                } else {
                    url = util.learningCornerHTML(data);
                    typePage = 'class';
                }
            }
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MineLearningHtml', options:{content:{title:data.title, url:url,levelPage:1,data:data,typePage:typePage}}});
        }
    }

    learnMessage = (data) => {
        const { chatType,sessionId, sendMsgCallback } = this.props;
        if (data && data != null && data != undefined){
            let mesBody = data;
            if (mesBody && mesBody.messageLoad) {
                delete mesBody.messageLoad;
                let jsonStr = JSON.stringify(mesBody);
                imUtil.sendaMessage(jsonStr,sessionId,chatType,(msgData)=>{
                    if (msgData) {
                        this.setState({learnLoadType:'successful'});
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

    render() {

        const { data, identity, onSelect } = this.props;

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
            <View style={[{
                width:Display.w1(208),
                marginRight:Display.w1(10),
                marginTop: identity == 'oneself' ? 0 : 5 ,
                marginLeft:identity == 'oneself' ? 0 : Display.w1(6),
                backgroundColor:'#ffffff',
                borderRadius:4,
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
                    {
                        identity == 'oneself' && this.state.learnLoadType == 'send' ?
                            <View style={[styles.centerView,{height:Display.w1(30)}]}>
                                <TouchableOpacity onPress={press.onPress(this.learnMessage,data)} style={[styles.centerView,styles.absolute,{width:Display.w1(100),height:Display.w1(30),borderRadius:20,backgroundColor:global_mainColor.mainColor}]}>
                                    <TextView style={[{fontSize:14,color:'#ffffff'}]}>点击发送</TextView>
                                </TouchableOpacity>
                            </View> : null
                    }
                </View>
            </View>
        );
    }
}
IMLearnView.propTypes = {
    data:PropTypes.object,
    identity:PropTypes.string,
    chatType:PropTypes.number,
    othersData:PropTypes.object,
    sessionId:PropTypes.string,
    onSelect:PropTypes.func,
    sendMsgCallback:PropTypes.func,
}
IMLearnView.defaultProps = {
    data:null,
    identity:'',
    chatType:0,
    othersData:null,
    sessionId:'',
    onSelect:null,
    sendMsgCallback:null,
}
