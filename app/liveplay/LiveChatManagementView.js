import React,{PureComponent} from "react";
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    Platform,
    KeyboardAvoidingView,
    Dimensions,
    FlatList,
    RefreshControl,
    NativeModules,
    Keyboard,
} from "react-native";
import styles from "../core/styles"
import press from "../core/press"
import Toast from "react-native-root-toast";
import api from "../core/api"
import TextView from "../component/TextView";
import Display
    from "../core/Display";
import {SpringScrollView} from "react-native-spring-scrollview";
import TextInput
    from "../component/textinput";
import LiveChatRoomItem
    from "./LiveChatRoomItem";
import util
    from "../core/util";
import constant
    from "../core/constant";
import FooterView
    from "../component/FooterView";
import ImageCache
    from "../component/ImageCache";
import * as OpenNativeModule
    from "../OpenNativeModule";
const MessageModules = NativeModules.CalendarManager;
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

import {MenuProvider, Menu, MenuTrigger, MenuOptions, renderers,MenuOption} from "react-native-popup-menu/src";
import {
    WithLastDateFooter,
    ChineseNormalFooter,
    ChineseWithLastDateFooter,
} from "react-native-spring-scrollview/Customize";
import moment from "moment";
import imUtil
    from "../message/util/imUtil";
const { SlideInMenu, NotAnimatedContextMenu, Popover, MenuOutside } = renderers;
const dismissKeyboard = require('dismissKeyboard');
class LiveChatManagementView extends PureComponent<{}> {
    constructor(props) {
        super(props);

        this.state={
            status:'content',
            favorite:false,
            isRefreshing:false,
            winHeight:screenH,
            audioIndex:-1,
            contentText:'',
            ismenu:0,
            chatList:[],
            userList:[],
            bIsEmpty:false,
            audioText:'按下 说话',
            autoIMChatInput:false,
            voiceorText:true,
            showbottom:false,
            editorType:false,
            showMicrophone:false,
        }

        this.skip = 1;
        this.limit= 10;
        this.more = true;
        this.isLoadMore = false;
        this.chatCurrentPage = 1;
        this.isLoading = false;
        this.messageHistory = [];
    }

    static defaultProps = {
        userId:"",
        data:null,
        callback:null,
        sendaMessage:null,
        cancelImChatView:null,
        chatroomData:null,
        clickTheGoods:null,
        openGoodsDetails:null,
        chatLoading:null,
        keyBoardHeight:0,
        clearMessageOnPress:null,
        winWidth: api.d.WWIDTH,
        winHeight: api.d.WHEIGHT,
        curOrt:'PORTRAIT', //默认竖屏 //LANDSCAPE
        dataSourcesList:[],
    };

    props : {
        userId:PropTypes.string,
        data:any,
        chatroomData:any,
        dataSourcesList:any,
        winWidth: PropTypes.number,
        winHeight: PropTypes.number,
        keyBoardHeight: PropTypes.number,
        curOrt:PropTypes.string,
        sendaMessage:PropTypes.func,
        cancelImChatView:PropTypes.func,
        clearMessageOnPress:PropTypes.func,
        openGoodsDetails:PropTypes.func,
        clickTheGoods:PropTypes.func,
        chatLoading:PropTypes.func,
        callback:PropTypes.func,
    };

    componentDidMount() {

    }

    componentWillMount(){

    }

    componentWillUnmount() {

    }

    keyboardDidHide = () => {
        this.setState({
            autoIMChatInput: false,
        });
    }

