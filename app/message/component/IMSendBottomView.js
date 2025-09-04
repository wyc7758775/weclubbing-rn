import React, {PureComponent} from "react";
import {
    Dimensions,
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextInput from "../../component/textinput";
import TextView from "../../component/TextView";
import PropTypes from "prop-types";
import Toast from "react-native-root-toast";
import imUtil from "../../message/util/imUtil";
import {AudioRecorder, AudioUtils} from "react-native-audio";
import IMAudioButtonView from "./IMAudioButtonView";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class IMSendBottomView extends PureComponent {

    constructor(props) {
        super(props);

        this.state = {
            contentText:'',
        };
        this.sendComplete = true;
        this.scrollBar();
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
    }

    scrollBar() {
        this.timer = setInterval(
            () => {
                this.sendComplete = true;
            },
            1500
        );
    }

    faceClick = (face)=>{
        if (face){
            let emoticons = this.state.contentText;
            let newEmoticons = '';
            if (face != 'delete'){
                newEmoticons  = emoticons.concat(face);
            } else {
                newEmoticons = imUtil.deleteLastChar(emoticons);
            }
            this.setState({
                contentText:newEmoticons,
            });
        }
    }

    //发送消息
    sendaMessage = (txt) => {
        const { sendaMessage , groupId, information } = this.props;
        let sBufferBlank = txt.replace(/\ +/g, "");
        if (sBufferBlank.length == ''  || sBufferBlank.trim()=="") {
            Toast.show('请输入您需要发送的内容', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        if (this.sendComplete == false){
            Toast.show('请不要频繁操作', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        this.sendComplete == false;
        if (txt == null || txt == undefined || txt == '' || txt.length < 0){
            Toast.show('信息不能为空！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        txt = txt.replace(/%/g, '∑∏');
        let parameter = {};
        parameter.type = 'text';
        parameter.text = txt;
        if (groupId) {
            parameter.groupId = groupId;
        }
        if (information) {
            parameter.information = information;
        }
        let jsonTxt = imUtil.messageBody(parameter);
        sendaMessage && sendaMessage(jsonTxt);
        this.setState({contentText:''});
        this.sendComplete == true;
    }

    render() {
        const { voiceorText, showbottom, onBlur, onFocus, switchVoice, showExpression, addbutton, sendaMessage, groupId, information} = this.props;
        let screenHIOS = Display.w1(50);
        let marginTopIOS = 0;
        if (showbottom && Platform.OS === "ios"  || this.props.editorType && Platform.OS === "ios") {
            screenHIOS = Display.w1(50);
            marginTopIOS = 0;
        }else if(!showbottom && Platform.OS === "ios"  || !this.props.editorType && Platform.OS === "ios"){
            screenHIOS = Display.w1(70);
            marginTopIOS = -15;
        }
        return (
            <View style={[styles.centerView,{width:screenW,minHeight:screenH > 800 && Platform.OS === "ios"  ? screenHIOS : Display.w1(50),borderTopWidth:0.5,borderTopColor:'#ededed',backgroundColor:'#F6F6F6'}]}>
                <View style={[styles.line,styles.centerView,{marginTop:screenH > 800 && Platform.OS === "ios" ? marginTopIOS : 0}]}>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(50),height:Display.w1(50)}]}  onPress={()=>{switchVoice && switchVoice()}}>
                        {
                            voiceorText ?
                                <Image source={require("../../message/image/icon_record_on.png")} style ={{width:Display.w1(19),height:Display.w1(24)}}/>
                                :
                                <Image source={require("../../message/image/IMkeyboardIcon02.png")} style ={{width:Display.w1(24),height:Display.w1(24)}}/>
                        }
                    </TouchableOpacity>
                    {
                        voiceorText ?
                            <TextInput
                                style={[styles.flex,{
                                    minHeight:36,
                                    maxHeight:120,
                                    marginTop:5,
                                    marginBottom:5,
                                    padding: 0,
                                    paddingTop:Platform.OS === "ios" ? 8:0,
                                    paddingBottom:0,
                                    paddingLeft:2,
                                    borderWidth: 1,
                                    borderColor: '#ffffff',
                                    borderRadius: 5,
                                    backgroundColor:'#ffffff'
                                }]}
                                placeholder=""
                                maxLength={700}
                                fontSize={16}
                                textAlignVertical={'center'}
                                value={this.state.contentText}
                                onChangeText={(text) => {
                                    this.setState({contentText:text});
                                }}
                                onBlur={(text) => {
                                    onBlur && onBlur(); //失去
                                }}
                                onFocus={(text) => {
                                    onFocus && onFocus();
                                }}
                                multiline={true}
                                blurOnSubmit={false}
                            />
                            :
                            <IMAudioButtonView audioCallback={sendaMessage} groupId={groupId} information={information}/>
                    }
                    <TouchableOpacity style={[styles.center,styles.bottom,{width:Display.w1(40),height:Display.w1(50)}]} onPress={()=>{showExpression && showExpression()}}>
                        <Image source={require("../../message/image/icon_emoji.png")} style ={{width:Display.w1(24),height:Display.w1(24)}}/>
                    </TouchableOpacity>
                    {
                        this.state.contentText.length > 0 ?
                            <TouchableOpacity
                                style={[styles.centerView,{
                                    width:Display.w1(80),
                                    height:Display.w1(30),
                                    backgroundColor:'#f4f4f4',
                                }]}
                                onPress={()=>{
                                    this.sendaMessage(this.state.contentText);
                                }}>
                                <View style={[styles.centerView,{
                                    width:Display.w1(55),
                                    height:Display.w1(30),
                                    backgroundColor:'#009cff',
                                    borderRadius:4}]}>
                                    <TextView style={[{fontSize:12,color:'#ffffff'}]} numberOfLines={1}>{'发送'}</TextView>
                                </View>
                            </TouchableOpacity>
                            :
                            <TouchableOpacity style={[styles.centerView,{width:Display.w1(50),height:Display.w1(50)}]} onPress={()=>{addbutton && addbutton();}}>
                                <Image source={require("../../message/image/icon_add.png")} style ={{width:Display.w1(24),height:Display.w1(24)}}/>
                            </TouchableOpacity>
                    }
                </View>
            </View>
        );
    }
}
IMSendBottomView.propTypes = {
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
    information:PropTypes.object,
}
IMSendBottomView.defaultProps = {
    showbottom:false,
    editorType:false,
    voiceorText:true,
    sendaMessage:null,
    showExpression:null,
    addbutton:null,
    onBlur:null,
    onFocus:null,
    groupId:null,
    information:null,
    switchVoice:null,
}
