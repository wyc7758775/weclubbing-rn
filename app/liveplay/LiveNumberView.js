import React,{PureComponent} from "react";
import {
    View,
    Image,
    TouchableOpacity,
    Dimensions,
    NativeModules,
    Platform,
    ImageBackground,
} from "react-native";
import styles from "../core/styles"
import press from "../core/press"
import api from "../core/api"
import TextView from "../component/TextView";
import Display from "../core/Display";
import LiveScreenTimer from "./components/liveScreenTimer";
import ImageCache from "../component/ImageCache";
import liveApi from "./service"
import {renderers} from "react-native-popup-menu/src";
import imUtil from "../message/util/imUtil";
import util
    from "../core/util";

const MessageModules = NativeModules.CalendarManager;
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
const { SlideInMenu, NotAnimatedContextMenu, Popover, MenuOutside } = renderers;
const dismissKeyboard = require('dismissKeyboard');
export default class LiveNumberView extends PureComponent<{}> {
    constructor(props) {
        super(props);

        this.state={
            numberCount:0,
            templateArr:[],
            preData:null,
        }
        this.currentNumber = 0;
    }

    static defaultProps = {
        data:null,
        infodata:null,
        chatroomData:null,
        isFocus:false,
        liveType:'play',
        startPush:false,
        winWidth: api.d.WWIDTH,
        winHeight: api.d.WHEIGHT,
        clickEnterTheStore:null,
        clickPayAttention:null,
        clickRefresh:null,
        setTitle:null,
        liveTitle:'',
        liveImage:'',
        eventType:0,
        numberCount:0,
        recordNumber:0,
        curOrt:'PORTRAIT', //默认竖屏 //LANDSCAPE
        recordingTheCallback:null, // 是否在录制
        recordingData:null, //录制视频总数
        startOverAgainCallback:null,
    };

    props : {
        data:any,
        infodata:any,
        chatroomData:any,
        liveTitle:PropTypes.string,
        liveImage:PropTypes.string,
        liveType:PropTypes.string,
        isFocus:PropTypes.bool,
        startPush:PropTypes.bool,
        winWidth: PropTypes.number,
        winHeight: PropTypes.number,
        eventType: PropTypes.number,
        curOrt:PropTypes.string,
        setTitle:PropTypes.func,
        numberCount:PropTypes.number,
        clickEnterTheStore:PropTypes.func,
        clickPayAttention:PropTypes.func,
        clickRefresh:PropTypes.func,
        recordNumber: PropTypes.number,
        recordingTheCallback:PropTypes.func,
        recordingData: PropTypes.object,
        startOverAgainCallback:PropTypes.func,
    };

    componentDidMount() {
        this.initialize();
    }

    componentWillMount(){
        this.NetworkTimer = setInterval(this.NetworkUpdate, 5000);
        this.recordingPrecastTimer = setInterval(this.recordingPrecast, 360000);
    }

    componentWillUnmount() {
        this.NetworkTimer && clearInterval(this.NetworkTimer);
        this.recordingPrecastTimer && clearInterval(this.recordingPrecastTimer);
    }

    initialize =()=>{
        this.chatroomPeopleNumber();
        this.recordingPrecast();
        // 获取录制模版，录播使用
        if (this.props.liveType == 'push'){
            liveApi.recordingTemplateList(this.templateListSuccess, this.templateListError);
        }
    }

    liveScreenFunc =()=>{
        if (this.liveScreenTimer){
            this.liveScreenTimer.seamlessConnection();
        }
    }

    changeValue =(value)=>{
        this.setState({numberCount:0});
    }

    NetworkUpdate  =()=>{
        this.chatroomPeopleNumber();
    }

    recordingPrecast =()=>{
        const { chatroomData } = this.props;
        if( chatroomData && chatroomData.chatroomId){
            liveApi.recordingPrecastNext(chatroomData.chatroomId,this.recordingPrecastNextSuccess, this.recordingPrecastNextError);
        }
    }

    recordingPrecastNextSuccess = (status, resultCode, message, data) => {
        if (data){
            this.setState({preData:data});
        }
    }

    recordingPrecastNextError = (status, resultCode, message, data) => {
        console.warn('Error',message, data);
    }

    chatroomPeopleNumber =()=>{
        const { chatroomData } = this.props;
        if( chatroomData && chatroomData.chatroomId){
            api.chatroomAffiliationsCount(chatroomData.chatroomId,this.chatroomAffiliationsCountSuccess, this.chatroomAffiliationsCountError);
        }
    }

    chatroomAffiliationsCountSuccess  = (status, resultCode, message, data) => {
        if (data){
            let count = data;
            if(count !== null && count !== undefined){
                this.setState({numberCount:count},()=>{
                    this.currentNumber = count;
                });
            }
        }
    }

