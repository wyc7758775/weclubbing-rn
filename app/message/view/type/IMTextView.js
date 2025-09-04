import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    NativeEventEmitter,
    NativeModules,
    TouchableOpacity,
    TouchableHighlight,
    View,
    Image
} from "react-native";
import Display from "../../../core/Display";
import PropTypes, {any} from "prop-types";
import TextView from "../../../component/TextView";
import styles from "../../../core/styles";
import press from "../../../core/press";
import imUtil from "../../util/imUtil";
import {MenuProvider, Menu, MenuTrigger, MenuOptions, renderers,MenuOption} from "react-native-popup-menu";
import MenuPopUpView from "../../component/MenuPopUpView";
const { SlideInMenu, NotAnimatedContextMenu, Popover, MenuOutside } = renderers;
const calendarManagerEmitter = new NativeEventEmitter(NativeModules.HZPushManager);
export default class IMTextView extends PureComponent {

    constructor(props) {
        super(props);

        const { messageStatus } = this.props;

        this.state = {
            isLong:false,
            messageLoad:'send',
            messageStatus:messageStatus,
            backTextData:null,
            bgColor:'#ffffff'
        };
        this.messageItemListening = null;
    }

    componentWillMount() {
        const { data } = this.props;
        if (data.messageLoad) {
            this.sendaMessage(data);
        }
    }

    componentWillUnmount() {
    }

    changeColor = (isOpen) => {
        if (isOpen){
            this.setState({bgColor:'#bfc0c0'});
        } else {
            this.setState({bgColor:'#ffffff'});
        }
    }

    sendaMessage  = (messageBody) => {
        const { chatType, sessionId, sendMsgCallback } = this.props;
        let mesBody = null;
        if(chatType == 0){
            mesBody = messageBody;
        }else {
            mesBody = Object.assign(messageBody,{groupId:sessionId});
        }
        if (mesBody && mesBody.messageLoad) {
            delete mesBody.messageLoad;
            let jsonStr = JSON.stringify(mesBody);
            imUtil.sendaMessage(jsonStr,sessionId,chatType,(msgData)=>{
                if (msgData) {
                    this.setState({messageLoad:'sendSuccessful',messageStatus:0});
                    if (sendMsgCallback) {
                        sendMsgCallback(msgData);
                    }
                }else {
                    this.setState({messageLoad:'sendFailure',messageStatus:3});
                    if (sendMsgCallback) {
                        sendMsgCallback(false);
                    }
                }
            })
        }
    }


    activiEvent = () => {
        this.setState({isLong:true});
    }

    activiEventOut = () => {
        this.setState({isLong:false});
    }

    gotoChatPage = (text) => {
        if (text) {
            let reg =/[\u4e00-\u9fa5]/g;
            let str = text;
            let resultUrl =  str.replace(reg, "");
            let Urlindex = resultUrl.lastIndexOf("http");
            let sliceUrl = resultUrl.slice(Urlindex,resultUrl.length);
            let txtUrl = sliceUrl.replace(/\s+/g, "");
            if (!this.state.isLong){
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'HtmlContent', options:{content:{title:'',url:txtUrl}}});
            }
        }
    }

    render() {
        const { identity, data, onSelect } = this.props;
        const { messageLoad, messageStatus } = this.state;
        if (data == null) {
            return null;
        }
        let isUrl = false;
        let messageTxt = '';
        if (data.text){
            isUrl = imUtil.detectionIsHttpsUsl(data.text);
            messageTxt = data.text.replace(/∑∏/g, '%');
        }
        let messageLoading = messageLoad;
        let sendStatus = messageStatus;
        if (!data.messageLoad) {
            messageLoading = 'sendSuccessful';
        }
        let menuPopUpArr = [{image:'',text:'复制'},{image:'',text:'转发'}];
        let disabled = imUtil.fetchTimeDifference(data && data.timestamp ? data.timestamp : '');
        if (!disabled) {
            menuPopUpArr.push({image:'',text:'撤回'});
        }
        return(
            <View>
                {
                    identity == 'others' ?
                        <View style={[styles.line, styles.middle, {maxWidth:240, marginRight:Display.w1(10)}]}>
                            {/*<View style={{top: Display.w1(10), position: 'absolute'}}>*/}
                            {/*    <Image source={require("../../../message/image/witetTriangle.png")} style ={{width:Display.w1(7),height:Display.w1(12),tintColor:'#ffffff'}}/>*/}
                            {/*</View>*/}
                            <View style={{
                                padding:Display.w1(10),
                                marginTop:Display.w1(4),
                                marginLeft:Display.w1(6),
                                backgroundColor:this.state.bgColor,
                                borderRadius:4,
                            }}>
                                <TextView style={[{fontSize:16,color:isUrl ? '#7ca1ff' : '#37424d',lineHeight:20}]}>{messageTxt}</TextView>
                            </View>
                        </View>
                        :
                        <View style={[styles.line, styles.middle, {maxWidth:Display.w1(280), marginRight:Display.w1(10)}]}>
                            <View style={styles.flex}/>
                            {
                                messageLoading == 'send'  || sendStatus == 1?
                                    <View style={{marginRight:3}}>
                                        <TextView style={[{fontSize:10,color:'#b8b8b8'}]}>发送中...</TextView>
                                    </View> : null
                            }
                            {
                                messageLoading == 'sendFailure' || sendStatus == 3 ?
                                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(20),height:Display.w1(20),borderRadius:Display.w1(10),backgroundColor:'#ff3f3c',marginRight:5}]}>
                                        <TextView style={[{fontSize:14,color:'#ffffff',fontWeight:'600'}]}>{'!'}</TextView>
                                    </TouchableOpacity> : null
                            }
                            <View style={[styles.centerView, {maxWidth:Display.w1(240),borderRadius:4, padding:Display.w1(10), backgroundColor:'#d5f1fe'}]}>
                                {
                                    isUrl ?
                                        <TextView style={[{fontSize:16,color:'#37424d',lineHeight:20,textDecorationLine:'underline',textDecorationColor:'#323232'}]}>{messageTxt}</TextView>
                                        :
                                        <TextView style={[{fontSize:16,color:'#37424d',lineHeight:20}]}>{messageTxt}</TextView>
                                }
                            </View>
                        </View>
                }
            </View>
        );
    }
}
IMTextView.propTypes = {
    data:PropTypes.object,
    identity:PropTypes.string,
    chatType:PropTypes.number,
    othersData:PropTypes.object,
    backTextData:PropTypes.object,
    sessionId:PropTypes.string,
    onSelect:PropTypes.func,
    sendMsgCallback:PropTypes.func,
    messageStatus:PropTypes.number,
}
IMTextView.defaultProps = {
    identity:'',
    data:null,
    chatType:0,
    othersData:null,
    backTextData:null,
    sessionId:'',
    onSelect:null,
    sendMsgCallback:null,
    messageStatus:2,
}
