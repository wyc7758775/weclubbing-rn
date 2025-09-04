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
    Animated,
    TouchableOpacity,
    RefreshControl,
    NativeModules,
    DeviceEventEmitter,
    NativeEventEmitter,
    Platform,
    Image,
    StatusBar,
    BackHandler,
    Easing,
    AppState
} from 'react-native'
import SendTheBabyItem from "./LiveGoodsItem";
import operaFile from "../huanxinim/operaFile";
import {ILiveView} from '../liveplay/modindex';
import Display from "../core/Display";
import styles from "../core/styles";
import press from "../core/press";
import NavView from "../core/NavView";
import api from "../core/api";
import ImageCache from "../component/ImageCache";
import TextInput from "../component/textinput";
import util from "../core/util";
import TextView from "../component/TextView";

import constant from "../core/constant";
import Toast from "react-native-root-toast";
import Loading from "../component/multiview/Loading";
import Sound from 'react-native-sound';
import {AudioRecorder, AudioUtils} from 'react-native-audio';
import * as OpenNativeModule from "../OpenNativeModule";
import {element} from "prop-types";

import netConnect from "../for_push_server/netConnect";
import Orientation from 'react-native-orientation';
import BarrageMoveView from './components/BarrageMoveView';
import AlertLivePrivatePopUp from './components/AlertLivePrivatePopUp';

import RedPaperComponent from "./RedPaperComponent";
import RedPaperReceivedAnimate from "./RedPaperReceivedAnimate";
// import FolderListPop from "./FolderListPop";
import LivePlayfolder from "./components/LivePlayfolder";
import AnimatedBottomView from "../component/AnimatedBottomView";
import LiveChatManagementView from "./LiveChatManagementView";
import IndustryConstant from "../industry/IndustryConstant";
import LiveRoomRelationStoreList from "./LiveRoomRelationStoreList";
import HtmlMapView from "../HtmlMapView";
import StatusBarAndroid from "../component/StatusBarAndroid";
import StatusBarIos from '../component/StatusBar';
import ResolutionrView from "./ResolutionrView";
import ChatListView from "./ChatListView";
import LiveNumberView from "./LiveNumberView";
import RedEnvelopeView from "./RedEnvelopeView";
import radar from "../component/radar";
import ShareModule from "../component/shareModule";
import {addToMyCollect} from "../pages/myFavorite/assets/apis";
import LiveGoodsView from "./LiveGoodsView";
import LiveMoreView from "./components/liveMoreView";
import LiveEndView from "./components/LiveEndView";
import LiveProductsView from "./components/LiveProductsView";
import SlidingAnimatedView from "./components/SlidingAnimatedView";
import AliyunVideo from "../component/AliyunVideo";
import AlertPopupBox from "../component/AlertPopupBox";
import imUtil from "../message/util/imUtil";
import liveUtil from "./liveUtil";
import LiveRightSideView from "./components/LiveRightSideView";
import LiveSnapUpProductsView from "./components/LiveSnapUpProductsView";
import AliyunVideoLive from "../component/AliyunVideoLive";
import IdleTimerManager from 'react-native-idle-timer';
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

const MessageModules = NativeModules.CalendarManager;
const LivePlayViewNativeModule = NativeModules.LivePlayView
const NetNativeModule = NativeModules.NetNativeModule;

const MaxChatNumber = 50;

const {HZPushManager} = NativeModules;
const calendarManagerEmitter = new NativeEventEmitter(HZPushManager);