    chatroomAffiliationsCountError = (status, resultCode, message, data) => {
        console.warn(message, data);
    }

    templateListSuccess  = (status, resultCode, message, data) => {
        if (data && data.length > 0){
            this.setState({templateArr:data});
        }
    }

    templateListError  = (status, resultCode, message, data) => {
        console.warn('Error?', message, data);
    }

    headPortraitView =()=> {
        const { liveTitle, liveImage, chatroomData, eventType, liveType, infodata } = this.props;
        if (!infodata || infodata == null || infodata == undefined) {
            return null;
        }
        let chatRoomImage = infodata && infodata.headimg ? infodata.headimg : infodata &&  infodata.bgUrls && infodata.bgUrls.length > 0 ? infodata.bgUrls[0] : ''
        let merchantName = infodata.name ? infodata.name : '企业';
        if (chatroomData && chatroomData.description && chatroomData.description != '未设置'){
            merchantName = chatroomData.description;
        }
        if (chatroomData && chatroomData.bgUrl && chatroomData.bgUrl != '' && chatroomData.bgUrl != null && chatroomData.bgUrl != undefined){
            chatRoomImage = chatroomData.bgUrl;
        }
        if (liveImage && liveImage != ''){
            chatRoomImage = liveImage;
        }
        let isShow = false;
        if (chatroomData && chatroomData.recordingUrl && chatroomData.recordingUrl != null && chatroomData.recordingUrl != undefined && chatroomData.recordingUrl != '') {
            isShow = true;
        }
        return (
            <View style={[styles.centerView,styles.line]}>
                <TouchableOpacity onPress={()=>{
                    // infodata.merchantType && infodata.merchantType != '365' ? this.props.clickEnterTheStore : null
                    this.props.clickEnterTheStore();
                }}  style = {[styles.line,styles.middle,{width: Display.w1(208), height:Display.w1(40),padding: 2,borderRadius:20,backgroundColor:'rgba(26,26,26,0.44)'}]}>
                    <View style={[styles.centerView,{marginLeft:4}]}>
                        <ImageCache width={Display.w1(32)} height={Display.w1(32)} source={api.toSource(chatRoomImage)} borderRadius={Display.w1(32 / 2)}/>
                    </View>
                    <View style={{marginLeft:8}}>
                        <View style={[{width:Display.w1(100)}]}>
                            {
                                liveType == 'push' ?
                                    <TextView numberOfLines={1} style={[styles.fontTitle14,{color:'#ffffff'}]}>{util.filter365Name(liveTitle)}</TextView>
                                    :
                                    <TextView numberOfLines={1} style={[styles.fontTitle14,{color:'#ffffff'}]}>{util.filter365Name(merchantName)}</TextView>
                            }
                        </View>
                        {
                            this.state.numberCount > 0 ?
                                <View>
                                    {
                                        liveType == 'push' ?
                                            <View>
                                                {
                                                    eventType == 1 || eventType == 6 || eventType == 9 || isShow?
                                                        <View style={[styles.middle,styles.line,{marginTop:2}]}>
                                                            <View style={styles.centerView}>
                                                                <TextView style={[styles.fontTitle12,{color:'#ffffff'}]}>{this.state.numberCount + '人观看'}</TextView>
                                                            </View>
                                                        </View>
                                                        : null
                                                }
                                            </View>
                                            :
                                            <TextView style={[styles.fontTitle12,{color:'#ffffff'}]}>{this.state.numberCount + '人观看'}</TextView>
                                    }
                                </View> : null
                        }
                    </View>
                    <View style={styles.flex}/>
                    {
                        liveType == 'push'  ?
                            <TouchableOpacity onPress={press.onPress(this.props.setTitle)}  style={[styles.centerView,{width: Display.w1(48), height:Display.w1(24),backgroundColor:global_mainColor.mainColor,borderRadius:20,marginRight:4}]}>
                                <TextView style={[styles.fontTitle12,{color:'#ffffff'}]}>{'编辑'}</TextView>
                            </TouchableOpacity>
                            :
                            infodata.merchantType && infodata.merchantType != '365' ?
                                <TouchableOpacity onPress={press.onPress(this.props.isFocus ? this.props.clickEnterTheStore : this.props.clickPayAttention)}  style={[styles.centerView,{width: Display.w1(48), height:Display.w1(24),backgroundColor:global_mainColor.mainColor,borderRadius:20,marginRight:4}]}>
                                    {
                                        this.props.isFocus ?
                                            <TextView style={[styles.fontTitle14,{color:'#ffffff'}]}>{'店铺'}</TextView>
                                            :
                                            <TextView style={[styles.fontTitle14,{color:'#ffffff'}]}>{'收藏'}</TextView>
                                    }
                                </TouchableOpacity> : null
                    }
                </TouchableOpacity>
                {
                    api.d.user && this.props.chatroomData &&  this.props.chatroomData.owner == api.d.user.id && liveType == 'push'?
                        null
                        :
                        <View style={[{marginLeft:Display.w1(5)}]}>
                            <TouchableOpacity onPress={press.onPress(this.props.clickRefresh)} style={[styles.centerView,{borderRadius:Display.w1(15)}]}>
                                <View style={[styles.line,styles.centerView]}>
                                    <Image source={require("../img/huanxinIM/icon-renovate.png")} style ={{width:Display.w1(32),height:Display.w1(32)}}/>
                                </View>
                            </TouchableOpacity>
                        </View>
                }
                {
                    this.props.chatroomData && this.props.chatroomData.isPrivate && this.props.chatroomData.isPrivate == 1  && liveType == 'push' && !isShow?
                        <View style={[{marginLeft:Display.w1(5)}]}>
                            <View style={[styles.centerView]}>
                                <Image source={require("../img/huanxinIM/Live_yinsi.png")} style ={{ width:Display.w1(40),height:Display.w1(16)}}/>
                            </View>
                        </View> : null
                }
            </View>
        );
    }

