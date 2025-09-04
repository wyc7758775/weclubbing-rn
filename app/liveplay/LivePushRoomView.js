// 聊天室
import React, {Component} from 'react'
import ReactNative, {
    View,
    StyleSheet,
    FlatList,
    Keyboard,
    PanResponder,
    Dimensions,
    ImageBackground,
    KeyboardAvoidingView,
    TouchableOpacity,
    RefreshControl,
    NativeModules,
    DeviceEventEmitter,
    NativeEventEmitter,
    Platform,
    Image,
    Linking,
    Alert,
    Clipboard,
    BackHandler,
    AsyncStorage,
    AppState
} from 'react-native'
import LiveGoodsItem from "./LiveGoodsItem";
import Orientation from "react-native-orientation";
import operaFile from "../huanxinim/operaFile";
import {ILivePushView, ILiveView} from '../liveplay/modindex';
import Display from "../core/Display";
import styles from "../core/styles";
import press from "../core/press";
import NavView from "../core/NavView";
import api from "../core/api";
import ImageCache from "../component/ImageCache";
import TextInput from "../component/textinput";
import util from "../core/util";
import TextView from "../component/TextView";
import ButtonText from "../component/ButtonText";
import constant from "../core/constant";
import Toast from "react-native-root-toast";
import Loading from "../component/multiview/Loading";
import Sound from 'react-native-sound';
import {AudioRecorder, AudioUtils} from 'react-native-audio';
import * as OpenNativeModule from "../OpenNativeModule";
import {element} from "prop-types";
import LiveChatManagementView from "./LiveChatManagementView";
import IndustryConstant from "../industry/IndustryConstant";
import netConnect from "../for_push_server/netConnect";
import RedPaperReceivedAnimate from "./RedPaperReceivedAnimate";
import LiveRightsManagement from "./LiveRightsManagement";
import AlertPopups from "../component/AlertPopups";
import BarrageMoveView from "./components/BarrageMoveView";
import LiveMoreView from "./components/liveMoreView";
import liveUtil from "./liveUtil";
import NomalEmpty from "../empty/NomalEmpty";
import BeautySlider from "./components/BeautySlider";
import LiveGoodsHeadView from "./components/LiveGoodsHeadView";
import storage from "../core/storage";
import AnimatedBottomView from "../component/AnimatedBottomView";
import FolderListPop from "./FolderListPop";
import HtmlMapView from "../HtmlMapView";
import ResolutionrView from "./ResolutionrView";
import ChatListView from "./ChatListView";
import LiveNumberView from "./LiveNumberView";
import ShareModule from "../component/shareModule";
import CustomerOrderDetail from "../order/CustomerOrderDetail";
import imUtil from "../message/util/imUtil";
import LiveGoodsView from "./LiveGoodsView";
import * as RequestPermissionAndroid from "../RequestPermissionAndroid";
import liveApi from "./service";
import radar from "../component/radar";
import LiveForDetails from "./page/LiveForDetails";
import AliyunVideo from "../component/AliyunVideo";
import AlertPopupBox from "../component/AlertPopupBox";
import MerchantTypePermission from "../core/util/MerchantTypePermission";
import StatusBarAndroid from "../component/StatusBarAndroid";
import StatusBarIos from "../component/StatusBar";
import LiveSnapUpProductsView from "./components/LiveSnapUpProductsView";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

const MessageModules = NativeModules.CalendarManager;
const LivePlayViewNativeModule = NativeModules.LivePushView
const NetNativeModule = NativeModules.NetNativeModule;
const MaxChatNumber = 50;

const { HZPushManager } = NativeModules;
const calendarManagerEmitter = new NativeEventEmitter(HZPushManager);

class LivePushRoomView  extends NavView {

    constructor(props) {
        super(props);

        this.networkStatus = 0;
        this.chatroomData = null;
        this.infodata = null;
        this.pushtimer = null;
        this.isAppPush = false;
        this.timerHuanxin = null;

        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.chatroomData = this.props.navigation.state.params.data;
            this.chatroomData['chatroomId'] = this.chatroomData.id;
        }
        if (this.props.navigation.state.params && this.props.navigation.state.params.infodata)
        {
            this.infodata = this.props.navigation.state.params.infodata;
        }

