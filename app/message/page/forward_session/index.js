import NavView
    from "../../../core/NavView";
import {
    Alert,
    AlertIOS,
    AppState,
    DeviceEventEmitter,
    Dimensions,
    Image,
    NativeEventEmitter,
    NativeModules,
    Platform,
    RefreshControl,
    StatusBar,
    TouchableOpacity,
    View
} from "react-native";
import api from "../../../core/api";
import MainIMMessageMgr from "../../../noticemessege/MainIMMessageMgr";
import constant from "../../../core/constant";
import storage from "../../../core/storage";
import * as OpenNativeModule from "../../../OpenNativeModule";
import {imSession} from "../../redux/action/ActionIM";
import Toast from "react-native-root-toast";
import imUtil from "../../util/imUtil";
import MessagePushServiceReceive from "../../../noticemessege/MessagePushServiceReceive";
import FooterView from "../../../component/FooterView";
import IndustryConstant from "../../../industry/IndustryConstant";
import IMCustomerService from "../../component/IMCustomerService";
import IMSessionItem from "../sessionlist/view/IMSessionItem";
import styles from "../../../core/styles";
import ScrollView from "../../../component/scrollview";
import IMSessionHeader from "../sessionlist/component/IMSessionHeader";
import * as Display from "../../../core/Display";
import press from "../../../core/press";
import TextView from "../../../component/TextView";
import React from "react";
import TitleBar from "../../../component/TitleBar";
import MultiView from "../../../component/multiview";
import {connect} from "react-redux";
import ForwardSessionItem from "./view/ForwardSessionItem";
import util from "../../../core/util";
import ForwardShowView from "../forwarding/component/ForwardShowView";
import PopupWindow from "../../../component/PopupWindow";
import imTextUtil from "../../util/imTextUtil";
import Loading
    from "../../../component/multiview/Loading";

const MessageModules = NativeModules.CalendarManager;
const calendarManagerEmitter = new NativeEventEmitter(NativeModules.HZPushManager);
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
class IMForwardSessionPage extends NavView {

    constructor(props) {
        super(props);

        this.sessionInfo = null;
        this.currentSessionId = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.sessionInfo)
        {
            this.sessionInfo = this.props.navigation.state.params.sessionInfo;
            this.currentSessionId = this.sessionInfo.userId ? this.sessionInfo.userId : this.sessionInfo.groupId ? this.sessionInfo.groupId : null;
        }