    preSowingView =()=> {
        const { preData } = this.state;
        const { chatroomData, liveType } = this.props;
        let creationDate = '';
        if (preData && preData.beginTime){
            creationDate = imUtil.timestampTransformDate(preData.beginTime*1000);
        }
        let isShow = false;
        if (chatroomData && chatroomData.recordingUrl && chatroomData.recordingUrl != null && chatroomData.recordingUrl != undefined && chatroomData.recordingUrl != '') {
            isShow = true;
        }
        return(
            <View style={[styles.line,{marginTop: 14}]}>
                {
                    isShow ?
                        <View style={[styles.centerView]}>
                            <Image source={require("./image/icon_live_white_GIF.gif")} style ={{width:Display.w1(52),height:Display.w1(16)}}/>
                        </View> : null
                }
                {
                    preData && preData.beginTime && this.props.liveType != 'push' ?
                        <View style ={[{marginLeft:Display.w1(isShow ? 12 : 0)}]}>
                            <ImageBackground source={require("./image/prompt_time_bar.png")} style ={[styles.middle,{minWidth: Display.w1(150),maxWidth:Display.w1(300),height:Display.w1(16),resizeMode:'contain'}]}>
                                <View style={[styles.centerView,styles.flex,{height:Display.w1(16),marginLeft:Display.w1(25),marginRight:Display.w1(8)}]}>
                                    <TextView numberOfLines={1} style={[{fontSize:10,color:'#ffffff'}]}>{'预播时间'+creationDate}</TextView>
                                </View>
                            </ImageBackground>
                        </View> : null
                }
                {
                    this.props.chatroomData && this.props.chatroomData.isPrivate && this.props.chatroomData.isPrivate == 1?
                        liveType == 'push' && !isShow ?
                            null :
                            <View style={[{marginLeft:Display.w1(isShow || (preData && preData.beginTime) ? 12 : 0)}]}>
                                <View style={[styles.centerView]}>
                                    <Image source={require("../img/huanxinIM/Live_yinsi.png")} style ={{ width:Display.w1(40),height:Display.w1(16)}}/>
                                </View>
                            </View>
                        : null
                }
            </View>
        );
    }


    render(){
        const { chatroomData, startPush, liveTitle, liveImage, recordNumber, recordingTheCallback, recordingData, eventType, startOverAgainCallback } = this.props;
        let chatroomId = chatroomData && chatroomData.chatroomId ? chatroomData.chatroomId : null;
        let isShow = false;
        if (chatroomData && chatroomData.recordingUrl && chatroomData.recordingUrl != null && chatroomData.recordingUrl != undefined && chatroomData.recordingUrl != '') {
            isShow = true;
        }
        return(
            <View style={[styles.center,{marginLeft: Display.w1(16)}]}>
                {
                    this.headPortraitView()
                }
                {
                    this.props.liveType == 'push' && startPush ?
                        Platform.OS === "ios" && api.d.event_hidden == 1 ? null :
                        <LiveScreenTimer
                            ref={(ref) => {this.liveScreenTimer = ref;}}
                            startPush={this.props.startPush}
                            templateArr={this.state.templateArr}
                            chatroomId={chatroomId}
                            liveImage={liveImage}
                            liveTitle={liveTitle}
                            recordNumber={recordNumber}
                            recordingTheCallback={recordingTheCallback}
                            recordingData={recordingData}
                            eventType={eventType}
                            startOverAgainCallback={startOverAgainCallback}
                        /> : null
                }
                {this.props.liveType == 'push' && !isShow ? null : this.preSowingView()}
            </View>
        )
    }

}