        this.selectDoctorCallBack = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.selectDoctorCallBack)
        {
            this.selectDoctorCallBack = this.props.navigation.state.params.selectDoctorCallBack;
        }
        if (this.props.navigation.state.params && this.props.navigation.state.params.networkStatus)
        {
            this.networkStatus = this.props.navigation.state.params.networkStatus;
        }
        this.typeCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.typeCode)
        {
            this.typeCode = this.props.navigation.state.params.typeCode;
        }
        if (this.props.navigation.state.params && this.props.navigation.state.params.code)
        {
            this.merchantCode = this.props.navigation.state.params.code;
        }
        this.goBackKey = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.goBackKey)
        {
            this.goBackKey = this.props.navigation.state.params.goBackKey;
        }

        // 是否关注
        let isFavorites = false;
        if (this.infodata && this.infodata.isFavorites && this.infodata.isFavorites == 0){
            isFavorites = false;
        } if (this.infodata && this.infodata.isFavorites && this.infodata.isFavorites == 1) {
            isFavorites = true;
        }

        // 直播间标题
        let merchantName = this.infodata.name ? this.infodata.name : '企业';
        if (this.chatroomData && this.chatroomData.description && this.chatroomData.description != '未设置'){
            merchantName = this.chatroomData.description;
        }

        // 直播间主题图片
        let liveImage = this.infodata &&  this.infodata.headimg ? this.infodata.headimg : this.infodata &&  this.infodata.bgUrls && this.infodata.bgUrls.length > 0 ? this.infodata.bgUrls[0] : '';
        if (this.chatroomData && this.chatroomData.bgUrl && this.chatroomData.bgUrl != '' && this.chatroomData.bgUrl != null && this.chatroomData.bgUrl != undefined){
            liveImage = this.chatroomData.bgUrl;
        }

        this.state = {
            shareShow: false,
            keyBoardHeight: 0,
            autoFocusInput: false,
            chatViewShow: false,
            resolutionStatus: false,
            goodsViewShow: false,
            startPlay: false,
            bannedBool: false,
            isFocus: isFavorites,
            goodsList: [],
            chatroomData:this.chatroomData,
            isAdmins: false,
            longShow: false,
            resolutionType:2,
            showMoreView: false,
            cutOutLoading: false,
            typeCode: this.typeCode ? [this.typeCode] : null,

            status: 'content',
            contentText: '',
            dataSources: [],
            dataSourcesList: [],
            dataSourcesHistory: [],
            liveTitle: merchantName,
            liveImage: liveImage,
            liveToText: '等待直播开始',
            curOrt: 'PORTRAIT', //默认竖屏 //LANDSCAPE
            eventType: 0,
            numberCount: 0,
            showExitView: false,
            copyTheLinkView: false,
            recordingUrl:null,
            recordingData:null,

            voiceorText: true,
            merchantCode: null,
            showbottom: false,
            editorType: false,
            headimg: '',
            manageUserId: null,
            liveUrl: null,
            topHeight: 0,
            list: [],
            winWidth: screenW,
            winHeight: api.d.WHEIGHT,
            recording: false, //是否录音
            pause: false, //录音是否暂停
            stop: false, //录音是否停止
            currentTime: 0, //录音时长
            bShowLiveRoomPosterBtn: false,
            folderstatus:false,//资料库
            htmlMapViewstatus:false,//地图
            mapViewData:null,
            filedata:null,
            filestatus:false,
            merchanStatus:false,
            merchanData:null,
            topViewList:null,
            typeList:[],    //分类list
            categoryCode:null,
            beginToLivePlay:0,
            isPointPlay:false,
            recordNumber:0,
            recordingStatus:false, //录屏状态，是否开启
            endRecordStatus:true, //生成录屏状态
            showAlert:false,
            alertData:null,
            offLiveStatus:false,
            downLoading:false,
            startOverAgain:false,
            liveOverdue:false, //直播时长是否用完
            livetTimeout:false, //请先关闭直播
        }
        this.resolutionRecord = 1;
        this.resolutionState = false;

        this.audioFileURL = '';
        this.page = 0;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.sendComplete = true;
        this.topHeight = 0;
        this.scrollBar();

        this.pageIndex = 0;
        this.pageLimit = 10;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.AudioType = 0;

        this.touchEnble = null;
        this.switchTouchEnble = null;
        this.goodsMore = false;
        this.isLoadMore = false;

        api.d.search = '';
        this.mNetStatusEvent = null;
        this.mMessageEvent = null;
        this.id = 0;
        this.chatCurrentPage = 1;
        this.changeRecordUrl = true;

        this.dataSources = [];
        this.dataSourcesList = [];
        this.dataSourcesHistory= [];


        this.loadingHint = '正在为您打开直播，请稍候...';

        //加载缓存，按分类加载
        storage.getItem(
            "beautySlider",
            (error, str) => {
                let data = null;
                try{
                    if (str) {
                        data = JSON.parse(str);
                        this.beautyData = data;
                    }
                }catch(e){
                }
            }
        );
        //加载本地音效开关设置
        storage.getItem(
            "LivePushRoomSoundSettingList",
            (error, str) => {
                let data = null;
                try{
                    data = JSON.parse(str);
                }catch(e){
                }
                if (data) {
                    api.d.LivePushRoomSoundSettingList = data;
                }
            }
        );
    }

    componentWillMount() {

        // 检测有没有被禁播
        this.banOnLive();

        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }

        this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', this._keyboardDidShow.bind(this));
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this._keyboardDidHide.bind(this));
        this.taskJumpResizeListener = DeviceEventEmitter.addListener('NavView', this.resizeRefresh);
        this.ChangeLivePassword = DeviceEventEmitter.addListener('ChangeLivePassword', this.checkRoomInfo);
        this.pastDuePayListener = DeviceEventEmitter.addListener('pastDuePay', this.recordingService);
        this.liveCloseListener = DeviceEventEmitter.addListener('liveClose', this.recordliveClose);
        if (Platform.OS === 'android') {
            this.mNetStatusEvent = calendarManagerEmitter.addListener('NetStatusEvent',this.NetStatusEvent);
            this.mMessageEvent = calendarManagerEmitter.addListener('MessageEvent',this.MessageEvent);
        }else{
            netConnect.init();
            netConnect.addMSGListener(this.netMsgListener);
            netConnect.addNetStatusListener(this.netStatusListener);
        }

        api.getVariableconfig({variable:'LiveRoomPosterShow'},
            (status, resultCode, message, data)=>{
                if (data == 1) {
                    this.setState({bShowLiveRoomPosterBtn:true});
                }
            },
            (status, resultCode, message, data)=>{
            });
        this._panResponder = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onMoveShouldSetPanResponder: (evt, gestureState) => true,
            onMoveShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant:this._handlePanResponderGrant,
            onPanResponderMove: (evt, gestureState) => {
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

        // 监听环信网络连接状态
        this.NetworkMonitoring = calendarManagerEmitter.addListener('NetworkMonitoring',this.NetworkMonitoringListening);
        // 接收消息
        let noticeName = 'receiveMessage';
        if(Platform.OS === 'ios'){
            noticeName = 'receiveChatRoomMessage';
        }
        this.receiveMessage = calendarManagerEmitter.addListener(noticeName,this.receiveMessageContent);
        // 直播回调通知
        this.onPlayEvent = calendarManagerEmitter.addListener('onPushEvent',this.onPlayEventReceive);
        // 直播网络状态回调通知
        this.onNetStatusEventPush = calendarManagerEmitter.addListener('onNetStatusEventPush',this.onNetStatusEventPushReceive);
        // 被移除通知
        this.beKickedReason = calendarManagerEmitter.addListener('beKickedReason',this.beKickedReasonReceive);
        // 有用户加入聊天室
        this.userJoinChatroom = calendarManagerEmitter.addListener('userJoinChatroom',this.userJoinChatroomReceive);

        //检测相机权限是否开启
        // if(Platform.OS === 'android'){
        //     RequestPermissionAndroid.checkCameraPermissions();
        // }else {
        //     util.iosPermissionsToDetect('Camera',()=>{
        //         this.goBackToThePrevious();
        //     });
        // }
        // 请求授权
        AudioRecorder.requestAuthorization()
            .then(isAuthor => {
                // console.log('是否授权: ' + isAuthor)
                if(!isAuthor) {
                    return Alert.alert('温馨提示','请前往设置开启录音权限',[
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
                    });
                }
                // if (this.state.audioPath) {
                //     this.prepareRecordingPath(this.state.audioPath);
                // }
                // 录音进展
                AudioRecorder.onProgress = (data) => {

                };
                // 完成录音
                AudioRecorder.onFinished = (data) => {
                    // data 返回需要上传到后台的录音数据
                };
            })
        this.measureTimer = setInterval(this.measureTimerUpdate, 2000);
    }

    // android网络监听状态
    NetStatusEvent  = (data) => {
        try{
            let status = data.status;
            //console.warn('NetStatusEvent data='+data.toString());
            this.netStatusListener(status);
        }catch (e) {
            console.warn("parse")
        }
    }

    // android网络监听消息
    MessageEvent  = (msgObj) => {
        try{
            //console.warn('MessageEvent data='+msgObj.toString());
            let obj = {};
            obj.cmdStr = msgObj.data;
            //console.warn('MessageEvent msgObj.data='+msgObj.data);
            this.netMsgListener(obj);
        }catch (e) {
            console.warn("parse")
        }
    }

    netMsgListener =(obj)=>{
        // console.warn('netMsgListener obj.cmdStr===' + obj.cmdStr);
        if(obj && obj.cmdStr){
            try{
                let params = JSON.parse(obj.cmdStr);
                if(params && params.typeCode && params.typeCode == "gift"){
                    if(this.redPaperAnimate){
                        this.redPaperAnimate.pushRedPaper(params);
                    }

                    if (this.state.curOrt == 'LANDSCAPE'){
                        let message = params.fromUserName + '送了' + params.giftName + '红包';
                        this.id = this.id + 1;
                        if(this.id > 100000){
                            this.id = 0;
                        }
                        if(this.barrageMove){
                            this.barrageMove.addBarrage({userId:params.fromUserId, title:message, id:this.id ,messageType:'redPer'});
                        }
                    }

                    let mestxt = {
                        from:params.fromUserId,
                        text:params.giftName,
                        type:'redPer',
                        userName:params.fromUserName,
                        headimg:params.fromUserHeadimg
                    };

                    let jsonStr = JSON.stringify(mestxt);
                    let jsonTxt = {text:jsonStr};
                    this.clearMessageOnPress();


                    this.dataSourcesList.push(jsonTxt);
                    if (this._chatListView) {
                        this._chatListView.addMessge(jsonTxt);
                    }
                    if (this.AudioType == 1) {
                        if (this.liveChatManagement) {
                            this.liveChatManagement.addMessge(jsonTxt);
                        }
                    }

                }else if(params && params.typeCode && params.typeCode=="file"){
                    //判断资料库是否有信息符返回
                    var list=[];
                    if(params){
                        var item=[];
                        item.id=params.id;
                        item.createdTime=params.createdTime;
                        item.modifiedTime=params.modifiedTime;
                        item.userId=params.userId;
                        item.userDirectoryId=params.userDirectoryId;
                        item.title=params.title;
                        item.url=params.url;
                        item.fileSize=params.fileSize;
                        item.typeId=params.typeId;
                        item.fileStatus=params.fileStatus;
                        item.channel=params.channel;
                        item.relation=params.relation;
                        item.isActive=params.isActive;
                        item.address=params.address;
                        item.lat=params.lat;
                        item.lng=params.lng;
                        list.push(item);
                    }
                    this.setState({filedata:params,topViewList:list,filestatus:true,merchanStatus:false});
                }else if(params && params.text && params.type && params.type == 'join'){

                    // 有成员进入群聊
                    let mestxt = {from:params.userId,text:params.text,type:'joinUser',userName:''};
                    let jsonStr = JSON.stringify(mestxt);
                    let jsonTxt = {text:jsonStr};
                    this.joinChatRoom(jsonTxt,params,1);

                }else if(params && params.typeCode && params.typeCode=="merchandise"){
                    // 推送商品
                    this.setState({merchanData:params,merchanStatus:true,filestatus:false,topViewList:[]});
                }else if(params && params.typeCode && params.typeCode=="recording"){
                    // 监听是否生成录制视频
                    console.warn('推过来')
                    Toast.show('“保存在更多-录播管理”', {duration: Toast.durations.SHORT, position: -120});
                    // 监听是否是关闭直播
                    if (this.state.offLiveStatus){
                        this.getOutOfTheStudioLive();
                    }else {
                        if (this.state.chatroomData && this.state.chatroomData.chatroomId){
                            this.recordTheNumberOf(this.state.chatroomData.chatroomId,true);
                        }
                    }
                }else if(params && params.typeCode && params.typeCode=="recorded"){
                    if(params.pushType == 'banned'){
                        //被禁播
                        this.banOnLive();
                    }
                }else if(params && params.typeCode && params.typeCode=="priceChange"){
                    // 修改商品
                    if (params.eventCode){
                        api.getEventProductInfo(params.eventCode,(status, resultCode, message, data) => {
                            if (data){
                                let parameData = liveUtil.merchanChange(data);
                                if (parameData) {
                                    this.onSsendFolder(parameData,'merchandise');
                                }
                            }
                        },(status, resultCode, message, data) => {
                            console.warn('err',message, data)
                        });
                    }
                }else if(params && params.typeCode && params.typeCode=="timeout"){
                    // 直播时长已用完
                    if (params.liveDuration) {
                        this.state.chatroomData['liveDuration'] = params.liveDuration;
                    }
                    this.setState({livetTimeout:true},()=>{
                        this.liveBroadcastRanOut();
                    });
                }
            }catch (e) {
                console.warn("parse")
            }

        }
    }

    netStatusListener =(status)=>{
        //console.warn('netStatusListener statusstatus='+status);
        try{
            if(status == 0){
                if(this.state.chatroomData && this.state.chatroomData.chatroomId){
                    let param = {};
                    param.url = this.state.liveUrl;
                    param.type = 1;
                    if (Platform.OS === 'android') {
                        NetNativeModule.joinGroup(this.state.chatroomData.chatroomId,null);
                    }else{
                        //监听消息
                        let msgtext = {'groupid':this.state.chatroomData.chatroomId,'type':2};
                        let jsonStr = JSON.stringify(msgtext);
                        netConnect.sendmsg(jsonStr,2);
                    }

                    if(this.isAppPush){
                        if (Platform.OS === "android") {
                            NativeModules.LivePlayNativeModule.jsToJava("startPush",param,events=>{

                            });
                            OpenNativeModule.imIsConnected(bool=>{
                                if(bool){
                                    OpenNativeModule.imJoinChatRoom(this.state.chatroomData.chatroomId,events=>{
                                        //if (events  == 'successful') {}
                                    },err=>{
                                        // Toast.show('加入聊天室失败 erro='+err, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                                        if (err == '201') {
                                            this.registeredLogin();
                                        }else if (err == '303'){

                                        }
                                    })//end  OpenNativeModule.imJoinChatRoom
                                }else{
                                    //说明没有登陆，重新登陆
                                    this.registeredLogin();
                                }
                            },err=>{})//imIsConnected
                        }else{

                        }
                    }
                }
            }else if(status < 0){
                Toast.show('网络状态不佳', {duration: Toast.durations.SHORT, position: -120});
            }
        }catch (e) {

        }
    }

    preventTheFailure =()=>{
        const { chatroomData } = this.state;
        if (chatroomData && chatroomData.chatroomId){
            this.loadingHint = '正在生成录制视频...';
            this.setState({endRecordStatus:false});
            // 预防推送失效，如果8秒内没收到推送，自动取消
            this.preventTime && clearTimeout(this.preventTime);
            this.preventTime = setInterval(() => {
                if (!this.state.endRecordStatus){
                    this.loadingHint = '加载中...';
                    this.setState({endRecordStatus:true});
                    this.recordTheNumberOf(chatroomData.chatroomId,true);
                }
                this.preventTime && clearTimeout(this.preventTime);
            }, 8000);
        }
    }

    startOverAgainCallback =()=>{
        const { chatroomData } = this.state;
        if (chatroomData && chatroomData.chatroomId){
            liveApi.recordingTaskStop(chatroomData.chatroomId,(status, resultCode, message, data) => {
                this.preventTheFailure();
            },(status, resultCode, message, data) => {
                this.preventTheFailure();
            });
        }
    }

    recordTheNumberOf =(chatroomId,cuStatus)=>{
        // 获取已录制的视频总数
        liveApi.recordingHistoryCount(chatroomId,(status, resultCode, message, data) => {
            if (data != null && data != undefined){
                let count = parseInt(data);
                this.setState({recordNumber:count,endRecordStatus:true},()=>{
                    // 是否重新开始录制
                    if (cuStatus){
                        if (this.liveNumberView){
                            this.liveNumberView.liveScreenFunc();
                        }
                    }
                });
            }else {
                this.setState({endRecordStatus:true});
            }
        },(status, resultCode, message, data) => {
            this.setState({endRecordStatus:true});
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    componentDidMount() {
        // 安卓需调起预览
        if (Platform.OS === "android") {
            NativeModules.LivePlayNativeModule.jsToJava("startPreview",{},events=>{
                //美颜初始化
                if(this.beautyData != null && this.beautyData != undefined){
                    let param = this.beautyData;
                    if (Platform.OS === "android") {
                        NativeModules.LivePlayNativeModule.jsToJava("setBeautyFilter",param,events=>{
                        });
                    }
                }
            });
        }
        //美颜初始化
        if(Platform.OS === 'ios'){
            this.setBeautyTimer = setTimeout(()=>{
                if(this.beautyData != null && this.beautyData != undefined){
                    let param = this.beautyData;
                    LivePlayViewNativeModule.setBeautyStyle(param);
                }
            },2000)
        }

        if (this.infodata){
            this.loadEventTypeList();
            this.load();
        }

        if(Platform.OS === 'android'){
            BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
        }

        //获取增值服务（总共录制数量）
        this.recordingService();

        if( this.state.chatroomData && this.state.chatroomData.chatroomId){
            this.checkRoomInfo();
            this.recordTheNumberOf(this.state.chatroomData.chatroomId,false);
            api.ImGetPushUrl(this.state.chatroomData.chatroomId,this.ImGetCopyPushUrlSuccess, this.ImGetPushUrlError);
            api.chatroomAffiliationsCount(this.state.chatroomData.chatroomId,this.chatroomAffiliationsCountSuccess, this.chatroomAffiliationsCountError);
            if(Platform.OS === 'android'){
                NetNativeModule.joinGroup(this.state.chatroomData.chatroomId,null);
            }else{
                //监听消息
                let msgtext = {'groupid':this.state.chatroomData.chatroomId,'type':2};
                let jsonStr = JSON.stringify(msgtext);
                netConnect.sendmsg(jsonStr,2);
            }
        }

        //加入聊天室
        this.JoinTheChatRoom();
        //监听返回后台
        AppState.addEventListener('change', this._handleAppStateChange);
        // 检测公域流量
        util.promptForPublicTraffic('live');
    }

    componentWillUnmount() {
        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }
        // 退出关闭直播
        if (this.state.beginToLivePlay == 1){
            this.readyShutDown();
        }
        this.isAppPush = false;
        if(Platform.OS === 'android'){
            if(this.mNetStatusEvent){
                this.mNetStatusEvent.remove();
            }
            if(this.mMessageEvent){
                this.mMessageEvent.remove();
            }
        }else{
            netConnect.removeMSGListener(this.netMsgListener);
            netConnect.removeNetStatusListener(this.netStatusListener);
        }

        this.timer && clearTimeout(this.timer);
        this.measureTimer && clearTimeout(this.measureTimer);
        this.taskJumpResizeListener && this.taskJumpResizeListener.remove();
        this.setBeautyTimer && clearTimeout(this.setBeautyTimer);
        if (this.resolutionTime){
            this.resolutionTime  && clearTimeout(this.resolutionTime);
        }
        this.receiveMessage && this.receiveMessage.remove();
        this.NetworkMonitoring && this.NetworkMonitoring.remove();
        if(this.userJoinChatroom){
            this.userJoinChatroom.remove();
        }
        this.keyboardDidShowListener && this.keyboardDidShowListener.remove();
        this.keyboardDidHideListener && this.keyboardDidHideListener.remove();
        this.onPlayEvent && this.onPlayEvent.remove();
        this.ChangeLivePassword && this.ChangeLivePassword.remove();
        this.onNetStatusEventPush && this.onNetStatusEventPush.remove();
        this.pastDuePayListener && this.pastDuePayListener.remove();
        this.liveCloseListener && this.liveCloseListener.remove();

        if(this.selectDoctorCallBack && this.state.chatroomData){
            this.selectDoctorCallBack(this.state.beginToLivePlay);
        }

        if(this.pushtimer){
            clearInterval(this.pushtimer);
            this.pushtimer = null;
        }


        if(Platform.OS === 'android'){
            BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
        }

        if (this.state.chatroomData &&  api.d.user){
            if(Platform.OS === "ios"){
                // 退出聊天室
                MessageModules.leaveChatroom(this.state.chatroomData.chatroomId)
                    .then(events =>{})
                    .catch(error=>{});
            }else{
                OpenNativeModule.imLeaveChatRoom(this.state.chatroomData.chatroomId,events=>{},err=>{})
            }
        }
        if(Platform.OS === 'ios'){
            LivePlayViewNativeModule.clearAllRecord(0);
            LivePlayViewNativeModule.removeDelegate(0);
        }

        Orientation.lockToPortrait();
    }

    checkRoomInfo = () => {
        if (this.state.chatroomData && this.state.chatroomData.owner) {
            api.ImChatroomInfo(this.state.chatroomData.owner,this.ImChatroomInfoSuccess, this.ImChatroomInfoError);
        }
    }

    ImChatroomInfoSuccess  = (status, resultCode, message, data) => {
        if (data) {
            // console.warn(data)
            let chatroomdata = data;
            chatroomdata['chatroomId'] = chatroomdata.id;
            // chatroomdata['timePack'] = 600;
            let isPlay = false;
            if (data.recordingUrl && data.recordingUrl != null && data.recordingUrl != undefined && data.recordingUrl != '') {
                isPlay = true;
            }
            let recordUrl = null;
            if (this.changeRecordUrl){
                recordUrl = data.recordingUrl;
            }
            this.setState({chatroomData:chatroomdata,isPointPlay:isPlay,recordingUrl:recordUrl},()=>{
                this.banOnLive();
                this.changeRecordUrl = true;
            });
        }
    }

    ImChatroomInfoError  = (status, resultCode, message, data) => {
        console.warn( message, data)
    }

    resizeRefresh =(e)=>{
        //订单跳转的时候也刷新一下
        if(e && e.name && e.name == "CustomerOrderDetail"){
            if(this.rootView && Platform.OS === 'android'){
                this.rootView.measure((x, y, width, height)=>{
                });
            }
        }
    }

    onBackAndroid = () => {
        var scenes = api.d.scenes;
        if(scenes && scenes.length>0){
            if(scenes[scenes.length-1].route.routeName == "LivePushRoomView"){
                //生成原生view后要重新测量一次view，不然会被切割
                if(this.rootView && Platform.OS === 'android'){
                    this.rootView.measure((x, y, width, height)=>{
                    });
                }
                let param = {};
                param.bool = true;
                if(Platform.OS === "android"){
                    NativeModules.LivePlayNativeModule.jsToJava("stopPush",param,events=>{});
                    NativeModules.LivePlayNativeModule.jsToJava("stopPreview",param,events=>{});
                }
                if(this.state.folderstatus){
                    this.setState({folderstatus:false});
                    return true;
                }
                if(this.state.htmlMapViewstatus){
                    this.setState({htmlMapViewstatus:false});
                    return true;
                }

                if(this.state.showExitView){
                    this.setState({showExitView:!this.state.showExitView});
                    return true;
                }

                return false;

            }else{
                return false;
            }
        }
    };

    _keyboardDidShow(e) {
        if(e && e.endCoordinates.screenY && e.endCoordinates.screenY >0){
            let h = this.state.winHeight - e.endCoordinates.screenY;
            //防止键盘过高Y不准问题
            if(Math.abs(h - e.height) > 100){
                h = e.height;
            }
            this.setState({
                keyBoardHeight: h,
            });
        }
    }

    _keyboardDidHide() {
        this.setState({
            keyBoardHeight: 0,
            autoFocusInput: false,
        });
        if (this.liveChatManagement){
            this.liveChatManagement.keyboardDidHide();
        }
    }

    JoinTheChatRoom = () => {

        if (this.state.chatroomData && this.state.chatroomData.chatroomId){
            if(Platform.OS === "ios"){
                // 加入聊天室
                MessageModules.joinChatroom(this.state.chatroomData.chatroomId)
                    .then(events =>{
                        if (events == 'successful') {

                        }
                    }).catch(error=>{
                    if (error.code == '201' || error.code == '300'){
                        // 判断是否是登陆状态 未登陆调登陆
                        this.registeredLogin();
                    }else {
                        // Toast.show('加入聊天室失败 err='+error.code, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                });

            }else{
                OpenNativeModule.imIsConnected(bool=>{
                    if(bool){
                        OpenNativeModule.imJoinChatRoom(this.state.chatroomData.chatroomId,events=>{
                            //if (events  == 'successful') {}
                        },err=>{
                            if (err == '201' || err == '300') {
                                this.registeredLogin();
                            }else {
                                // Toast.show('加入聊天室失败 err='+err, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                            }
                        })//end  OpenNativeModule.imJoinChatRoom
                    }else{
                        //说明没有登陆，重新登陆
                        this.registeredLogin();
                    }
                },err=>{})//imIsConnected
            }
        }else{
        }
    }

    registeredLogin = () => {
        imUtil.huanxinlogin((callbackData)=>{
            if (callbackData != '"failure"') {
                this.JoinTheChatRoom();
            }
        });
    }

    _handleAppStateChange=(e)=>{
        if(AppState.currentState == "background"){

        }else if(AppState.currentState == "active"){
            if (this.AliyunVideo){
                this.AliyunVideo.resume();
            }
        }
    }

    onNetStatusEventPushReceive = (data) => {
        if (data != null && data != undefined){
            let eventType = 0;
            if(Platform.OS === "ios"){
                eventType = parseInt(data);
            }else{
                eventType = data.status;
            }

            if(eventType == 14){
                if(this.resolutionRecord == 1){
                    Toast.show('当前网络质量很糟糕，建议您降低视频画质', {duration: Toast.durations.LONG, position: Toast.positions.CENTER});
                    this.resolutionRecord++;
                } else {
                    // 如果已经是最低画质，不做提示
                    if (this.state.resolutionType != 1){
                        // 网络不好，建议切换推流模式
                        if (!this.resolutionState) {
                            this.resolutionState = true;
                            this.resolutionTime = setTimeout(()=>{
                                this.resolutionRecord++;
                                Toast.show('当前网络质量很糟糕，建议您降低视频画质', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                                this.resolutionTime  && clearTimeout(this.resolutionTime);
                                this.resolutionState = false;
                                if (this.resolutionRecord == 6){
                                    this.resolutionRecord = 1;
                                }
                            },1000 * 60 * 5 * (this.resolutionRecord - 1));
                        }
                    }
                }
            }
        }
    }

    onPlayEventReceive  = (data) => {
        let eventType = 0;
        if(Platform.OS === "ios"){
            eventType = parseInt(data);
        }else{
            eventType = data.status;
        }
        this.setState({eventType:eventType},()=>{
            if (eventType == 1){
                this.setState({startPlay:true,eventType:6,beginToLivePlay:1},()=>{
                    Toast.show('加载成功，直播开始', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                });
            }else if(eventType == 4){
                this.setState({liveToText:'开始失败，请重试',startPlay:false,beginToLivePlay:0});
            }else if(eventType == 10){
                this.banOnLive();
                if(Platform.OS === "ios"){
                    this.beginToLive();
                }
            }
        });
    }

    banOnLive = () => {
        if (this.state.chatroomData && this.state.chatroomData.owner) {
            api.ImChatroomInfo(this.state.chatroomData.owner,(status, resultCode, message, data) => {
                // 检测有没有被禁播
                if (data && data.status && data.status == 2 && data.reason && data.reason != null && data.reason != undefined){
                    // 关闭直播
                    liveUtil.liveClose();
                    let str = '您的直播间已经被禁播，禁播原因：'+ data.reason +'。请联系客服申请解禁!';
                    if (this.chatroomData.id) {
                        liveUtil.recordingTaskInfo(this.chatroomData.id);
                    }
                    liveUtil.liveBannedPrompt(str,()=>{
                        this.goBackToThePrevious();
                    });
                    this.setState({recordingUrl:null});
                }
            });
        }
    }

    beKickedReasonReceive = (data) => {
        if (this.state.chatroomData && this.state.chatroomData.chatroomId && this.state.chatroomData.chatroomId == data.chatroomId){
            let aReason = parseInt(data.aReason);
            if (aReason == 0) {
                this.JoinTheChatRoom();
                // Toast.show('被管理员移出聊天室', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }else if (aReason == 1){
                // Toast.show('聊天室已解散', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                // this.goBackToThePrevious();
            }else{
                this.JoinTheChatRoom();
                Toast.show('当前账号离线', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }
    }

    userJoinChatroomReceive = (data) => {
        if (data && data.chatroomId && data.chatroomId == this.state.chatroomData.chatroomId) {
            api.HuanXinImUserInfo(data.userName, this.joinImUserInfoSuccess, this.HuanXinImUserInfoError);
        }
    }

    adminsLoad =()=>{
        api.chatroomAdminsList(this.state.chatroomData.id, this.chatroomAdminsSuccess, this.chatroomAdminsError);
    }

    chatroomAdminsSuccess = (status, resultCode, message, data) => {
        if (data && data.length > 0){
            let list = data;
            let isAdmins = false;
            for (let i = 0;i<list.length;i++){
                let adminsData = list[i];
                if (adminsData.userId == api.d.user.id){
                    isAdmins = true;
                }
            }
            this.setState({isAdmins:isAdmins});
        }
    }

    chatroomAdminsError = (status, resultCode, message, data) => {

    }

    joinImUserInfoSuccess  = (status, resultCode, message, data) => {
        if (data) {
            let mestxt = {from:data.userId,text:'进入直播间',type:'joinUser',chatroomId:this.state.chatroomData.chatroomId,userName:data.nickname,headimg:data.headimg};
            let jsonStr = JSON.stringify(mestxt);
            let jsonTxt = {text:jsonStr};
            this.joinChatRoom(jsonTxt,data,0);
        }
    }

    joinChatRoom  = (jsonTxt,data,type) => {

        let joinBool = true;
        let thereAre = false;
        for (let i = 0;i<this.dataSources.length;i++){
            let dataSou = this.dataSources[i];
            let obj = null;
            if(dataSou.ext){
                obj = dataSou.ext;
            }else{
                if (dataSou.text != null && dataSou.text != undefined && dataSou.text != "") {
                    obj = JSON.parse(dataSou.text);
                }
            }
            if (obj && obj.type && obj.type == 'joinUser') {
                thereAre = true;
            }
        }
        if (thereAre) {
            for (let i = 0;i<this.dataSources.length;i++){
                let dataSou = this.dataSources[i];
                let obj = null;
                if(dataSou.ext){
                    obj = dataSou.ext;
                }else{
                    if (dataSou.text != null && dataSou.text != undefined && dataSou.text != "") {
                        obj = JSON.parse(dataSou.text);
                    }
                }
                if (type == 0){
                    if (obj && obj.type && obj.type == 'joinUser' && data.nickname == obj.userName) {
                        joinBool = false;
                    }
                } else {
                    if (obj && obj.type && obj.type == 'joinUser' && data.text == obj.text) {
                        joinBool = false;
                    }
                }
            }
            if (joinBool){

                if (this.state.curOrt == 'LANDSCAPE'){
                    let message = type == 0 ?  data.nickname + '进入直播间' : data.text;
                    this.id = this.id + 1;
                    if(this.id > 100000){
                        this.id = 0;
                    }
                    if(this.barrageMove){
                        this.barrageMove.addBarrage({userId:data.userId, title: message, id: this.id ,messageType:'joinUser'});
                    }
                }
                if (this._chatListView){
                    this._chatListView.addMessge(jsonTxt);
                }

                this.dataSources.push(jsonTxt);
                if (this.dataSources.length > MaxChatNumber) {
                    this.dataSources.shift();
                }
            }
        }else {

            if (this.state.curOrt == 'LANDSCAPE'){
                let message = type == 0 ?  data.nickname + '进入直播间' : data.text;
                this.id = this.id + 1;
                if(this.id > 100000){
                    this.id = 0;
                }
                if(this.barrageMove){
                    this.barrageMove.addBarrage({userId:data.userId, title: message, id: this.id ,messageType:'joinUser'});
                }
            }
            if (this._chatListView){
                this._chatListView.addMessge(jsonTxt);
            }
            this.dataSources.push(jsonTxt);
            if (this.dataSources.length > MaxChatNumber) {
                this.dataSources.shift();
            }
        }

    }


    HuanXinImUserInfoError  = (status, resultCode, message, data) => {
        console.warn(message, data);
    }

    // 环信网络监听状态
    NetworkMonitoringListening  = (data) => {
        try{
            if (data) {
                let networkStatus = parseInt(data);
                if (networkStatus != 0) {
                    this.networkStatus = 1;
                }else {
                    this.networkStatus = 0;
                }
            }
        }catch (e) {
            console.warn("parse")
        }
    }

    measureTimerUpdate =()=>{
        this.touchEnble = null;
    }

    scrollBar() {
        this.timer = setInterval(
            () => {
                this.sendComplete = true;
            },
            1500
        );
    }

    receiveMessageContent = (e) => {

        try{
            let data = e;
            if (data && data != null && data != undefined && data != ''){
                let obj = null;
                if(data.type){
                    obj = data;
                }else{
                    obj = JSON.parse(data);
                }

                if (obj && obj.chatroomId && this.state.chatroomData && this.state.chatroomData.chatroomId == obj.chatroomId){

                    let jsonTxt = '';
                    if(data.type){
                        jsonTxt = {ext:data};
                    }else {
                        jsonTxt = {text:data};
                    }


                    if (obj.type == 'text' && this.state.curOrt == 'LANDSCAPE') {
                        let message = '';
                        if (obj.text && obj.text && obj.text != null && obj.text != undefined) {
                            message = obj.text;
                        }

                        let userId = '0';
                        if (obj.from && obj.from != null && obj.from != undefined){
                            userId = obj.from;
                        }

                        let type = '';
                        if (obj.type && obj.type != null && obj.type != undefined){
                            type = obj.type;
                        }
                        this.id = this.id + 1;
                        if(this.id > 100000){
                            this.id = 0;
                        }
                        if(this.barrageMove){
                            this.barrageMove.addBarrage({userId:userId, title: message, id: this.id ,messageType:type});
                        }
                    }

                    this.dataSourcesList.push(jsonTxt);
                    if (this._chatListView) {
                        this._chatListView.addMessge(jsonTxt);
                    }
                    this.clearMessageOnPress()
                    if (this.AudioType == 1) {
                        if (this.liveChatManagement) {
                            this.liveChatManagement.addMessge(jsonTxt);
                        }
                    }

                }else {

                }
            }
        }catch(e){

        }
    }

    ImGetCopyPushUrlSuccess  = (status, resultCode, message, data) => {
        this.setState({liveUrl:data});
    }

    chatroomAffiliationsCountSuccess  = (status, resultCode, message, data) => {
        if (data){
            let count = data;
            if(count !== null && count !== undefined){
                this.setState({numberCount:count});
            }
        }
    }

    chatroomAffiliationsCountError = (status, resultCode, message, data) => {
        // console.warn(message, data);
    }

    // 检测录频是否过期，与能录制个数
    recordingService = () => {
        if (this.infodata && this.infodata.code){
            this.checkRoomInfo();
            liveApi.recordingServiceCount(this.infodata.code,this.recordingServiceCountSuccess, this.recordingServiceCountError);
        }
    }

    recordingServiceCountSuccess  = (status, resultCode, message, data) => {
        if (data != null && data != undefined){
            this.setState({recordingData:data});
        }
    }

    recordingServiceCountError  = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: -120});
    }

    ImGetPushUrlError = (status, resultCode, message, data) => {
        // console.warn( message, data);
    }

    liveBroadcastRanOut =()=> {
        // 关闭直播
        liveUtil.liveClose();
        let param = {
            title:'直播时长通知',
            sureText:'购买时长',
            cancelText:'去升级',
            cancelTitleColor:global_mainColor.mainColor,
            showCancel:true,
            type:'liveOverdue',
            content:"当前您的直播时长已用完，请升级店铺等级或购买直播时长以继续直播",
        }
        this.setState({alertData:param,showAlert:true,beginToLivePlay:0,eventType:0,recordingUrl:null});
    }

    // 点击开始直播
    beginToLive =()=> {
        const { chatroomData } = this.state;
        if (chatroomData && this.state.beginToLivePlay == 0) {
            if (chatroomData.timePack == -1){
                this.startPreparing();
            }else if (chatroomData.timePack != -1 && (chatroomData.timePack - chatroomData.liveDuration) > 0){
                // 安卓关闭直播后不能再次调起预览，故做此判断
                if (this.state.livetTimeout){
                    let param = {
                        title:'温馨提示',
                        sureText:'确定关闭',
                        cancelText:'取消',
                        type:'startOverAgain',
                        content:"为保证直播稳定性，请先关闭直播间再重新开启直播，是否关闭？",
                    }
                    this.setState({alertData:param,showAlert:true});
                    return;
                }
                // 没关闭直播忽略以上判断
                // 总时长
                let timePackNum = chatroomData.timePack >= 60 ? chatroomData.timePack / 60 : chatroomData.timePack;
                timePackNum = chatroomData.timePack >= 60 ?  timePackNum.toFixed(2) + '小时，' : timePackNum + '分钟，';

                // 已用时长
                let liveDurationNum = chatroomData.liveDuration >= 60 ? chatroomData.liveDuration / 60 : chatroomData.liveDuration;
                liveDurationNum = chatroomData.liveDuration >= 60 ?  liveDurationNum.toFixed(2) + '小时，' : liveDurationNum + '分钟，';

                // 剩余时长
                let subtractNum = chatroomData.timePack - chatroomData.liveDuration;
                let remaining = subtractNum >= 60 ? subtractNum / 60 : subtractNum;
                remaining = subtractNum >= 60 ? remaining.toFixed(2) + '小时，' : remaining + '分钟。';
                let param = {
                    title:'直播时长通知',
                    sureText:'继续开播',
                    cancelText:'取消开播',
                    type:'confirmStart',
                    showTitleBuy:true,
                    content:"当前您的直播时长总计"+timePackNum+"已使用时长"+liveDurationNum+"剩余时长"+remaining,
                }
                this.setState({alertData:param,showAlert:true});
            }else if (chatroomData.timePack != -1 && (chatroomData.timePack - chatroomData.liveDuration) <= 0){
                let canUpgrade = MerchantTypePermission.merchantCanUpgrade();
                let param = {
                    title:'直播时长通知',
                    sureText:'购买时长',
                    cancelText:canUpgrade?'去升级':'取消',
                    cancelTitleColor:canUpgrade?global_mainColor.mainColor:null,
                    showCancel:true,
                    type:'liveOverdue',
                    content:"当前您的直播时长已用完，请升级店铺等级或购买直播时长以继续直播",
                }
                this.setState({alertData:param,showAlert:true});
            }
        }else {
            this.startPreparing();
        }
    }

    startPreparing =()=>{
        if (this.state.downLoading){
            let param = {
                title:'提示',
                sureText:'确认',
                cancelText:'取消',
                type:'',
                content:"关闭直播中，请稍后重试...",
            }
            this.setState({showAlert:false},()=>{
                this.setState({alertData:param,showAlert:true});
            });
        }else if (this.state.isPointPlay) {
            let startParam = {
                title:'通知',
                sureText:'确认关闭',
                cancelText:'取消',
                type:'start',
                content:"目前正在播放录播中，请关闭录播再开启直播，是否关闭？",
            }
            this.setState({showAlert:false},()=>{
                this.setState({alertData:startParam,showAlert:true});
            });
        }else {
            this.startLive();
        }
    }

    // 点击开始直播
    startLive =()=>{
        //获取增值服务（总共录制数量）以防万一
        this.recordingService();
        const { chatroomData } = this.state;
        if (this.touchEnble) {
            Toast.show('请勿频繁操作！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        this.touchEnble = true;
        if(this.state.beginToLivePlay == 0){
            let param = {};
            param.url = this.state.liveUrl;
            param.type = 1;
            if(Platform.OS === "ios"){
                LivePlayViewNativeModule.startPlay(param);
                LivePlayViewNativeModule.setVideoQuality(this.state.resolutionType);
            }else {
                NativeModules.LivePlayNativeModule.jsToJava("startPush",param,events=>{});
                // 分辨率
                let obj = {}
                obj.quality = this.state.resolutionType;
                NativeModules.LivePlayNativeModule.jsToJava("setVideoQuality",obj,events=>{});
            }
            this.isAppPush = true;
            this.setState({beginToLivePlay:1,eventType:1,recordingUrl:null},()=>{
                this.checkRoomInfo();
            });
            // 开播推送
            let pushParam = {pushType:'start'}
            this.onSsendFolder(pushParam,'recorded');
        }else {

            this.setState({startPlay:!this.state.startPlay},()=>{

                if (this.state.startPlay) {
                    if (this.state.liveUrl){
                        let param = {};
                        param.url = this.state.liveUrl;
                        param.type = 1;
                        // 恢复播放
                        if(Platform.OS === "ios"){
                            LivePlayViewNativeModule.pauseAndResumePushPlay(1);
                        }else{
                            NativeModules.LivePlayNativeModule.jsToJava("resumePusher",{},events=>{
                            });
                        }
                        this.setState({startPlay:true,eventType:6},()=>{
                            //生成原生view后要重新测量一次view，不然会被切割
                            if(this.rootView && Platform.OS === 'android'){
                                this.rootView.measure((x, y, width, height)=>{
                                });
                            }
                        });
                    }
                }else {
                    // 当前是否是录制状态
                    if (this.state.recordingStatus){
                        let param = {
                            title:'提示',
                            sureText:'暂停',
                            cancelText:'取消',
                            type:'suspended',
                            content:"当前正在录制直播中，暂停直播会导致录制过程无法生成画面，是否暂停？",
                        }
                        this.setState({alertData:param,showAlert:true});
                    }else {
                        this.suspended();
                    }
                }
            });
        }
    }

    suspended =()=>{
        let param = {};
        param.bool = true;
        // 暂停播放
        if(Platform.OS === "ios"){
            LivePlayViewNativeModule.pauseAndResumePushPlay(0);
        }else {
            NativeModules.LivePlayNativeModule.jsToJava("pausePusher",{},events=>{
            });
        }
        this.setState({liveToText:'恢复播放',eventType:9},()=>{
            //生成原生view后要重新测量一次view，不然会被切割
            if(this.rootView && Platform.OS === 'android'){
                this.rootView.measure((x, y, width, height)=>{
                });
            }
        });
    }


    alertOnPressSure = () => {
        const { chatroomData, alertData } = this.state;
        if (alertData && alertData.type){
            if (alertData.type == 'start'){
                // 已经开启录播的判断
                if (chatroomData && chatroomData.id) {
                    // 先关闭录播源
                    liveApi.recordingHistoryStopPlay(chatroomData.id,(status, resultCode, message, data) => {
                        if (Platform.OS === 'android'){
                            this.getOutOfTheStudioLive();
                        } else {
                            this.startLive();
                        }
                    }, (status, resultCode, message, data) => {
                        if (Platform.OS === 'android'){
                            this.getOutOfTheStudioLive();
                        } else {
                            this.startLive();
                        }
                    });
                }
            }else if (alertData.type == 'suspended'){
                // 暂停录制
                this.suspended();
            }else if (alertData.type == 'confirmStart'){
                // 确认开始直播
                this.startPreparing();
            }else if (alertData.type == 'liveOverdue'){
                // 购买时长
                DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "MerchantAddServices", options:{defSelectServicesCode:['merchant.live.time']}});
            }else if (alertData.type == 'startOverAgain'){
                // 退出直播间重新开始
                this.getOutOfTheStudioLive();
            }
        }
        this.setState({showAlert:false});
    }

    alertOnPressCancel = () => {
        const { chatroomData, alertData } = this.state;
        if (alertData && alertData.type) {
            if (alertData.type == 'suspended') {
                this.setState({startPlay:true,eventType:6},()=>{
                    //生成原生view后要重新测量一次view，不然会被切割
                    if(this.rootView && Platform.OS === 'android'){
                        this.rootView.measure((x, y, width, height)=>{
                        });
                    }
                });
            }else if (alertData.type == 'liveOverdue'){
                // 去升级
                let canUpgrade = MerchantTypePermission.merchantCanUpgrade();
                if (canUpgrade) {
                    util.merchantUpgradePage({merchantData: this.infodata});
                }
                console.warn('去升级')
            }
        }
        this.setState({showAlert:false});
    }

    addbutton = () => {
        this.setState({goodsViewShow:true,voiceorText:true});
    }

    //发送消息
    sendaMessage = (txt,pageType) => {
        if (api.d.user.id && txt.length > 0) {
            txt = txt.replace(/<\/?.+?>/g,"");
            txt = txt.replace(/[\r\n]/g, "");
            txt = txt.replace(/\ +/g, "");
            if (txt.length == '') {
                Toast.show('请输入您需要发送的内容', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return;
            }

            let contentArr = util.emojiStringArrayFrom(txt);
            if(contentArr && contentArr.length > 60){
                Toast.show("最多输入60字", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return;
            }

            if (this.sendComplete == false){
                Toast.show('请不要频繁操作', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return;
            }

            if (txt == null || txt == undefined || txt == ''){
                Toast.show('信息不能为空！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return;
            }

            if (Platform.OS === "ios"){
                txt = txt.replace(/%/g, '∑∏');
            }

            if (txt == '[null]') {
                txt = '*';
            }

            let timeStamp = Date.parse(new Date());

            this.sendComplete = false;
            let currentTime = imUtil.getCurrentDate();
            let isUrl = imUtil.detectionIsHttpsUsl(txt);

            let mestxt = {from:api.d.user.id,text:txt,type:isUrl ? 'url' : 'text',sendTime:currentTime,chatroomId:this.state.chatroomData.chatroomId,userName:api.d.user.nickname,headimg:api.d.user.headimg,timeStamp:timeStamp};
            let jsonStr = JSON.stringify(mestxt);
            let jsonTxt = {text:jsonStr};

            this.dataSourcesList.push(jsonTxt);
            if (pageType == 0){
                this._chatListView.sendMessge(jsonTxt);
            }else {
                if (this.liveChatManagement) {
                    this.liveChatManagement.sendMessge(jsonTxt);
                }
                if (this._chatListView){
                    this._chatListView.addMessge(jsonTxt);
                }
            }

            if (this.state.curOrt == 'LANDSCAPE'){
                this.id = this.id + 1;
                if(this.id > 100000){
                    this.id = 0;
                }
                if(this.barrageMove){
                    this.barrageMove.addBarrage({userId:api.d.user && api.d.user.id ? api.d.user.id :null, title: txt, id: this.id ,messageType:'text'});
                }
            }

            this.setState({contentText:'',autoFocusInput:false},()=>{
                // 直播间互动采集
                let higherLevelCode = api.d.user && api.d.user.code ? api.d.user.code : '';
                let currentTimestamp = new Date().getTime();
                let merchantCode = this.infodata && this.infodata.code ? this.infodata.code : this.infodata && this.infodata.merchantCode ?  this.infodata.merchantCode : '';
                let params = {
                    optType: 'live',
                    higherLevelCode:higherLevelCode,
                    visitor:'app'+currentTimestamp+'abc',
                    operation:'liveSpeak',
                    userId:higherLevelCode,
                    merchantCode:merchantCode,
                }
                radar.getOfCurrentRadar('liveSpeak', params)
            });
            // this._scrollView.scrollTo({x:0,y: 0,animated:true});
        }
    }

    openGoodsDetails = (data) => {
        if(data){
            this.downOrRightScreen();
            if (Platform.OS === 'ios') {
                this.props.navigation.push("MerchantProduct",{data:data,liveWH:{'winWidth':screenW,'winHeight':screenH}})
            }else {
                this.openView('MerchantProduct',{data:data,liveWH:{'winWidth':screenW,'winHeight':screenH}});
            }
        }
    }

    clearMessageOnPress  = () => {
        if (this.dataSources.length > MaxChatNumber) {
            this.dataSources.shift();
            this.dataSourcesList.shift();
            this.dataSourcesHistory.shift();
        }
        this.setState({status:'content'});
    }

    openManagement = (data) => {
        if (this.state.chatroomData.owner != data.userId) {
            this.setState({longShow:true,manageUserId:data.userId});
        }
    }

    cancelManagement = () => {
        this.setState({longShow:false});
    }

    //发送资料库 && 推送商品
    onSsendFolder=(data,msgType)=>{
        if(data){
            //监听消息
            var content=data;
            content.typeCode = msgType;
            content.groupId=this.state.chatroomData.chatroomId;
            //console.warn('content===' +content+"=id="+this.state.chatroomData.chatroomId);
            if (Platform.OS === 'android') {
                NetNativeModule.broadcastMsg(this.state.chatroomData.chatroomId,JSON.stringify(content),null);
            }else{
                let msgtext = {'type':4,'groupId':this.state.chatroomData.chatroomId,userid:api.d.user.id,text:JSON.stringify(content)};
                let jsonStr = JSON.stringify(msgtext);
                netConnect.sendmsg(jsonStr,2);
            }
        }
    }

    //打开资料库地图
    onMapViewPress=(data)=>{
        if(data && data.address && data.lng && data.lat){
            let address=data.address.replace(/\s/g,"");
            let lng=parseFloat(data.lng);
            let lat=parseFloat(data.lat);
            let location={lng:lng, lat:lat, addr:address, name:"定位导航"};
            this.setState({mapViewData:location,htmlMapViewstatus:true,folderstatus:false});
            this.setState({curOrt:'PORTRAIT'},()=>{
                Orientation.lockToPortrait();
            });
        }

    }

    //关闭文件
    onCloseFolder=(data)=>{
       this.setState({filestatus:false,topViewList:[]});
    }
    //关闭文件
    onMapViewClose=()=>{
        this.setState({htmlMapViewstatus:false});
    }

    //打开资料库文件
    openDetail = () => {
        var data=this.state.filedata;

        if(data&&data.url){
            switch (data.typeId) {
                case "1"://视频类型
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"PlayVideoView",options:{source:{uri:data.url, titleStr:data.title,gpsdata:data}}});
                    break;
                case "2"://图片类型
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MediaPageView",options:{list:[data.url],gpsdata:data, index:0}});
                    break;
                case "3"://文档类型
                    if(data.url.startsWith("https")){
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"HtmlContent",options:{content:{title:data.title,url:"https://vip.ow365.cn/?i=20952&ssl=1&furl="+data.url,gpsdata:data}}});
                    }else{
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"HtmlContent",options:{content:{title:data.title,url:"http://vip.ow365.cn/?i=20952&furl="+data.url,gpsdata:data}}});
                    }
                    break;
                case "4"://音乐类型
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"HtmlContent",options:{content:{title:data.title,url:data.url,gpsdata:data}}});
                    break;
                case "5"://3D类型
                    if(data.url){
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"HtmlContent",options:{content:{title:data.title,url:data.url,gpsdata:data}}});
                    }else{
                        if(data && data.address && data.lng && data.lat){
                            let address=data.address.replace(/\s/g,"");
                            let lng=parseFloat(data.lng);
                            let lat=parseFloat(data.lat);
                            let location={lng:lng, lat:lat, addr:address, name:""};
                            this.setState({mapViewData:location,htmlMapViewstatus:true,folderstatus:false});
                            //DeviceEventEmitter.emit('NavView',{func:'navigate', name:"LocationFullScreen",options:{location:{lng:lng, lat:lat, addr:address, name:"定位导航"}}});
                        }
                    }
                    break;
                default:
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"HtmlContent",options:{content:{title:data.title,url:data.url,gpsdata:data}}});
                    break;
            }
            this.setState({curOrt:'PORTRAIT'},()=>{
                Orientation.lockToPortrait();
            });
        }else if(data&&data.url==null){
            if(data.typeId=="5"){
                if(data && data.address && data.lng && data.lat){
                    let address=data.address.replace(/\s/g,"");
                    let lng=parseFloat(data.lng);
                    let lat=parseFloat(data.lat);
                    let location={lng:lng, lat:lat, addr:address, name:""};
                    this.setState({mapViewData:location,htmlMapViewstatus:true,folderstatus:false});
                    this.setState({curOrt:'PORTRAIT'},()=>{
                        Orientation.lockToPortrait();
                    });
                }
            }
        }
    }

    _onLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if (this.__topHeight || this.__topHeight < height) {

        }
        // this.__topHeight = parseInt(height);
        // this.setState({topHeight:this.__topHeight});
    }

    _onMainLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout
        if(this.state.winHeight < height || this.switchTouchEnble){
            this.setState({winWidth:width,winHeight:height},()=>{
                this.switchTouchEnble = null;
            });
        }
    }

    stop=()=>{
        //生成原生view后要重新测量一次view，不然会被切割
        if(this.rootView && Platform.OS === 'android'){
            this.rootView.measure((x, y, width, height)=>{
            });
        }
        this.setState({showExitView:true});
    }

    onClickInput =()=>{
        this.setState({autoFocusInput:true});
    }

    ClickPageView  =()=>{
        this.setState({autoFocusInput:false});
    }

    cancelTheLiveKeyboard  =()=> {
        this.setState({autoFocusInput:false});
    }

    // 分页处理
    pagination = (pageSize, chatCurrentPage, arr) => {
        var skipNum = (chatCurrentPage - 1) * pageSize;
        var newArr = (skipNum + pageSize >= arr.length) ? arr.slice(skipNum, arr.length) : arr.slice(skipNum, skipNum + pageSize);
        return newArr;
    }

    chatLoad = (arr) => {
        let dataArr = [];
        for (let i = 0;i<arr.length;i++){
            dataArr.push(arr[i]);
        }
        dataArr.reverse();
        let chatArr = [];
        if (arr && arr.length > 0){
            chatArr = this.pagination(15,this.chatCurrentPage,dataArr);
        }
        return chatArr;
    }

    ClickTheChatPage =()=>{
        this.AudioType = 1;
        //生成原生view后要重新测量一次view，不然会被切割
        if(this.rootView && Platform.OS === 'android'){
            this.rootView.measure((x, y, width, height)=>{
            });
        }
        this.chatCurrentPage = 1;
        let arr = [];
        for (let i = 0;i<this.dataSourcesList.length;i++){
            arr.push(this.dataSourcesList[i]);
        }
        arr.reverse();
        this.setState({chatViewShow:true},()=>{
            if (this.liveChatManagement) {
                this.liveChatManagement.chatLoad(arr);
            }
        });
    }

    checkCommodityOnPress  =()=>{
        this.AudioType = 1;
        //生成原生view后要重新测量一次view，不然会被切割
        if(this.rootView && Platform.OS === 'android'){
            this.rootView.measure((x, y, width, height)=>{
            });
        }
        this.chatCurrentPage = 1;
        let arr = [];
        for (let i = 0;i<this.dataSourcesList.length;i++){
            arr.push(this.dataSourcesList[i]);
        }
        arr.reverse();
        this.setState({chatViewShow:true},()=>{
            if (this.liveChatManagement) {
                this.liveChatManagement.chatLoad(arr);
            }
        });
    }

    cancelImChatView  =()=>{
        this.AudioType = 0;
        this.chatCurrentPage = 1;
        this.setState({chatViewShow:false});
    }

    clickLivegoods =()=>{
        this.setState({goodsViewShow:true},()=>{
            //生成原生view后要重新测量一次view，不然会被切割
            if(this.rootView && Platform.OS === 'android'){
                this.rootView.measure((x, y, width, height)=>{
                });
            }
        });
    }

    cancelGoodsView =()=>{
        this.setState({goodsViewShow:false});
    }

    clickEnterTheStore =()=>{
        if (this.infodata && this.infodata.userId && this.infodata.code){
            //生成原生view后要重新测量一次view，不然会被切割
            if(this.rootView && Platform.OS === 'android'){
                this.rootView.measure((x, y, width, height)=>{
                });
            } //LiveForDetails GuideRealEstate
            if( this.state.chatroomData && this.state.chatroomData.chatroomId){
                this.openView("LiveForDetails",{
                    userId:this.infodata.userId,
                    code:this.infodata.code,
                    isLiveStatus:true,
                    liveWH:{'winWidth':screenW,'winHeight':screenH},
                    chatroomId:this.state.chatroomData.chatroomId,
                    beginToLivePlay:this.state.beginToLivePlay,
                    watchPeopleNumber:this.state.numberCount,
                    liveTitle:this.state.liveTitle,
                    liveImage:this.state.liveImage,
                    liveType:'play',
                    pageCallback:(data)=>{
                        if (data && data.type){
                            if (data.type == 'set'){
                                this.setState({isPointPlay:data.statu},()=>{
                                    this.recordTheNumberOf(this.state.chatroomData.chatroomId,false);
                                });
                            } else if (data.type == 'down') {
                                this.setState({beginToLivePlay:0,eventType:0,recordingUrl:null});
                            } else if (data.type == 'del') {
                                this.recordTheNumberOf(this.state.chatroomData.chatroomId,false);
                            }
                        }
                    }});
                this.downOrRightScreen();
            }
        }
    }

    clickPayAttention =()=>{
        if (this.infodata){
            let params = {};
            params.catalog = this.infodata.tagCode;
            params.catalogName = this.infodata.tagName;
            params.title = this.infodata.name;
            params.storeCode = this.infodata.code;
            api.addStoreFavorites(params, this.addStoreFavoritesSuccess, this.addStoreFavoritesError);
        }
    }

    addStoreFavoritesSuccess = (status, resultCode, message, data) => {
        this.setState({isFocus:true});
        Toast.show('收藏成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('FocusStore',null);
    }

    addStoreFavoritesError = (status, resultCode, message, data) => {
        this.setState({isFocus:true});
        Toast.show('收藏失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    clickBanned =()=>{
        if(this.infodata && this.infodata.merchantType && this.infodata.merchantType != '365'){
            this.setState({folderstatus:true,htmlMapViewstatus:false});
            // 点击j禁言
            // this.setState({bannedBool:!this.state.bannedBool});
            //生成原生view后要重新测量一次view，不然会被切割
            if(this.rootView && Platform.OS === 'android'){
                this.rootView.measure((x, y, width, height)=>{
                });
            }
        } else {
            Toast.show('升级到品牌店开放使用', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
    }

    recordliveClose =(data)=>{
        if (data && data.type){
            if (data.type == 'set'){
                let playUrl = null;
                if (data.statu && data.playUrl) {
                    playUrl = data.playUrl;
                    if (this.AliyunVideo) {
                        this.AliyunVideo.changeSource(playUrl);
                    }
                }
                this.setState({isPointPlay:data.statu,recordingUrl:playUrl},()=>{
                    this.recordTheNumberOf(this.state.chatroomData.chatroomId,false);
                    // 开播推送
                    let pushParam = {pushType:'switch'}
                    this.onSsendFolder(pushParam,'recorded');
                });
            }
        }
        this.checkRoomInfo();
        this.loadingHint = '加载中...';
        this.setState({downLoading:false});
    }

    clickVideo =()=>{
        // 视频
        //生成原生view后要重新测量一次view，不然会被切割
        if(this.rootView && Platform.OS === 'android'){
            this.rootView.measure((x, y, width, height)=>{
            });
        }
        if( this.state.chatroomData && this.state.chatroomData.chatroomId && this.infodata && this.infodata.code){
            this.openView("LiveRecordedList",{
                chatroomId:this.state.chatroomData.chatroomId,
                beginToLivePlay:this.state.beginToLivePlay,
                liveType:'push',
                merchantCode:this.infodata.code
                ,pageCallback:(data)=>{
                    if (data && data.type){
                        if (data.type == 'set'){
                             this.recordliveClose(data);
                            this.checkRoomInfo();
                        } else if (data.type == 'down') {
                            // 如果开启录播就关闭直播
                            this.loadingHint = '关闭直播中，请稍候...';
                            this.changeRecordUrl = false;
                            this.checkRoomInfo();
                            this.setState({beginToLivePlay:0,recordingUrl:null,eventType:0,downLoading:true});
                            // 预防推送失效，如果6秒内没收到推送，自动取消
                            this.downLiveTime && clearTimeout(this.downLiveTime);
                            this.downLiveTime = setInterval(() => {
                                if (this.state.downLoading){
                                    this.loadingHint = '加载中...';
                                    this.setState({downLoading:false});
                                }
                                this.downLiveTime && clearTimeout(this.downLiveTime);
                            }, 6000);
                        } else if (data.type == 'del') {
                            // 删除录播后刷新
                            this.recordTheNumberOf(this.state.chatroomData.chatroomId,false);
                            this.checkRoomInfo();
                        } else if (data.type == 'closedVideo') {
                            // 只关闭视频
                            this.changeRecordUrl = false;
                            this.checkRoomInfo();
                            this.setState({beginToLivePlay:0,recordingUrl:null,eventType:0});
                        } else if (data.type == 'check') {
                            // 查看会关闭当前录播，返回后恢复
                            this.changeRecordUrl = true;
                            this.checkRoomInfo();
                        }
                    }

                }});
            this.downOrRightScreen();
        }
    }

    hostBottonView =()=>{
        return (
            <View style={[styles.line,styles.center,{width:this.state.winWidth, height:Display.w1(screenH > 800 && Platform.OS === 'ios' ? 82 : 62)}]}>
                <TouchableOpacity onPress={press.onPress(this.preSowingManage)}   style={[styles.centerView,{width:this.state.winWidth / 5, height:Display.w1(62)}]}>
                    <View style={[styles.centerView,{width:Display.w1(30), height:Display.w1(30)}]}>
                        <Image source={require("./image/anchor_home_Prebroadcast.png")} style ={{width:Display.w1(20),height:Display.w1(22)}}/>
                    </View>
                    <TextView style={[styles.fontTitle12,{color:'#ffffff',marginTop:Display.w1(4)}]}>{'预播管理'}</TextView>
                </TouchableOpacity>
                <TouchableOpacity  onPress={press.onPress(this.clickLivegoods)}   style={[styles.centerView,{width:this.state.winWidth / 5, height:Display.w1(62)}]}>
                    <View style={[styles.centerView,{width:Display.w1(30), height:Display.w1(30)}]}>
                        <Image source={require("../img/huanxinIM/anchor_home_goods.png")} style ={{width:Display.w1(22),height:Display.w1(22)}}/>
                    </View>
                    <TextView style={[styles.fontTitle12,{color:'#ffffff',marginTop:Display.w1(4)}]}>{'商品'}</TextView>
                </TouchableOpacity>
                <TouchableOpacity onPress={press.onPress(this.beginToLive)}   style={[styles.centerView,{width:this.state.winWidth / 5, height:Display.w1(62)}]}>
                    {
                        this.state.startPlay && this.state.beginToLivePlay == 1?
                            <Image source={require("../img/huanxinIM/anchor_home_pause.png")} style ={{width:Display.w1(56),height:Display.w1(56)}}/>
                            :
                            <Image source={require("../img/huanxinIM/anchor_home_player.png")} style ={{width:Display.w1(56),height:Display.w1(56)}}/>
                    }
                </TouchableOpacity>
                <TouchableOpacity onPress={press.onPress(this.ClickTheChatPage)}   style={[styles.centerView,{width:this.state.winWidth / 5, height:Display.w1(62)}]}>
                    <View style={[styles.centerView,{width:Display.w1(30), height:Display.w1(30)}]}>
                        <Image source={require("../img/huanxinIM/anchor_home_chat.png")} style ={{width:Display.w1(22),height:Display.w1(22)}}/>
                    </View>
                    <TextView style={[styles.fontTitle12,{color:'#ffffff',marginTop:Display.w1(4)}]}>{'聊天室'}</TextView>
                </TouchableOpacity>
                <TouchableOpacity onPress={press.onPress(this.clickBanned)}   style={[styles.centerView,{width:this.state.winWidth / 5, height:Display.w1(62)}]}>
                    <View style={[styles.centerView,{width:Display.w1(30), height:Display.w1(30)}]}>
                        <Image source={require("../img/huanxinIM/icon_paper_portrait.png")} style ={{width:Display.w1(22),height:Display.w1(22)}}/>
                    </View>
                    <TextView style={[styles.fontTitle12,{color:'#ffffff',marginTop:Display.w1(4)}]}>{'资料库'}</TextView>
                </TouchableOpacity>
            </View>
        );
    }

    HorizontalBottonView =()=>{
        return (
            <View style={[styles.line,styles.middle,{width:this.state.winWidth, height:Display.w1(68)}]}>
                <TouchableOpacity onPress={press.onPress(this.beginToLive)}   style={[styles.centerView,{width:Display.w1(50), height:Display.w1(50),marginLeft:Display.w1(24)}]}>
                    {
                        this.state.startPlay && this.state.beginToLivePlay == 1?
                            <Image source={require("../img/huanxinIM/heng-anchor_home_pause.png")} style ={{width:Display.w1(48),height:Display.w1(48)}}/>
                            :
                            <Image source={require("../img/huanxinIM/heng-anchor_home_player.png")} style ={{width:Display.w1(48),height:Display.w1(48)}}/>
                    }
                </TouchableOpacity>
                <View style={[styles.middle,styles.line,styles.flex,{height:Display.w1(32),marginLeft:10,marginRight:10,marginTop:10,backgroundColor:'#3f3f40',opacity:0.6,borderRadius:20}]}>
                    <TouchableOpacity style={[styles.flex,{height:Display.w1(32),width:Display.w1(150),marginLeft:4,opacity:0.6,borderRadius:20}]}
                                      onPress={press.onPress(this.onClickInput)}

                    >
                        <View style={[styles.center,{height:Display.w1(32),marginLeft:4}]}>
                            <TextView style={[styles.fontTitle14,{color:'#ffffff'}]}>{'聊点啥吧…'}</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={press.onPress(this.ClickTheChatPage)}   style={[styles.centerView,{width:Display.w1(50), height:Display.w1(50),marginTop:10}]}>
                    <View style={[{backgroundColor:'rgba(130,135,140,0.44)',borderRadius:16}]}>
                    <Image source={require("../img/huanxinIM/live_host_chat.png")} style ={{width:Display.w1(32),height:Display.w1(32)}}/>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={press.onPress(this.clickLivegoods)}   style={[styles.centerView,{width:Display.w1(50), height:Display.w1(50),marginTop:10}]}>
                    <View style={[{backgroundColor:'rgba(130,135,140,0.44)',borderRadius:16}]}>
                    <Image source={require("../img/huanxinIM/goods-list.png")} style ={{width:Display.w1(32),height:Display.w1(32)}}/>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={press.onPress(this.clickBanned)}   style={[styles.centerView,{width:Display.w1(50), height:Display.w1(50),marginTop:10}]}>
                    <View style={[{backgroundColor:'rgba(130,135,140,0.44)',borderRadius:16}]}>
                    <Image source={require("../img/huanxinIM/live_host_paper.png")} style ={{width:Display.w1(32),height:Display.w1(32)}}/>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={press.onPress(this.clickMore)}   style={[styles.centerView,{width:Display.w1(50), height:Display.w1(50),marginTop:10,marginRight:Display.w1(10)}]}>
                    <View style={[{backgroundColor:'rgba(130,135,140,0.44)',borderRadius:16}]}>
                    <Image source={require("../img/huanxinIM/live_host_vmore.png")} style ={{width:Display.w1(32),height:Display.w1(32)}}/>
                    </View>
                </TouchableOpacity>
            </View>
        );
    }

    clickMore =()=>{
        this.setState({showMoreView:true});
    }

    cancelMore =()=>{
        this.setState({showMoreView:false});
    }

    requstCurOrt =()=>{
        this.setState({curOrt:'PORTRAIT'},()=>{
            Orientation.lockToPortrait();
        });
    }

    downOrRightScreen =()=>{//竖屏
        if(Platform.OS === "ios"){
            LivePlayViewNativeModule.downHomeOrientation((error, events) => {});
        }else {
            let param = {};
            param.bool = true;
            NativeModules.LivePlayNativeModule.jsToJava("pushOrientationChange",param,events=>{

            });
        }
        this.switchTouchEnble = true;
        this.setState({curOrt:'PORTRAIT',showMoreView:false},()=>{
            Orientation.lockToPortrait();
        });
    }

    //分辨率
    selectOnPress =(type)=> {
        //type = 1:标清、2:高清、3:超清
        if(Platform.OS === "ios"){
            LivePlayViewNativeModule.setVideoQuality(type);
        }else {
            let obj = {}
            obj.quality = type;
            NativeModules.LivePlayNativeModule.jsToJava("setVideoQuality",obj,events=>{});
        }
        this.setState({resolutionType:type});
    }

    //横屏
    liveScreen =()=>{
        if(Platform.OS === "ios"){
            LivePlayViewNativeModule.rightHomeOrientation(0);
        }else {
            let param = {};
            param.bool = false;
            NativeModules.LivePlayNativeModule.jsToJava("pushOrientationChange",param,events=>{

            });
        }
        this.switchTouchEnble = true;
        this.setState({curOrt:'LANDSCAPE',showMoreView:false},()=>{
            if (Platform.OS === "ios"){
                Orientation.lockToLandscapeRight();
            } else {
                Orientation.lockToLandscapeLeft();
            }
        });
    }

    RightsManagement =()=>{
        this.openView("LiveRightsManagement",{chatroomData:this.state.chatroomData});
        this.downOrRightScreen();
    }

    JumpAccount =()=>{
        this.openView("WalletSettlementWaitingBill",{chatroomData:this.state.chatroomData});
        this.downOrRightScreen();
    }

    JumpStudioSettings =()=>{
        this.openView("LIveStudioSettings",{chatroomData:this.state.chatroomData,merchantCode:this.infodata.code});
        this.downOrRightScreen();
    }

    // 预播管理
    preSowingManage =()=>{
        if (this.state.chatroomData && this.state.chatroomData.id) {
            this.openView("PreBroadcastManageList",{chatroomId:this.state.chatroomData.id,liveTitle:this.state.liveTitle,liveImage:this.state.liveImage});
        }
    }

    clickMorePress = (item) =>{
        if (item.type == 'audio'){
            //录播视频
            this.clickVideo();
        } else if (item.type == 'skin'){
            //美颜
            this.setState({showMoreView:false});
            if(this.beautySlider){
                this.beautySlider.showBeatySlider(true);
            }
        } else if (item.type == 'rotating'){
            //转横屏
            if (this.state.curOrt == 'PORTRAIT') {
                this.liveScreen();
            }else {
                this.downOrRightScreen();
            }
        } else if (item.type == 'permissions'){
            //权限管理
            this.RightsManagement();
        } else if (item.type == 'wallet'){
            //账户
            this.JumpAccount();
        } else if (item.type == 'clear'){
            //清晰度
            this.setState({resolutionStatus:!this.state.resolutionStatus});
        } else if (item.type == 'connection'){
            const { chatroomData } = this.state;
            if (chatroomData.timePack == -1){
                //推流链接
                this.copylink();
            }else if (chatroomData.timePack != -1 && (chatroomData.timePack - chatroomData.liveDuration) > 0){
                //推流链接
                this.copylink();
            }else if (chatroomData.timePack != -1 && (chatroomData.timePack - chatroomData.liveDuration) <= 0){
                let canUpgrade = MerchantTypePermission.merchantCanUpgrade();
                let param = {
                    title:'直播时长通知',
                    sureText:'购买时长',
                    cancelText:canUpgrade?'去升级':'取消',
                    cancelTitleColor:canUpgrade?global_mainColor.mainColor:null,
                    showCancel:true,
                    type:'liveOverdue',
                    content:"当前您的直播时长已用完，请升级店铺等级或购买直播时长以打开推流链接",
                }
                this.setState({alertData:param,showAlert:true});
            }
        } else if (item.type == 'set'){
            //设置
            this.JumpStudioSettings();
        }
    }

    sendLiveBottomView =()=>{
        return (
            <View style={[styles.centerView]}>
                <View style={[styles.line,styles.centerView,{height:50,width:this.state.winWidth,backgroundColor:'#ffffff'}]}>
                    <TextInput
                        ref={(ref)=>{
                            this.ref = ref
                        }}
                        autoFocus={true}
                        style={[styles.flex,{height:36, padding: 0, paddingLeft:5,
                            borderRadius: 30,
                            backgroundColor:'#ffffff',
                            marginLeft:Display.w1(16),
                            marginRight:Display.w1(16),
                        }]}
                        placeholder="请输入消息"
                        value={this.state.contentText}
                        maxLength={60}
                        onChangeText={(text) => {
                            this.setState({contentText:text});
                        }}
                        onBlur={(text) => {
                            this.setState({editorType:false,autoFocusInput:false}); //失去
                        }}
                        onSubmitEditing={()=>{
                            this.sendaMessage(this.state.contentText,0);
                        }}
                        onFocus={(text) => {
                            this.setState({showbottom:false,editorType:true,autoFocusInput:true});
                        }}
                        blurOnSubmit={false}
                    />
                    <TouchableOpacity style={[styles.centerView,{
                        width:Display.w1(80),
                        height:Display.w1(30),
                        marginRight:Platform.OS === "ios" && this.state.winWidth > 800 && this.state.curOrt == 'LANDSCAPE' ? 20 : 0,
                    }]}
                        onPress={()=>{this.sendaMessage(this.state.contentText,0);
                        }}>
                        <View style={[styles.centerView,{
                            width:Display.w1(55),
                            height:Display.w1(30),
                            borderRadius:4}]}>
                            <Image source={require('../img/huanxinIM/goodslist_send.png')} style={[{width:24,height:24, tintColor:global_mainColor.mainColor}]}/>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;
        let eventParams = {};
        //分类
        if (this.state.categoryCode !== null) {
            eventParams.categoryCode = this.state.categoryCode;
        }
        eventParams.storeCode = this.infodata && this.infodata.code ? this.infodata.code : this.infodata.merchantCode;
        eventParams.pageIndex = this.pageIndex;
        eventParams.pageLimit = this.pageLimit;
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            eventParams.excludedProductTypeCodes = JSON.stringify(['virtual']);
            eventParams.hidden = 0;
        }
        api.internalRewardEventPage(eventParams, this.eventPageSuccess, this.eventPageError);
        this.setState({status:'loading'});
    };

    loadMore = () => {
        if(!this.goodsMore){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        let eventParams = {};
        //分类
        if (this.state.categoryCode !== null) {
            eventParams.categoryCode = this.state.categoryCode;
        }
        eventParams.storeCode = this.infodata && this.infodata.code ? this.infodata.code : this.infodata.merchantCode;
        eventParams.pageIndex = this.pageIndex;
        eventParams.pageLimit = this.pageLimit;
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            eventParams.excludedProductTypeCodes = JSON.stringify(['virtual']);
            eventParams.hidden = 0;
        }
        api.internalRewardEventPage(eventParams, this.eventPageSuccess, this.eventPageError);
        this.setState({status:'loading'});
    };

    eventPageSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.goodsList;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }
            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.goodsMore = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;

            for(var i = 0;i<list.length;i++){
                list[i]['index'] = i;
            }

            if(list.length == 0){
                this.setState({goodsList:list, status:'nothing'});
            }else{
                this.setState({goodsList:list, status:'content'});
            }

        }else{
            this.goodsMore = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    };

    eventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    //分类列表
    loadEventTypeList = () => {
        if (this.infodata) {
            var params = {};
            params.storeCode = this.infodata.code ? this.infodata.code : this.infodata.merchantCode;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            params.typeCodes = JSON.stringify(['inreward']);
            api.eventType_eventTypeListget(params, this.loadEventTypeListSuccess, this.loadEventTypeListError);
        }
    }

    loadEventTypeListSuccess = (status, resultCode, message, data) => {
        if (data && data.typeList) {
            var categoryCode = null;
            let tempTypeList = [...[{name: '全部商品', code: null}], ...data.typeList, ...[{name: '其他', code: 0}]]
            if (tempTypeList.length > 0) {
                if (this.state.categoryCode !== null) {
                    for (var i = 0; i < tempTypeList.length; i++) {
                        if (this.state.categoryCode == tempTypeList[i].code) {
                            categoryCode = tempTypeList[i].code;
                            break;
                        }
                    }
                }
            }
            this.setState({typeList: tempTypeList, categoryCode:categoryCode});
        }
    }

    loadEventTypeListError = (status, resultCode, message, data) => {
    }

    changeEventType =(code)=>{
        this.setState({categoryCode:code}, ()=>{
            var index = 0;
            for (var i = 0; i < this.state.typeList.length; i++) {
                if (code == this.state.typeList[i].code) {
                    index = i;
                    break;
                }
            }
            if (this.categoryScrollView) {
                var params = {};
                params.animated = true;
                params.index = index;
                params.viewPosition = 0;
                this.categoryScrollView.scrollToIndex(params);
            }
            this.reload();
        });
    }

    openAllTypes = () => {
        if (this.infodata) {
            var storeCode = this.infodata.code ? this.infodata.code : this.infodata.merchantCode;
            var params = {};
            params.storeCode = storeCode;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            params.typeCodes = JSON.stringify(['inreward']);
            this.openView('MerchantCardCategorySelectPage', {merchantCode:storeCode, onPressItemFunc:this.changeEventType, eventTypeParams:params,bShowAllCategory: true, bShowNoneCategory: true})
        }
    }

    reload=()=>{
        this.loadEventTypeList();
        this.load();
    }

    //上拉刷新
    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.reload();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isRefreshing || this.isLoadMore){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    search = (value) => {
        if(value == null)return;
        value = value.trim();
        if(value.length == 0)return;
        let list = api.d.searchRecords;
        if(!list){
            list = [];
        }
        var l = [];
        if(!list.includes(value)){
            l.push(value);
        }
        for(var i = 0; i < 11 && i < list.length; i ++){
            l.push(list[i]);
        }
        api.save('searchRecords',l);
        api.d.search = value;
        api.d.searchCity = this.state.city;
        this.load();
    }



    selectCity = (city) => {
        if(city){
            this.setState({city:city});
        }
    };

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    openJumptoShare = () => {
        this.downOrRightScreen();
    }

    selectedOnPress = (data) => {
        if(data){
            if (Platform.OS === 'ios') {
                this.props.navigation.push("MerchantProduct",{data:data,liveWH:{'winWidth':screenW,'winHeight':screenH}});

            }else {
                this.openView('MerchantProduct',{data:data,liveWH:{'winWidth':screenW,'winHeight':screenH}});
            }
            this.downOrRightScreen();
        }
    }

    shoppingCartOnPress = (data) => {
        if(data){
            this.openView('MerchantProduct', {data:data, addShoppingCarAuto:true,liveWH:{'winWidth':screenW,'winHeight':screenH}});
            this.downOrRightScreen();
        }
    }

    //发送商品
    sendOnPress = (data) => {

        if (data && data != null && data != undefined){

            let datajson = JSON.stringify(data);
            let currentTime = imUtil.getCurrentDate();
            let mestxt = {from:api.d.user.id,text:datajson,type:'goods',sendTime:currentTime,chatroomId:this.state.chatroomData.chatroomId,userName:api.d.user.nickname,headimg:api.d.user.headimg};
            let jsonStr = JSON.stringify(mestxt);
            let jsonTxt = {text:jsonStr};
            this.dataSourcesList.push(jsonTxt);
            if (this.AudioType == 1) {
                if (this.liveChatManagement) {
                    this.liveChatManagement.sendMessge(jsonTxt);
                }
                if (this._chatListView) {
                    this._chatListView.addMessge(jsonTxt);
                }
            }else {
                if (this._chatListView) {
                    this._chatListView.sendMessge(jsonTxt);
                }
                if (this.liveChatManagement) {
                    this.liveChatManagement.addMessge(jsonTxt);
                }
            }
            this.setState({goodsViewShow:false});
        }
    }

    flatListCategoryItem = (data) =>{
        var item = data.item;
        let bSelect = this.state.categoryCode === item.code;
        return (
            <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                marginRight:Display.w1(12), backgroundColor:bSelect ? global_mainColor.mainColor : "#f4f4f4",
            }]} onPress={press.onPress(this.changeEventType, item.code)}>
                <TextView style={{fontSize:12, color: bSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>{item.name}</TextView>
            </TouchableOpacity>
        );
    }

    renderTypeScrollView = () => {
        return (
            <FlatList horizontal={true} showsHorizontalScrollIndicator={false} style={{marginRight:Display.w1(36)}}
                      renderItem={this.flatListCategoryItem}
                      keyExtractor={ (item, index)=>{
                          return "index"+index + 'code' + item.code;
                      } }
                      data={this.state.typeList}
                      ref={(ref)=>{
                          if (!this.categoryScrollView) {
                              this.categoryScrollView = ref
                          }
                      }}
            />
        );
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            return (
                <View key={data.index} style={{marginLeft:Display.w1(15),marginRight:Display.w1(15),borderBottomWidth:1,borderBottomColor:'#eeeeee'}}>
                    <LiveGoodsItem data={item} onPress={this.selectedOnPress} sendOnPress={this.sendOnPress} shoppingCartOnPress={this.shoppingCartOnPress} pushMerchandise={this.onSsendFolder} index={data.index} typeView={'push'}/>
                </View>
            );
        }
    }

    goodsHeadView =()=>{
        return (
            <LiveGoodsHeadView data={this.state.merchanData} onPress={this.selectedOnPress} sendOnPress={this.sendOnPress} shoppingCartOnPress={this.shoppingCartOnPress} cancelProductPush={()=>{this.setState({merchanStatus:false,merchanData:null});}} typeView={'push'}/>
        );
    }

    goodsView  =()=>{
        let winWidth = this.state.curOrt == 'PORTRAIT' ? this.state.winWidth : this.state.winHeight;
        var str = this.isLoadMore ? "正在加载" : "点击加载更多";
        let more = this.goodsMore ? <View style={[styles.center, styles.middle]}>
            <ButtonText onPress={this.loadMore} label={str}/>
        </View> : null;
        return (
            <View style={[styles.flex,{width:'100%',height:'100%'}]}>
                {
                    this.state.curOrt == 'PORTRAIT' ?
                        <TouchableOpacity style={[{width:winWidth,height:'30%'}]} onPress={press.onPress(this.cancelGoodsView)}>
                        </TouchableOpacity> : null
                }
                {
                    this.state.curOrt == 'PORTRAIT' ?
                        <View style={[styles.center,{width:winWidth,height:'4%',backgroundColor:'#ffffff',borderTopLeftRadius:10,borderTopRightRadius:10}]}>
                            <TextView style={[styles.fontDeepMid16,{marginTop:5,marginLeft:Display.w1(16)}]} numberOfLines={1}>{this.state.merchanData && this.state.merchanStatus ? '首页展示' : '全部商品'}</TextView>
                        </View> : null
                }
                <View style={[{width:winWidth,height:this.state.curOrt == 'PORTRAIT' ? '66%' : '100%'}]}>
                    {
                        this.state.typeList.length > 2 ?
                            <View style={{backgroundColor:'#ffffff'}}>
                                <View style={{marginLeft:Display.w1(16), marginRight:Display.w1(16), marginTop:Display.w1(13)}}>
                                    {this.renderTypeScrollView()}
                                    <TouchableOpacity style={[styles.absolute, {right:0}]} activeOpacity={1}
                                                      onPress={press.onPress(this.openAllTypes)}
                                    >
                                        <View style={[styles.bottom, styles.center, {height:Display.w1(28)}]}
                                        >
                                            <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../img/icon/allType.png')}/>
                                        </View>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            :null
                    }
                    <View style={[styles.container,{backgroundColor:'#ffffff'}]}>
                        {
                            this.state.status == "nothing" ?
                                <NomalEmpty noticeString={'努力搜索完成，但列表空空如也'}/>
                                :
                                <FlatList
                                    removeClippedSubviews={true}
                                    ListHeaderComponent={this.state.merchanData && this.state.merchanStatus ? this.goodsHeadView : null}
                                    renderItem={this.flatListItem}
                                    data={this.state.goodsList}
                                    keyExtractor={this._keyExtractor}
                                    ListFooterComponent ={more}
                                    scrollEventThrottle={50}
                                    refreshControl={
                                        <RefreshControl
                                            refreshing={this.isRefreshing}
                                            onRefresh={this._onRefresh.bind(this)}
                                        />
                                    }
                                    onScroll={this._onScroll.bind(this)}
                                />
                        }
                        <View style={[styles.line,styles.centerView]}>
                            <TextView style={{fontSize:12,margin:Display.w1(12)}}>该列表只显示名片商城商品</TextView>
                        </View>
                        </View>
                </View>
            </View>
        );

    }

    contentOfTheView =()=>{
        var filedata=this.state.filedata;
        var imageurl=require("../img/folder/usually.png");
        var filetitle="";
        if(filedata){
            var title=filedata.title;
            filetitle=title.substr(0,title.lastIndexOf("."));
            imageurl = liveUtil.databaseType(filedata);
        }
        let isIphoneX = false;
        if (this.state.curOrt == 'LANDSCAPE' && Platform.OS === "ios" && screenH > 800 ){
            isIphoneX = true;
        }
        return (
            <ImageBackground source={require('../img/huanxinIM/home_masking.png')}   style={[styles.absolute,{width:this.state.winWidth,height:this.state.winHeight,zIndex:1}]}>
                <KeyboardAvoidingView behavior="padding" style={[styles.absolute,styles.right,{width:this.state.winWidth,height:this.state.winHeight}]}>
                    <View  style={[styles.absolute,{width:this.state.curOrt == 'PORTRAIT' ? this.state.winWidth / 2 + Display.w1(16) * 2 : 0,bottom:Display.w1(screenH > 800 && Platform.OS === 'ios' ? 80 : 68)}]}>
                        <ChatListView dataSources={this.dataSources}
                                      ref={ref => (this._chatListView = ref)}
                                      chatroomData={this.state.chatroomData}
                                      curOrt={this.state.curOrt}
                                      winWidth={this.state.winWidth}
                                      winHeight={this.state.winHeight}
                                      othersInfoData={this.state.chatroomData}
                                      AudioType={this.AudioType}
                                      isPermissions={this.state.isPermissions}
                                      checkCommodityOnPress={this.checkCommodityOnPress}
                                      clearMessageOnPress={this.clearMessageOnPress}
                                      openManagement={this.openManagement}
                                      openGoodsDetails={this.openGoodsDetails}
                                      onTouchBegin={()=>{

                                      }} onTouchEnd={()=>{
                                          this.setState({showbottom:false});
                                      }}/>
                        {
                            this.state.filestatus?<View style={{width:Display.w1(210)}}>
                                <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.openDetail)} onLongPress={press.onPress(()=>{this.setState({filestatus:false})})} ><View style={[styles.line,styles.middle,{width:Display.w1(169),height:Display.w1(60),padding:Display.w1(5),marginLeft:Display.w1(15),backgroundColor:"#ffffff",borderRadius:Display.w1(8)}]}>
                                    <Image style={{width:Display.w1(48),height:Display.w1(48),resizeMode:'stretch'}} source={imageurl}/>
                                    <TextView  ellipsizeMode={"tail"} numberOfLines={2}  style={[styles.fontDeep12,{width:Display.w1(96),marginLeft:Display.w1(8),lineHeight:Display.w1(18)}]}>{filetitle}</TextView>
                                </View>
                                </TouchableOpacity>
                            </View>:null
                        }
                        {/*{*/}
                        {/*    this.state.merchanStatus ?*/}
                        {/*        <LiveGoodsView data={this.state.merchanData} selectedOnPress={this.selectedOnPress}/>:null*/}
                        {/*}*/}
                        {
                            this.state.merchanStatus ?
                                <LiveSnapUpProductsView data={this.state.merchanData} selectedOnPress={this.selectedOnPress} cancelShow={()=>{this.setState({merchanStatus:false});}}/>:null
                        }
                    </View>
                    <View style={[styles.absolute,styles.middle,{right:0,marginRight:this.state.curOrt == 'PORTRAIT' ? Display.w1(5) : Platform.OS === "ios" && this.state.winWidth > 800  ? Display.w1(40) :  Display.w1(20),bottom:screenH > 800 && Platform.OS === 'ios' ? 85 : 70}]}>
                        <TouchableOpacity onPress={press.onPress(()=>{imUtil.huanxinlogin();})}  style={[styles.centerView]}>
                            <View style={[{backgroundColor:'rgba(130,135,140,0.44)',borderRadius:18}]}>
                                <Image  source={require("../img/huanxinIM/host_icon-refresh.png")} style ={{resizeMode:"contain",width:Display.w1(36),height:Display.w1(36)}}/>
                            </View>
                            <TextView style={[{fontSize:10,color:'#ffffff',marginTop:4}]} numberOfLines={1}>{'刷新弹幕'}</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={press.onPress(()=>this.clickSwitchCamera())}  style={[styles.centerView,{marginTop:10}]}>
                            <Image source={require("../img/huanxinIM/anchor_home_turn.png")} style ={{resizeMode:"contain",width:Display.w1(36),height:Display.w1(36)}}/>
                            <TextView style={[{fontSize:10,color:'#ffffff',marginTop:4}]} numberOfLines={1}>{'前后镜头'}</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={press.onPress(()=>{ this.setState({shareShow:true},()=>{
                            this.openJumptoShare();
                        })})}  style={[styles.centerView,{marginTop:10}]}>
                            <Image source={require("../img/huanxinIM/icon-share.png")} style ={{resizeMode:"contain",width:Display.w1(36),height:Display.w1(36)}}/>
                            <TextView style={[{fontSize:10,color:'#ffffff',marginTop:4}]} numberOfLines={1}>{'分享'}</TextView>
                        </TouchableOpacity>
                        {
                            this.state.curOrt == 'PORTRAIT' ?
                                <TouchableOpacity onPress={press.onPress(this.clickMore)}  style={[styles.centerView,{width:Display.w1(50),marginTop:10}]}>
                                    <Image source={require("../img/huanxinIM/icon-more.png")} style ={{resizeMode:"contain",width:Display.w1(36),height:Display.w1(36)}}/>
                                    <TextView style={[{fontSize:10,color:'#ffffff',marginTop:4}]} numberOfLines={1}>{'更多'}</TextView>
                                </TouchableOpacity> : null
                        }
                    </View>
                    {/*资料库文件显示*/}
                    {
                        this.state.curOrt == 'PORTRAIT' ?
                            <View>
                                {
                                    !this.state.chatViewShow ? this.hostBottonView() : null
                                }
                            </View>
                            :
                            <View>
                                {
                                    !this.state.chatViewShow && !this.state.autoFocusInput ? this.HorizontalBottonView() : null
                                }
                            </View>
                    }
                    {
                        this.state.autoFocusInput ? this.sendLiveBottomView() : null
                    }
                </KeyboardAvoidingView>
                {
                    this.state.autoFocusInput ? null :
                        <View style={[styles.absolute,styles.line,styles.middle,{width:this.state.winWidth,marginTop: isIphoneX ? 20 : 40, marginLeft:isIphoneX ? 20 : 0 }]}>
                            <View style={[styles.line,{width:this.state.winWidth}]}>
                                {
                                    this.state.curOrt == 'LANDSCAPE' ?
                                        <View style={[styles.middle,{marginLeft:Display.w1(16),marginRight:Display.w1(20)}]}>
                                            <TouchableOpacity onPress={press.onPress(this.downOrRightScreen)} style={[styles.centerView,{width:Display.w1(30),height:Display.w1(30)}]}>
                                                <View style={[styles.line,styles.centerView]}>
                                                    <Image source={require("../img/huanxinIM/WechatIMG167.png")} style ={{width:Display.w1(16),height:Display.w1(16)}}/>
                                                </View>
                                            </TouchableOpacity>
                                        </View> : null
                                }
                                <LiveNumberView
                                    ref={(ref) => {
                                        this.liveNumberView = ref;
                                    }}
                                    infodata={this.infodata}
                                    chatroomData={this.state.chatroomData}
                                    isFocus={this.state.isFocus}
                                    startPush={this.state.beginToLivePlay == 1 ? true : false}
                                    clickEnterTheStore={this.clickEnterTheStore}
                                    clickPayAttention={this.clickPayAttention}
                                    setTitle={this.setTitle}
                                    numberCount={this.state.numberCount}
                                    liveTitle={this.state.liveTitle}
                                    liveImage={this.state.liveImage}
                                    eventType={this.state.eventType}
                                    liveType={'push'}
                                    recordNumber={this.state.recordNumber}
                                    recordingData={this.state.recordingData}
                                    startOverAgainCallback={this.startOverAgainCallback}
                                    recordingTheCallback={(status)=>{
                                        this.loadingHint = '正在生成录制视频...';
                                        this.setState({recordingStatus:status,endRecordStatus:status});
                                        // 预防推送失效，如果8秒内没收到推送，自动取消
                                        this.recordingTime && clearTimeout(this.recordingTime);
                                        this.recordingTime = setInterval(() => {
                                            if (!this.state.endRecordStatus){
                                                this.loadingHint = '加载中...';
                                                this.setState({endRecordStatus:true});
                                                if (this.state.chatroomData && this.state.chatroomData.chatroomId){
                                                    this.recordTheNumberOf(this.state.chatroomData.chatroomId,false);
                                                }
                                            }
                                            this.recordingTime && clearTimeout(this.recordingTime);
                                        }, 8000);
                                    }}
                                />
                                <View style={styles.flex}/>
                                {
                                    this.state.curOrt == 'PORTRAIT' ?
                                        <View style={[{marginRight:Display.w1(16),marginTop:4}]}>
                                            <TouchableOpacity onPress={press.onPress(this.stop)} style={[styles.centerView,{width:Display.w1(30),height:Display.w1(30),borderRadius:Display.w1(15),backgroundColor:'rgba(26,26,26,0.44)'}]}>
                                                <View style={[styles.line,styles.centerView]}>
                                                    <Image source={require("../img/huanxinIM/home-close.png")} style ={{width:Display.w1(16),height:Display.w1(16)}}/>
                                                </View>
                                            </TouchableOpacity>
                                        </View> : null
                                }
                            </View>
                        </View>
                }
                {
                    (this.state.eventType == 0 || this.state.eventType == 4 || this.state.eventType == 9) && (this.state.recordingUrl == null || this.state.recordingUrl == '')?
                        <View style={[styles.absolute,styles.centerView,{width:Display.w1(150),height:Display.w1(150),zIndex:1,marginTop:this.state.winHeight/2-Display.w1(75),marginLeft:this.state.winWidth/2-Display.w1(75)}]}>
                            <TouchableOpacity  style={[styles.absolute,styles.centerView,{width:Display.w1(150),height:Display.w1(150)}]} onPress={press.onPress(this.beginToLive)}>
                                <View style={[styles.centerView]}>
                                    <Image source={require("../img/huanxinIM/anchor_home_footage_112px.png")} style ={{width:Display.w1(106),height:Display.w1(84)}}/>
                                </View>
                                <View style={[styles.centerView,{marginTop:Display.w1(16)}]}>
                                    <TextView style={[{fontSize:22,color:'#ffffff'}]} numberOfLines={2}>{this.state.liveToText}</TextView>
                                </View>
                            </TouchableOpacity>
                        </View> : null
                }
                {
                    this.state.chatViewShow ?
                        <View style={[styles.absolute,styles.line,{width:this.state.winWidth,height:this.state.winHeight,zIndex:11}]}>
                            <View behavior="padding" style={[{width:this.state.curOrt == 'PORTRAIT' ? this.state.winWidth : this.state.winHeight,height:this.state.winHeight, zIndex:1}]}>
                                <LiveChatManagementView
                                    ref={(ref)=>{this.liveChatManagement = ref;}}
                                    curOrt={this.state.curOrt}
                                    winWidth={this.state.winWidth}
                                    winHeight={this.state.winHeight}
                                    dataSourcesList={this.dataSourcesList}
                                    chatroomData={this.state.chatroomData}
                                    keyBoardHeight={this.state.keyBoardHeight}
                                    sendaMessage={this.sendaMessage}
                                    cancelImChatView={this.cancelImChatView}
                                    clearMessageOnPress={this.clearMessageOnPress}
                                    openGoodsDetails={this.openGoodsDetails}
                                    clickTheGoods={this.addbutton}
                                />
                            </View>
                            {
                                this.state.curOrt != 'PORTRAIT' ?
                                    <TouchableOpacity style={[{width:this.state.winWidth - this.state.winHeight,height:this.state.winHeight,zIndex:11}]} onPress={press.onPress(this.cancelImChatView)}>

                                    </TouchableOpacity> : null
                            }
                        </View>: null
                }
                {
                    this.state.goodsViewShow ?
                        <View style={[styles.absolute,styles.line,{width:this.state.winWidth,height:this.state.winHeight,zIndex:11}]}>
                            <View style={[{width:this.state.curOrt == 'PORTRAIT' ? this.state.winWidth : this.state.winHeight,height:this.state.winHeight}]}>
                                {
                                    this.goodsView()
                                }
                            </View>
                            {
                                this.state.curOrt != 'PORTRAIT' ?
                                    <TouchableOpacity style={[{width:this.state.winHeight,height:this.state.winHeight,zIndex:11}]} onPress={press.onPress(this.cancelGoodsView)}>

                                    </TouchableOpacity> : null
                            }
                        </View>  : null
                }
                {
                    this.state.autoFocusInput ?
                        <TouchableOpacity onPress={press.onPress(this.cancelTheLiveKeyboard)}  style={[styles.absolute,{height:this.state.winHeight - (this.state.keyBoardHeight + Display.w1(68)),width:this.state.winWidth}]}>

                        </TouchableOpacity>  : null
                }
                <View style={[styles.absolute,{zIndex:200}]}>
                    <RedPaperReceivedAnimate width={this.state.winWidth} height={this.state.winHeight} ref={(ref)=>{this.redPaperAnimate = ref;}}/>
                </View>
            </ImageBackground>
        );
    }

    copy =()=>{
        if(this.state.liveUrl){
            Clipboard.setString(this.state.liveUrl);
            Toast.show('复制成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            this.setState({copyTheLinkView:false});
        }
    }

    copylink =(e)=> {
        //生成原生view后要重新测量一次view，不然会被切割
        if(this.rootView && Platform.OS === 'android'){
            this.rootView.measure((x, y, width, height)=>{
            });
        }
        this.setState({copyTheLinkView:true});
    }

    clickSwitchCamera =()=>{
        if(Platform.OS === "ios"){
            LivePlayViewNativeModule.switchCameras((error, events) => {});
        }else {
            let param = {}
            NativeModules.LivePlayNativeModule.jsToJava("switchCamera",param,events=>{

            });
        }
    }

    copyTheLinkViewCancel =()=>{
        this.setState({copyTheLinkView:false});
    }

    clickCancel =()=>{
        this.setState({showExitView:false});
    }

    // 设为管理员
    setManagement =()=>{
        if (this.state.manageUserId) {
            let params = {
                chatroomId:this.state.chatroomData.id,
                userId:this.state.manageUserId,
            };
            api.addChatroomAdmin(params, this.addChatroomAdminSuccess, this.deleteChatroomMuteError);
        }
    }

    addChatroomAdminSuccess = (status, resultCode, message, data)=> {
        this.setState({longShow:false},()=>{
            Toast.show('设置成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    deleteChatroomMuteError =(status, resultCode, message, data)=> {
        this.setState({status:'content'});
    }

    // 禁言
    setBanned =()=>{
        let arr = [];
        if (this.state.manageUserId) {
            arr.push(this.state.manageUserId);
            let ids = JSON.stringify(arr);
            let params = {
                chatroomId:this.state.chatroomData.id,
                ids:ids,
            };
            api.addChatroomMute(params, this.addChatroomSuccess, this.addChatroomMuteError);
        }
    }

    addChatroomSuccess = (status, resultCode, message, data)=> {
        this.setState({longShow:false},()=>{
            Toast.show('禁言成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    addChatroomMuteError = (status, resultCode, message, data)=> {
        this.setState({bShowCusNameInput:false},()=>{
            Toast.show('设置失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    goBackToThePrevious =()=>{
        if (this.state.recordingStatus){
            this.loadingHint = '正在关闭录播，请稍候...';
            this.setState({cutOutLoading:true});
            if (this.state.chatroomData && this.state.chatroomData.chatroomId) {
                liveApi.recordingTaskStop(this.state.chatroomData.chatroomId,(status, resultCode, message, data) => {
                    this.loadingHint = '正在生成录制视频,请稍候...';
                    this.setState({cutOutLoading:true,offLiveStatus:true});
                    // 预防推送失效，如果8秒内没收到推送，自动取消
                    if (!this.state.endRecordStatus){
                        this.previousTime && clearTimeout(this.previousTime);
                        this.previousTime = setInterval(() => {
                            this.setState({cutOutLoading:false});
                            this.getOutOfTheStudioLive();
                            this.previousTime && clearTimeout(this.previousTime);
                        }, 8000);
                    }
                },(status, resultCode, message, data) => {
                    this.getOutOfTheStudioLive();
                });
            }
        } else {
            this.getOutOfTheStudioLive();
        }
    }

    getOutOfTheStudioLive =()=>{
        if(Platform.OS === 'android') {
            let param = {};
            param.bool = true;
            NativeModules.LivePlayNativeModule.jsToJava("stopPreview",param,events=>{});
        }

        if (this.goBackKey){
            this.props.navigation.goBack(this.goBackKey);
        }else {
            this.exitView();
        }
    }

    setTitle =()=>{
        if (this.state.chatroomData && this.state.chatroomData.id){
            let params = {
                description: this.state.liveTitle,
                bgUrl: this.state.liveImage,
                id: this.state.chatroomData.id,
                bgStatus: this.state.chatroomData.bgStatus,
                auditUrl: this.state.chatroomData.auditUrl,
                auditStatus: this.state.chatroomData.auditStatus,
            }
            if (Platform.OS === 'ios') {
                this.props.navigation.push("LiveInfoEditor", {data: params, chatroomId: this.state.chatroomData.id, typePage:'editor', newSuccessCallback:(callData)=>{
                        if (callData){
                            this.setState({liveTitle:callData.liveTitle,liveImage:callData.bgUrl});
                        }
                    }});
            }else {
                this.openView("LiveInfoEditor", {data: params, chatroomId: this.state.chatroomData.id, typePage:'editor', newSuccessCallback:(callData)=>{
                        if (callData){
                            this.setState({liveTitle:callData.liveTitle,liveImage:callData.bgUrl});
                        }
                    }});
            }
        }
    }

    directlyOutOf =()=>{
        if (this.infodata && this.infodata.userId) {
            api.ImChatroomInfo(this.infodata.userId,(status, resultCode, message, data) => {
                if (data) {
                    if(data.status == 1){
                        if (this.state.beginToLivePlay == 1){
                            this.readyShutDown();
                        } else {
                            Toast.show('您正在PC端开启直播，停止直播才能关闭直播间', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                            return;
                        }
                    }else {
                        this.readyShutDown();
                    }
                }
            }, (status, resultCode, message, data) => {
                this.readyShutDown();
            });
        }
    }

    readyShutDown =()=>{
        this.setState({showExitView:false});
        // 关闭直播
        liveUtil.liveClose();
        if(Platform.OS === 'android' && this.state.beginToLivePlay == 1) {
            let param = {};
            param.bool = true;
            NativeModules.LivePlayNativeModule.jsToJava("stopPreview",param,events=>{});
        }
        this.setState({cutOutLoading:true},()=>{
            Toast.show('关闭成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            this.goBackToThePrevious();
        });
    }

    render() {
        const { alertData, showAlert } = this.state;
        let enterpriseName = this.infodata && this.infodata.name ? this.infodata.name : '企业';
        let merchantHeadimg = this.infodata && this.infodata.headimg ? this.infodata.headimg : this.infodata && this.infodata.bgUrls && this.infodata.bgUrls.length > 0 ? this.infodata.bgUrls[0] : 'https://oss.vicpalm.com/upload/merchant/bgUrl/2019/10/17/19/32/01/433_53gvXr.jpg';
        if (this.infodata && this.infodata.headimg && this.infodata.headimg != null && this.infodata.headimg != undefined) {
            merchantHeadimg = this.infodata.headimg;
        }
        let titleString = this.state.liveTitle + '的直播间，快来看!';
        let merchantCode = null;
        if (this.infodata) {
            merchantCode = this.infodata.code ? this.infodata.code : this.infodata.merchantCode;
        }
        return (
            <View ref={(ref)=>{this.rootView = ref}} onLayout={this._onMainLayout} style={styles.containerblack}>
                <View style={[styles.absolute,{top:0}]}>
                    <StatusBarAndroid isWhite={true}/>
                    <StatusBarIos isWhite={true}/>
                </View>
                <View style={[{width:this.state.winWidth,height:this.state.winHeight}]}>
                    <View style={[{height:'100%',width:'100%'}]}>
                        <ImageCache width={this.state.winWidth} height={this.state.winHeight} source={api.toSource(this.state.liveImage)}/>
                        <View style={[styles.absolute,{height:'100%',width:'100%',backgroundColor:'#ffffff',opacity:0.6}]}></View>
                        <View style={[styles.absolute,{height:'100%',width:'100%'}]}>
                            <Image source={require("../img/huanxinIM/home_masking.png")} style ={{width:this.state.winWidth,height:this.state.winHeight}}/>
                        </View>
                    </View>
                    <View style={[styles.absolute,{width:'100%',height:this.state.winHeight}]}>
                        <ILivePushView style={[{width:this.state.winWidth,height:this.state.winHeight}]}/>
                        {
                            this.state.recordingUrl ?
                                <View style={[styles.absolute,{zIndex:Platform.OS === 'ios'?2:0}]}>
                                    <AliyunVideo
                                        ref={(ref) => {this.AliyunVideo = ref;}}
                                        source={api.toSource(this.state.recordingUrl)}
                                        repeat={true}
                                        width={this.state.winWidth}
                                        height={this.state.winHeight}
                                        showTimeLine={false}
                                        timeLineBottom={Display.w1(30)}
                                    />
                                </View> : null
                        }
                    </View>
                </View>
                <View style={[styles.absolute,{marginTop:Display.w1(100), backgroundColor: "transparent",width:this.state.winWidth,height:150}]}>
                    <View style={{flex:1}}>
                        <BarrageMoveView ref={(ref)=>{this.barrageMove = ref;}} curOrt={this.state.curOrt}  numberOfLines={4} speed={1} />
                    </View>
                </View>
                <View style={[styles.absolute,{flex: 1,flexDirection: 'column',width:this.state.winWidth,height:this.state.winHeight}]}>
                        {
                            this.contentOfTheView()
                        }
                        {
                            this.state.eventType == 2 || !this.state.endRecordStatus || this.state.downLoading?
                                <View style={{backgroundColor: "transparent",
                                    position: 'absolute',
                                    zIndex:2,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    top:0, bottom:0, left:0, right:0}}>
                                    <Loading key="content_loading"
                                             borderRadius={5}
                                             indicatorColor={'#000000'}
                                             containerBgColor={'#000000'}
                                             loadingHint={this.loadingHint}
                                    />
                                </View> : null
                        }
                        {
                            this.state.showExitView ?
                                <TouchableOpacity  onPress={press.onPress(this.clickCancel)}  style={[styles.absolute, styles.centerView, {width:'100%', height:'100%',backgroundColor:'#8F8F8F70',zIndex:16}]} activeOpacity={1}>
                                    <View style={[styles.right,{width:Display.w1(280),height:256,bottom:30}]}>
                                        <View style={[styles.centerView,{width:Display.w1(280),height:220,backgroundColor:'#ffffff',borderRadius:5}]}>

                                        </View>
                                        <View style={[styles.absolute,styles.middle,{width:Display.w1(280),height:256,borderRadius:5}]}>
                                            <View style={[styles.centerView,{width:Display.w1(80),height:Display.w1(80),borderRadius:Display.w1(80 / 2) ,backgroundColor:'#ffffff'}]}>
                                                <ImageCache width={Display.w1(70)} height={Display.w1(70)} source={api.toSource(this.state.liveImage)} borderRadius={Display.w1(70 / 2)}/>
                                            </View>
                                            <View style={[styles.centerView,{marginTop:Display.w1(16)}]}>
                                                <TextView style={[{fontSize:16,color:'#000000'}]} numberOfLines={1}>{'温馨提示'}</TextView>
                                            </View>
                                            <View style={[{marginTop:Display.w1(10),height:Display.w1(40)}]}>
                                                <TextView style={[{fontSize:14,color:'#b5b6b8',lineHeight: 25}]} numberOfLines={1}>{this.state.recordingStatus?'当前正在录播状态，是否停止录播并关闭直播间？':'是否关闭直播间？'}</TextView>
                                            </View>
                                            <View style={styles.flex}/>
                                            <View style={[styles.line,{width:Display.w1(250),height:Display.w1(50)}]}>
                                                <TouchableOpacity  style={[styles.line,styles.centerView,{width:Display.w1(250 / 2),height:Display.w1(50)}]} onPress={press.onPress(this.clickCancel)} >
                                                    <TextView style={[{fontSize:14,color:'#b5b6b8'}]} numberOfLines={1}>{'取消'}</TextView>
                                                </TouchableOpacity>
                                                <TouchableOpacity style={[styles.line,styles.centerView,{width:Display.w1(250 / 2),height:Display.w1(50)}]} onPress={press.onPress(this.state.beginToLivePlay == 1 ? this.directlyOutOf : this.goBackToThePrevious)} >
                                                    <TextView style={[{fontSize:14,color:'#7ca1ff'}]} numberOfLines={1}>{'关闭'}</TextView>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                </TouchableOpacity> : null
                        }
                        {
                            this.state.cutOutLoading ?
                                <View style={[styles.absolute, styles.centerView, {width:'100%', height:'100%', backgroundColor:'#8F8F8F70',zIndex:11}]} activeOpacity={1}>
                                    <View style={{backgroundColor: "transparent",
                                        position: 'absolute',
                                        zIndex:2,
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        top:0, bottom:0, left:0, right:0}}>
                                        <Loading key="content_loading"
                                                 borderRadius={5}
                                                 indicatorColor={'#000000'}
                                                 containerBgColor={'#000000'}
                                                 loadingHint={this.loadingHint}
                                        />
                                    </View>
                                </View> : null
                        }
                        {
                            this.state.copyTheLinkView ?
                                <TouchableOpacity  onPress={press.onPress(this.copyTheLinkViewCancel)}  style={[styles.absolute,styles.centerView, {width:'100%', height:'100%', backgroundColor:'#8F8F8F70',zIndex:10}]} activeOpacity={1}>
                                        <View style={[styles.middle,{width:Display.w1(280),height:Display.w1(210),borderRadius:12,backgroundColor:'#ffffff'}]}>
                                            <View style={[styles.bottom,{width:Display.w1(280)}]}>
                                                <TouchableOpacity style={[{height:Display.w1(30),marginRight:10}]} onPress={()=>{
                                                    this.openView('HtmlContent',{content:{title:'使用说明',url:IndustryConstant.pushIntroduce}});
                                                    this.downOrRightScreen();
                                                }}>
                                                    <View style={[styles.line,styles.centerView,{height:Display.w1(30)}]}>
                                                        <Image source={require("../img/huanxinIM/icon_question.png")} style ={{width:Display.w1(16),height:Display.w1(16),marginRight:2}}/>
                                                        <TextView style={[{fontSize:12,color:global_mainColor.mainColor}]} numberOfLines={1}>{'使用说明'}</TextView>
                                                    </View>
                                                </TouchableOpacity>
                                            </View>
                                            <View style={[styles.centerView,{marginTop:Display.w1(10)}]}>
                                                <TextView style={[{fontSize:16,color:'#000000'}]} numberOfLines={1}>{'复制推流地址'}</TextView>
                                            </View>
                                            <View style={[styles.centerView,{marginTop:Display.w1(16),marginLeft:Display.w1(10),marginRight:Display.w1(10)}]}>
                                                <TextView style={[{fontSize:14,color:'#b5b6b8'}]} numberOfLines={4}>{this.state.liveUrl ? this.state.liveUrl : '暂无推流地址'}</TextView>
                                            </View>
                                            <View style={styles.flex}/>
                                            <View style={[styles.line,{width:Display.w1(250),height:Display.w1(50)}]}>
                                                <TouchableOpacity  style={[styles.line,styles.centerView,{width:Display.w1(250 / 2),height:Display.w1(50)}]} onPress={press.onPress(this.copyTheLinkViewCancel)} >
                                                    <TextView style={[{fontSize:14,color:'#b5b6b8'}]} numberOfLines={1}>{'忽略'}</TextView>
                                                </TouchableOpacity>
                                                <TouchableOpacity style={[styles.line,styles.centerView,{width:Display.w1(250 / 2),height:Display.w1(50)}]} onPress={press.onPress(this.copy)} >
                                                    <TextView style={[{fontSize:14,color:global_mainColor.mainColor}]} numberOfLines={1}>{'复制'}</TextView>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                </TouchableOpacity> : null
                        }
                        {
                            this.state.shareShow && this.state.chatroomData && this.state.chatroomData.chatroomId && this.infodata && this.state.liveImage ?
                                <TouchableOpacity style={[styles.absolute, styles.middle, styles.right, {
                                    height: this.state.winHeight,
                                    width: this.state.winWidth,
                                    backgroundColor: "#40404070",
                                    zIndex: 20
                                }]} mOpacity={1} onPress={() => {
                                    this.setState({shareShow: false})
                                }}>
                                    <ShareModule
                                        titleString={titleString}
                                        imgUrl={this.state.liveImage}
                                        isShow={this.state.shareShow}
                                        type={'pushLive'}
                                        data={this.infodata}
                                        extraData={{
                                            roomId: this.state.chatroomData.chatroomId,
                                            bShowPoster: this.state.bShowLiveRoomPosterBtn,
                                            merchantCode: merchantCode,
                                            channelCode: merchantCode,
                                            watchNumber: this.state.numberCount,
                                            chatRoomBgUrl:this.state.liveImage,
                                            chatRoomName: this.state.liveTitle,
                                            enterpriseName:enterpriseName,
                                            merchantHeadimg:merchantHeadimg,
                                            userCode: api.d.user && api.d.user.code ? api.d.user.code : ''
                                        }}
                                        bottomArray={[ '海报', '微信', '朋友圈', '链接']}
                                        isStaff={2}
                                        merchantCode={merchantCode}
                                        onPressShareSuccess={this.eventAttend}
                                        openJumptoShare={this.openJumptoShare}
                                        cancle={() => {
                                            this.setState({shareShow: false},()=>{
                                                this.openJumptoShare();
                                            });
                                        }}/>
                                </TouchableOpacity>
                                : null
                        }
                        {
                            this.state.showMoreView ? <LiveMoreView cancelMore={this.cancelMore} winWidth={this.state.winWidth} winHeight={this.state.winHeight} clickOnPress={this.clickMorePress} typeView={'push'}/> : null
                        }
                        {
                            this.state.longShow ?
                                <TouchableOpacity onPress={press.onPress(this.cancelManagement)}  style={[styles.flex,styles.absolute,styles.centerView,{width:screenW,height:screenH,backgroundColor:'rgba(33,33,33,0.44)',zIndex:2}]}>
                                    <View style={[styles.absolute,styles.centerView,{width:Display.w1(328)}]}>
                                        <TouchableOpacity onPress={press.onPress(this.setManagement)} style={[styles.centerView,{width:Display.w1(200),height:40,borderRadius:4,backgroundColor:'#ffffff'}]}>
                                            <TextView style={[styles.fontTitle14,{color:'#7dadf1'}]} numberOfLines={1}>{'设为管理员'}</TextView>
                                        </TouchableOpacity>
                                        <TouchableOpacity onPress={press.onPress(this.setBanned)} style={[styles.centerView,{width:Display.w1(200),height:40,marginTop:30,borderRadius:4,backgroundColor:'#ffffff'}]}>
                                            <TextView style={[styles.fontTitle14,{color:'#7dadf1'}]} numberOfLines={1}>{'禁言此人'}</TextView>
                                        </TouchableOpacity>
                                    </View>
                                </TouchableOpacity> : null
                        }
                    {/*资料库弹窗*/}
                    {
                        this.state.folderstatus&&this.state.chatroomData? <TouchableOpacity style={[styles.absolute, {
                            height: this.state.winHeight,
                            width: this.state.winWidth,
                            backgroundColor: "transparent",
                            zIndex:15
                        }]} activeOpacity={1} onPress={() => {
                            if (this.animateView) {
                                this.animateView.destory();
                            }
                        }}>
                            <View style={[styles.absolute, {width: this.state.winWidth, bottom: 0}]}>
                                <AnimatedBottomView callback={() => {
                                    this.setState({folderstatus: false})
                                }} ref={(animateView) => {
                                    this.animateView = animateView;
                                }} timeCount={400}>
                                    <FolderListPop userId={this.state.chatroomData.owner}  curOrt={this.state.curOrt} requstCurOrt={this.requstCurOrt} winWidth={this.state.winWidth} winHeight={this.state.winHeight} topViewList={this.state.topViewList} onClose={this.onCloseFolder} onMapViewPress={this.onMapViewPress} onSsendFolder={this.onSsendFolder} isUserType={true}/>
                                </AnimatedBottomView>
                            </View>
                        </TouchableOpacity>:null
                    }
                    {/*分辨率弹窗*/}
                    {
                        this.state.resolutionStatus? <TouchableOpacity style={[styles.absolute, {
                            height: this.state.winHeight,
                            width: this.state.winWidth,
                            backgroundColor: "transparent",
                            zIndex:15,
                        }]} activeOpacity={1} onPress={() => {
                            if (this.resolutionAnimateView) {
                                this.resolutionAnimateView.destory();
                            }
                        }}>
                            <View style={[styles.absolute, {width:this.state.winWidth, bottom: 0}]}>
                                <AnimatedBottomView callback={() => {
                                    this.setState({resolutionStatus: false})
                                }} ref={(animateView) => {
                                     this.resolutionAnimateView = animateView;
                                }} timeCount={400}>
                                    <ResolutionrView winWidth={this.state.winWidth} winHeight={this.state.winHeight} curOrt={this.state.curOrt} selectOnPress={this.selectOnPress} resolutionType={this.state.resolutionType}  pageType={'push'}/>
                                </AnimatedBottomView>
                            </View>
                        </TouchableOpacity>:null
                    }
                    {
                        this.state.curOrt != 'PORTRAIT'&&this.state.folderstatus ?
                            <TouchableOpacity style={[{width:this.state.winHeight+constant.WINDOW.width,height:this.state.winHeight,zIndex:14}]} onPress={()=>press.onPress(this.setState({folderstatus: false}))}>

                            </TouchableOpacity> : null
                    }
                    {
                        this.state.htmlMapViewstatus&&this.state.mapViewData!=null?
                            <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0, zIndex:15}]}>
                                <AnimatedBottomView  timeCount={400}>
                                    <HtmlMapView location={this.state.mapViewData} curOrt={this.state.curOrt} onClose={this.onMapViewClose}/>
                                </AnimatedBottomView>
                            </View> :null
                    }
                </View>
                <View style={[styles.absolute,{bottom:0,zIndex:2}]}>
                    <BeautySlider callBack={
                        (obj)=>{
                            if(obj){
                                let param = obj;
                                if (Platform.OS === "android") {
                                    NativeModules.LivePlayNativeModule.jsToJava("setBeautyFilter",param,events=>{

                                    });
                                }else {
                                    LivePlayViewNativeModule.setBeautyStyle(param);
                                }
                            }
                        }
                    } data={this.beautyData} width={this.state.winWidth} ref={(ref)=>{this.beautySlider = ref}}></BeautySlider>
                </View>
                <AlertPopupBox alertData={alertData} showAlert={showAlert} onPressSure={this.alertOnPressSure} onPressCancel={this.alertOnPressCancel} cancelView={()=>{ this.setState({showAlert:false}); }}/>
            </View>
        );
    }
}
export default LivePushRoomView;