        this.messageData = null;
        let popupData = {};
        if (this.props.navigation.state.params && this.props.navigation.state.params.messageData)
        {
            this.messageData = this.props.navigation.state.params.messageData;
            popupData = imTextUtil.forwardingContent(this.messageData);
        }
        this.ownGroupMessagesCallback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.ownGroupMessagesCallback)
        {
            this.ownGroupMessagesCallback = this.props.navigation.state.params.ownGroupMessagesCallback;
        }

        this.state = {
            status:'content',
            list:[],
            sessionList:[],
            imageArr:[],
            userIdArr:[],
            kfUserId:0,
            longShow:false,
            editor: false,
            editorText: '多选',
            editorColor: '#ffffff',
            popupData: popupData,
            isRefreshing:false,
            downLoading:false,
            selectEditMap: [],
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

        this.count = 0;
        this.currentIndex = -1;
        this.cuType = 'all';
        this.slectedCount = 0;
        this.sendType = true;
    }

    componentDidMount() {
        try{
            // this.onLoginSuccess = DeviceEventEmitter.addListener('onLoginSuccess',this.onLoginSuccessLoad);
            // this.ringLetterLoginSuccessEvent = DeviceEventEmitter.addListener('ringLetterLoginSuccess',this.ringLetterLoginSuccess);
            // this.localImageLoadComplete = DeviceEventEmitter.addListener('LocalImageLoadComplete',this.localImageLoadCompletes);
            // this.MessageRefresh = DeviceEventEmitter.addListener('MessageCallbackRefresh', this.setSelectDoctor);
            // this.emptyImListEvent = DeviceEventEmitter.addListener('emptyImList',this.emptyImList);
            // // 解散群聊监听
            // this.groupCreatedSuccessfully = DeviceEventEmitter.addListener('GroupCreatedSuccessfully',this.refreshcardInfo);
            // this.groupNameChange = DeviceEventEmitter.addListener('groupNameChange',this.groupNameChangeRefresh);
            //
            // if(calendarManagerEmitter){
            //     this.NetworkMonitoring = calendarManagerEmitter.addListener('NetworkMonitoring',this.NetworkMonitoringListening);
            //     this.receiveMessage = calendarManagerEmitter.addListener('backgroundReceiveMessage',this.receiveMessageContent);
            // }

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
            // this.onLoginSuccess && this.onLoginSuccess.remove();
            // this.localImageLoadComplete && this.localImageLoadComplete.remove();
            // this.receiveMessage && this.receiveMessage.remove();
            // this.NetworkMonitoring && this.NetworkMonitoring.remove();
            // this.MessageRefresh && this.MessageRefresh.remove();
            // this.emptyImListEvent && this.emptyImListEvent.remove();
            // this.ringLetterLoginSuccessEvent && this.ringLetterLoginSuccessEvent.remove();
            // this.timer && clearTimeout(this.timer);
            //
            // this.pushMsgPermissonUnread && this.pushMsgPermissonUnread.remove();
            // this.pushMsgSystemUnread && this.pushMsgSystemUnread.remove();
            // this.msgCollectUnread && this.msgCollectUnread.remove();
            // this.groupCreatedSuccessfully && this.groupCreatedSuccessfully.remove();
            // this.groupNameChange && this.groupNameChange.remove();
            this.timer && clearInterval(this.timer);
            AppState.removeEventListener('change', this._handleAppStateChange);

            if(Platform.OS === 'android'){
                this._navListener && this._navListener.remove();
            }
        }catch (e) {

        }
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
        let sessionList = [];
        if (ImSessionReducer && ImSessionReducer.length > 0) {
            sessionList = ImSessionReducer;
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
                // this.numberUnreadMessages(hxSessionList);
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
        this.selectEditFor(arr);
        dispatch(imSession(arr))
    }

    //保存数据
    saveDataSource = (arr) => {
        // if (api.d.user && api.d.user.id) {
        //     let domain = constant.DOMAIN;
        //     storage.setItem(
        //         "sessionDataList"+domain+api.d.user.id,
        //         JSON.stringify(arr),
        //         (error) => {
        //         }
        //     );
        // }
    }

    selectEditFor = (list) => {
        if (list && list.length > 0) {
            let selectEditMap = [];
            list.map((item,index)=>{
                let sessionId = item.userId ? item.userId : item.groupId ? item.groupId : '';
                selectEditMap[sessionId] = false;
            });
            this.setState({selectEditMap: selectEditMap});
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
                let slected = false;
                let data = sessionList[i];
                let sessionId = data.userId ? data.userId : data.groupId ? data.groupId : '';
                if (sessionId != '') {
                    slected = this.state.selectEditMap[sessionId];
                }
                fileArr.push(
                    <ForwardSessionItem
                        key={'userId' + data.userId}
                        data={data}
                        editor={this.state.editor}
                        refreshTheList={this.setSelectDoctor}
                        kfUserId={this.state.kfUserId}
                        longPress={data.userId != this.state.kfUserId ? this.longPress : null}
                        imageArr={this.imageArr}
                        selected={slected}
                        onPress={this.selectedGroup}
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
                    <TouchableOpacity key={'l'} onPress={()=>{
                        // IMForwardingGroupList IMForwardSessionPage
                        DeviceEventEmitter.emit('NavView',{
                            func:'navigate',
                            name:'IMForwardingGroupList',
                            options:{
                                messageData:this.messageData,
                                groupData:this.sessionInfo,
                                ownGroupMessagesCallback:this.ownGroupMessagesCallback
                            }});
                    }}>
                        <View style={[styles.line,styles.middle,{width:'100%',height:Display.w1(80),paddingLeft:Display.w1(16),paddingRight:Display.w1(16)}]}>
                            <Image style={{width:Display.w1(40),height:Display.w1(40), marginLeft: Display.w1(16)}} source={require("../../image/session_chatIcon.png")}></Image>
                            <View style={[styles.center, {width:Display.w1(160),height:Display.w1(20), marginLeft: Display.w1(14)}]}>
                                <TextView style={[{fontSize:16,color:'#27292B',fontWeight:'700'}]} numberOfLines={1}>群组</TextView>
                            </View>
                        </View>
                        {/*<View style={[{height:1,width:screenW,opacity:0.5,backgroundColor:'#EEEEEE',marginLeft:Display.w1(80)}]}></View>*/}
                    </TouchableOpacity>
                    <View style={{width:"100%",height:Display.w1(10),backgroundColor:'#f4f4f4'}}></View>
                    {
                        this.getSessionList(ImSessionReducer)
                    }
                    <View style={[{width:screenW,height:Display.w1(60)}]}/>
                </ScrollView>
                <PopupWindow visible={this.state.showPopup}
                             mOpacity={1}
                             backgroundColor={"rgba(43,43,43,0.88)"}
                             onClose={()=>{
                                 if (this.state.keyBoardHeight > 0){
                                     dismissKeyboard();
                                 } else {
                                     //this.setState({showView: false})
                                 }
                             }}>
                    <ForwardShowView sessionList={this.state.sessionList} popupData={this.state.popupData} cancelShow={()=>{this.setState({showPopup: false})}} clickOnSend={this.sureSend}/>
                </PopupWindow>
            </View>

        );
    }

    // 选中
    selectedGroup=(data)=> {
        if (this.state.editor){
            let sessionId = data.userId ? data.userId : data.groupId ? data.groupId : '';
            if (sessionId != '') {
                if (this.slectedCount >= 9 && this.state.selectEditMap[sessionId] == false) {
                    Toast.show('最多只能选择9个会话', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
                if (this.state.selectEditMap[sessionId] !== undefined) {
                    this.state.selectEditMap[sessionId] = !this.state.selectEditMap[sessionId];
                    if (this.state.selectEditMap[sessionId]) {
                        this.slectedCount = this.slectedCount + 1;
                    } else {
                        this.slectedCount = this.slectedCount - 1;
                    }
                    this.setState({refresh:true});
                }
            }

        } else {
            let sessionArr = [data];
            this.setState({sessionList: sessionArr, showPopup: true})
        }
    }

    // 完成
    completeSelected = () =>{
        const { ImSessionReducer, dispatch } = this.props;
        let sessionArr = [];
        for(let i = 0;i<ImSessionReducer.length;i++){
            let datasou = ImSessionReducer[i];
            let sessionId = datasou.userId ? datasou.userId : datasou.groupId ? datasou.groupId : '';
            if (sessionId != '') {
                if (this.state.selectEditMap[sessionId]) {
                    sessionArr.push(datasou);
                }
            }
        }
        if (sessionArr.length > 0) {
            this.setState({sessionList: sessionArr, showPopup: true})
        }else {
            Toast.show('请选择至少一个会话', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    // 确认发送
    sureSend = () =>{
        const { sessionList } = this.state;
        if (sessionList.length > 0){
            this.setState({downLoading:true,showPopup:false});
            let callbackCount = 0;
            this.timer = setInterval(()=>{
                if(this.sendType){
                    this.sendType = false;
                    let item = sessionList[callbackCount];
                    this.sendaMessageEvent(item);
                    if (callbackCount == sessionList.length) {
                        this.timer && clearInterval(this.timer);
                        this.setState({downLoading:false});
                        for(let i in this.state.selectEditMap) {
                            this.state.selectEditMap[i] = false;
                        }
                        Toast.show('转发成功', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                        this.exitView();
                    }
                    callbackCount = callbackCount + 1;
                }
            },500);
        }
    }

    sendaMessageEvent = (item) =>{
        let timestamp = new Date().getTime();
        let currentTime = imUtil.getCurrentDate();
        let messageBody = {};
        for (let key in this.messageData){//遍历键值对
            messageBody[key + ''] = this.messageData[key];
        }
        try{
            if (messageBody) {
                messageBody.timestamp = timestamp;
                messageBody.sendTime = currentTime;
                messageBody.from = api.d.user && api.d.user.id ? api.d.user.id : '';
                if (item.groupId){
                    messageBody.groupId = item.groupId;
                }
                if (item.name) {
                    messageBody.groupName = item.name;
                }
                if (item.headimg) {
                    messageBody.headimg = item.headimg;
                }
                messageBody.userName = '';
                let jsonStr = JSON.stringify(messageBody);
                let sessionId = item.userId ? item.userId : item.groupId ? item.groupId : '';
                let sessionType = item.type ? 1 : 0; // 会话类型
                imUtil.sendaMessage(jsonStr,sessionId,sessionType,(msgData)=>{
                    if (msgData) {
                        if (this.currentSessionId && sessionId == this.currentSessionId) {
                            if (this.ownGroupMessagesCallback) {
                                this.ownGroupMessagesCallback({text:jsonStr});
                            }
                        }
                    }else {
                        this.timer && clearInterval(this.timer);
                        Toast.show('转发失败', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                        this.setState({downLoading:false});
                    }
                    this.sendType = true;
                })
            }
        }catch(e){
        }
    }

    // 编辑按钮
    editorButton = () =>{
        return(
            <TouchableOpacity style={[styles.centerView, styles.line, {width: Display.w1(62), height: Display.w1(27), backgroundColor: this.state.editorColor, marginRight: 5, borderRadius: 4}]} onPress={()=> {
                if (this.state.editor) {
                    this.setState({
                        editor: false,
                        editorText:'多选',
                        editorColor:'#ffffff',
                    },()=>{
                        this.completeSelected();
                    });
                } else {
                    this.setState({
                        editor: true,
                        editorText:'完成',
                        editorColor:global_mainColor.mainColor,
                    });
                }
            }}>
                <TextView style={[styles.fontTitle16,{color:this.state.editor ? '#ffffff' : '#323232'}]}>{this.state.editorText}</TextView>
                {
                    this.state.editor ?
                        <TextView style={[{fontSize:util.displayFontSizeLock(16), color:'#ffffff'}]}>({this.slectedCount})</TextView> : null
                }
            </TouchableOpacity>
        )
    }

    renderContentView = () => {
        const { ImSessionReducer, dispatch } = this.props;
        return (
            <React.Fragment>
                <TitleBar leftView={this.getBackView()} titleView={'转发消息'} rightView={ImSessionReducer.length > 0 ? this.editorButton() : null}/>
                {this.sessionListView()}
                {
                    this.state.downLoading ?
                        <View style={{backgroundColor: "transparent",
                            position: 'absolute',
                            zIndex:2,
                            justifyContent: 'center',
                            alignItems: 'center',
                            top:0, bottom:0, left:0, right:0}}>
                            <Loading key="content_loading"
                                     borderRadius={5}
                                     width={Display.w1(150)}
                                     height={Display.w1(150)}
                                     indicatorColor={'#000000'}
                                     containerBgColor={'#000000'}
                                     loadingHint={'发送中,请稍候...'}
                            />
                        </View> : null
                }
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
export default connect(mapStateToProps)(IMForwardSessionPage);