class LivePalyRoomView extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        this.networkStatus = 0;
        this.timerHuanxin = null;
        this.userId = null;
        this.code = null;
        this.peopleTimer = null;
        this.scene = '';
        this.sceneDT = '0';

        if (this.props.navigation.state.params && this.props.navigation.state.params.data) {
            this.data = this.props.navigation.state.params.data;
            if (this.data && this.data.scene) {
                this.scene = this.data.scene;
            }
            if (this.data && this.data.sceneDT) {
                this.sceneDT = this.data.sceneDT;
            }
        }
        if (this.props.navigation.state.params && this.props.navigation.state.params.userId) {
            this.userId = this.props.navigation.state.params.userId;
        }
        if (this.props.navigation.state.params && this.props.navigation.state.params.code) {
            this.code = this.props.navigation.state.params.code;
        }
        this.selectDoctorCallBack = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.selectDoctorCallBack) {
            this.selectDoctorCallBack = this.props.navigation.state.params.selectDoctorCallBack;
        }
        if (this.props.navigation.state.params && this.props.navigation.state.params.networkStatus) {
            this.networkStatus = this.props.navigation.state.params.networkStatus;
        }

        this.typeCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.typeCode) {
            this.typeCode = this.props.navigation.state.params.typeCode;
        }

        if (this.props.navigation.state.params && this.props.navigation.state.params.code) {
            this.merchantCode = this.props.navigation.state.params.code;
        }

        this.password = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.password) {
            this.password = this.props.navigation.state.params.password;
        }

        this.state = {
            shareShow: false,
            keyBoardHeight: 0,
            autoFocusInput: false,
            chatViewShow: false,
            autoIMChatInput: false,
            goodsViewShow: false,
            startPlay: false,
            resolutionType: 1,
            isFocus: false,
            liveTitle: '',
            liveImage: '',
            goodsList: [],
            liveList: [],
            chatroomData: null,
            livePalyUrl: null,
            infodata: null,
            numberCount: 0,
            typeCode: this.typeCode ? [this.typeCode] : null,

            status: 'content',
            contentText: '',
            manageUserId: null,
            dataSources: [],
            dataSourcesList: [],
            dataSourcesHistory: [],
            eventType: 0,
            curOrt: 'PORTRAIT', //默认竖屏 LANDSCAPE：横屏
            loadingName: '努力加载中...',

            merchantCode: null,
            showbottom: false,
            editorType: false,
            resolutionStatus: false,
            refreshLive: true,
            isPermissions: false,
            headimg: '',
            liveLoding: false,
            list: [],
            winWidth: screenW,
            winHeight: api.d.WHEIGHT,
            showEmpty: true,
            recording: false, //是否录音
            stop: false, //录音是否停止
            staff: -1,
            staffApply: -1,
            code: this.code,
            userId: this.userId,
            folderstatus: false,
            showMoreView: false,
            mapViewData: null,
            htmlMapViewstatus: false,moveValue: new Animated.Value(0),
            filedata: null,
            filestatus: false,
            pan: new Animated.ValueXY(),
            relationStoreList: [],       //关联企业列表
            relationStoreListShow: false,   //关联企业选择列表
            curSelectRelationStore: null,        //当前选中的关联企业数据
            typeList: [],    //分类list
            categoryCode: null,
            goodsViewCurShowType: 'goods',       //商品view中显示的tab goods：全部商品， merchant：企业列表

            chatBottom: 0,
            visible:false,
            merchanStatus:false,
            merchanData:null,
            isPointPlay:false, // 是否是点播
            openBarrage:true,
            playTypeData:null,
            endTitle:'直播已结束',
            showAlert:false,
            alertData:null,
            liveCacheArr:[],
        }

        this.id = 0;
        this.sendComplete = true;
        this.scrollBar();
        this.AudioType = 0;

        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.skip = 0;
        this.limit = 10000;
        this.liveTag = 0;
        this.touchEnble = null,
        this.goodsMore = false;
        api.d.search = '';
        this.presentState = false;
        this.mNetStatusEvent = null;
        this.mMessageEvent = null;
        this.chatCurrentPage = 1;

        this.dataSources = [];
        this.dataSourcesList = [];
        this.dataSourcesHistory = [];

        this.demandChange = 0; //记录点播状态
        this.openToMonitor = 0; // 是否监听直播回调，录播不监听
        this.playTime = 0; // 当前录播的播放时长
        this.livePlayData = null; //录播数据
    }

    netMsgListener = (obj) => {
        // console.warn('netMsgListener obj.cmdType===' + obj.cmdType);
        // console.warn('netMsgListener obj.cmdStr===' + obj.cmdStr);
        if (obj && obj.cmdStr) {
            try {
                let params = JSON.parse(obj.cmdStr);
                if (params && params.groupId && this.state.chatroomData && this.state.chatroomData.chatroomId && params.groupId && params.groupId == this.state.chatroomData.chatroomId) {
                    if (params.typeCode && params.typeCode == "gift") {
                        if (this.redPaperAnimate) {
                            this.redPaperAnimate.pushRedPaper(params);
                        }

                        if (this.state.curOrt == 'LANDSCAPE') {

                            let message = '';
                            if (params.fromUserName && params.giftName) {
                                message = params.fromUserName + '送了' + params.giftName + '红包';
                            }

                            this.id = this.id + 1;
                            if (this.id > 100000) {
                                this.id = 0;
                            }
                            if (this.barrageMove && params.fromUserId && message) {
                                this.barrageMove.addBarrage({
                                    userId: params.fromUserId,
                                    title: message,
                                    id: this.id,
                                    messageType: 'redPer'
                                });
                            }
                        }
                        try {

                            let mestxt = {
                                from: params.fromUserId ? params.fromUserId : '',
                                text: params.giftName ? params.giftName:'',
                                type: 'redPer',
                                userName: params.fromUserName ? params.fromUserName : '',
                                headimg: params.fromUserHeadimg ? params.fromUserHeadimg : '',
                            };

                            let jsonStr = JSON.stringify(mestxt);
                            let jsonTxt = {text: jsonStr};

                            this.clearMessageOnPress();

                            this.dataSources.push(jsonTxt);
                            if (this._chatListView) {
                                this._chatListView.addMessge(jsonTxt);
                            }
                            this.dataSourcesList.push(jsonTxt);
                            this.dataSourcesHistory.push(jsonTxt);
                            if (this.AudioType == 1) {
                                if (this.liveChatManagement) {
                                    this.liveChatManagement.addMessge(jsonTxt);
                                }
                            }

                        } catch (e) {

                        }

                    } else if (params && params.typeCode && params.typeCode == "file") {
                        //判断资料库是否有信息符返回
                        var item = [];
                        if (params) {
                            item.id = params.id;
                            item.createdTime = params.createdTime;
                            item.modifiedTime = params.modifiedTime;
                            item.userId = params.userId;
                            item.userDirectoryId = params.userDirectoryId;
                            item.title = params.title;
                            item.url = params.url;
                            item.fileSize = params.fileSize;
                            item.typeId = params.typeId;
                            item.fileStatus = params.fileStatus;
                            item.channel = params.channel;
                            item.relation = params.relation;
                            item.isActive = params.isActive;
                            item.address = params.address;
                            item.lat = params.lat;
                            item.lng = params.lng;
                        }
                        this.setState({filedata: item, filestatus: true,merchanStatus:false});
                    }else if(params && params.typeCode && params.typeCode=="merchandise"){
                        this.setState({merchanData:params,merchanStatus:true,filestatus:false});
                    }else if(params && params.typeCode && params.typeCode=="recorded"){
                        // start开始点播,switch切换点播
                        if (params.pushType == 'start' || params.pushType == 'switch'){
                            this.demandChange = 1;
                            this.radarTime && clearTimeout(this.radarTime);
                            this.radarTime = setInterval(() => {
                               if (this.userId) {
                                   api.ImChatroomInfo(this.userId, this.ImChatroomInfoSuccess, this.ImChatroomInfoError);
                               }
                                this.radarTime && clearTimeout(this.radarTime);
                            }, 5000);
                        }else if(params.pushType == 'banned'){
                            // 被禁播
                            let param = {
                                title:'通知',
                                sureText:'退出直播间',
                                cancelText:'取消',
                                type:'stop',
                                content:"该直播间因违反规定已被禁播",
                            }
                            this.setState({alertData:param,showAlert:true,playTypeData:null});
                        }
                    }else if(params && params.typeCode && params.typeCode=="checkSwitch"){
                        // 名片审核开关切换时
                        // if (this.liveRightSideView && this.state.infodata && this.state.infodata.code) {
                        //     this.liveRightSideView.requestStatus(this.state.infodata.code);
                        // }
                    }
                }
            } catch (e) {
                // console.warn("parse")
            }
        }
    }

    netStatusListener = (status) => {
        if (status == 0) {
            this.JoinTheChatRoom();
            //发送
            if (this.state.chatroomData && this.state.chatroomData.chatroomId) {
                if (Platform.OS === 'android') {
                    NetNativeModule.joinGroup(this.state.chatroomData.chatroomId, null);
                } else {
                    let msgtext = {'groupid': this.state.chatroomData.chatroomId, 'type': 2};
                    let jsonStr = JSON.stringify(msgtext);
                    netConnect.sendmsg(jsonStr, 2);
                }
            }

        } else if (status < 0) {

        }
    }

    getRegisStatus = (data) => {
        if (data && data.status != 4) {
            // Toast.show('data.status ='+data.status, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    componentWillMount() {

        let startTimestamp = new Date().getTime();
        this.radarCollect(startTimestamp);

        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }

        this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', this._keyboardDidShow.bind(this));
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this._keyboardDidHide.bind(this));
        if (Platform.OS === 'android') {
            this.mNetStatusEvent = calendarManagerEmitter.addListener('NetStatusEvent', this.NetStatusEvent);
            this.mMessageEvent = calendarManagerEmitter.addListener('MessageEvent', this.MessageEvent);
            NetNativeModule.getConnetStatus(this.getRegisStatus);
        } else {
            netConnect.init();
            netConnect.addMSGListener(this.netMsgListener);
            netConnect.addNetStatusListener(this.netStatusListener);
        }


        this._panResponderTwo = PanResponder.create({
            // 将卡片同手势的移动而移动
            onMoveShouldSetPanResponder: (evt, gestureState) => {
                let {dx, dy} = gestureState;
                if ((Math.abs(dx) > 5) || (Math.abs(dy) > 5)) {
                    if (!this.state.liveLoding) {
                        if (this.presentState ||
                            this.state.chatViewShow ||
                            this.state.autoIMChatInput ||
                            this.state.goodsViewShow ||
                            this.state.folderstatus ||
                            this.state.htmlMapViewstatus ||
                            this.state.autoFocusInput ||
                            this.state.relationStoreListShow ||
                            !this.redPaper ||
                            this.state.shareShow) {
                            return false;
                        }
                        return true;
                    } else {
                        Toast.show('请勿频繁操作', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                        return false;
                    }
                } else {
                    return false
                }
            },
            onPanResponderGrant: (evt, gestureState) => {
                // 表示申请成功，你成为了事件的响应者，这个时候开始，组件就进入了激活状态。
            },
            onPanResponderRelease: (evt, gestureState) => {
                // 用户放开了所有的触摸点，且此时视图已经成为了响应者。
                // 当移动结束后动画自动回到原始位置
                let now = gestureState.dy;
                let gestureX = gestureState.dx;
                let dx = 0;
                let dy = 0;
                let pb = this.state.winHeight / 5;
                if (this.state.liveList.length > 1) {
                    if (now > 0 && now > pb) {
                        dy = this.state.winHeight;
                        Animated.spring(this.state.pan, {
                            toValue: {x: dx, y: dy}
                        }).start();
                        // if (this.state.eventType == 1){
                        //     this.setStopPlay();
                        // }
                        this.setState({liveLoding: true}, () => {
                            // 记录播放时间
                            this.recordingaPlaybackTime();
                            if (this.state.liveList.length > 0) {
                                if (this.liveTag == 0) {
                                    this.liveTag = this.state.liveList.length;
                                }
                                this.liveTag = this.liveTag - 1;
                                let livedata = this.state.liveList[this.liveTag];
                                this.loadLive(livedata);
                            }
                        });

                    } else if (now < 0 && now < -pb) {
                        dy = -this.state.winHeight;
                        Animated.spring(this.state.pan, {
                            toValue: {x: dx, y: dy}
                        }).start();
                        // if (this.state.eventType == 1){
                        //     this.setStopPlay();
                        // }
                        this.setState({liveLoding: true}, () => {
                            // 记录播放时间
                            this.recordingaPlaybackTime();
                            if (this.state.liveList.length > 0) {
                                this.liveTag = this.liveTag + 1;
                                if (this.liveTag >= this.state.liveList.length) {
                                    this.liveTag = 0;
                                }
                                let livedata = this.state.liveList[this.liveTag];
                                this.loadLive(livedata);
                            }

                        });

                    } else {
                        Animated.spring(this.state.pan, {
                            toValue: {x: dx, y: dy}
                        }).start();
                    }
                }

                // 左右滑动取消/显示屏幕
                if (gestureX > 50) {
                    Animated.timing(
                        this.state.moveValue,  // 初始化从0开始
                        {
                            toValue: 1, // 目标值
                            duration: 300,         // 时间间隔
                            easing: Easing.linear // 缓动函数
                        }
                    ).start()
                    this.setState({openBarrage: false});
                } else if (gestureX < -50) {
                    Animated.timing(
                        this.state.moveValue,  // 初始化从0开始
                        {
                            toValue: 0, // 目标值
                            duration: 300,         // 时间间隔
                            easing: Easing.linear // 缓动函数
                        }
                    ).start()
                    this.setState({openBarrage: true});
                }
            },
            onPanResponderMove: Animated.event([
                null,
                {
                    dx: this.state.pan.x,
                    dy: this.state.pan.y
                }
            ]),
        });


        // 监听环信网络连接状态
        this.NetworkMonitoring = calendarManagerEmitter.addListener('NetworkMonitoring', this.NetworkMonitoringListening);
        // 接收消息
        let noticeName = 'receiveMessage';
        if (Platform.OS === 'ios') {
            noticeName = 'receiveChatRoomMessage';
        }
        this.receiveMessage = calendarManagerEmitter.addListener(noticeName, this.receiveMessageContent);
        // 直播回调通知
        this.onPlayEvent = calendarManagerEmitter.addListener('onPlayEvent', this.onPlayEventReceive);
        // 被移除通知
        this.beKickedReason = calendarManagerEmitter.addListener('beKickedReason', this.beKickedReasonReceive);
        // 有用户加入/离开聊天室
        this.userJoinChatroom = calendarManagerEmitter.addListener('userJoinChatroom', this.userJoinChatroomReceive);
        //申请名片
        this.clerkApplyListener = DeviceEventEmitter.addListener('MerchantClerkEdit', this.testStaff);
        this.clerkApplyCard = DeviceEventEmitter.addListener('MerchantClerkEdit', this.merchantInfoEvent);
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
        this.testStaff(this.state.code);
    }

    componentDidMount() {
        //this.clerkApplyCard = calendarManagerEmitter.addListener('MerchantClerkEdit',this.merchantInfoEvent);
        if (this.userId) {
            api.ImChatroomInfo(this.userId, this.ImChatroomInfoSuccess, this.ImChatroomInfoError);
        }
        if (this.state.code) {
            //申请名片
            // this.loadEventTypeList();
            // this.load();
            this.liveLoad();
            this.merchantInfoEvent(this.state.code);
            //获取直播间关联企业
            // this.state.curSelectRelationStore = null;
            // if (api.d.user && api.d.user.id) {
            //     api.getProduct_agent_relationstorelist({
            //         userId: api.d.user.id,
            //         storeCode: this.state.code
            //     }, this.getRelationstorelistSuccess, this.getRelationstorelistError);
            // }
        }
        AppState.addEventListener('change', this._handleAppStateChange);

        // 加载点播本地缓存
        api.load("liveDemandCacheList",this.liveDemandCacheList);

        // 保持屏幕亮屏
        IdleTimerManager.setIdleTimerDisabled(true);
        // Orientation.addOrientationListener(this._onOrientationChange);
    }

    componentWillUnmount() {

        // Orientation.removeOrientationListener(this._onOrientationChange);
        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
        operaFile.unRegheadMembersDownloadAllFile();
        this.timer && clearTimeout(this.timer);
        if (Platform.OS === 'android') {
            if (this.mNetStatusEvent) {
                this.mNetStatusEvent.remove();
            }
            if (this.mMessageEvent) {
                this.mMessageEvent.remove();
            }
        } else {
            netConnect.removeMSGListener(this.netMsgListener);
            netConnect.removeNetStatusListener(this.netStatusListener);
        }
        this.clerkApplyCard && this.clerkApplyCard.remove();
        this.receiveMessage && this.receiveMessage.remove();
        this.NetworkMonitoring && this.NetworkMonitoring.remove();
        this.beKickedReason && this.beKickedReason.remove();
        this.keyboardDidShowListener && this.keyboardDidShowListener.remove();
        this.keyboardDidHideListener && this.keyboardDidHideListener.remove();
        this.onPlayEvent && this.onPlayEvent.remove();
        this.liveEndTime && clearTimeout(this.liveEndTime);
        radar.cancelRadarCollect();
        // if (this.userJoinChatroom){
        //     this.userJoinChatroom.remove();
        // }
        this.clerkApplyListener && this.clerkApplyListener.remove();
        if (this.liveTimeoutOne) {
            this.liveTimeoutOne && clearTimeout(this.liveTimeoutOne);
        }
        if (this.liveTimeoutOne) {
            this.liveTimeoutTwo && clearTimeout(this.liveTimeoutTwo);
        }
        if (this.numberCountTimeout) {
            this.numberCountTimeout && clearTimeout(this.numberCountTimeout);
        }
        if (this.selectDoctorCallBack) {
            this.selectDoctorCallBack();
        }

        // 退出聊天室
        this.exitTheChatRoom();

        // 停止拉流
        this.setStopPlay();

        if (Platform.OS === 'ios') {
            LivePlayViewNativeModule.clearAllRecord(0);
            LivePlayViewNativeModule.removeDelegate(0);
        }


        Orientation.lockToPortrait();

        // 点播时间缓存
        if (this.state.playTypeData && this.state.playTypeData.url && this.AliyunVideo && this.state.chatroomData && this.state.chatroomData.chatroomId){

            let AVideoCurTime = this.AliyunVideo.getCurrentTime();
            let params = {
                endTime:AVideoCurTime,
                cacheKey:this.state.chatroomData.chatroomId+this.state.playTypeData.url
            };

            radar.routingRecordRemove();

            // 获取点播视频播放时长
            // let cacheKey = this.state.chatroomData.chatroomId+this.state.playTypeData.url;
            // let liveCacheArr = this.state.liveCacheArr;
            // if (liveCacheArr.length > 0){
            //     let isAre = true;
            //     let rep = new Array();
            //     liveCacheArr.map((item,index)=>{
            //         if (item && item.cacheKey && item.cacheKey == cacheKey) {
            //             isAre = false;
            //             rep = liveCacheArr.replace(/item/g,params);
            //             api.save('liveDemandCacheList', rep, (error) => {
            //             });
            //         }
            //     })
            //     if (isAre) {
            //         liveCacheArr.push(params);
            //         api.save('liveDemandCacheList', liveCacheArr, (error) => {
            //         });
            //         console.warn('AVideoCurTime==='+AVideoCurTime)
            //     }
            // }else {
            //     liveCacheArr.push(params);
            //     api.save('liveDemandCacheList', liveCacheArr, (error) => {
            //     });
            //     console.warn('AVideoCurTime==='+AVideoCurTime)
            // }

        }

        // 记录播放时间
        this.recordingaPlaybackTime();

        // 屏幕熄屏
        IdleTimerManager.setIdleTimerDisabled(false);
    }

    // 记录播放时间
    recordingaPlaybackTime = () => {
        if (this.livePlayData && this.livePlayData.id && this.livePlayData.recordingUrl) {
            let saveKey = this.livePlayData.recordingUrl + this.livePlayData.id;
            api.save(saveKey, this.playTime + '');
        }
    }

    setStopPlay  =()=> {
        let param = {};
        param.bool = true;
        if (Platform.OS === "ios") {
            LivePlayViewNativeModule.stopPlay();
        } else {
            NativeModules.LivePlayNativeModule.jsToJava("stopPlay", param, events => {

            });
        }
    }

    _handleAppStateChange=(e)=>{
        if(AppState.currentState == "background"){
            this.voiceControl(true);
        }else if(AppState.currentState == "active"){
            if (this.AliyunVideo){
                this.AliyunVideo.resume();
            }
            this.voiceControl(false);
        }
    }

    voiceControl =(status)=> {
        if(Platform.OS === 'ios'){
            LivePlayViewNativeModule.setMute(status);
        }else {
            let param = {};
            param.bool = status;
            NativeModules.LivePlayNativeModule.jsToJava("setMute", param, events => {

            });
        }
    }

    liveDemandCacheList =()=> {
        let arr = api.d.liveDemandCacheList;
        if(arr){
            this.setState({liveCacheArr:arr});
        }
    }

    radarCollect = (startTimestamp) => {
        if (startTimestamp && api.d.user && api.d.user.id && this.code) {
            if (RadarJumpRoutingRecord == 'clerk' && RadarJumpRoutingRecordCuId != ''){
                this.scene = RadarJumpRoutingRecord;
                this.sceneDT = RadarJumpRoutingRecordCuId;
            }
            let currentTimestamp = new Date().getTime();
            let params = {};
            params.merchantCode = this.code;
            params.userId = api.d.user.id;
            params.channelCode = this.code;
            params.scene = this.scene != '' ? this.scene + this.code : 'APP' + this.code;
            params.sceneDT = this.sceneDT;
            params.visitor = 'app'+currentTimestamp+'abc';
            params.higherLevelCode = this.data && this.data.userCode ? this.data.userCode : ''; //分享人userCode
            params.pageDescribe = '直播间';
            params.progress = 100;
            radar.getOfCurrentRadar('live', params, startTimestamp);
        }
    }

    exitTheChatRoom = () => {

        if (this.state.chatroomData && api.d.user && api.d.user.id && this.state.chatroomData.owner != api.d.user.id) {

            if (Platform.OS === "ios") {
                // 退出聊天室
                MessageModules.leaveChatroom(this.state.chatroomData.chatroomId)
                    .then(events => {
                        if (events == 'successful') {

                        }
                    }).catch(error => {
                    if (error.code == '201') {
                        //说明没有登陆，重新登陆
                        this.registeredLogin();
                    }
                });

            } else {

                OpenNativeModule.imLeaveChatRoom(this.state.chatroomData.chatroomId, events => {
                    if (events) {

                    }
                }, err => {
                    if (err == '201') {
                        //说明没有登陆，重新登陆
                        this.registeredLogin();
                    }
                })
            }
        }
    }

    loadLive = (data) => {
        if (data) {
            this.redPaperAnimate.redPaperEmptyArr();
            this.barrageMove.emptyArr();
            // 滑动下一页清空聊天记录
            if (this._chatListView) {
                this._chatListView.removeArr();
            }
            if (this.liveNumberView) {
                this.liveNumberView.changeValue();
            }
            if (this.liveChatManagement) {
                this.liveChatManagement.removeArr();
            }
            // if (Platform.OS === 'ios') {
            //     LivePlayViewNativeModule.clearAllRecord(0);
            // }
            this.dataSourcesList = [];
            if (data.userId) {
                this.setState({userId: data.userId,filestatus: false,merchanStatus:false}, () => {
                    Animated.timing(
                        this.state.moveValue,  // 初始化从0开始
                        {
                            toValue: 0, // 目标值
                            duration: 300,         // 时间间隔
                            easing: Easing.linear // 缓动函数
                        }
                    ).start()

                    if (api.d.user && api.d.user.id && this._chatListView) {
                        let txt = '欢迎来到直播间！' + IndustryConstant.APP_NAME_STRING + '提倡绿色健康直播，直播内容和评论严禁出现违法违规，低俗色情，吸烟酗酒等内容，若有违反，将视情节严重程度对作者账号进行禁播、永久禁播或封停账号处理。'
                        let mestxt = {
                            from: api.d.user.id,
                            text: txt,
                            type: 'warning',
                            userName: api.d.user.nickname,
                            headimg: api.d.user.headimg
                        }
                        let jsonStr = JSON.stringify(mestxt)
                        let jsonTxt = {text: jsonStr}
                        this._chatListView.addMessge(jsonTxt)
                    }

                    this.peopleTimer && clearTimeout(this.peopleTimer)
                    this.exitTheChatRoom();
                    this.demandChange = 0;
                    api.ImChatroomInfo(data.userId, this.ImChatroomInfoSuccess, this.ImChatroomInfoError)
                    if (data.code && data.code != null && data.code != undefined) {
                        this.merchantInfoEvent(data.code)
                    }
                    // 优化一下代码
                    this.testStaff(data.code)
                });
            }
        }
    }

    merchantInfoEvent = (code) => {
        if (code) {
            api.merchantInfoEvent({merchantCode: code}, this.merchantInfoSuccess, this.merchantInfoError);
        } else {
            api.merchantInfoEvent({merchantCode: this.state.code}, this.merchantInfoSuccess, this.merchantInfoError);
        }
    }

    clickRefresh = () => {
        if (this.state.chatroomData && this.state.chatroomData.chatroomId) {
            this.loadLivePlay(this.state.chatroomData);
            //获取到聊天室详情后，加入聊天室
            this.JoinTheChatRoom();
        }
    }

    onBackAndroid = () => {
        if (Platform.OS === 'android') {
            var scenes = api.d.scenes;

            if (scenes && scenes.length > 0) {
                if (scenes[scenes.length - 1].route.routeName == "LivePalyRoomView") {
                    if (this.state.goodsViewShow) {
                        this.setState({goodsViewShow: false});
                        return true;
                    }
                    if (this.state.chatViewShow) {
                        this.setState({chatViewShow: false});
                        return true;
                    }
                    if (this.state.folderstatus) {
                        this.setState({folderstatus: false});
                        return true;
                    }
                    if (this.state.htmlMapViewstatus) {
                        this.setState({htmlMapViewstatus: false});
                        return true;
                    }

                } else {
                    return false;
                }
            } else {
                return false;
            }
        } else {
            return false;
        }
    }

    _keyboardDidShow(e) {
        if (e && e.endCoordinates.screenY && e.endCoordinates.screenY > 0) {
            let h = this.state.winHeight - e.endCoordinates.screenY;
            this.setState({
                keyBoardHeight: h,
            });
        }
    }

    _keyboardDidHide() {
        this.setState({
            keyBoardHeight: 0,
            autoFocusInput: false,
            autoIMChatInput: false,
        });
        if (this.liveChatManagement) {
            this.liveChatManagement.keyboardDidHide();
        }
    }

    liveLoad = () => {
        this.skip = 0;
        let params = {};
        params.type = "local";
        params.tagCode = IndustryConstant.ROOT_TAG;
        params.skip = 0;
        params.limit = this.limit;
        params.orderBy = "distance";
        //params.merchantCityId = api.d.city ? api.d.city.id:1;
        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.firstTime = (new Date()).getTime();
        api.merchantLiveList(params, this.liveLoadSuccess, this.liveLoadError);
    };


    liveLoadSuccess = (status, resultCode, message, data) => {
        console.log(data);
        let list = [];
        if (data) {
            for (let i = 0; i < data.length; i++) {
                let item = data[i];
                if (item.isPrivate != 1) {
                    list.push(item);
                }
                if (list.length > 0) {
                    for (let i = 0; i < list.length; i++) {
                        let item = list[i];
                        if (item.userId == this.state.userId) {
                            this.liveTag = i;
                        }
                    }
                }
            }
        }
        this.skip = this.skip + 1;
        this.setState({liveList: list, status: 'content'});
    };

    liveLoadError = (status, resultCode, message, data) => {
        this.setState({status: 'content'});
    };


    //检测是否是职员
    testStaff = (code) => {
        if (code) {
            if (api.d.user && api.d.user.id) {
                api.clerk_apply_check_status(code, api.d.user.id, (status, resultCode, message, data) => {
                    this.setState({staffApply: data});
                    //不是企业员工的话获取店家code
                }, () => {
                })

                //获取直播间关联企业
                // this.state.curSelectRelationStore = null;
                this.setState({
                    curSelectRelationStore: null
                })
                api.getProduct_agent_relationstorelist({
                    userId: api.d.user.id,
                    storeCode: code
                }, this.getRelationstorelistSuccess, this.getRelationstorelistError);
            }
        } else {
            if (api.d.user && api.d.user.id) {
                api.clerk_apply_check_status(this.state.code, api.d.user.id, (status, resultCode, message, data) => {
                    console.warn('staffApply===='+data)
                    this.setState({staffApply: data});
                    //不是企业员工的话获取店家code
                }, () => {
                })
                //获取直播间关联企业
                // this.state.curSelectRelationStore = null;
                this.setState({
                    curSelectRelationStore: null
                })
                api.getProduct_agent_relationstorelist({
                    userId: api.d.user.id,
                    storeCode: this.state.code
                }, this.getRelationstorelistSuccess, this.getRelationstorelistError);
            }
        }

    }

    JoinTheChatRoom = () => {

        if (this.state.chatroomData && this.state.chatroomData.chatroomId) {
            if (Platform.OS === "ios") {
                // 加入聊天室
                MessageModules.joinChatroom(this.state.chatroomData.chatroomId)
                    .then(events => {
                        if (events == 'successful') {

                        }
                    }).catch(error => {
                    if (error.code == '201') {
                        //说明没有登陆，重新登陆
                        this.registeredLogin();
                    } else {

                        // Toast.show('加入聊天室失败 err=' + error.code, {
                        //     duration: Toast.durations.SHORT,
                        //     position: Toast.positions.BOTTOM
                        // });
                    }
                });

            } else {
                OpenNativeModule.imIsConnected(bool => {
                    if (bool) {
                        OpenNativeModule.imJoinChatRoom(this.state.chatroomData.chatroomId, events => {
                            if (events == 'successful') {

                            }
                        }, err => {
                            if (err == '201') {
                                //说明没有登陆，重新登陆
                                this.registeredLogin();
                            } else {
                                // Toast.show('加入聊天室失败 err=' + err, {
                                //     duration: Toast.durations.SHORT,
                                //     position: Toast.positions.BOTTOM
                                // });
                            }
                        })
                    } else {
                        //说明没有登陆，重新登陆
                        this.registeredLogin();
                    }
                }, err => {
                })//imIsConnected
            }
        }
    }

    onPlayEventReceive = (data) => {
        let eventType = 0;
        if (Platform.OS === "ios") {
            eventType = parseInt(data);
        } else {
            eventType = data.playStatus;
        }
        if (this.openToMonitor == 0){

            this.setState({eventType: eventType}, () => {
                this.liveBroadcastCallback();
                if (eventType == 10) {
                    this.setStopPlay();
                    //尝试重连
                    //this.start();
                }else if (eventType == 9) {
                    //监听点播结束后，重播
                    this.livePlay(this.state.chatroomData,'point');
                }
            });
        }
    }

    beKickedReasonReceive = (data) => {
        if (this.state.chatroomData && this.state.chatroomData.chatroomId && this.state.chatroomData.chatroomId == data.chatroomId) {
            let aReason = parseInt(data.aReason);
            if (aReason == 0) {
                this.JoinTheChatRoom();
                // Toast.show('被管理员移出聊天室', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            } else if (aReason == 1) {
                Toast.show('聊天室已解散', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                this.exitView();
            } else {
                this.JoinTheChatRoom();
                Toast.show('当前账号离线', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }
    }

    userJoinChatroomReceive = (data) => {
        if (data && data.chatroomId) {
            api.HuanXinImUserInfo(data.userName, this.joinImUserInfoSuccess, this.HuanXinImUserInfoError);
        }
    }

    joinImUserInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            let mestxt = {
                from: data.userId,
                text: '进入直播间',
                type: 'joinUser',
                chatroomId: this.state.chatroomData.chatroomId,
                userName: data.nickname,
                headimg: data.headimg
            };
            let jsonStr = JSON.stringify(mestxt);
            let jsonTxt = {text: jsonStr};
            this.joinChatRoom(jsonTxt, data.nickname);
        }
    }

    joinChatRoom = (jsonTxt, nickname) => {

        let joinBool = true;
        let thereAre = false;
        for (let i = 0; i < this.dataSources.length; i++) {
            let dataSou = this.dataSources[i];
            let obj = null;
            if (dataSou.ext) {
                obj = dataSou.ext;
            } else {
                if (dataSou.text != null && dataSou.text != undefined && dataSou.text != "") {
                    try {
                        obj = JSON.parse(dataSou.text);
                    } catch (err) {
                        console.log(err)
                    }
                }
            }
            if (obj && obj.type && obj.type == 'joinUser') {
                thereAre = true;
            }
        }
        if (thereAre) {
            for (let i = 0; i < this.dataSources.length; i++) {
                let dataSou = this.dataSources[i];
                let obj = null;
                if (dataSou.ext) {
                    obj = dataSou.ext;
                } else {
                    if (dataSou.text != null && dataSou.text != undefined && dataSou.text != "") {
                        try {
                            obj = JSON.parse(dataSou.text);
                        } catch (err) {
                            console.log(err)
                        }
                    }
                }
                if (obj && obj.type && obj.type == 'joinUser' && nickname == obj.userName) {
                    joinBool = false;
                }
            }
            if (joinBool) {
                if (this._chatListView) {
                    this._chatListView.addMessge(jsonTxt);
                }
                this.dataSources.push(jsonTxt);
                if (this.dataSources.length > MaxChatNumber) {
                    this.dataSources.shift();
                }
            }
        } else {
            if (this._chatListView) {
                this._chatListView.addMessge(jsonTxt);
            }
            this.dataSources.push(jsonTxt);
            if (this.dataSources.length > MaxChatNumber) {
                this.dataSources.shift();
            }
        }

    }

    HuanXinImUserInfoError = (status, resultCode, message, data) => {
        console.warn(message, data);
    }

    // 环信网络监听状态
    NetworkMonitoringListening = (data) => {
        if (data) {
            let networkStatus = parseInt(data);
            if (networkStatus != 0) {
                this.networkStatus = 1;
            } else {
                this.networkStatus = 0;
            }
        }
    }

    // android网络监听状态
    NetStatusEvent = (data) => {
        let status = data.status;
        //console.warn('NetStatusEvent data='+data.toString());
        this.netStatusListener(status);
    }

    // android网络监听消息
    MessageEvent = (msgObj) => {
        //console.warn('MessageEvent data='+msgObj.toString());
        let obj = {};
        obj.cmdStr = msgObj.data;
        //console.warn('MessageEvent msgObj.data='+msgObj.data);
        this.netMsgListener(obj);
    }


    scrollBar() {
        this.timer = setInterval(
            () => {
                this.sendComplete = true;
            },
            1500
        );
    }

    loadLivePlay = (data) => {
        // 判断是点播还是直播
        if (data.recordingUrl && data.recordingUrl != null && data.recordingUrl != undefined && data.recordingUrl != '') {
            // 点播
            this.setState({isPointPlay:true},()=>{
                this.openToMonitor = 1;
                this.livePlayData = data;
                this.livePlay(data,'point');
            });
        }else {
            // 直播
            this.setState({isPointPlay:false},()=>{
                if (data.id) {
                    this.openToMonitor = 0;
                    let isTra = this.state.resolutionType == 1 ? false : true;
                    api.ImGetPullUrl(data.id, 'HTTP_FLV', isTra, this.ImGetPullUrlSuccess, this.ImGetPullUrlError);
                }
            });
        }
    }

    receiveMessageContent = (e) => {

        try {
            let data = e;
            if (data && data != null && data != undefined && data != '') {
                let obj = null;
                if (data.type) {
                    obj = data;
                } else {
                    obj = JSON.parse(data);
                }

                if (obj && obj.chatroomId && this.state.chatroomData && this.state.chatroomData.chatroomId == obj.chatroomId) {

                    let jsonTxt = '';
                    if (data.type) {
                        jsonTxt = {ext: data};
                    } else {
                        jsonTxt = {text: data};
                    }

                    if (obj && obj.type && obj.type == 'text' && this.state.curOrt == 'LANDSCAPE') {

                        let message = '';
                        if (obj.text && obj.text && obj.text != null && obj.text != undefined) {
                            message = obj.text;
                        }

                        let userId = '0';
                        if (obj.from && obj.from != null && obj.from != undefined) {
                            userId = obj.from;
                        }

                        let type = '';
                        if (obj.type && obj.type != null && obj.type != undefined) {
                            type = obj.type;
                        }

                        this.id = this.id + 1;
                        if (this.id > 100000) {
                            this.id = 0;
                        }
                        if (this.barrageMove && this.state.openBarrage) {
                            this.barrageMove.addBarrage({
                                userId: userId,
                                title: message,
                                id: this.id,
                                messageType: type
                            });
                        }
                    }

                    this.clearMessageOnPress();
                    if (this._chatListView) {
                        this._chatListView.addMessge(jsonTxt);
                    }

                    this.dataSourcesList.push(jsonTxt);
                    if (this.AudioType == 1) {
                        if (this.liveChatManagement) {
                            this.liveChatManagement.addMessge(jsonTxt);
                        }
                    }
                } else {

                }
            }
        } catch (e) {

        }
    }

    ImChatroomInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            // 判断是否是私密，是私密是否输入密码进入
            if (data.isPrivate && data.isPrivate == 1 && this.password == null){
                this.alertLivePrivatePopUp.showAlertView(data);
                return;
            }

            let roomData = data;
            roomData['chatroomId'] = data.id;
            this.setState({chatroomData: roomData}, () => {
                //发送
                if (this.state.chatroomData && this.state.chatroomData.chatroomId) {
                    let msgtext = {'groupid': this.state.chatroomData.chatroomId, 'type': 2};
                    let jsonStr = JSON.stringify(msgtext);
                    if (Platform.OS === "ios") {
                        netConnect.sendmsg(jsonStr, 2);
                    } else {
                        NetNativeModule.joinGroup(this.state.chatroomData.chatroomId, null);
                    }
                }

                if (data.id) {
                    this.loadLivePlay(data);
                    if (this.liveNumberView) {
                        this.liveNumberView.initialize();
                    }
                    api.chatroomAdminsList(data.id, this.chatroomAdminsSuccess, this.ImChatroomInfoError);
                    api.chatroomAffiliationsCount(data.id, this.chatroomAffiliationsCountSuccess, this.chatroomAffiliationsCountError);
                    if (api.d.user && api.d.user.id && this.demandChange == 0) {
                        let mestxt2 = {
                            from: api.d.user.id,
                            text: '进入直播间',
                            type: 'joinUser',
                            chatroomId: data.id,
                            userName: api.d.user.nickname,
                            headimg: api.d.user.headimg
                        };
                        let jsonStr2 = JSON.stringify(mestxt2);
                        let jsonTxt2 = {text: jsonStr2};
                        if (this._chatListView) {
                            this._chatListView.addMessge(jsonTxt2);
                        }
                    }
                }
                //获取到聊天室详情后，加入聊天室
                this.JoinTheChatRoom();
            });
        }
    }


    chatroomAdminsSuccess = (status, resultCode, message, data) => {
        // 管理员
        if (data) {
            let isPermissions = false;
            for (let i = 0; i < data.length; i++) {
                if (api.d.user && api.d.user.id && data[i].userId == api.d.user.id) {
                    isPermissions = true;
                }
            }
            this.setState({isPermissions: isPermissions});
        }
    }

    ImChatroomInfoError = (status, resultCode, message, data) => {
        // console.warn(message, data);
        this.liveBroadcastCallback();

    }

    livePlay = (data,liveType) => {
        if (data) {
            if (this.state.eventType == 1){
                this.setStopPlay();
            }
            let param = {};
            if (liveType == 'live') {
                param.url = data;
                param.type = 1;
                if (Platform.OS === "ios") {
                    LivePlayViewNativeModule.startPlay(param);
                } else {
                    NativeModules.LivePlayNativeModule.jsToJava("startPlay", param, events => {
                    });
                }
                this.setState({eventType: 1, playTypeData:null}, () => {
                    this.presentState = false;
                    this.liveBroadcastCallback();
                });
            }else {
                // 点播参数，安卓与苹果不同
                param.url = data.recordingUrl;
                if (Platform.OS === "ios") {
                    param.type = 4;
                }else {
                    param.type = 2;
                }
                if (this.AliyunVideo) {
                    this.AliyunVideo.changeSource(data.recordingUrl);
                }
                this.setState({playTypeData:param ,eventType: 1}, () => {
                    this.presentState = false;
                    this.liveBroadcastCallback();
                    this.AliyunTime && clearTimeout(this.AliyunTime);
                    this.AliyunTime = setInterval(() => {
                        if (this.AliyunVideo) {
                            if (this.livePlayData && this.livePlayData.id && this.livePlayData.recordingUrl) {
                                let saveKey = this.livePlayData.recordingUrl + this.livePlayData.id;
                                api.load(saveKey,(error, loadData) =>{
                                    if (loadData && loadData != undefined) {
                                        let playTime = parseInt(loadData);
                                        this.AliyunVideo.seekTo(playTime)
                                    }
                                });
                            }
                        }
                        this.AliyunTime && clearTimeout(this.AliyunTime);
                    }, 1000);
                });
            }
        }
    }

    ImGetPullUrlSuccess = (status, resultCode, message, data) => {
        this.presentState = true;
        //拉流
        if (data) {
            this.setState({livePalyUrl: data, eventType: 1}, () => {
                this.livePlay(data,'live');
                this.presentState = false;
            });
        } else {
            this.liveBroadcastCallback();
            this.setState({eventType: 4}, () => {
                this.presentState = false;
            });
            this.liveEndTime && clearTimeout(this.liveEndTime);
            this.liveEndTime = setTimeout(() => {
                // 如果是365企业，跳商家名片, 否则跳商家主页
                if(this.state.infodata && this.state.infodata.merchantType && this.state.infodata.merchantType == '365' && this.state.infodata.code && this.state.infodata.userId) {
                    api.merchantClerkGetClerkInfo(this.state.infodata.userId,this.state.infodata.code,(status, resultCode, message, data)=>{
                        if(data && data.id){
                            imUtil.personalBusinessCardDetails({id:data.id});
                        }
                    },()=>{})
                }else{
                    // 跳转商家主页
                    let goBackKey = this.props.navigation && this.props.navigation.state && this.props.navigation.state.key  ? this.props.navigation.state.key : null ;
                    this.openView("GuideRealEstate",{userId:this.state.infodata.userId, code:this.state.infodata.code, isLiveEnd:true, liveWH:{'winWidth':screenW,'winHeight':screenH},goBackKey:goBackKey});
                }
                this.liveEndTime && clearTimeout(this.liveEndTime);
            }, 1000);
        }
    }

    liveBroadcastCallback = () => {
        this.presentState = false;
        this.liveTimeoutOne = setTimeout(() => {
            try {
                this.setState({refreshLive: false}, () => {
                    Animated.spring(this.state.pan, {
                        toValue: {x: 0, y: 0}
                    }).start();
                });
                this.liveTimeoutTwo = setTimeout(() => {
                    try {
                        this.setState({refreshLive: true, liveLoding: false});
                    } catch (error) {
                        console.error(error);
                    }
                }, 500)
            } catch (error) {
                console.error(error);
            }
        }, 500);
    }

    ImGetPullUrlError = (status, resultCode, message, data) => {
        console.warn(message, data, '失败');
        this.liveBroadcastCallback();
        this.setState({eventType: 10});
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data && data.merchant) {
            let merchantData = data.merchant;
            // 是否关注
            let isFavorites = false;
            if (merchantData.isFavorites && merchantData.isFavorites == 0) {
                isFavorites = false;
            }
            if (merchantData.isFavorites && merchantData.isFavorites == 1) {
                isFavorites = true;
            }
            let liveImage = merchantData && merchantData.headimg ? merchantData.headimg : merchantData && merchantData.bgUrls && merchantData.bgUrls.length > 0 ? merchantData.bgUrls[0] : 'https://oss.vicpalm.com/upload/merchant/bgUrl/2019/10/17/19/32/01/433_53gvXr.jpg';
            if (this.state.chatroomData && this.state.chatroomData.bgUrl && this.state.chatroomData.bgUrl != null && this.state.chatroomData.bgUrl != undefined) {
                liveImage = this.state.chatroomData.bgUrl;
            }
            let liveTitle = this.state.infodata && this.state.infodata.name ? this.state.infodata.name : '企业';
            if (this.state.chatroomData && this.state.chatroomData.description && this.state.chatroomData.description != '未设置') {
                liveTitle = this.state.chatroomData.description;
            }
            this.setState({infodata: merchantData, isFocus: isFavorites, code: merchantData.code, liveTitle:liveTitle, liveImage:liveImage},()=>{
                let merchantCode = merchantData && merchantData.code ? merchantData.code : '';
                // if (this.liveRightSideView) {
                //     this.liveRightSideView.requestStatus(merchantCode);
                // }
            });
        }
        if (data) {
            this.setState({staff: parseInt(data.role)});
            this.storeUserCode = data.userCode;
        }
    };

    merchantInfoError = (status, resultCode, message, data) => {
        //  Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    getRelationstorelistSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = [];
            for (var i = 0; i < data.length; i++) {
                if (api.d.user && api.d.user.id && data[i].merchant && api.d.user.id == data[i].merchant.userId) {
                    //自己的店排在最前面
                    list.splice(0, 0, data[i]);
                } else {
                    list.push(data[i]);
                }
            }

            this.setState({relationStoreList: list});

            //选择默认的店 要有商品
            if (list.length) {
                for (let i = 0; i < list.length; i++) {
                    if (list[i].merchant && list[i].eventNum) {
                        this.setState({curSelectRelationStore: list[i].merchant}, () => {
                            this.getMerchantUserCode();
                        });
                        break;
                    }
                }
            }
        }
    }

    getRelationstorelistError = (status, resultCode, message, data) => {
    }

    chatroomAffiliationsCountSuccess = (status, resultCode, message, data) => {
        if (data) {
            let count = data;
            if (count !== null && count !== undefined) {
                this.setState({numberCount: count});
            }
        }
    }

    chatroomAffiliationsCountError = (status, resultCode, message, data) => {
        console.warn(message, data);
    }

    // 发送消息
    sendaMessage = (txt, pageType) => {

        if (api.d.user && api.d.user.id && txt.length > 0) {

            txt = txt.replace(/<\/?.+?>/g, "");
            txt = txt.replace(/[\r\n]/g, "");
            txt = txt.replace(/\ +/g, "");

            if (txt.length == '') {
                Toast.show('请输入您需要发送的内容', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return;
            }

            let contentArr = util.emojiStringArrayFrom(txt);
            if (contentArr && contentArr.length > 60) {
                Toast.show("最多输入60字", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return;
            }

            if (this.sendComplete == false) {
                Toast.show('操作过于频繁', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return;
            }

            if (txt == null || txt == undefined || txt == '') {
                Toast.show('信息不能为空！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                return;
            }

            if (Platform.OS === "ios") {
                txt = txt.replace(/%/g, '∑∏');
            }

            if (txt == '[null]') {
                txt = '*';
            }

            let timeStamp = Date.parse(new Date());

            this.sendComplete = false;
            let currentTime = imUtil.getCurrentDate();
            let isUrl = imUtil.detectionIsHttpsUsl(txt);;

            let sendType = isUrl ? 'url' : 'text';
            let mestxt = {
                from: api.d.user.id,
                text: txt,
                type: sendType,
                sendTime: currentTime,
                chatroomId: this.state.chatroomData.chatroomId,
                userName: api.d.user.nickname,
                headimg: api.d.user.headimg,
                timeStamp: timeStamp
            };
            let jsonStr = JSON.stringify(mestxt);
            let jsonTxt = {text: jsonStr};

            this.dataSourcesList.push(jsonTxt);
            if (pageType == 0) {
                if (this._chatListView) {
                    this._chatListView.sendMessge(jsonTxt);
                }
            } else {
                if (this._chatListView) {
                    this._chatListView.addMessge(jsonTxt);
                }
                if (this.liveChatManagement) {
                    this.liveChatManagement.sendMessge(jsonTxt);
                }
            }

            if (this.state.curOrt == 'LANDSCAPE') {
                this.id = this.id + 1;
                if (this.id > 100000) {
                    this.id = 0;
                }
                if (this.barrageMove && this.state.openBarrage) {
                    this.barrageMove.addBarrage({
                        userId: api.d.user && api.d.user.id ? api.d.user.id : null,
                        title: txt,
                        id: this.id,
                        messageType: sendType
                    });
                }
            }
            this.setState({contentText: '', autoFocusInput: false},()=>{
                // 直播间互动采集
                let higherLevelCode = api.d.user && api.d.user.code ? api.d.user.code : '';
                let currentTimestamp = new Date().getTime();
                let params = {
                    optType: 'live',
                    higherLevelCode:higherLevelCode,
                    visitor:'app'+currentTimestamp+'abc',
                    operation:'liveSpeak',
                    userId:higherLevelCode,
                    merchantCode:this.code ? this.code : '',
                }
                radar.getOfCurrentRadar('liveSpeak', params)
            });
        }
    }

    registeredLogin = () => {
        imUtil.huanxinlogin((callbackData)=>{
            if (callbackData != '"failure"') {
                this.JoinTheChatRoom();
            }
        });
    }

    openGoodsDetails = (data) => {
        // 跳转商品详情
        if (data) {
            let scene = 'live';
            let sceneDT = this.code;
            let clerk_node = this.getRoomClerkCode();
            if (Platform.OS === 'ios') {
                this.voiceControl(true);
                this.props.navigation.push("MerchantProduct", {
                    data: data,
                    clerk_node: clerk_node,
                    scene:scene,
                    sceneDT:sceneDT,
                    liveWH: {'winWidth': screenW, 'winHeight': screenH},
                    voiceControlCallback:()=>{
                        this.voiceControl(false);
                    }
                })
            } else {
                this.voiceControl(true);
                this.openView('MerchantProduct', {
                    data: data,
                    clerk_node: clerk_node,
                    scene:scene,
                    sceneDT:sceneDT,
                    liveWH: {'winWidth': screenW, 'winHeight': screenH},
                    voiceControlCallback:()=>{
                        this.voiceControl(false);
                    }
                });
            }
            this.setState({curOrt: 'PORTRAIT'}, () => {
                Orientation.lockToPortrait();
            });
        }
    }

    clearMessageOnPress = () => {
        // 发送消息后的回调，超过50条删除
        if (this.dataSources.length > MaxChatNumber) {
            this.dataSources.shift();
            this.dataSourcesList.shift();
            this.dataSourcesHistory.shift();
        }
        // this.setState({status:'content'});
    }

    //打开资料库文件
    openDetail = () => {
        var data = this.state.filedata;
        if (data && data.url) {
            switch (data.typeId) {
                case "1"://视频类型
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate',
                        name: "PlayVideoView",
                        options: {source: {uri: data.url, gpsdata: data, titleStr: data.title}}
                    });
                    break;
                case "2"://图片类型
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate',
                        name: "MediaPageView",
                        options: {list: [data.url], gpsdata: data, index: 0}
                    });
                    break;
                case "3"://文档类型
                    if (data.url.startsWith("https")) {
                        DeviceEventEmitter.emit('NavView', {
                            func: 'navigate',
                            name: "HtmlContent",
                            options: {
                                content: {
                                    title: data.title,
                                    url: "https://vip.ow365.cn/?i=20952&ssl=1&furl=" + data.url,
                                    gpsdata: data
                                }
                            }
                        });
                    } else {
                        DeviceEventEmitter.emit('NavView', {
                            func: 'navigate',
                            name: "HtmlContent",
                            options: {
                                content: {
                                    title: data.title,
                                    url: "http://vip.ow365.cn/?i=20952&furl=" + data.url,
                                    gpsdata: data
                                }
                            }
                        });
                    }
                    break;
                case "4"://音乐类型
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate',
                        name: "HtmlContent",
                        options: {content: {title: data.title, url: data.url, gpsdata: data}}
                    });
                    break;
                case "5"://3D类型
                    if (data.url) {
                        DeviceEventEmitter.emit('NavView', {
                            func: 'navigate',
                            name: "HtmlContent",
                            options: {content: {title: data.title, url: data.url, gpsdata: data}}
                        });
                    } else {
                        if (data && data.address && data.lng && data.lat) {
                            let address = data.address.replace(/\s/g, "");
                            let lng = parseFloat(data.lng);
                            let lat = parseFloat(data.lat);
                            let location = {lng: lng, lat: lat, addr: address, name: ""};
                            this.setState({mapViewData: location, htmlMapViewstatus: true, folderstatus: false});

                        }
                    }
                    break;
                default:
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate',
                        name: "HtmlContent",
                        options: {content: {title: data.title, url: data.url, gpsdata: data}}
                    });
                    break;
            }
        } else if (data && data.url == null) {
            if (data.typeId == "5") {
                if (data && data.address && data.lng && data.lat) {
                    let address = data.address.replace(/\s/g, "");
                    let lng = parseFloat(data.lng);
                    let lat = parseFloat(data.lat);
                    let location = {lng: lng, lat: lat, addr: address, name: ""};
                    this.setState({mapViewData: location, htmlMapViewstatus: true, folderstatus: false});
                }
            }
        }
        this.setState({curOrt: 'PORTRAIT'}, () => {
            Orientation.lockToPortrait();
        });
    }

    IsShowRelationStoreList = () => {
        //有两家店来选的时候才显示
        if (this.state.relationStoreList.length > 1) {
            return true;
        }
        return false;
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
    }

    _onMainLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        if (Platform.OS === 'android')
            if (this.state.curOrt == 'PORTRAIT') {
                this.setState({winWidth: width, winHeight: height}, () => {
                    this.touchEnble = null;
                    this.containerRef && this.containerRef.setNativeProps({style: {height: height, minHeight: height}});
                });
            } else {
                this.setState({winWidth: Dimensions.get('window').width, winHeight: constant.WINDOW.width}, () => {
                        this.touchEnble = null;
                        this.containerRef && this.containerRef.setNativeProps({
                            style: {
                                height: constant.WINDOW.width,
                                minHeight: constant.WINDOW.width
                            }
                        });
                    }
                );
            } else {
            if (this.state.winHeight < height || this.touchEnble) {
                this.setState({winWidth: width, winHeight: height}, () => {
                    this.touchEnble = null;
                });
            }
        }
    }

    start = () => {
        this.setStopPlay();
        this.setState({eventType: 0, loadingName: '正在为您重连...'}, () => {
            if (this.state.chatroomData && this.state.chatroomData.chatroomId) {
                this.loadLivePlay(this.state.chatroomData);
                // api.ImGetPullUrl(this.state.chatroomData.chatroomId,'HTTP_FLV',false,this.ImGetPullUrlSuccess, this.ImGetPullUrlError);
            }
        });
    }

    // 点击退出
    stop = () => {
        if (this.state.openBarrage){
            // this.setStopPlay();
            this.exitView();
        } else {
            Animated.timing(
                this.state.moveValue,  // 初始化从0开始
                {
                    toValue: 0, // 目标值
                    duration: 300,         // 时间间隔
                    easing: Easing.linear // 缓动函数
                }
            ).start()
            this.setState({openBarrage: true});
        }
    }

    onClickInput = () => {
        this.setState({autoFocusInput: true});
    }

    cancelTheLiveKeyboard = () => {
        this.setState({autoFocusInput: false});
    }

    // 分页处理
    pagination = (pageSize, chatCurrentPage, arr) => {
        var skipNum = (chatCurrentPage - 1) * pageSize;
        var newArr = (skipNum + pageSize >= arr.length) ? arr.slice(skipNum, arr.length) : arr.slice(skipNum, skipNum + pageSize);
        return newArr;
    }

    chatLoad = (arr) => {
        let dataArr = [];
        for (let i = 0; i < arr.length; i++) {
            dataArr.push(arr[i]);
        }
        dataArr.reverse();
        let chatArr = [];
        if (arr && arr.length > 0) {
            chatArr = this.pagination(15, this.chatCurrentPage, dataArr);
        }
        return chatArr;
    }

    ClickTheChatPage = () => {
        this.AudioType = 1;
        //生成原生view后要重新测量一次view，不然会被切割
        if (this.rootView && Platform.OS === 'android') {
            this.rootView.measure((x, y, width, height) => {
            });
        }
        let arr = [];
        for (let i = 0; i < this.dataSourcesList.length; i++) {
            arr.push(this.dataSourcesList[i]);
        }
        arr.reverse();
        this.setState({chatViewShow: true}, () => {
            if (this.liveChatManagement) {
                this.liveChatManagement.chatLoad(arr);
            }
        });
    }

    checkCommodityOnPress = () => {
        this.AudioType = 1;
        if (this.rootView && Platform.OS === 'android') {
            this.rootView.measure((x, y, width, height) => {
            });
        }

        let arr = [];
        for (let i = 0; i < this.dataSourcesList.length; i++) {
            arr.push(this.dataSourcesList[i]);
        }
        arr.reverse();
        this.setState({chatViewShow: true}, () => {
            if (this.liveChatManagement) {
                this.liveChatManagement.chatLoad(arr);
            }
        });
    }

    chatLoading = () => {
        let arr = [];
        this.chatCurrentPage++;
        let chatArr = this.chatLoad(this.dataSourcesHistory);
        if (chatArr.length > 0) {
            this.isLoading = false;
            arr = this.dataSourcesList;
            for (let i = 0; i < chatArr.length; i++) {
                arr.unshift(chatArr[i]);
            }
            this.setState({chatViewShow: true, dataSourcesList: arr});
        } else {
            Toast.show('没有更多消息了', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});

        }
    }

    downOrRightScreen = () => {
        this.touchEnble = true;
        this.setState({curOrt: 'PORTRAIT', showEmpty: true}, () => {
            Orientation.lockToPortrait();
        });
    }

    rightLandscape = () => {
        this.touchEnble = true;
        this.setState({curOrt: 'LANDSCAPE'}, () => {
            if (Platform.OS === "ios") {
                Orientation.lockToLandscapeRight();
            } else {
                Orientation.lockToLandscape();
            }
        });

    }
    //改变竖屏
    requstCurOrt = () => {
        this.setState({curOrt: 'PORTRAIT'}, () => {
            Orientation.lockToPortrait();
        });
    }
    //打开资料库地图
    onMapViewPress = (data) => {
        if (data && data.address && data.lng && data.lat) {
            let address = data.address.replace(/\s/g, "");
            let lng = parseFloat(data.lng);
            let lat = parseFloat(data.lat);
            let location = {lng: lng, lat: lat, addr: address, name: "定位导航"};
            this.setState({mapViewData: location, htmlMapViewstatus: true, folderstatus: false});
            this.setState({curOrt: 'PORTRAIT'}, () => {
                Orientation.lockToPortrait();
            });
        }

    }

    //关闭地图
    onMapViewClose = () => {
        this.setState({htmlMapViewstatus: false});
    }

    cancelImChatView = () => {
        this.setState({chatViewShow: false}, () => {
            this.AudioType = 0;
            this.presentState = false;
        });
    }


    clickLivegoods = () => {
        this.showGoodsView();
        this.reload();
    }

    cancelGoodsView = () => {
        this.setState({goodsViewShow: false});
    }

    showGoodsView = () => {
        this.setState({goodsViewShow: true, goodsViewCurShowType: 'goods'});
    }

    liveBack = () => {
        if (this.state.code) {
            this.merchantInfoEvent(this.state.code);
        }
    }

    clickEnterTheStore = () => {
        if (this.state.infodata) {

            let liveImage = this.state.infodata && this.state.infodata.headimg ? this.state.infodata.headimg : this.state.infodata && this.state.infodata.bgUrls && this.state.infodata.bgUrls.length > 0 ? this.state.infodata.bgUrls[0] : 'https://oss.vicpalm.com/upload/merchant/bgUrl/2019/10/17/19/32/01/433_53gvXr.jpg';
            if (this.state.chatroomData && this.state.chatroomData.bgUrl && this.state.chatroomData.bgUrl != null && this.state.chatroomData.bgUrl != undefined) {
                liveImage = this.state.chatroomData.bgUrl;
            }
            let liveTitle = this.state.infodata && this.state.infodata.name ? this.state.infodata.name : '企业';
            if (this.state.chatroomData && this.state.chatroomData.description && this.state.chatroomData.description != '未设置') {
                liveTitle = this.state.chatroomData.description;
            }

            this.voiceControl(true);
            this.openView("LiveForDetails", {
                userId: this.state.infodata.userId,
                code: this.state.infodata.code,
                merchantData: this.state.infodata,
                isLiveStatus: true,
                liveWH: {'winWidth': screenW, 'winHeight': screenH},
                chatroomId:this.state.chatroomData.chatroomId,
                beginToLivePlay:1,
                liveType:'play',
                watchPeopleNumber:this.state.numberCount,
                liveTitle:liveTitle,
                liveImage:liveImage,
                liveCallBack: ((data) => {
                    this.liveBack();
                }),
                pageCallback:(data)=>{
                    if (data && data.type){
                        if (data.type == 'down') {
                            this.setState({eventType:10});
                        }else if (data.type == 'start') {
                            this.start();
                        }
                    }
                },
                voiceControlCallback:()=>{
                    this.voiceControl(false);
                }

            });
            this.setState({curOrt: 'PORTRAIT'}, () => {
                Orientation.lockToPortrait();
            });
        }
    }

    openJumptoShare = () => {
        this.setState({curOrt: 'PORTRAIT'}, () => {
            Orientation.lockToPortrait();
        });
    }

    clickredMoney = () => {
        // 红包
        if (this.redPaper) {
            this.redPaper.setVisible(true, this.state.curOrt);
        }
    }
    apiAddToMyCollect = () => {
        if (!this.state.infodata) return
        let params = {
            contentCode: this.state.infodata.code,
            type: 'company'
        }
        addToMyCollect(params, (status, resultCode, message, data) => {
            this.setState({isFocus: true})
            Toast.show('收藏成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    }

    clickPayAttention = () => {
        if (this.state.isFocus) {
            Toast.show('已收藏', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            return
        }
        this.apiAddToMyCollect()
    }

    userBottonView = () => {
        return (
            <View style={[{width: this.state.winWidth, height: Display.w1(screenH > 800 && Platform.OS === 'ios' ? 70 : 60)}]}>
                <View style={[styles.line, styles.middle, {width: this.state.winWidth, height: Display.w1(36)}]}>
                    <TouchableOpacity onPress={press.onPress(this.clickLivegoods)}
                                      style={[styles.centerView, {width: Display.w1(55), height: Display.w1(36)}]}>
                        <Image source={require("./image/live_goods.png")}
                               style={{width: Display.w1(36), height: Display.w1(36)}}/>
                    </TouchableOpacity>
                    <View style={[styles.middle, styles.line, styles.flex, {
                        height: Display.w1(32),
                        marginLeft: 2,
                        marginRight: 2,
                        backgroundColor: '#3f3f40',
                        opacity: 0.6,
                        borderRadius: 20
                    }]}>
                        <TouchableOpacity style={[styles.flex, {
                            height: Display.w1(32),
                            width: Display.w1(150),
                            marginLeft: 4,
                            opacity: 0.6,
                            borderRadius: 20
                        }]}
                                          onPress={press.onPress(this.onClickInput)}

                        >
                            <View style={[styles.center, {height: Display.w1(32), marginLeft: 4}]}>
                                <TextView style={[styles.fontTitle14, {color: '#ffffff'}]}>{'聊点啥吧…'}</TextView>
                            </View>
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity onPress={press.onPress(this.ClickTheChatPage)} style={[styles.centerView, {
                        width: Display.w1(50),
                        height: Display.w1(36),
                    }]}>
                        <Image source={require("../img/huanxinIM/live_host_chat_grey.png")}
                               style={{width: Display.w1(32), height: Display.w1(32)}}/>
                    </TouchableOpacity>
                    <RedEnvelopeView clickredMoney={this.clickredMoney}/>
                    <TouchableOpacity onPress={() => {
                        this.setState({openBarrage: !this.state.openBarrage},()=>{
                            if (this.state.openBarrage){
                                Animated.timing(
                                    this.state.moveValue,  // 初始化从0开始
                                    {
                                        toValue: 0, // 目标值
                                        duration: 300,         // 时间间隔
                                        easing: Easing.linear // 缓动函数
                                    }
                                ).start()
                            } else {
                                Animated.timing(
                                    this.state.moveValue,  // 初始化从0开始
                                    {
                                        toValue: 1, // 目标值
                                        duration: 300,         // 时间间隔
                                        easing: Easing.linear // 缓动函数
                                    }
                                ).start()
                            }
                        });
                    }} style={[styles.centerView, {width: Display.w1(50), height: Display.w1(36)}]}>
                        {
                            this.state.openBarrage ?
                                <Image source={require("./image/icon_danmaku_on_Vertical.png")}
                                       style={{width: Display.w1(32), height: Display.w1(32)}}/>
                                :
                                <Image source={require("./image/icon_danmaku_off_Vertical.png")}
                                       style={{width: Display.w1(32), height: Display.w1(32)}}/>
                        }
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={press.onPress(this.state.curOrt == 'PORTRAIT' ? this.rightLandscape : this.downOrRightScreen)}
                        style={[styles.centerView, {
                            width: Display.w1(50),
                            height: Display.w1(36),
                            marginRight: Display.w1(10)
                        }]}>
                        <Image source={require("../img/huanxinIM/home-fullScreen.png")}
                               style={{width: Display.w1(32), height: Display.w1(32)}}/>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    sendLiveBottomView = () => {
        return (
            <View style={[styles.centerView]}>
                <View style={[styles.line, styles.centerView, {
                    height: 50,
                    width: this.state.winWidth,
                    backgroundColor: '#ffffff'
                }]}>
                    <TextInput
                        ref={(ref) => {
                            this.ref = ref
                        }}
                        autoFocus={true}
                        style={[styles.flex, {
                            height: 36, padding: 0, paddingLeft: 5,
                            borderRadius: 30,
                            backgroundColor: '#ffffff',
                            marginLeft: Display.w1(16),
                            marginRight: Display.w1(16),
                        }]}
                        placeholder="请输入消息"
                        value={this.state.contentText}
                        maxLength={60}
                        onChangeText={(text) => {
                            this.setState({contentText: text});
                        }}
                        onBlur={(text) => {
                            this.setState({editorType: false, autoFocusInput: false}); //失去
                        }}
                        onFocus={(text) => {
                            this.setState({showbottom: false, editorType: true, autoFocusInput: true});
                        }}
                        onSubmitEditing={() => {
                            this.sendaMessage(this.state.contentText, 0);
                        }}
                        blurOnSubmit={false}
                    />
                    <TouchableOpacity style={[styles.centerView, {
                        width: Display.w1(80),
                        height: Display.w1(50),
                        marginRight: Platform.OS === "ios" && this.state.winWidth > 800 && this.state.curOrt == 'LANDSCAPE' ? 20 : 0,
                    }]}
                                      onPress={() => {
                                          this.sendaMessage(this.state.contentText, 0);
                                      }}>
                        <View style={[styles.centerView, {
                            width: Display.w1(55),
                            height: Display.w1(30),
                            borderRadius: 4
                        }]}>
                            <Image source={require('../img/huanxinIM/goodslist_send.png')}
                                   style={[{width: 24, height: 24, tintColor: global_mainColor.mainColor}]}/>
                        </View>
                    </TouchableOpacity>
                </View>
                {/*{*/}
                {/*    this.state.autoFocusInput ? <View style={[{height:this.state.keyBoardHeight,width:screenW}]}/>  : null*/}
                {/*}*/}
            </View>
        );
    }

    reload = () => {
        this.getMerchantUserCode();
    }

    changeEventType = (code) => {
        this.setState({categoryCode: code}, () => {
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

    btnShareLiveRoom = () => {
        this.setState({shareShow: true});
    }

    openManagement = (data) => {
        // 设置允许长按
        if (api.d.user && api.d.user.id && this.state.isPermissions && this.state.chatroomData.owner != data.userId && data.userId != api.d.user.id) {
            this.setState({longShow: true, manageUserId: data.userId});
        }
    }

    cancelManagement = () => {
        this.setState({longShow: false});
    }

    // 禁言
    setBanned = () => {

        let arr = [];
        if (this.state.manageUserId) {
            arr.push(this.state.manageUserId);
            let ids = JSON.stringify(arr);
            let params = {
                chatroomId: this.state.chatroomData.id,
                ids: ids,
            };
            api.addChatroomMute(params, this.addChatroomSuccess, this.addChatroomMuteError);
        }
    }

    addChatroomSuccess = (status, resultCode, message, data) => {
        this.setState({longShow: false}, () => {
            Toast.show('禁言成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    addChatroomMuteError = (status, resultCode, message, data) => {
        this.setState({bShowCusNameInput: false}, () => {
            Toast.show('设置失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        });
    }

    selectCity = (city) => {
        if (city) {
            this.setState({city: city});
        }
    };

    getMerchantUserCode = () => {
        if (this.state.curSelectRelationStore) {
            api.merchantInfoEvent({merchantCode: this.state.curSelectRelationStore.code}, (status, resultCode, message, data) => {
                if (data && data.userCode) {
                    this.storeUserCode = data.userCode;
                }
            }, null);
        } else {
            if (this.state.liveList && this.state.liveList[this.liveTag]) {
                api.merchantInfoEvent({merchantCode: this.state.liveList[this.liveTag]}, (status, resultCode, message, data) => {
                    if (data && data.userCode) {
                        this.storeUserCode = data.userCode;
                    }
                }, null);
            }
        }
    }

    getRoomClerkCode = () => {
        var clerk_node = null;
        if (this.state.staffApply == 0 || this.state.staffApply == 1 || this.state.staffApply == 2) {
            clerk_node = api.d.user.code;
        } else {
            clerk_node = this.storeUserCode;
        }
        console.warn('this.state.staffApply==='+this.state.staffApply)
        return clerk_node;
    }

    shoppingCartOnPress = (data) => {
        if (data) {
            let scene = 'live';
            let sceneDT = this.code;
            let clerk_node = this.getRoomClerkCode();
            this.voiceControl(true);
            this.openView('MerchantProduct', {
                data: data,
                addShoppingCarAuto: true,
                clerk_node: clerk_node,
                scene:scene,
                sceneDT:sceneDT,
                liveWH: {'winWidth': screenW, 'winHeight': screenH},
                voiceControlCallback:()=>{
                    this.voiceControl(false);
                }
            });
            this.setState({curOrt: 'PORTRAIT'}, () => {
                Orientation.lockToPortrait();
            });
        }
    }

    bankCardCallback = () => {
        this.setState({curOrt: 'PORTRAIT'}, () => {
            Orientation.lockToPortrait();
        });
    }

    //发送商品
    sendOnPress = (data) => {
        if (data && data != null && data != undefined && api.d.user && api.d.user.id) {

            let datajson = JSON.stringify(data);
            let currentTime = imUtil.getCurrentDate();
            let mestxt = {
                from: api.d.user.id,
                text: datajson,
                type: 'goods',
                sendTime: currentTime,
                chatroomId: this.state.chatroomData.chatroomId,
                userName: api.d.user.nickname,
                headimg: api.d.user.headimg
            };
            let jsonStr = JSON.stringify(mestxt);
            let jsonTxt = {text: jsonStr};
            if (this.AudioType == 1) {
                if (this.liveChatManagement) {
                    this.liveChatManagement.sendMessge(jsonTxt);
                }
                if (this._chatListView) {
                    this._chatListView.addMessge(jsonTxt);
                }
            } else {
                if (this._chatListView) {
                    this._chatListView.sendMessge(jsonTxt);
                }
                if (this.liveChatManagement) {
                    this.liveChatManagement.addMessge(jsonTxt);
                }
            }
            this.dataSourcesList.push(jsonTxt);
            this.dataSourcesHistory.push(jsonTxt);
            this.setState({goodsViewShow: false});
        }
    }

    flatListItem = (data) => {
        if (data) {
            var item = data.item;
            return (
                <View key={data.index} style={{marginLeft: Display.w1(15), marginRight: Display.w1(15)}}>
                    <SendTheBabyItem data={item} onPress={this.openGoodsDetails} sendOnPress={this.sendOnPress}
                                     curOrt={this.state.curOrt} shoppingCartOnPress={this.shoppingCartOnPress}
                                     index={data.index} typeView={'paly'}/>
                    {
                        this.state.curOrt == 'PORTRAIT' ?
                            <View style={{height: 0.5, width: '100%', backgroundColor: '#eeeeee'}}/>
                            :
                            null
                    }
                </View>
            );
        }
    }

    flatListCategoryItem = (data) => {
        var item = data.item;
        let bSelect = this.state.categoryCode === item.code;
        return (
            <TouchableOpacity style={[styles.centerView, {
                height: Display.w1(28),
                maxWidth: Display.w1(150),
                minWidth: Display.w1(72),
                paddingLeft: Display.w1(10),
                paddingRight: Display.w1(10),
                borderRadius: 14,
                marginRight: Display.w1(12),
                backgroundColor: bSelect ? global_mainColor.mainColor : "#f4f4f4",
            }]} onPress={press.onPress(this.changeEventType, item.code)}>
                <TextView style={{fontSize: 12, color: bSelect ? "#ffffff" : "#202020"}}
                          numberOfLines={1}>{item.name}</TextView>
            </TouchableOpacity>
        );
    }

    selectOnPress = (type) => {
        this.setState({resolutionType: type, resolutionStatus: false}, () => {
            if (this.state.chatroomData && this.state.chatroomData.chatroomId) {
                let isTra = type == 1 ? false : true;
                api.ImGetPullUrl(this.state.chatroomData.chatroomId, 'HTTP_FLV', isTra, (status, resultCode, message, data) => {
                    if (data) {
                        let param = {};
                        param.url = data;
                        param.type = 1;
                        if (Platform.OS === "ios") {
                            LivePlayViewNativeModule.startPlay(param);
                        } else {
                            let stopParam = {};
                            stopParam.bool = true;
                            NativeModules.LivePlayNativeModule.jsToJava("stopPlay", stopParam, events => {
                                NativeModules.LivePlayNativeModule.jsToJava("startPlay", param, events => {

                                });
                            });
                        }
                        this.setState({livePalyUrl: data});
                    }
                }, (status, resultCode, message, data) => {
                    console.warn(message, data);
                });
            }
        });
    }

    renderTypeScrollView = () => {
        return (
            <FlatList horizontal={true} showsHorizontalScrollIndicator={false} style={{marginRight: Display.w1(36)}}
                      renderItem={this.flatListCategoryItem}
                      keyExtractor={(item, index) => {
                          return "index" + index + 'code' + item.code;
                      }}
                      data={this.state.typeList}
                      ref={(ref) => {
                          if (!this.categoryScrollView) {
                              this.categoryScrollView = ref
                          }
                      }}
            />
        );
    }

    getRelationStoreListView = (data) => {
        return (
            <LiveRoomRelationStoreList list={this.state.relationStoreList}
                                       curSelectMerchant={this.state.curSelectRelationStore}
                                       curScreenOrt={this.state.curOrt} type={data.type}
                                       onPressSelect={(merchantData) => {
                                           if (merchantData) {
                                               if (this.state.curSelectRelationStore && this.state.curSelectRelationStore.code) {
                                                   if (this.state.curSelectRelationStore.code !== merchantData.code) {
                                                       this.state.curSelectRelationStore = merchantData;
                                                       this.reload();
                                                   }
                                                   this.setState({goodsViewCurShowType:'goods'});
                                               }else {
                                                   this.state.curSelectRelationStore = merchantData;
                                                   this.reload();
                                                   this.setState({goodsViewCurShowType:'goods'});
                                               }
                                           }
                                       }}/>
        );
    }

    clickMore = () => {
        this.setState({showMoreView: true});
    }

    cancelMore = () => {
        this.setState({showMoreView: false});
    }

    clickMorePress = (item) => {
        if (item.type == 'clarity'){
            //清晰度
            this.setState({resolutionStatus: !this.state.resolutionStatus,showMoreView:false});
        }else if(item.type == 'report'){
            //举报
            if (this.state.infodata && this.state.infodata.code) {
                this.voiceControl(true);
                this.openView('Comlpaints', {
                    code: this.state.infodata.code,
                    complaintType: 'live',
                    voiceControlCallback:()=>{
                        this.voiceControl(false);
                    }
                });
            }
        }
    }

    contentOfTheView = () => {
        var filedata = this.state.filedata;
        var imageurl = require("../img/folder/usually.png");
        var filetitle = "";
        if (filedata) {
            var title = filedata.title;
            filetitle = title.substr(0, title.lastIndexOf("."));
            imageurl = liveUtil.databaseType(filedata);
        }

        let keyBoardHeight = this.state.winHeight - this.state.keyBoardHeight - 50;
        if (Platform.OS === 'android') {
            keyBoardHeight = this.state.winHeight - (this.state.keyBoardHeight + 68);
        }
        let isIphoneX = false;
        if (this.state.curOrt == 'LANDSCAPE' && Platform.OS === "ios" && screenH > 800 ){
            isIphoneX = true;
        }
        return (
            <ImageBackground key={'op'} source={require('../img/huanxinIM/home_masking.png')} style={[styles.absolute, {
                width: this.state.winWidth,
                height: this.state.winHeight,
                zIndex: 1
            }]}>
                <StatusBarAndroid isWhite={true}/>
                {
                    this.state.curOrt != 'LANDSCAPE' ?  <StatusBarIos isWhite={true}/> : null
                }
                <View style={[{marginTop: 10, width: this.state.winWidth,marginLeft:isIphoneX ? 20 : 0}]}>
                    <View style={[styles.absolute, {width: this.state.winWidth}]}>
                        <View style={[styles.line, styles.middle, styles.center, {width: this.state.winWidth}]}>
                            {
                                this.state.curOrt == 'LANDSCAPE' ?
                                    <View style={[styles.middle, {
                                        marginLeft: Display.w1(16),
                                        marginRight: Display.w1(20)
                                    }]}>
                                        <TouchableOpacity onPress={press.onPress(this.downOrRightScreen)}
                                                          style={[styles.centerView, {
                                                              width: Display.w1(30),
                                                              height: Display.w1(30)
                                                          }]}>
                                            <View style={[styles.line, styles.centerView]}>
                                                <Image source={require("../img/huanxinIM/WechatIMG167.png")}
                                                       style={{width: Display.w1(16), height: Display.w1(16)}}/>
                                            </View>
                                        </TouchableOpacity>
                                    </View> : null
                            }
                            <LiveNumberView
                                ref={(ref) => {
                                    this.liveNumberView = ref;
                                }}
                                infodata={this.state.infodata}
                                chatroomData={this.state.chatroomData}
                                isFocus={this.state.isFocus}
                                clickEnterTheStore={this.clickEnterTheStore}
                                clickPayAttention={this.clickPayAttention}
                                clickRefresh={this.clickRefresh}
                                numberCount={this.state.numberCount}
                                liveType={'play'}
                            />
                            <View style={styles.flex}/>
                        </View>
                    </View>
                </View>
                {
                    this.state.autoFocusInput ? <TouchableOpacity onPress={press.onPress(this.cancelTheLiveKeyboard)}
                                                                  style={[styles.absolute, {
                                                                      height: keyBoardHeight,
                                                                      width: this.state.winWidth,
                                                                      zIndex: 3
                                                                  }]}>

                    </TouchableOpacity> : null
                }
                {
                    !this.state.autoFocusInput ?
                        <LiveRightSideView
                            ref={ref => (this.liveRightSideView = ref)}
                            winWidth={this.state.winWidth}
                            winHeight={this.state.winHeight}
                            staffApply={this.state.staffApply}
                            staff={this.state.staff}
                            infodata={this.state.infodata}
                            clickMore={this.clickMore}
                            btnShareLiveRoom={this.btnShareLiveRoom}
                            lockToPortrait={()=>{
                                this.setState({curOrt: 'PORTRAIT'}, () => {
                                    Orientation.lockToPortrait();
                                });
                            }}
                            onPressFolder={()=>{
                                this.setState({folderstatus: !this.state.folderstatus})
                            }}
                        /> : null
                }
                <View style={[styles.absolute, {
                    width: this.state.curOrt == 'PORTRAIT' ? this.state.winWidth / 2 + Display.w1(16) * 2 : 0,
                    bottom: Display.w1(screenH > 800 && Platform.OS === 'ios' ? 110 : 100)
                }]}>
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
                                  onTouchBegin={() => {
                                      this.presentState = true;
                                  }} onTouchEnd={() => {
                        this.presentState = false;
                        this.setState({showbottom: false});
                    }}/>
                    {
                        this.state.filestatus ?
                            <View style={{width: Display.w1(210)}}>
                                <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.openDetail)}
                                                  onLongPress={press.onPress(() => {
                                                      this.setState({filestatus: false})
                                                  })}><View style={[styles.line, styles.middle, {
                                    width: Display.w1(169),
                                    height: Display.w1(60),
                                    padding: Display.w1(5),
                                    marginLeft: Display.w1(15),
                                    backgroundColor: "#ffffff",
                                    borderRadius: Display.w1(8)
                                }]}>
                                    <Image
                                        style={{width: Display.w1(48), height: Display.w1(48), resizeMode: 'stretch'}}
                                        source={imageurl}/>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={2} style={[styles.fontDeep12, {
                                        width: Display.w1(96),
                                        marginLeft: Display.w1(8),
                                        lineHeight: Display.w1(18)
                                    }]}>{filetitle}</TextView>
                                </View>
                                </TouchableOpacity>
                                <View style={[styles.absolute, styles.line, {
                                    height: Display.w1(30),
                                    marginLeft: Display.w1(170),
                                    marginTop: Display.w1(-15)
                                }]}>
                                    <TouchableOpacity activeOpacity={1} onPress={press.onPress(() => {
                                        this.setState({filestatus: false})
                                    })}>
                                        <Image style={{
                                            width: Display.w1(30),
                                            height: Display.w1(30),
                                            resizeMode: 'stretch'
                                        }} source={require("../img/icon_close.png")}/>
                                    </TouchableOpacity>
                                </View>
                            </View> : null
                    }
                    {/*商品弹窗*/}
                    {/*{*/}
                    {/*    this.state.merchanStatus ?*/}
                    {/*        <View>*/}
                    {/*            <LiveGoodsView data={this.state.merchanData} selectedOnPress={this.openGoodsDetails}/>*/}
                    {/*            <View style={[styles.absolute, styles.line, {*/}
                    {/*                height: Display.w1(30),*/}
                    {/*                marginLeft: Display.w1(208),*/}
                    {/*                marginTop: Display.w1(-15)*/}
                    {/*            }]}>*/}
                    {/*                <TouchableOpacity activeOpacity={1} onPress={press.onPress(() => {*/}
                    {/*                    this.setState({merchanStatus: false})*/}
                    {/*                })}>*/}
                    {/*                    <Image style={{*/}
                    {/*                        width: Display.w1(30),*/}
                    {/*                        height: Display.w1(30),*/}
                    {/*                        resizeMode: 'stretch'*/}
                    {/*                    }} source={require("../img/icon_close.png")}/>*/}
                    {/*                </TouchableOpacity>*/}
                    {/*            </View>*/}
                    {/*        </View> : null*/}
                    {/*}*/}
                    {
                        this.state.merchanStatus ?
                            <LiveSnapUpProductsView data={this.state.merchanData} selectedOnPress={this.openGoodsDetails} cancelShow={()=>{this.setState({merchanStatus:false});}}/>:null
                    }
                </View>
                <KeyboardAvoidingView behavior={'padding'} style={[styles.absolute, {bottom: 0}]}>
                    {
                        this.state.autoFocusInput ? this.sendLiveBottomView() : null
                    }
                </KeyboardAvoidingView>
                <View style={[styles.absolute, {bottom: 0}]}>
                    {
                        !this.state.autoFocusInput ? this.userBottonView() : null
                    }
                </View>
                {
                    this.state.chatViewShow ?
                        <View style={[styles.absolute, styles.line, {
                            width: this.state.winWidth,
                            height: this.state.winHeight,
                            zIndex: 11
                        }]}>
                            <View style={[{
                                width: this.state.curOrt == 'PORTRAIT' ? this.state.winWidth : this.state.winHeight,
                                height: this.state.winHeight,
                                zIndex: 1
                            }]}>
                                <LiveChatManagementView
                                    ref={(ref) => {
                                        this.liveChatManagement = ref;
                                    }}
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
                                    clickTheGoods={this.clickLivegoods}
                                    chatLoading={this.chatLoading}
                                />
                            </View>
                            {
                                this.state.curOrt != 'PORTRAIT' ?
                                    <TouchableOpacity style={[{
                                        width: this.state.winWidth - this.state.winHeight,
                                        height: this.state.winHeight,
                                        zIndex: 11
                                    }]} onPress={press.onPress(this.cancelImChatView)}>

                                    </TouchableOpacity> : null
                            }
                        </View> : null
                }
                {
                    this.state.goodsViewShow ?
                        <LiveProductsView
                            winWidth={this.state.winWidth}
                            winHeight={this.state.winHeight}
                            curOrt={this.state.curOrt}
                            code={this.state.code}
                            chatroomId={this.state.chatroomData.chatroomId}
                            cancelGoodsView={this.cancelGoodsView}
                            sendOnPress={this.sendOnPress}
                            selectedOnPressCallback={()=>{
                                this.setState({curOrt: 'PORTRAIT'}, () => {
                                    Orientation.lockToPortrait();
                                });
                            }}
                        /> : null
                }
                {
                    this.state.eventType == 0 ? <View style={{
                        backgroundColor: "transparent",
                        position: 'absolute',
                        zIndex: -1,
                        justifyContent: 'center',
                        alignItems: 'center',
                        top: 0, bottom: 0, left: 0, right: 0}}>
                        <Loading key="content_loading"
                                 borderRadius={5}
                                 indicatorColor={'#000000'}
                                 containerBgColor={'#000000'}
                                 loadingHint={this.state.loadingName}
                        />
                    </View> : null
                }
            </ImageBackground>
        );
    }

    render() {
        const { infodata, chatroomData, winWidth, winHeight, relationStoreList, curSelectRelationStore, moveValue, alertData, showAlert } = this.state;

        let chatRoomImage = infodata && infodata.headimg ? infodata.headimg : infodata && infodata.bgUrls && infodata.bgUrls.length > 0 ? infodata.bgUrls[0] : 'https://oss.vicpalm.com/upload/merchant/bgUrl/2019/10/17/19/32/01/433_53gvXr.jpg';
        if (infodata && infodata.headimg && infodata.headimg != null && infodata.headimg != undefined) {
            chatRoomImage = infodata.headimg;
        }
        let merchantHeadimg = chatRoomImage;
        if (chatroomData && chatroomData.bgUrl && chatroomData.bgUrl != '' && chatroomData.bgUrl != null && chatroomData.bgUrl != undefined){
            chatRoomImage = chatroomData.bgUrl;
        }
        let merchantCode = infodata && infodata.code ? infodata.code : -1;
        let merchatnName = infodata && infodata.name ? infodata.name : '企业';
        let enterpriseName = infodata && infodata.name ? infodata.name : '企业';
        if (chatroomData && chatroomData.description && chatroomData.description != '未设置') {
            merchatnName = chatroomData.description;
        }
        let titleString = merchatnName + '的直播间，快来看!';

        var shareChannelCode = null;
        if (relationStoreList && relationStoreList.length > 0 && curSelectRelationStore) {
            shareChannelCode = curSelectRelationStore.code;
        } else {
            shareChannelCode = merchantCode;
        }
        let leftValue = moveValue.interpolate({
            inputRange: [0, 1],
            outputRange: ['0%', '100%']
        })
        let bIsShowRelationStoreList = this.IsShowRelationStoreList()
        let shareLiveRoomItemString = `分享${merchatnName}的直播间` || '分享直播间';
        let clerk_node = '';
        if (this.state.staffApply >= 0) {
            clerk_node = api.d.user.code;
        } else {
            clerk_node = this.storeUserCode;
        }

        return (
            <View ref={(ref) => {
                this.containerRef = ref;
            }} onLayout={this._onMainLayout} style={[styles.containerblack]} {...this._panResponderTwo.panHandlers}>
                <View style={[styles.absolute, {right: 25, zIndex: 20}]}>
                    <StatusBarAndroid isWhite={true}/>
                    <StatusBarIos isWhite={true}/>
                    <View style={[styles.centerView, {height: Display.w1(60)}]}>
                        {
                            this.state.curOrt == 'PORTRAIT' ?
                                <View>
                                    <TouchableOpacity onPress={press.onPress(this.stop)} style={[styles.centerView, {
                                        width: Display.w1(30),
                                        height: Display.w1(30),
                                        borderRadius: Display.w1(15),
                                        backgroundColor: 'rgba(26,26,26,0.44)'
                                    }]}>
                                        <View style={[styles.line, styles.centerView]}>
                                            <Image source={require("../img/huanxinIM/home-close.png")}
                                                   style={{width: Display.w1(16), height: Display.w1(16)}}/>
                                        </View>
                                    </TouchableOpacity>
                                </View> : null
                        }
                    </View>
                </View>
                <View ref={(ref) => {
                    this.liveParentRef = ref;
                }} style={[{width: winWidth, height: winHeight}]}>
                    {
                        this.state.eventType == 4 ?
                            <View style={[{height: '100%', width: '100%'}]}>
                                <Image source={require("../img/huanxinIM/yonghu_bg_END.png")}
                                       style={{width: winWidth, height: winHeight}}/>
                            </View>
                            :
                            <View style={[{height: '100%', width: '100%'}]}>
                                <ImageCache width={winWidth} height={winHeight} source={api.toSource(chatRoomImage)}/>
                                <View style={[styles.absolute, {
                                    height: '100%',
                                    width: '100%',
                                    backgroundColor: '#ffffff',
                                    opacity: 0.6
                                }]}></View>
                                <View style={[styles.absolute, {height: '100%', width: '100%'}]}>
                                    <Image source={require("../img/huanxinIM/home_masking.png")}
                                           style={{width: winWidth, height: winHeight}}/>
                                </View>
                            </View>
                    }
                    <View style={[{height: '100%', width: '100%'}]}>
                        <ImageCache width={winWidth} height={winHeight} source={api.toSource(chatRoomImage)}/>
                        <View style={[styles.absolute, {
                            height: '100%',
                            width: '100%',
                            backgroundColor: '#ffffff',
                            opacity: 0.6
                        }]}></View>
                        <View style={[styles.absolute, {height: '100%', width: '100%'}]}>
                            <Image source={require("../img/huanxinIM/home_masking.png")}
                                   style={{width: winWidth, height: winHeight}}/>
                        </View>
                    </View>
                    {
                        this.state.eventType == 10 || this.state.eventType == 4 ? null :
                            <View ref={(ref) => {
                                this.liveRef = ref;
                            }} style={[styles.absolute,styles.centerView, {width: '100%', height: winHeight}]}>
                                {
                                    this.state.playTypeData && this.state.playTypeData.url ?
                                        <View style={[styles.absolute]}>
                                            <AliyunVideoLive
                                                ref={(ref) => {this.AliyunVideo = ref;}}
                                                source={api.toSource(this.state.playTypeData.url)}
                                                repeat={true}
                                                width={winWidth}
                                                height={winHeight}
                                                showTimeLine={false}
                                                timeLineBottom={Display.w1(30)}
                                                callbackCurrentTime={(currentTime)=>{
                                                    this.playTime = currentTime;
                                                    // console.warn('this.playTime==='+this.playTime)
                                                }}
                                            />
                                        </View> : null

                                }
                                {
                                    this.state.livePalyUrl ?
                                        <ILiveView style={[{width: winWidth, height: winHeight}]}/> : null
                                }
                                {
                                    this.state.curOrt == 'PORTRAIT' ?
                                        <Image source={require("../img/huanxinIM/home_masking.png")}
                                               style={[styles.absolute, {width: winWidth, height: winHeight}]}/>
                                        :
                                        <Image source={require("../img/huanxinIM/mask.png")}
                                               style={[styles.absolute, {width: winWidth, height: winHeight}]}/>
                                }
                            </View>
                    }
                    <View style={[styles.absolute, {
                        marginTop: 90,
                        backgroundColor: "transparent",
                        width: winWidth,
                        height: 150
                    }]}>
                        <View style={{flex: 1}}>
                            <BarrageMoveView ref={(ref) => {
                                this.barrageMove = ref;
                            }} curOrt={this.state.curOrt} numberOfLines={4} speed={1}/>
                        </View>
                    </View>
                </View>
                {
                    !this.state.showEmpty ?
                        <TouchableOpacity onPress={() => {
                            this.setState({showEmpty: true})
                        }} style={[styles.absolute, {
                            flex: 1,
                            flexDirection: 'column',
                            width: winWidth,
                            height: winHeight
                        }]}>

                        </TouchableOpacity> : null
                }
                <Animated.View ref={(ref) => {
                    this.UIRef = ref;
                }} style={[styles.absolute, {
                    marginLeft: leftValue,
                    flex: 1,
                    flexDirection: 'column',
                    width: winWidth,
                }]}>
                    {
                        this.contentOfTheView()
                    }
                    {/*新增的ShareModule无法还原原设计样式*/}
                    {
                        this.state.shareShow && chatroomData && chatroomData.chatroomId && this.state.infodata && chatRoomImage && merchantCode != -1 && bIsShowRelationStoreList && this.state.curOrt == 'PORTRAIT' ?
                            <TouchableOpacity activeOpacity={1} style={[{
                                zIndex: 30,
                                top: Display.w1(50),
                                width: winWidth
                            }, styles.absolute, styles.middle, styles.right]}>
                                {this.getRelationStoreListView({type: 'share'})}
                            </TouchableOpacity>
                            :
                            null
                    }
                    {
                        this.state.shareShow && chatroomData && chatroomData.chatroomId && this.state.infodata && chatRoomImage && merchantCode != -1 ?
                            <TouchableOpacity style={[styles.absolute, styles.middle, styles.right, {
                                height: winHeight,
                                width: winWidth,
                                backgroundColor: "#40404070",
                                zIndex: 20
                            }]} mOpacity={1} onPress={() => {
                                this.setState({shareShow: false})
                            }}>
                                <ShareModule
                                    titleString={titleString}
                                    imgUrl={chatRoomImage ? chatRoomImage : chatRoomImage}
                                    isShow={this.state.shareShow}
                                    type={'pullLive'}
                                    isTouch={true}
                                    data={{
                                        merchantUserId: this.state.infodata.userId,
                                        merchantCode: merchantCode,
                                        channelCode: shareChannelCode,
                                        watchNumber: this.state.numberCount,
                                        liveRoomId: chatroomData.chatroomId,
                                        chatRoomBgUrl: chatRoomImage,
                                        chatRoomName: merchatnName,
                                        enterpriseName: enterpriseName,
                                        merchantHeadimg:merchantHeadimg,
                                        userCode: clerk_node
                                    }}
                                    extraData={{
                                        roomId: chatroomData.chatroomId,
                                        bShowPoster: true,
                                        itemString: shareLiveRoomItemString,
                                        merchantCode: merchantCode,
                                    }}
                                    merchantCode={merchantCode}
                                    bottomArray={['海报', '微信', '朋友圈', '链接']}
                                    isStaff={this.state.staff}
                                    openJumptoShare={this.openJumptoShare}
                                    relationSelectStore={this.state.curSelectRelationStore}
                                    cancle={() => {
                                        this.setState({shareShow: false},()=>{
                                            this.openJumptoShare();
                                        });
                                    }}
                                />
                            </TouchableOpacity> : null
                    }
                    {
                        this.state.eventType == 10 ? <LiveEndView chatroomData={chatroomData} infoData={infodata} winHeight={winHeight} winWidth={winWidth} startLive={this.start} stopLive={this.stop}/> : null
                    }
                    {
                        this.state.longShow ?
                            <TouchableOpacity onPress={press.onPress(this.cancelManagement)}
                                              style={[styles.flex, styles.absolute, styles.centerView, {
                                                  width: screenW,
                                                  height: screenH,
                                                  backgroundColor: 'rgba(33,33,33,0.44)',
                                                  zIndex: 2
                                              }]}>
                                <View style={[styles.absolute, styles.centerView, {width: Display.w1(328)}]}>
                                    <TouchableOpacity onPress={press.onPress(this.setBanned)}
                                                      style={[styles.centerView, {
                                                          width: Display.w1(200),
                                                          height: 40,
                                                          marginTop: 30,
                                                          borderRadius: 4,
                                                          backgroundColor: '#ffffff'
                                                      }]}>
                                        <TextView style={[styles.fontTitle14, {color: '#7dadf1'}]}
                                                  numberOfLines={1}>{'禁言此人'}</TextView>
                                    </TouchableOpacity>
                                </View>
                            </TouchableOpacity> : null
                    }
                    {/*资料库弹窗*/}
                    {
                        this.state.folderstatus ? <TouchableOpacity style={[styles.absolute, {
                            height: constant.WINDOW.height,
                            width: constant.WINDOW.width,
                            backgroundColor: "transparent",
                            zIndex: 15,
                        }]} activeOpacity={1} onPress={() => {
                            if (this.animateView) {
                                this.animateView.destory();
                            }
                        }}>
                            <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                                <AnimatedBottomView callback={() => {
                                    this.setState({folderstatus: false})
                                }} ref={(animateView) => {
                                    this.animateView = animateView;
                                }} timeCount={400}>
                                    <LivePlayfolder userId={chatroomData.owner}
                                                   requstCurOrt={this.requstCurOrt} onMapViewPress={this.onMapViewPress}
                                                   isUserType={false}/>
                                </AnimatedBottomView>
                            </View>
                        </TouchableOpacity> : null
                    }
                    {/*分辨率弹窗*/}
                    {
                        this.state.resolutionStatus ? <TouchableOpacity style={[styles.absolute, {
                            height: this.state.winHeight,
                            width: this.state.winWidth,
                            backgroundColor: "transparent",
                            zIndex: 15,
                        }]} activeOpacity={1} onPress={() => {
                            if (this.resolutionAnimateView) {
                                this.resolutionAnimateView.destory();
                            }
                        }}>
                            <View style={[styles.absolute, {width: this.state.winWidth, bottom: 0}]}>
                                <AnimatedBottomView callback={() => {
                                    this.setState({resolutionStatus: false})
                                }} ref={(animateView) => {
                                    this.resolutionAnimateView = animateView;
                                }} timeCount={400}>
                                    <ResolutionrView winWidth={this.state.winWidth} winHeight={this.state.winHeight}
                                                     curOrt={this.state.curOrt} selectOnPress={this.selectOnPress}
                                                     resolutionType={this.state.resolutionType} pageType={'play'}/>
                                </AnimatedBottomView>
                            </View>
                        </TouchableOpacity> : null
                    }

                </Animated.View>
                {
                    this.state.htmlMapViewstatus && this.state.mapViewData != null ?
                        <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0, zIndex: 20}]}>
                            <AnimatedBottomView timeCount={400}>
                                <HtmlMapView location={this.state.mapViewData} curOrt={this.state.curOrt}
                                             onClose={this.onMapViewClose}/>
                            </AnimatedBottomView>
                        </View> : null
                }
                <View style={[styles.absolute, {bottom: 0}]}>
                    <RedPaperComponent setLoading={(status) => {
                        if (status == 'loading') {
                            this.setState({eventType: 0, loadingName: "提交中.."})
                        } else {
                            this.setState({eventType: 1, loadingName: "加载中.."})
                        }
                    }} merchantUserId={this.state.infodata ? this.state.infodata.userId : null}
                                       relationCode={chatroomData ? chatroomData.id : null}
                                       bankCardCallback={this.bankCardCallback}
                                       ref={(ref) => {
                                           this.redPaper = ref;
                                       }}
                    >
                    </RedPaperComponent>
                </View>
                <View style={[styles.absolute]}>
                    <RedPaperReceivedAnimate width={winWidth} height={winHeight} ref={(ref) => {
                        this.redPaperAnimate = ref;
                    }}/>
                </View>
                {
                    this.state.liveList.length > 1 ?
                        <Animated.View
                            style={[styles.absolute, {
                                transform: [
                                    {translateX: 0},
                                    {translateY: this.state.pan.y}
                                ],
                                opacity: this.state.refreshLive ? 1 : 0,
                                width: winWidth,
                                height: winHeight,
                                zIndex: 30,
                                top: this.state.liveLoding ? -winHeight : -winHeight - 20,
                                backgroundColor: '#191919'
                            }]}
                        >
                            <SlidingAnimatedView winWidth={winWidth} winHeight={winHeight} liveLoding={this.state.liveLoding} pan={this.state.pan} refreshLive={this.state.refreshLive} viewType={'un'}/>
                        </Animated.View> : null

                }
                {
                    this.state.liveList.length > 1 ?
                        <Animated.View
                            style={[styles.absolute, {
                                transform: [
                                    {translateX: 0},
                                    {translateY: this.state.pan.y}
                                ],
                                opacity: this.state.refreshLive ? 1 : 0,
                                width: winWidth,
                                height: winHeight,
                                zIndex: 30,
                                bottom: this.state.liveLoding ? -winHeight : -winHeight - 20,
                                backgroundColor: '#191919'
                            }]}
                        >
                            <SlidingAnimatedView winWidth={winWidth} winHeight={winHeight} liveLoding={this.state.liveLoding} pan={this.state.pan} refreshLive={this.state.refreshLive} viewType={'on'}/>
                        </Animated.View> : null
                }
                {
                    this.state.showMoreView ? <LiveMoreView cancelMore={this.cancelMore} winWidth={this.state.winWidth} winHeight={this.state.winHeight} clickOnPress={this.clickMorePress} typeView={'play'} isPointPlay={this.state.isPointPlay}/> : null
                }
                <AlertLivePrivatePopUp
                    ref={(ref) => {this.alertLivePrivatePopUp = ref;}}
                    determine={(data)=>{
                        this.password = data && data.password && data.password != '' && data.password != undefined ? data.password : null;
                        this.ImChatroomInfoSuccess(null, null, null, data);
                    }}
                    exitLive={()=>{this.exitView();}}
                />
                <AlertPopupBox alertData={alertData} showAlert={showAlert} onPressSure={()=>{
                    this.setState({showAlert:false});
                    this.exitView();
                }} onPressCancel={()=>{
                    this.setState({showAlert:false});
                    this.exitView();
                }}/>
            </View>
        );
    }
}
export default LivePalyRoomView;
