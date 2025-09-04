import {
    Alert, AlertIOS, AppState,
    DeviceEventEmitter, Dimensions, Image,
    NativeEventEmitter, NativeModules, Platform,
    RefreshControl, StatusBar, TouchableOpacity,
    View
} from "react-native";
import React from "react";
import NavView from "../../../core/NavView";
import api from "../../../core/api";
import * as OpenNativeModule from "../../../OpenNativeModule";
import Toast from "react-native-root-toast";
import MessagePushServiceReceive from "../../../noticemessege/MessagePushServiceReceive";
import MainIMMessageMgr from "../../../noticemessege/MainIMMessageMgr";
import FooterView from "../../../component/FooterView";
import styles from "../../../core/styles";
import * as Display from "../../../core/Display";
import press from "../../../core/press";
//import AnalyticsUtil from "../../../AnalyticsUtil";
import IndustryConstant from "../../../industry/IndustryConstant";
import TextView from "../../../component/TextView";
import RedBadge from "../../../component/RedBadge";
import IMSessionItem from "./view/IMSessionItem";
import ScrollView from "../../../component/scrollview";
import TitleBar from "../../../component/TitleBar";
import MultiView from "../../../component/multiview";
import IMCustomerService from "../../component/IMCustomerService";
import storage from "../../../core/storage";
import constant from "../../../core/constant";
import imUtil from "../../util/imUtil";
import IMSessionHeader from "./component/IMSessionHeader";
import NewFlatList from "../../../component/new-FlatList";
import {connect} from "react-redux";
import {imSession} from "../../redux/action/ActionIM";

