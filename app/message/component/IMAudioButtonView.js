import React, {PureComponent} from "react";
import {
    Alert,
    Dimensions,
    Image,
    Linking,
    Modal,
    NativeModules,
    PanResponder,
    Platform,
    TouchableOpacity,
    Vibration,
    View
} from "react-native";
import styles from "../../core/styles";
import TextView from "../../component/TextView";
import PropTypes from "prop-types";
import imUtil from "../../message/util/imUtil";
import Sound from "react-native-sound";
import {AudioRecorder, AudioUtils} from "react-native-audio";
import IMAudioCuesView from "./IMAudioCuesView";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class IMAudioButtonView extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {
            contentText:'',
            showAudio:true,
            visible:false,
            showShort:false,
            audioType:false,
            audioIndex:-1,
            showMicrophone:false,
            audioText:'按下 说话',
            hasPermission: undefined, //授权状态
        };
        this.audioTime = 0;
        this.sendComplete = true;
    }

    componentWillMount() {

        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }

        this._panResponder = PanResponder.create({
            // 要求成为响应者：
            onMoveShouldSetPanResponder: (evt, gestureState) => {
                let {dx,dy} = gestureState;
                if((Math.abs(dx) > 5) || (Math.abs(dy) > 5)){
                    return true;
                }else{
                    return false
                }
            },
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onMoveShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant:this._handlePanResponderGrant,
            onPanResponderMove: (evt, gestureState) => {
                let {dx,dy} = gestureState;
                let currentDy  = Math.abs(dy);
                // console.warn('滑动了==='+currentDy)
                if(currentDy > 50){
                    this.setState({audioType:true,audioText:'松开 取消'});
                }else {
                    this.setState({audioType:false,audioText:'松开 发送'});
                }
                // 最近一次的移动距离为gestureState.move{X,Y}
                // 从成为响应者开始时的累计手势移动距离为gestureState.d{x,y}
            },
            onPanResponderTerminationRequest: (evt, gestureState) => true,
            onPanResponderRelease: this._panResponderRelease,
            onPanResponderTerminate: (evt, gestureState) => {
                // 另一个组件已经成为了新的响应者，所以当前手势将被取消。
            },
            onShouldBlockNativeResponder: (evt, gestureState) => {
                // 返回一个布尔值，决定当前组件是否应该阻止原生组件成为JS响应者
                // 默认返回true。目前暂时只支持android。
                return true;
            },
        });


        // 请求授权
        AudioRecorder.requestAuthorization()
            .then(isAuthor => {
                // 是否授权
                if(!isAuthor) {
                    return  Alert.alert('温馨提示','请前往设置开启录音权限',[
                        {
                            text: '取消',
                        },
                        {
                            text:"确定",
                            onPress:function (){
                                if(Platform.OS === "ios"){
                                    Linking.openURL('app-settings:')
                                        .catch((err) => console.log('error', err));
                                }else {
                                    NativeModules.OpenSettings.openNetworkSettings(data => {
                                    })
                                }
                            }
                        },
                    ],{
                        cancelable: true,
                        onDismiss: () => {}
                    })
                }
                this.setState({hasPermission: isAuthor})
                // 录音进展
                AudioRecorder.onProgress = (data) => {
                    if(data){
                        this.audioTime = Math.floor(data.currentTime);
                    }
                };
                // 完成录音
                AudioRecorder.onFinished = (data) => {
                    const { audioCallback, groupId, information } = this.props;
                    // data 返回需要上传到后台的录音数据
                    this.startRecord = false;
                    this.stopRecord = false;
                    this.setState({showMicrophone:false,showShort:false});
                    if(data && !this.recorderCancel){
                        if (this.audioTime >= 1){
                            let parameter = {};
                            parameter.type = 'audio';
                            parameter.text = data.audioFileURL;
                            if (groupId) {
                                parameter.groupId = groupId;
                            }
                            parameter.duration = this.audioTime;
                            parameter.information = information;
                            let jsonTxt = imUtil.messageBody(parameter);
                            audioCallback && audioCallback(jsonTxt);
                            this.recorderCancel = false;
                            this.sendAudioPlay();
                        }else {
                            if(this.showShortTimer){
                                clearTimeout(this.showShortTimer)
                            }
                            this.setState({showShort:true},()=>{
                                this.showShortTimer = setTimeout(()=>{
                                    this.setState({showShort:false});
                                },500)
                            });
                        }
                    }else{
                        this.recorderCancel = false;
                    }
                };
            })
    }

    componentWillUnmount() {

        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }
        this.timer && clearTimeout(this.timer);
        this.showShortTimer && clearTimeout(this.showShortTimer);
        this.stopTimer && clearTimeout(this.stopTimer);
    }

    _handlePanResponderGrant = (e: Object, gestureState: Object) =>{
        // 开始手势操作。给用户一些视觉反馈，让他们知道发生了什么事情！
        //console.warn('开始');
        this.setState({showAudio:false,visible:true})
        //震动
        Vibration.vibrate([0, 50]);
        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }

        if(!this.state.hasPermission) {
            return  Alert.alert('温馨提示','请前往设置开启录音权限',[
                {
                    text: '取消',
                    onPress: () => {}
                },
                {
                    text:"确定",
                    onPress:function (){
                        if(Platform.OS === "ios"){
                            Linking.openURL('app-settings:')
                                .catch((err) => console.log('error', err));
                        }else {
                            NativeModules.OpenSettings.openNetworkSettings(data => {
                            })
                        }
                    }
                },
            ],{
                cancelable: true,
                onDismiss: () => {}
            })
        }

        if(!this.startRecord){
            this.setState({showMicrophone:true,audioText:'松开 发送',recording: true,pause: false,audioIndex:-1});
            let timestamp = new Date().getTime();
            let audioPath = AudioUtils.DocumentDirectoryPath + '/audio_' + timestamp + '.aac' ; // 文件路径
            this.prepareRecordingPath(audioPath)
            this.startRecord = true;
            try {
                AudioRecorder.startRecording();
            } catch (err) {
                console.log(err)
            }
        }
    }

    _panResponderRelease = (e: Object, gestureState: Object) =>{
        //console.warn('放手的时候===');
        this.setState({showAudio:true,visible:false});
        // 用户放开了所有的触摸点，且此时视图已经成为了响应者。
        // 一般来说这意味着一个手势操作已经成功完成。
        if (gestureState.dy < -50){
            this.recorderCancel = true;
        }
        if(this.audioTime >= 1){
            if(this.startRecord && !this.stopRecord){
                this.stopRecord = true;
                this.setState({stop: true,recording: false, paused: false});
                this.setState({showMicrophone:false,audioText:'按下 说话',audioType:false});
                try {
                    AudioRecorder.stopRecording();
                } catch (error) {
                    console.error(error);
                }
            }
        }else{
            if(this.startRecord && !this.stopRecord){
                // this.recorderCancel = true;
                this.stopRecord = true;
                this.setState({showMicrophone:false});
                if(this.stopTimer){
                    clearTimeout(this.stopTimer)
                }
                this.stopTimer = setTimeout(()=>{
                    try {
                        AudioRecorder.stopRecording();
                    } catch (error) {
                        console.error(error);
                    }
                    this.setState({stop: true, recording: false, paused: false,showMicrophone:false,audioText:'按下 说话',audioType:false});
                },1000)
            }
        }
    }

    /**
     * AudioRecorder.prepareRecordingAtPath(path,option)
     * 录制路径
     * path 路径
     * option 参数
     */
    prepareRecordingPath = (path) => {
        const option = {
            SampleRate: 44100.0, //采样率
            Channels: 2, //通道
            AudioQuality: 'High', //音质
            AudioEncoding: 'aac', //音频编码
            OutputFormat: 'mpeg_4', //输出格式
            MeteringEnabled: false, //是否计量
            MeasurementMode: false, //测量模式
            AudioEncodingBitRate: 32000, //音频编码比特率
            IncludeBase64: true, //是否是base64格式
            AudioSource: 0, //音频源
        }
        if(path){
            AudioRecorder.prepareRecordingAtPath(path,option);
        }
    }

    sendAudioPlay = () => {
        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }
        let musciPath = require('../../img/huanxinIM/voicesent.mp3');
        this.Sound = new Sound(musciPath, (err) => {
            if(err) {
                return console.log(err)
            }
            this.Sound.play(success => {
                this.Sound.release();
                this.Sound.stop();
            })

        })
    }


    render() {
        return (
            <View style={[styles.flex,styles.centerView,
                {
                    height:36,
                    padding: 0,
                    paddingLeft:5,
                    borderWidth: 1,
                    borderColor:'#ccc',
                    borderRadius: 50,
                    backgroundColor: this.state.showMicrophone ? '#a9a9a9' : '#ffffff',
                }]}
                  {...this._panResponder.panHandlers}
            >
                <TextView style={[{fontSize:12,color:'#000000'}]} numberOfLines={1}>{this.state.audioText}</TextView>
                <Modal transparent={true}
                       hardwareAccelerated={true}
                       visible={this.state.visible}
                       supportedOrientations={['portrait', 'landscape']}
                       animationType={'fade'}
                >
                    <View style={{flex:1,backgroundColor:"rgba(64,64,64,0.51)"}}>
                        <IMAudioCuesView audioType={this.state.audioType} showMicrophone={this.state.showMicrophone} showShort={this.state.showShort}/>
                    </View>
                </Modal>
            </View>
        );
    }
}
IMAudioButtonView.propTypes = {
    showbottom:PropTypes.bool,
    editorType:PropTypes.bool,
    voiceorText:PropTypes.bool,
    sendaMessage:PropTypes.func,
    showExpression:PropTypes.func,
    addbutton:PropTypes.func,
    onBlur:PropTypes.func,
    onFocus:PropTypes.func,
    groupId:PropTypes.string,
    switchVoice:PropTypes.func,
    audioCallback:PropTypes.func,
    information:PropTypes.object,
}
IMAudioButtonView.defaultProps = {
    showbottom:false,
    editorType:false,
    voiceorText:true,
    sendaMessage:null,
    showExpression:null,
    addbutton:null,
    onBlur:null,
    onFocus:null,
    groupId:null,
    switchVoice:null,
    audioCallback:null,
    information:null,
}