    JoinTheChatRoom = () => {

        if (this.props.chatroomData && this.props.chatroomData.chatroomId){

            if(Platform.OS === "ios"){
                // 加入聊天室
                MessageModules.joinChatroom(this.props.chatroomData.chatroomId)
                    .then(events =>{
                        if (events == 'successful') {

                        }
                    }).catch(error=>{
                    // Toast.show('加入聊天室失败 err='+error.code, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    if (error.code == '201'){
                        //重新登陆
                        this.registeredLogin();
                    }
                });

            }else{

                OpenNativeModule.imJoinChatRoom(this.props.chatroomData.chatroomId,events=>{
                    if (events  == 'successful') {

                    }
                },err=>{
                    // Toast.show('加入聊天室失败 err='+err, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    if (err == '201') {
                        //重新登陆
                        this.registeredLogin();
                    }
                })
            }
        }
    }

    registeredLogin = () => {
        imUtil.huanxinlogin((callbackData)=>{
            if (callbackData != '"failure"') {
                this.JoinTheChatRoom();
            }
        });
    }

    removeArr = () => {
        this.setState({chatList:[]});
    }

    addMessge = (data) => {
        if (data){
            let obj = null;
            if (data.ext){
                obj = data.ext;
            }else{
                if (data.text != null && data.text != undefined && data.text != "") {
                    try{
                        obj = JSON.parse(data.text);
                    }catch(e){
                        return;
                    }
                }
            }
            if (obj){
                let arr = this.state.chatList;
                let isExistence = true;
                // 判断有无重复数据
                for (let i = 0; i < arr.length; i++)  {
                    let messgeitem = arr[i];

                    let messgeObj = null;
                    if (messgeitem.ext){
                        messgeObj = messgeitem.ext;
                    }else{
                        if (messgeitem.text != null && messgeitem.text != undefined && messgeitem.text != "") {
                            try{
                                messgeObj = JSON.parse(messgeitem.text);
                            }catch(e){
                                return;
                            }
                        }
                    }
                    if (messgeObj && messgeObj.messageId && obj.messageId && messgeObj.messageId == obj.messageId) {
                        isExistence = false;
                    }
                }
                if (isExistence) {
                    arr.push(data);
                    if (arr.length > 50) {
                        arr.shift();
                    }
                    this.setState({chatList:[...arr]});
                }
            }
        }
    }


    sendMessge = (data) => {
        if (data){
            let jsonStr = data.text;
            let sendId = this.props.chatroomData.chatroomId;
            if(Platform.OS === "ios"){

                MessageModules.SendaMessage(jsonStr,sendId,'2')
                    .then(events =>{
                        if (events == 'successful') {

                        }
                    }).catch(error=>{

                    if (error.code == '201'){
                        //重新登陆
                        this.registeredLogin();
                    }else if (error.code == '602'){
                        this.JoinTheChatRoom();
                    }else if(error.code == '215') {
                        Toast.show('发送失败，你已被管理员禁言', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }else {
                        Toast.show('发送失败，错误码==' + error.code, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                });
            }else{
                OpenNativeModule.imSendMessage(jsonStr,sendId,2,succMsg=>{
                    if (succMsg == 'successful') {

                    }
                },err=>{
                    if (err == '201') {
                        //重新登陆
                        this.registeredLogin();
                    }else if (err == '602') {
                        this.JoinTheChatRoom();
                    }else if(err == '215') {
                        Toast.show('发送失败，你已被管理员禁言', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }else {
                        Toast.show('发送失败，错误码==' + err, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                })
            }

            this.state.chatList.push(data);
            if (this.state.chatList.length > 50) {
                this.state.chatList.shift();
            }
            this.setState({status:'content'});
        }
    }


    chatLoad = (arr) => {

        let chatArr = [];
        if (arr && arr.length > 0){
            chatArr = this.pagination(15,this.chatCurrentPage,arr);
            chatArr.reverse();
        }
        this.setState({chatList:chatArr},()=>{
            this.messageHistory = [];
            for (let i = 0;i<arr.length;i++){
                this.messageHistory.push(arr[i]);
            }
        });
    }

    reLoad = () => {
        this.setState({bIsEmpty:false});

        if (this.state.status == "loading" || this.state.isRefreshing){
            return;
        }
        this.more = true;
        this.skip = 1;

        var params = {};
        params.chatroomId = this.props.chatroomData.chatroomId;
        params.pageNum = this.skip;
        params.pageSize = this.limit;
        api.live_ChatroomMembers(params,this.loadSuccess, this.loadError);
    };

    loadMore = () =>{
        if (this.isLoadMore == true || this.state.isRefreshing) {
            return;
        }

        this.skip = this.skip+1;
        this.isLoadMore = true;

        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        var params = {};
        params.chatroomId = this.props.chatroomData.chatroomId;
        params.pageNum = this.skip;
        params.pageSize = this.limit;
        api.live_ChatroomMembers(params,this.loadMoreSuccess, this.loadError);
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            let dataList = data;
            if (api.d.user){
                let params = {};
                params.nickname = api.d.user.nickname;
                params.headimg = api.d.user.headimg;
                params.userId = api.d.user.id;
                dataList.unshift(params);
            }
            this.setState({userList:dataList});
            this.more = data.length == this.limit;
            this.isLoadMore = false;
        }
        this.setState({status:'content',isRefreshing:false});
    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.userList;
        if(!list){
            list = [];
        }
        if (data) {
            let dataList  = [];
            for(let i = 0;i<data.length;i++){
                var item = data[i];
                dataList.push(item);
            }
            list = list.concat(dataList);
            this.setState({userList:list});
        }
        this.more = data.length == this.limit;
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(!this.more);
        }
        this.setState({status:'content', isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content', isRefreshing:false});
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        Toast.show('获取列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    clearMessageOnPress  = () => {
        this.props.clearMessageOnPress();
    }

    openGoodsDetails = (data) => {
        this.props.openGoodsDetails(data);
    }

    TheDateConversion = (date) => {
        let dateTime = date.replace('年','-').replace('月','-').replace('日','');
        let time = dateTime + ':00';
        let timearr =time.replace(" ",":").replace(/\:/g,"-").split("-");
        let Year = timearr[0];
        let Month = timearr[1] < 10 && timearr[1].length <= 1?  '0'+ timearr[1] : timearr[1];
        let Date = timearr[2] < 10 && timearr[2].length <= 1?  '0'+ timearr[2] : timearr[2];
        let hours = timearr[3] < 10 && timearr[3].length <= 1?  '0'+ timearr[3] : timearr[3];
        let minutes = timearr[4] < 10 && timearr[4].length <= 1?  '0'+ timearr[4] : timearr[4];
        let seconds = timearr[5];
        let  lastTime = Year + '-' + Month +'-'+ Date +' '+ hours +":"+ minutes+":"+seconds;
        return moment(lastTime).valueOf();
    }

    getLiveChatView = (videoListData) => {

        if (videoListData.length > 0){
            let fileArr = [];
            for (let i = 0; i < videoListData.length; i++)  {
                let dataSource = videoListData[i];
                if (dataSource && dataSource != undefined && dataSource != null){
                    let underData = null;
                    if(dataSource.ext){
                        underData = dataSource.ext;
                    }else{
                        if (dataSource.text != null && dataSource.text != undefined && dataSource.text != "" && dataSource.text !=  '(null)') {
                            underData = JSON.parse(dataSource.text);
                        }else {
                            continue;
                        }
                    }
                    let timeStamp = underData && underData.messageId ? underData.messageId : underData && underData.timeStamp ? underData.timeStamp + i : Date.parse(new Date()) + i;
                    fileArr.push(<LiveChatRoomItem key={'v'+timeStamp} indexItem={i}
                                                   audioIndex={this.state.audioIndex}
                                                   state={'others'}
                                                   data={dataSource}
                                                   othersInfoData={this.props.chatroomData}
                                                   type={1}
                                                   pageType={1}
                                                   clearMessageOnPress={this.clearMessageOnPress}
                                                   openGoodsDetails={this.openGoodsDetails}
                                                   // merchantCode={this.infodata.code}
                                                   // AudioPlayback={this.AudioPlayback}
                    />);
                }

            }
            fileArr.push(<View key={'k'} style={{width: '50%', height:10}}></View>);
            // return <View style={{transform: [{ scaleY: -1 }]}}><View onLayout={this._onLayout} style={{width: '50%',minHeight:'100%'}}>{fileArr}</View></View>;
            return <View style={{width: '100%', minHeight: "100%", transform: [{ scaleY: -1 }]}}>
                        <View style={{width: '100%',minHeight:"auto"}}>{fileArr}</View>
                   </View>;
        }

        return null;
    }


    bottomView =()=>{

        let screenHIOS = 50;
        let marginTopIOS = 0;
        if (this.state.showbottom && Platform.OS === "ios" || this.state.editorType && Platform.OS === "ios") {
            screenHIOS = 50;
            marginTopIOS = 0;
        }else if(!this.state.showbottom && Platform.OS === "ios" || !this.state.editorType && Platform.OS === "ios"){
            screenHIOS = 90;
            marginTopIOS = -35;
        }

        return (
            <View style={[styles.absolute,styles.centerView,{width:screenW,height:this.state.winHeight > 800 && Platform.OS === "ios"  ? screenHIOS : 50,backgroundColor:'#454546',bottom:0}]}>
                <View style={[styles.line,styles.centerView,{marginTop:this.state.winHeight > 800 && Platform.OS === "ios" ? marginTopIOS : 0}]}>
                    <TouchableOpacity style={[styles.flex,styles.center,{height:36, padding: 0, paddingLeft:5, marginLeft:Display.w1(16), borderRadius: 50,backgroundColor: "#5a5a5a"}]}  onPress={()=>{this.setState({autoIMChatInput:true})}}>
                        <View style={[styles.center,{height:Display.w1(32),marginLeft:4}]}>
                            <TextView style={[styles.fontTitle14,{color:'#8e8e8e'}]}>{'请输入消息'}</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(50),height:Display.w1(50)}]} onPress={press.onPress(this.props.clickTheGoods)}>
                        <Image source={require("../img/huanxinIM/anchor_home_goods.png")} style ={{width:Display.w1(23),height:Display.w1(23)}}/>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    sendBottomView =()=>{

        let screenHIOS = 50;
        let marginTopIOS = 0;
        if (this.state.showbottom && Platform.OS === "ios" || this.state.editorType && Platform.OS === "ios") {
            screenHIOS = 50;
            marginTopIOS = 0;
        }else if(!this.state.showbottom && Platform.OS === "ios" || !this.state.editorType && Platform.OS === "ios"){
            screenHIOS = 90;
            marginTopIOS = -35;
        }

        return (
            <View style={[styles.absolute,styles.centerView,{width:screenW,height:this.state.winHeight > 800 && Platform.OS === "ios"  ? screenHIOS : 50,backgroundColor:'#454546',bottom:this.props.keyBoardHeight}]}>
                <View style={[styles.line,styles.centerView,{marginTop:this.state.winHeight > 800 && Platform.OS === "ios" ? marginTopIOS : 0}]}>
                    {
                        this.state.voiceorText ?
                            <TextInput
                                ref={(ref)=>{
                                    this.ref = ref
                                }}
                                autoFocus={true}
                                style={[styles.flex,{height:36, padding: 0, paddingLeft:5,
                                    color:'#ffffff', marginLeft:Display.w1(16), borderRadius: 50,backgroundColor: "#5a5a5a"}]}
                                placeholder="请输入消息"
                                value={this.state.contentText}
                                onChangeText={(text) => {
                                    this.setState({contentText:text});
                                }}
                                onBlur={(text) => {
                                    this.setState({editorType:false,autoIMChatInput:false}); //失去
                                }}
                                onFocus={(text) => {
                                    this.setState({showbottom:false,editorType:true,autoIMChatInput:true});
                                }}
                                onSubmitEditing={()=>{
                                    dismissKeyboard();
                                    this.props.sendaMessage(this.state.contentText,1);
                                    this.setState({contentText:''});
                                }}
                                blurOnSubmit={false}
                            />
                            :
                            <View style={[styles.flex,styles.centerView,
                                {height:36, padding: 0, paddingLeft:5,
                                    borderWidth: 1,
                                    borderColor:'#ccc',
                                    borderRadius: 4,
                                    backgroundColor: this.state.showMicrophone ? '#a9a9a9' : '#ffffff',
                                }]}
                            >
                                <TextView style={[{fontSize:12,color:'#000000'}]} numberOfLines={1}>{this.state.audioText}</TextView>
                            </View>
                    }
                    {
                        this.state.contentText.length > 0 ?
                            <TouchableOpacity style={[styles.centerView,{
                                width:Display.w1(80),
                                height:Display.w1(30),
                            }]} onPress={()=>{
                                this.props.sendaMessage(this.state.contentText,1);
                                this.setState({contentText:''});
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
                            <TouchableOpacity style={[styles.centerView,{width:Display.w1(50),height:Display.w1(50)}]} onPress={press.onPress(this.props.clickTheGoods)}>
                                <Image source={require("../img/huanxinIM/anchor_home_goods.png")} style ={{width:Display.w1(23),height:Display.w1(23)}}/>
                            </TouchableOpacity>
                    }
                </View>
            </View>
        );
    }

    onck =(num)=>{
        this.setState({ismenu:num});
    }

    // 分页处理
    pagination = (pageSize, chatCurrentPage, arr) => {
        var skipNum = (chatCurrentPage - 1) * pageSize;
        var newArr = (skipNum + pageSize >= arr.length) ? arr.slice(skipNum, arr.length) : arr.slice(skipNum, skipNum + pageSize);
        return newArr;
    }

    startLoading =()=>{
        let arr = [];
        this.chatCurrentPage = this.chatCurrentPage + 1;
        let chatArr = this.pagination(15,this.chatCurrentPage,this.messageHistory);
        if (chatArr.length > 0){
            this.isLoading = false;
            arr = this.state.chatList;
            for (let i = 0;i<chatArr.length;i++){
                arr.unshift(chatArr[i]);
            }
            this.setState({chatList:[...arr]},()=>{
                this._scrollView.endLoading();
            });
        }else {
            this.isLoading = true;
            Toast.show('没有更多消息了', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            this._scrollView.endLoading();
        }
    }

    chatView =()=>{
        return (
            <View style={[{width:'100%',height:this.props.curOrt == 'PORTRAIT' ? '65%' : this.props.winHeight - 50}]}>
                <View style={[{width:'100%',height:'100%',backgroundColor:'rgba(22,22,22,0.9)'}]}>
                    {
                        Platform.OS === "ios" ?
                            <View style={[{flex: 1}]}>
                                <SpringScrollView
                                    inverted
                                    ref={ref => (this._scrollView = ref)}
                                    loadingFooter={ChineseWithLastDateFooter}
                                    onLoading={()=>this.startLoading()}
                                    allLoaded={this.isLoading}
                                    onTouchEnd={()=>{
                                        this.setState({showbottom:false});
                                    }}
                                    contentStyle={{minHeight : '100%'}}
                                >
                                    {
                                        this.state.chatList.length > 0 ? this.getLiveChatView(this.state.chatList, 'all') : null
                                    }
                                </SpringScrollView>

                            </View>
                            :
                            <View style={{flex: 1}}>
                                <View style={{flex: 1}}>
                                    <View style={{flex: 1}}>
                                        <SpringScrollView
                                            inverted
                                            ref={ref => (this._scrollView = ref)}
                                            loadingFooter={ChineseWithLastDateFooter}
                                            onLoading={()=>this.startLoading()}
                                            allLoaded={this.isLoading}
                                            onTouchEnd={()=>{
                                                this.setState({showbottom:false});
                                            }}
                                            contentStyle={{minHeight : "100%"}}
                                        >
                                            {
                                                this.state.chatList.length > 0 ? this.getLiveChatView(this.state.chatList, 'all') : null
                                            }
                                        </SpringScrollView>
                                    </View>
                                </View>
                            </View>
                    }
                </View>
            </View>
        );
    }

    flatCardListItem=(data)=>{
        let headimg  = 'https://ss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3730821670,510701542&fm=26&gp=0.jpg';
        if (data) {
            let item = data.item;
            let index = data.index;
            return (
                <Menu name={"Menu"+index} renderer={Popover}>
                    {/*const { SlideInMenu, NotAnimatedContextMenu, Popover, MenuOutside } = renderers;*/}
                    <MenuTrigger style={styles.trigger}>
                        <View
                            style={[styles.line,styles.middle,{height: 52,
                                width: constant.WINDOW.width,
                                marginLeft:Display.w1(6),
                                marginRight:Display.w1(6),
                                padding: 10,
                            }]}>
                                {
                                item.headimg ?
                                    <ImageCache thumbnailRatio={1.2} width={Display.w1(32)} height={Display.w1(32)} borderRadius={Display.w1(32/2)} source={api.toSource(item.headimg)} />
                                    :
                                    <Image style={{tintColor:"#A0A0A0",width:Display.w1(32),height:Display.w1(32),borderRadius:Display.w1(32/2)}} source={api.toSource(headimg)} />
                                }
                            <View style={[styles.line,{marginLeft:Display.w1(10),maxWidth:Display.w1(200)}]}>
                                <TextView style={{color:"#ffffff", fontSize:14}} numberOfLines={2}>{item.nickname ? item.nickname : ''}</TextView>
                                {/*<TextView style={{color:"#a9a9a9", fontSize:14,marginLeft:10}}>{groupType}</TextView>*/}
                            </View>
                                {
                                    api.d.user && api.d.user.id == item.userId ?
                                        <View style={[styles.centerView,{marginLeft:Display.w1(4),width:Display.w1(30),height:Display.w1(16),backgroundColor:global_mainColor.mainColor,borderRadius:4}]}>
                                            <TextView style={{color:"#ffffff", fontSize:12}}>主播</TextView>
                                        </View> : null
                                }
                        </View>
                    </MenuTrigger>
                    <MenuOptions customStyles={{ optionText: {fontSize:14, color:global_mainColor.mainColor} }} style={[{width:Display.w1(128), borderRadius:4}]}>
                        <MenuOption value={1} text='禁言此人' style={[styles.centerView, {width:Display.w1(128), height:Display.w1(40)}]} onSelect={() => console.warn("禁言此人"+index)}/>
                        <View style={{height:1, backgroundColor:'#eee', marginLeft:5, marginRight:5}}/>
                        <MenuOption value={2} text='拉入黑名单' style={[styles.centerView, {width:Display.w1(128), height:Display.w1(40)}]} onSelect={() => console.warn("拉入黑名单"+index)}/>
                    </MenuOptions>
                </Menu>
            );

        }
    }

    _keyExtractorCardList =(item, index)=>{
        return "index" + index;
    }

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isRefreshing || this.isLoadMore || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            if (this.state.anStatus) {

            }else {
                this.loadMore();
            }
        }
    }

    //下拉刷新
    _onRefresh = () =>{
        if(this.state.isRefreshing || this.isLoadMore){
            return;
        }
        this.reLoad();
    }

    userView =()=>{
        return (
            <MenuProvider style={{flex: 1}}>
                <View style={[{width:'100%',height:'100%',backgroundColor:'rgba(22,22,22,0.44)'}]}>
                    <FlatList
                        renderItem={this.flatCardListItem}
                        keyExtractor={this._keyExtractorCardList}
                        removeClippedSubviews={true}
                        scrollEventThrottle={50}
                        // ListHeaderComponent={this.clerkTopView}
                        ListFooterComponent={this.footView}
                        ListEmptyComponent={
                            this.state.status == 'content' ?
                                <View style={[styles.centerView,{height:'100%',width:constant.WINDOW.width,backgroundColor:'#000000'}]}>
                                    <Image source={require("../img/empty/clerkEmpty.png")} style={{width:Display.w1(90),height:Display.w1(90)}}></Image>
                                    <View style={[{margin:Display.w1(16)}]}>
                                        <TextView style={[styles.fontNomal14]}>暂无数据</TextView>
                                    </View>
                                </View>:null
                        }
                        data={this.state.userList}
                        refreshControl={
                            <RefreshControl
                                title={'下拉刷新'}
                                refreshing={this.state.isRefreshing}
                                onRefresh={this._onRefresh.bind(this)}
                            />

                        }
                        onScroll={this._onScroll.bind(this)}
                    />
                </View>
            </MenuProvider>
        );
    }

    ImChatOrUserView =()=>{

        let screenHIOS = 50;
        let marginTopIOS = 0;
        if (this.state.showbottom && Platform.OS === "ios" || this.state.editorType && Platform.OS === "ios") {
            screenHIOS = 50;
        }else if(!this.state.showbottom && Platform.OS === "ios" || !this.state.editorType && Platform.OS === "ios"){
            screenHIOS = 90;
        }
        let bottomHeight = this.state.winHeight > 800 && Platform.OS === "ios"  ? screenHIOS : this.props.curOrt == 'PORTRAIT' ?  50 : 0;

        let winWidth = this.props.curOrt == 'PORTRAIT' ? this.props.winWidth : this.props.winHeight;
        return (
            <View style={{flex:1,bottom:bottomHeight}}>
                {
                    this.props.curOrt == 'PORTRAIT' ?
                        <TouchableOpacity style={[{width:winWidth,height:'30%'}]} onPress={press.onPress(this.props.cancelImChatView)}>
                        </TouchableOpacity> : null
                }
                {
                    this.props.curOrt == 'PORTRAIT' ?
                        <View style={[styles.right,styles.center,{width:winWidth,height:'5%',backgroundColor:'rgba(22,22,22,0.9)',borderTopLeftRadius:10,borderTopRightRadius:10}]}>
                            <TextView style={[{fontSize:16,color:'#ffffff',marginTop:5,marginLeft:Display.w1(16)}]} numberOfLines={1}>{'聊天'}</TextView>
                        </View> : null
                }
                {/*<View style={[styles.centerView,styles.line,{width:'100%',height:'5%',backgroundColor:'#000000',borderTopLeftRadius:10,borderTopRightRadius:10}]}>*/}
                {/*        <TouchableOpacity  onPress={press.onPress(() =>{this.onck(0)})}>*/}
                {/*            <View style={[styles.flex,styles.centerView,{width:screenW/4,height:Display.w1(36)}]}>*/}
                {/*                <TextView style={[this.state.ismenu==0?styles.fontWhiteMin14:styles.fontNomal14]}>聊天室</TextView>*/}
                {/*                <View style={[styles.absolute,{bottom:0,width:Display.w1(20),height:4,borderRadius:4,backgroundColor:this.state.ismenu==0 ? global_mainColor.mainColor:"transparent"}]}/>*/}
                {/*            </View>*/}
                {/*        </TouchableOpacity>*/}
                {/*        <TouchableOpacity onPress={press.onPress(() =>{this.onck(1)})}>*/}
                {/*            <View style={[styles.flex,styles.centerView,{width:screenW/4,height:Display.w1(36)}]}>*/}
                {/*                <TextView  style={[this.state.ismenu==1?styles.fontWhiteMin14:styles.fontNomal14]}>用户列表</TextView>*/}
                {/*                <View style={[styles.absolute,{bottom:0,width:Display.w1(20),height:4,borderRadius:4,backgroundColor:this.state.ismenu==1 ? global_mainColor.mainColor:"transparent"}]}/>*/}
                {/*            </View>*/}
                {/*        </TouchableOpacity>*/}
                {/*</View>*/}
                {/*{*/}
                {/*    this.state.ismenu==0 ? this.chatView() : this.userView()*/}
                {/*}*/}
                {this.chatView()}
            </View>
        );
    }

    render(){
        return(
            <View style={[styles.absolute,{width:'100%',height:'100%',zIndex:2}]}>
                {
                    this.ImChatOrUserView()
                }
                {
                   this.state.autoIMChatInput ? this.sendBottomView() : this.bottomView()
                }
            </View>
        )
    }

}

export default LiveChatManagementView;