const MessageModules = NativeModules.CalendarManager;
const calendarManagerEmitter = new NativeEventEmitter(NativeModules.HZPushManager);
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class IMSessionList extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            list:[],
            sessionList:[],
            imageArr:[],
            userIdArr:[],
            kfUserId:0,
            longShow:false,
            isRefreshing:false,
        };

        // 读取缓存
        this.ringLetterLoginSuccess();

        this.imageArr = [];
        this.businessimageArr = [];
        this.conversationId = '';
        this.searchArr = [];
        this.newAddedSessionList = []; // 新增的会话
        this.allConversations = [];
        this.recordSessionList = [];
        this.isRefresh = false;
    }

    componentDidMount() {
        try{
            this.onLoginSuccess = DeviceEventEmitter.addListener('onLoginSuccess',this.onLoginSuccessLoad);
            this.ringLetterLoginSuccessEvent = DeviceEventEmitter.addListener('ringLetterLoginSuccess',this.ringLetterLoginSuccess);
            this.localImageLoadComplete = DeviceEventEmitter.addListener('LocalImageLoadComplete',this.localImageLoadCompletes);
            this.MessageRefresh = DeviceEventEmitter.addListener('MessageCallbackRefresh', this.setSelectDoctor);
            this.emptyImListEvent = DeviceEventEmitter.addListener('emptyImList',this.emptyImList);
            // 解散群聊监听
            this.groupCreatedSuccessfully = DeviceEventEmitter.addListener('GroupCreatedSuccessfully',this.refreshcardInfo);
            this.groupNameChange = DeviceEventEmitter.addListener('groupNameChange',this.groupNameChangeRefresh);

            if(calendarManagerEmitter){
                this.NetworkMonitoring = calendarManagerEmitter.addListener('NetworkMonitoring',this.NetworkMonitoringListening);
                this.receiveMessage = calendarManagerEmitter.addListener('backgroundReceiveMessage',this.receiveMessageContent);
            }

            this.sessionload('no');
            api.load('MerchantClertInvateBtnY');

            //监听状态栏颜色
            if(Platform.OS === 'android'){
                this._navListener = this.props.navigation.addListener("didFocus", () => {
                    StatusBar.setBarStyle("dark-content"); //状态栏文字颜色
                });
            }

            this.initSortData();
        }catch (e) {

        }
    }

    componentWillUnmount(){
        try{
            this.onLoginSuccess && this.onLoginSuccess.remove();
            this.localImageLoadComplete && this.localImageLoadComplete.remove();
            this.receiveMessage && this.receiveMessage.remove();
            this.NetworkMonitoring && this.NetworkMonitoring.remove();
            this.MessageRefresh && this.MessageRefresh.remove();
            this.emptyImListEvent && this.emptyImListEvent.remove();
            this.ringLetterLoginSuccessEvent && this.ringLetterLoginSuccessEvent.remove();
            this.timer && clearTimeout(this.timer);

            this.pushMsgPermissonUnread && this.pushMsgPermissonUnread.remove();
            this.pushMsgSystemUnread && this.pushMsgSystemUnread.remove();
            this.msgCollectUnread && this.msgCollectUnread.remove();
            this.groupCreatedSuccessfully && this.groupCreatedSuccessfully.remove();
            this.groupNameChange && this.groupNameChange.remove();
            AppState.removeEventListener('change', this._handleAppStateChange);

            if(Platform.OS === 'android'){
                this._navListener && this._navListener.remove();
            }
        }catch (e) {

        }
    }


    receiveMessageContent = (e) => {
        this.timer && clearTimeout(this.timer);
        this.timer = setTimeout(()=>{
            this.loadSessionList();
            this.timer && clearTimeout(this.timer);
        },1500);
    }

    // 环信网络监听状态
    NetworkMonitoringListening  = (data) => {
        if (data) {
            let networkStatus = parseInt(data);
            if (networkStatus != 0) {
                this.networkStatus = 1;
            }else {
                this.networkStatus = 0;
            }
        }
    }

    onLoginSuccessLoad =()=>{
        const { dispatch } = this.props;
        // dispatch(imSession([]))
        MainIMMessageMgr.setIMMessageCount(0);
    }

    ringLetterLoginSuccess =()=>{

        const { ImSessionReducer, dispatch } = this.props;
        if (ImSessionReducer && ImSessionReducer.length > 0) {
            this.imSessionList(ImSessionReducer);
        } else {
            if (api.d.user && api.d.user.id) {
                let domain = constant.DOMAIN;
                storage.getItem(
                    "sessionDataList" + domain + api.d.user.id,
                    (error, str) => {
                        let data = null;
                        try {
                            if (str) {
                                data = JSON.parse(str);
                            }
                        } catch (e) {
                        }
                        this.imSessionList(data);
                    }
                );
            }
        }
        this.loadSessionList();
    }

    LoadLocalImage =(imageList)=>{
        this.imageArr = imageList;
    }

    LoadLocalBusinessManager =(imageList)=>{
        this.businessimageArr = imageList;
    }

    HuanXinImUserGetCSIDSuccess  = (status, resultCode, message, data)=>{
        if(data){
            this.setState({kfUserId:data.newId},()=>{
                if(data.newId && data.oldId){
                    if (data.newId != data.oldId) {
                        this.deleteTheSession(data.oldId+"");
                    }
                }
            });
        }
        this.loadSessionList();
    }

    HuanXinImUserGetCSIDError  = (status, resultCode, message, data)=>{
        this.loadSessionList();
        //console.warn(message,data);
    }

    loadSessionList = () => {
        try {
            MainIMMessageMgr.setIMMessageCount(0);
            if(Platform.OS === "ios"){
                MessageModules.getAllConversations()
                    .then(events =>{
                        this.getAllConversations(events);
                    }).catch(error=>{
                        this.messageErrorCallback(parseInt(error.code));
                });
            }else{
                OpenNativeModule.imGetAllConversations(events =>{
                    this.getAllConversations(events);
                },error=>{
                    this.messageErrorCallback(parseInt(error));
                });
            }
        }catch (e) {

        }
    }

    getAllConversations = (events) => {
        const { dispatch, ImSessionReducer } = this.props;
        if (events && events.length > 0) {
            this.allConversations = [];
            if (events.length <= 1 && ImSessionReducer.length > 1){
                dispatch(imSession(ImSessionReducer));
            } else {
                this.allConversations = events;
                this.messageProcessing(events);
            }
        }else {
            if (ImSessionReducer && ImSessionReducer.length > 0) {
                dispatch(imSession(ImSessionReducer))
            }
        }
    }

    messageErrorCallback = (code) => {
        Toast.show('获取数据失败，错误码==='+code, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        const { dispatch, ImSessionReducer } = this.props;
        if (ImSessionReducer && ImSessionReducer.length > 0) {
            dispatch(imSession(ImSessionReducer))
        }
        if (code == 201 || code == 300 ){
            // Toast.show('正在为您重新连接', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            // 重新登陆
            imUtil.huanxinlogin((callbackData)=>{
                if (callbackData != '"failure"') {
                    this.loadSessionList();
                }
            });
        }else if (code == 500) {
            // if (sessionList.length <= 1){
            //     dispatch(imSession([]))
            //     this.saveDataSource([]);
            //     MainIMMessageMgr.setIMMessageCount(0);
            // }
        }
    }

    // 计算未读消息数
    numberUnreadMessages = (hxSessionList) => {
        let unreadCount = 0;
        for (let i = 0; i < hxSessionList.length; i++)  {
            let data = hxSessionList[i];
            let count = parseInt(data.count);
            unreadCount += count;
        }
        MainIMMessageMgr.setIMMessageCount(unreadCount);
        // console.warn('unreadCount==='+unreadCount);
    }

    messageProcessing = (hxSessionList) => {
        const { ImSessionReducer } = this.props;
        let sessionListCount = 0;
        if(ImSessionReducer && ImSessionReducer.length > 0){
            sessionListCount = ImSessionReducer.length;
            // 判断是否有客服
            ImSessionReducer.map((item)=>{
                /// 是否是客服
                if (item.isCustomer) {
                    sessionListCount = sessionListCount - 1;
                }
            })

            if (hxSessionList && hxSessionList.length > 0) {
                // 重新计算未读消息数
                this.numberUnreadMessages(hxSessionList);
                // 是否是刷新
                if (this.isRefresh) {
                    this.requestMergeArrays(hxSessionList)
                } else {
                    // 整理数据
                    if (hxSessionList.length == sessionListCount) {
                        // console.warn('=====')
                        if (ImSessionReducer.length > 0){
                            this.sortingData(hxSessionList,ImSessionReducer);
                        }else {
                            this.requestMergeArrays(hxSessionList)
                        }

                    }else if (hxSessionList && hxSessionList.length > sessionListCount) {
                        if (ImSessionReducer.length > 0){
                            let newSessionArr = [];
                            let sessionUserIdArr = [];
                            for (let i = 0; i < hxSessionList.length; i++)  {
                                let eventData = hxSessionList[i];
                                let isContains = false;
                                for (let j = 0; j < ImSessionReducer.length; j++)  {
                                    let sessionData = ImSessionReducer[j];
                                    if (eventData.userId == sessionData.userId){
                                        isContains = true;
                                        break;
                                    }
                                }
                                if (!isContains) {
                                    newSessionArr.push(eventData);
                                    sessionUserIdArr.push(eventData.userId);
                                }
                            }
                            if(newSessionArr.length > 0){
                                this.requestMergeArrays(newSessionArr);
                            }else {
                                this.requestMergeArrays(hxSessionList)
                            }
                            // console.warn(newSessionArr)
                        }else {
                            // console.warn('xiaoyu111')
                            this.requestMergeArrays(hxSessionList)
                        }
                    }else {
                        // console.warn('xiaoyu222')
                        this.requestMergeArrays(hxSessionList)
                    }
                }

            }else {

            }
        }else {
            this.requestMergeArrays(hxSessionList)
        }
        this.isRefresh = false;
    }

    requestMergeArrays = (hxSessionList) => {
        this.newAddedSessionList = hxSessionList;
        if (hxSessionList && hxSessionList.length > 0){
            let jsonArr = [];
            for (let i = 0; i < hxSessionList.length; i++)  {
                let data = hxSessionList[i];
                let parameter = {};
                parameter.id = data.userId;
                let converType = parseInt(data.type);
                if (converType == -1){
                    continue;
                }
                if (converType == 0){
                    parameter.type = 0;
                } else if (converType == 1){
                    parameter.type = 1;
                }
                jsonArr.push(parameter);
            }
            if (jsonArr.length > 0){
                let jsonStr = JSON.stringify(jsonArr);
                api.HuanXinImMsgChatlist(jsonStr, this.sessionListSuccess, this.sessionListError);
            }else {

            }
        }else {

        }
    }

    sessionListSuccess = (status, resultCode, message, data) => {
        if (data && data.length > 0) {
            let sessionArr = [];
            for(let i = 0; i<data.length;i++){
                let sessionData = data[i];
                if (sessionData != null && sessionData != undefined && sessionData.id == null) {
                    if (sessionData.groupId) {
                        sessionData['userId'] = sessionData.groupId;
                        sessionData['nickname'] = sessionData.name;
                    }
                    sessionArr.push(sessionData)
                }else {
                    if(Platform.OS === "ios"){
                        MessageModules.DeleteTheSession(sessionData.id+"").then(events =>{}).catch(error=>{});
                    }else{
                        OpenNativeModule.imDeleteConversation(sessionData.id+"",events=>{},err=>{})
                    }
                }
            }
            if (sessionArr.length > 0) {
                this.mergeData(this.newAddedSessionList,sessionArr);
            }else {
            }
        }else {
        }
    }

    sessionListError  = (status, resultCode, message, data) => {
        // Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    // 整合数据
    mergeData = (hxSessionList,newSessionInfoList) => {
        const { ImSessionReducer } = this.props;
        let sessionList = [];
        if (ImSessionReducer && ImSessionReducer.length > 0) {
            sessionList = ImSessionReducer;
        }
        let newArr = imUtil.messageTomergeList(hxSessionList,newSessionInfoList,sessionList);
        this.searchArr = newArr;
        this.sortingData(this.allConversations,newArr);
    }

    // 重新排序
    sortingData = (hxSessionList,cuSessionList) => {
        const { dispatch } = this.props;
        let arr = imUtil.messageOrderingList(hxSessionList,cuSessionList,this.state.kfUserId);
        this.isCustomer = this.haveCustomerService(arr);
        if (this.isCustomer) {
            let paramet = {}
            paramet.headimg = 'https://oss.vicpalm.com/upload/merchant/bgUrl/2021/06/08/17/17/48/4173_xtPlv5.jpg';
            paramet.nickname = '掌创客服';
            paramet.userId = this.state.kfUserId + '';
            paramet.text = '有问题可以咨询我哦！';
            paramet.isCustomer = true;
            paramet.type = 0;
            arr.unshift(paramet);
        }
        this.recordSessionList = arr;
        this.saveDataSource(arr);
        dispatch(imSession(arr))
    }

    //保存数据
    saveDataSource = (arr) => {
        if (api.d.user && api.d.user.id) {
            let domain = constant.DOMAIN;
            storage.setItem(
                "sessionDataList"+domain+api.d.user.id,
                JSON.stringify(arr),
                (error) => {
                }
            );
        }
    }

    huanxinloginError = (status, resultCode, message, data) => {
        let domain = constant.DOMAIN;
        if(domain == 'test.vicpalm.com' && message && message == 'user.auth.error'){
            Toast.show('测试服IM账号已达上限，无法使用', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        }else {
            Toast.show('重新连接失败，请稍后刷新重试', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        }
    }

    // 修改群昵称后
    groupNameChangeRefresh =(data)=>{
        const { dispatch } = this.props;
        if (this.recordSessionList.length > 0) {
            let listArr = [];
            this.recordSessionList.map((item)=>{
                if (item && item.groupId && data && data.groupId && item.groupId == data.groupId) {
                    if (data.name) {
                        item.name = data.name;
                    }
                    if (data.headimg) {
                        item.headimg = data.headimg;
                    }
                }
                listArr.push(item)
            });
            this.recordSessionList = listArr;
            dispatch(imSession(listArr))
            this.saveDataSource(listArr);
        }
    }

    localImageLoadCompletes =()=>{
        imUtil.loadLocalImage(this.LoadLocalImage);
    }

    clickCancel = () => {
        this.setState({longShow:false});
    }

    sessionload = (refresh) => {
        imUtil.loadLocalImage(this.LoadLocalImage);
        imUtil.loadLocalBusinessManager(this.LoadLocalBusinessManager);
        if (MessagePushServiceReceive) {
            MessagePushServiceReceive.messageReq();
        }
        api.HuanXinImUserGetCSID(this.HuanXinImUserGetCSIDSuccess, this.HuanXinImUserGetCSIDError);
    }

    refreshcardInfo = () => {
        this.sessionload();
    }

    //下拉刷新
    _onRefresh = () =>{
        this.isRefresh = true;
        this.sessionload();
    }

    deleteChat = () => {
        this.btnDel();
    }

    btnDel = () =>{
        if (Platform.OS === 'ios'){
            AlertIOS.alert('提示', '删除后，将清空该聊天的消息记录', [
                {
                    text: '取消',
                    textColor:'#d1d1d1',
                },
                {
                    text: '删除',
                    textColor:'#ff0000',
                    onPress:this.del
                },
            ])
        }else{
            Alert.alert('提示','删除后，将清空该聊天的消息记录',
                [
                    {
                        text:"取消",
                        textColor:'#d1d1d1',
                    },
                    {
                        text:"删除",
                        textColor:'#ff0000',
                        onPress:this.del
                    },
                ]
            );
        }
    }

    del = () => {
        this.deleteTheSession(this.conversationId);
    }

    deleteTheSession = (conversationId) => {
        if(Platform.OS === "ios"){
            MessageModules.DeleteTheSession(conversationId)
                .then(events =>{
                    if (events == 'successful') {
                        if (api.d.user && api.d.user.id) {
                            api.save('saveMessageHistory' + conversationId + api.d.user.id, [], (error) => {});
                        }
                        this.deleteTheCallback();
                    }
                }).catch(error=>{

                });
        }else{
            OpenNativeModule.imDeleteConversation(conversationId,events=>{
                if (events == 'successful') {
                    if (api.d.user && api.d.user.id) {
                        api.save('saveMessageHistory' + conversationId + api.d.user.id, [], (error) => {});
                    }
                    this.deleteTheCallback();
                }
            },err=>{
                if (err == 'fail') {
                }
            })
        }
    }

    deleteTheCallback =()=> {
        const { dispatch, ImSessionReducer } = this.props;
        let sessionList = [];
        if (ImSessionReducer && ImSessionReducer.length > 0) {
            sessionList = ImSessionReducer;
        }
        for (let i = 0; i < sessionList.length; i++)  {
            let sessionData = sessionList[i];
            if (sessionData.userId == this.conversationId){
                sessionList.splice(i,1);
            }
        }
        this.saveDataSource(sessionList);
        dispatch(imSession(sessionList))
        this.setState({longShow:false});
        this.loadSessionList();
    }

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    // 回调刷新
    setSelectDoctor = (data) => {
        if (data && data.type && data.type == 'modifyGroupName') {
            this.groupNameChangeRefresh(data);
        } else {
            this.loadSessionList();
        }
    }

    KFImUserInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.openView('IMSingleChatPage', {data:data,selectDoctorCallBack:((data)=>{
                    this.setSelectDoctor(data)
                }),kfName:IndustryConstant.Customer_NAME});
        }
    }


    HuanXinImUserInfoError  = (status, resultCode, message, data) => {
        // Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    ClickOnIheService  = () => {
        api.HuanXinImUserInfo(this.state.kfUserId, this.KFImUserInfoSuccess, this.HuanXinImUserInfoError);
    }

    // 长按触发
    longPress = (data) => {
        this.conversationId = data.userId;
        this.setState({longShow:true});
    }

    inGroupCallBack = (data) => {
        if (data && data.groupId){
            if(Platform.OS === "ios"){
                MessageModules.DeleteTheSession(data.groupId)
                    .then(events =>{
                        if (events == 'successful') {
                            this.loadSessionList();
                        }
                    }).catch(error=>{
                });
            }else{
                OpenNativeModule.imDeleteConversation(data.groupId,events=>{
                    if (events == 'successful') {
                        this.loadSessionList();
                    }
                },err=>{
                    if (err == 'fail') {
                    }
                })
            }
        }
    }

    haveCustomerService = (sessionList) => {
        let thereAre = true;
        for (let i = 0; i < sessionList.length; i++)  {
            // console.warn('userId==='+sessionList[i].userId,'kfUserId==='+this.state.kfUserId)
            if (sessionList[i].userId && this.state.kfUserId == sessionList[i].userId) {
                thereAre = false;
            }
        }
        return thereAre;
    }

    imSessionList = (list) => {
        const { dispatch } = this.props;
        if (list && list.length > 0){
            dispatch(imSession(list));
        }else {
            this.loadSessionList();
        }
    }

    emptyImList = () => {
        const { dispatch } = this.props;
        dispatch(imSession([]))
    }

    getSessionList = (sessionList) => {

        let kfView =
            <View key={'kf'}>
                <IMCustomerService ClickOnIheService={this.ClickOnIheService}/>
            </View>

        let fileArr = [];
        if (sessionList.length == 0){
            fileArr.push(kfView);
        }else if (sessionList.length > 0){
            // if (this.isCustomer) {
            //    fileArr.push(kfView);
            // }
        }

        if (sessionList.length > 0){
            for (let i = 0; i < sessionList.length; i++)  {
                let data = sessionList[i];
                fileArr.push(
                    <IMSessionItem
                        key={'userId' + data.userId}
                        data={data}
                        refreshTheList={this.setSelectDoctor}
                        kfUserId={this.state.kfUserId}
                        longPress={data.userId != this.state.kfUserId ? this.longPress : null}
                        imageArr={this.imageArr}
                        businessimageArr={this.businessimageArr}
                        inGroupCallBack={this.inGroupCallBack}
                    />
                );
            }
        }

        fileArr.push(<View key={'f'} style={[{height:15,width:screenW,backgroundColor:'#ffffff'}]}></View>);

        return (
            <View style={styles.container}>
                {
                    fileArr
                }
            </View>
        );
    }

    sessionListView = () => {
        const { ImSessionReducer, dispatch } = this.props;
        return(
            <View style={[styles.container,{width:'100%',height:'100%',backgroundColor:'#fff'}]}>
                <ScrollView style={[styles.container,{backgroundColor:'#ffffff'}]}
                            refreshControl={
                                <RefreshControl
                                    title={'下拉刷新'}
                                    refreshing={this.state.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                >
                    <IMSessionHeader
                        systemCount={this.state.systemCount}
                        radarCount={this.state.radarCount}
                    />
                    {
                        this.getSessionList(ImSessionReducer)
                    }
                    <View style={[{width:screenW,height:Display.w1(60)}]}/>
                </ScrollView>
                {
                    this.state.longShow ? <View style={[styles.flex,styles.absolute,styles.centerView,{width:screenW,height:screenH}]}>
                        <TouchableOpacity onPress={press.onPress(this.clickCancel)} style={[styles.absolute,styles.centerView,{width:screenW,height:screenH,backgroundColor:'#000000',opacity:0.6}]}>
                        </TouchableOpacity>
                        <View style={[styles.absolute,styles.centerView,{width:Display.w1(328),backgroundColor:'#ffffff'}]}>
                            <TouchableOpacity onPress={press.onPress(this.deleteChat)} style={[styles.centerView,{width:Display.w1(328),height:Display.w1(132) / 3}]}>
                                <TextView style={[styles.fontTitle14,{color:'#323232'}]} numberOfLines={1}>{'删除聊天'}</TextView>
                            </TouchableOpacity>
                        </View>
                    </View> : null
                }
            </View>

        );
    }

    search = (txt) =>{
        if (txt && txt != null && txt != ''){
            let searchArr = [];
            for (let i = 0;i<this.searchArr.length;i++) {
                let groupData = this.searchArr[i];
                let sessionName = groupData.merchantName ? groupData.merchantName : groupData.nickname ? groupData.nickname : '';
                if (sessionName && groupData != ''){
                    if (sessionName.indexOf(txt) != -1){
                        searchArr.push(groupData);
                    }
                }
            }
            this.setState({list:searchArr});
        } else {
            this.loadSessionList();
        }
    }

    searchView = () => {
        const { dispatch, ImSessionReducer } = this.props;
        let sessionList = [];
        if (ImSessionReducer && ImSessionReducer.length > 0) {
            sessionList = ImSessionReducer;
        }
        return (
            <View style={[styles.middle, styles.line, {
                borderRadius: 30,
                height: Display.w1(32),
                width: Display.w1(259),
                marginLeft:Display.w1(10),
                backgroundColor:'#f4f4f4'
            }]}>
                <TouchableOpacity
                    style={[styles.middle, styles.line, {
                        borderRadius: 30,
                        height: Display.w1(32),
                        width: Display.w1(205),
                        backgroundColor:'#f4f4f4'
                    }]}
                    onPress={() => {
                        this.openView('SessionSearchView', {
                            CallBack:((text)=>{
                                this.search(text)
                            }),
                            sessionList:sessionList});
                    }}
                >
                    <Image source={require('../../../img/search.png')}
                           style={[{ width: 19, height: 19, tintColor: '#858c96', marginLeft: Display.w1(16) }]} />
                    <TextView style={[{fontSize:13,color:'#858c96',marginLeft: Display.w1(6) }]}>请输入会话名称</TextView>
                </TouchableOpacity>
                {/*<TouchableOpacity style={[styles.centerView,{width: Display.w1(54), height: Display.w1(32)}]} activeOpacity={0.6}*/}
                {/*                  onPress={press.onPress(() => {*/}
                {/*                      this.openView("Scan", {inputType: 1});*/}
                {/*                      //操作埋点*/}
                {/*                      //AnalyticsUtil.eventCount('im_scan');*/}
                {/*                  })}*/}
                {/*>*/}
                {/*    <Image source={require('../../../img/scan.png')} style={[{width:22,height:22, tintColor:'#707070'}]}/>*/}
                {/*</TouchableOpacity>*/}
            </View>
        )
    }

    rightView = () => {
        return(
            <View style={[styles.middle,styles.line]}>
                {/*<TouchableOpacity style={[styles.centerView, {marginRight: Display.w1(14)}]} activeOpacity={0.6}*/}
                {/*                  onPress={press.onPress(() => {*/}
                {/*                      this.openView("IMForwardingGroupList");// IMForwardingGroupList IMCreateGroup*/}
                {/*                      //操作埋点*/}
                {/*                      //AnalyticsUtil.eventCount('im_create');*/}
                {/*                  })}*/}
                {/*>*/}
                {/*    <Image source={require('../../../img/scan.png')} style={[{marginRight:5,width:18,height:18, tintColor:'#323232'}]}/>*/}
                {/*</TouchableOpacity>*/}
                <TouchableOpacity style={[styles.centerView,{width: Display.w1(54), height: Display.w1(32)}]} activeOpacity={0.6}
                                  onPress={press.onPress(() => {
                                      this.openView("Scan", {inputType: 1});
                                      //操作埋点
                                      //AnalyticsUtil.eventCount('im_scan');
                                  })}
                >
                    <Image source={require('../../../img/mainhome/icon_scan.png')} style={{width: Display.w1(20), height: Display.w1(20)}}/>
                </TouchableOpacity>
            </View>
        );
    }

    renderContentView = () => {

        let leftView = <View style={[styles.centerView,{marginLeft: Display.w1(15)}]}>
            <TextView style={[{fontSize:20,color:'#27292B',fontWeight:'700'}]}>消息</TextView>
        </View>

        return (
            <React.Fragment>
                <TitleBar leftView={leftView} titleView={this.searchView()} rightView={this.rightView()}/>
                {this.sessionListView()}
            </React.Fragment>
        );
    };

    render() {
        return (
            <MultiView status={this.state.status} emptyImgSource={require("../../../img/empty/fensiEmpty.png")}  renderContentView={this.renderContentView} />
        );
    }
}
const mapStateToProps = (state) => {
    const { ImSessionReducer, ImSessionCache } = state
    return {
        ImSessionReducer:ImSessionReducer,
        ImSessionCache:ImSessionCache
    }
}
export default connect(mapStateToProps)(IMSessionList);
