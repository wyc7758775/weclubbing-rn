import React, {PureComponent} from "react";
import {
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import Display from "../../../core/Display";
import styles from "../../../core/styles";
import TextView from "../../../component/TextView";
import press from "../../../core/press";
import PropTypes from "prop-types";
import api from "../../../core/api";
import AliyunOSS from "react-native-aliyun-oss-cp";
import Toast from "react-native-root-toast";
import imUtil from "../../util/imUtil";
import MenuPopUpView
    from "../../component/MenuPopUpView";

export default class IMAudioView extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {
            uploadPercent: '0%',
            audioLoading:'send',
        };
    }

    componentWillMount() {
        const { audioData } = this.props;
        if (audioData && audioData.messageLoad){
            this.sendAudioMessage(audioData);
        }
    }

    sendAudioMessage = (data) => {

        const { audioData, chatType, sessionId, sendMsgCallback } = this.props;

        let audioUrl = audioData.text;
        let index = audioUrl.lastIndexOf("://");
        let audioFilePath = audioData.text.slice(index+3,audioUrl.length);

        let audioindex = audioUrl.lastIndexOf("/audio");
        let audioName = audioData.text.slice(audioindex+1,audioUrl.length);

        api.uploadFile(audioFilePath, 'merchant/audio',
            (status, resultCode, message, data) => {
                this.setState({audioLoading:'sendSuccessful'});
                AliyunOSS.removeEventListener('uploadProgress', this.uploadProgress);
                let mesBody = null;
                if(chatType == 0){
                    mesBody = audioData;
                }else {
                    mesBody = Object.assign(audioData,{groupId:sessionId});
                }
                if (mesBody && mesBody.messageLoad) {
                    mesBody.text = data.url;
                    mesBody.audioPath = audioFilePath;
                    mesBody.audioName = audioName;
                    delete mesBody.messageLoad;
                    let jsonStr = JSON.stringify(mesBody);
                    imUtil.sendaMessage(jsonStr,sessionId,chatType,(msgData)=>{
                        if (msgData) {
                            this.setState({audioLoading:'sendSuccessful'});
                            if (sendMsgCallback) {
                                sendMsgCallback(msgData);
                            }
                        }else {
                            this.setState({audioLoading:'sendFailure'});
                            if (sendMsgCallback) {
                                sendMsgCallback(false);
                            }
                        }
                    })
                }
            },
            (status, resultCode, message, data) => {
                AliyunOSS.removeEventListener('uploadProgress', this.uploadProgress);
                if (message == '网络服务错误！') {
                    Toast.show('网络错误,请检查你的网络设置', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }else {
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
                this.setState({audioLoading:'sendFailure'});
            });
        AliyunOSS.addEventListener('uploadProgress', this.uploadProgress);

    }

    uploadProgress = (data) => {
        let percent = Math.floor(data.currentSize / data.totalSize * 100).toFixed(0);
        this.setState({uploadPercent:percent+'%'});
    }

    render() {
        const { audioData, identity, AudioPlayback, indexItem, audioIndex, onSelect } = this.props;
        const { audioLoading, uploadPercent } = this.state;
        if (audioData == null && audioData == undefined){
            return null;
        }

        if(audioData.text == "" || audioData.text == undefined || audioData.text == null || audioData.text.length < 0){
            return null;
        }
        let audioStatus = audioLoading;
        if (!audioData.audioLoading) {
            audioStatus = 'sendSuccessful';
        }
        let disabled = imUtil.fetchTimeDifference(audioData && audioData.timestamp ? audioData.timestamp : '');
        return(
            <View style={[styles.line,styles.middle]}>
                {
                    identity ==  'oneself' &&  audioStatus == 'sendFailure' ?
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(20),height:Display.w1(20),borderRadius:Display.w1(10),backgroundColor:'#ff3f3c',marginRight:5}]}>
                            <TextView style={[{fontSize:10,color:'#ffffff'}]}>{'!'}</TextView>
                        </TouchableOpacity> : null
                }
                <View style={[styles.line,styles.top,
                    {
                        width:Display.w1(150),
                        height:Display.w1(40),
                        marginBottom:Display.w1(15),
                        marginRight:Display.w1(10),
                        marginLeft:identity == 'oneself' ? 0 : Display.w1(6),
                        marginTop: identity == 'oneself' ? 0 : 5 ,
                        backgroundColor:identity == 'oneself' ? '#d5f1fe' : '#ffffff',
                        borderRadius: 4,
                        justifyContent: identity =='oneself' ?  'flex-end' : 'flex-start',
                    }]}>
                    {
                        identity =='oneself' ?
                            <View style={[styles.line,{padding:Display.w1(10)}]}>
                                {
                                    audioStatus == 'send' ?
                                        <TextView style={[styles.fontTitle14,{color:'#323232',marginRight:5}]}>{uploadPercent}</TextView>
                                        :
                                        <TextView style={[styles.fontTitle14,{color:'#323232',marginRight:5}]}>{audioData.duration+'"'}</TextView>
                                }
                                {
                                    indexItem == audioIndex ?
                                        <Image source={require("../../../img/huanxinIM/play_right.gif")} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                        :
                                        <Image source={require("../../../img/huanxinIM/play_right_static.png")} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                }
                            </View>
                            :
                            <View style={[styles.line,{padding:Display.w1(10)}]}>
                                {
                                    indexItem == audioIndex ?
                                        <Image source={require("../../../img/huanxinIM/play_left.gif")} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                        :
                                        <Image source={require("../../../img/huanxinIM/play_left_static.png")} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                }
                                <TextView style={[styles.fontTitle14,{color:'#323232',marginLeft:5}]}>{audioData.duration+'"'}</TextView>
                            </View>
                    }

                </View>
            </View>
        );
    }
}
IMAudioView.propTypes = {
    audioData:PropTypes.object,
    identity:PropTypes.string,
    chatType:PropTypes.number,
    othersData:PropTypes.object,
    indexItem:PropTypes.number,
    audioIndex:PropTypes.number,
    AudioPlayback:PropTypes.func,
    sessionId:PropTypes.string,
    onSelect:PropTypes.func,
    sendMsgCallback:PropTypes.func,
}
IMAudioView.defaultProps = {
    audioData:null,
    identity:'',
    chatType:0,
    othersData:null,
    indexItem:0,
    audioIndex:-1,
    AudioPlayback:null,
    sessionId:'',
    onSelect:null,
    sendMsgCallback:null,
}
