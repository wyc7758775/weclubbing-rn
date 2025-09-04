import React,{Component} from "react";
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
} from "react-native";
import Toast from "react-native-root-toast";
import api from "../core/api"
import Display from "../core/Display";
import {SpringScrollView} from "react-native-spring-scrollview";
import * as OpenNativeModule from "../OpenNativeModule";
const MessageModules = NativeModules.CalendarManager;
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

import LiveUserRoomItem from "./LiveUserRoomItem";
import moment from "moment";
import {MenuProvider, Menu, MenuTrigger, MenuOptions, renderers} from "react-native-popup-menu/src";
import IndustryConstant
    from "../industry/IndustryConstant";
const { SlideInMenu, NotAnimatedContextMenu, Popover, MenuOutside } = renderers;
const dismissKeyboard = require('dismissKeyboard');
import WrapComponent from "../component/wrap-component/WrapComponent"
import imUtil
    from "../message/util/imUtil";
class ChatListView extends Component<{}> {
    constructor(props) {
        super(props);

        this.state={
            status:'loading',
            topHeight: 0,
            chatList:[],
        }
    }

    static defaultProps = {
        userId:"",
        data:null,
        AudioType:1,
        othersInfoData:null,
        callback:null,
        onTouchBegin:null,
        onTouchEnd:null,
        sendaMessage:null,
        cancelImChatView:null,
        checkCommodityOnPress:null,
        chatroomData:null,
        clickTheGoods:null,
        openGoodsDetails:null,
        chatLoading:null,
        isPermissions:false,
        openManagement:null,
        clearMessageOnPress:null,
        winWidth: api.d.WWIDTH,
        winHeight: api.d.WHEIGHT,
        curOrt:'PORTRAIT', //默认竖屏 //LANDSCAPE
    };

    props : {
        userId:PropTypes.string,
        data:any,
        chatroomData:any,
        othersInfoData:any,
        onTouchBegin:PropTypes.func,
        clearMessageOnPress:PropTypes.func,
        onTouchEnd:PropTypes.func,
        checkCommodityOnPress:PropTypes.func,
        openGoodsDetails:PropTypes.func,
        openManagement:PropTypes.func,
        winWidth: PropTypes.number,
        winHeight: PropTypes.number,
        AudioType: PropTypes.number,
        curOrt:PropTypes.string,
        isPermissions:PropTypes.bool,
        chatViewShow:PropTypes.bool,
    };

    componentDidMount() {
        // this.reLoad();
        if (api.d.user){
            let txt = '欢迎来到直播间！'+IndustryConstant.APP_NAME_STRING+'提倡绿色健康直播，直播内容和评论严禁出现违法违规，低俗色情，吸烟酗酒等内容，若有违反，将视情节严重程度对作者账号进行禁播、永久禁播或封停账号处理。';
            let mestxt = {from:api.d.user.id,text:txt,type:'warning',userName:api.d.user.nickname,headimg:api.d.user.headimg};
            let jsonStr = JSON.stringify(mestxt);
            let jsonTxt = {text:jsonStr};
            this.state.chatList.push(jsonTxt);
            if (this.state.chatList.length > 0){
                this.timer = setInterval(
                    () => {
                        this.state.chatList.splice(0, 1);
                        this.setState({chatList:this.state.chatList});
                        this.timer && clearTimeout(this.timer);
                    },
                    5000
                );
            }
        }
    }

    componentWillMount(){

    }

    componentWillUnmount() {

    }
    // shouldComponentUpdate(nextProps, nextState){
    //
    // }


    JoinTheChatRoom = () => {

        if (this.props.othersInfoData && this.props.othersInfoData.chatroomId){

            if(Platform.OS === "ios"){
                // 加入聊天室
                MessageModules.joinChatroom(this.props.othersInfoData.chatroomId)
                    .then(events =>{
                        if (events == 'successful') {

                        }
                    }).catch(error=>{
                    // Toast.show('加入聊天室失败 err='+error.code, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    if (error.code == '201'){
                        //说明没有登陆，重新登陆
                        this.registeredLogin();
                    }
                });

            }else{

                OpenNativeModule.imJoinChatRoom(this.props.othersInfoData.chatroomId,events=>{
                    if (events  == 'successful') {

                    }
                },err=>{
                    // Toast.show('加入聊天室失败 err='+err, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    if (err == '201') {
                        //说明没有登陆，重新登陆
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
                    this.setState({chatList:arr});
                }
            }
        }
    }

    sendMessge = (data) => {
        if (data){
            let jsonStr = data.text;
            let sendId = this.props.othersInfoData.chatroomId;
            if(Platform.OS === "ios"){

                MessageModules.SendaMessage(jsonStr,sendId,'2')
                    .then(events =>{
                        if (events == 'successful') {

                        }
                    }).catch(error=>{

                    if (error.code == '201'){
                        //说明没有登陆，重新登陆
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
                        //说明没有登陆，重新登陆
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

    getChannelListView = (videoListData) => {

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
                            try {
                                underData = JSON.parse(dataSource.text);
                            } catch (err) {
                                // console.log(err)
                            }
                        }else {
                            continue;
                        }
                    }

                    let timeStamp = underData && underData.messageId ? underData.messageId : underData && underData.timeStamp ? underData.timeStamp + i : Date.parse(new Date()) + i;
                    fileArr.push(<LiveUserRoomItem key={'v' + timeStamp} indexItem={i}
                                                   state={'others'}
                                                   data={dataSource}
                                                   checkCommodityOnPress={this.props.checkCommodityOnPress}
                                                   othersInfoData={this.props.chatroomData}
                                                   clearMessageOnPress={this.props.clearMessageOnPress}
                                                   isAdmins={this.props.isPermissions}
                                                   openManagement={this.props.openManagement}
                                                   type={1}
                                                   pageType={0}
                                                   AudioType={this.props.AudioType}
                                                   openGoodsDetails={this.props.openGoodsDetails}
                    />);
                }

            }
            fileArr.push(<View key={'k'} style={{width: '50%', height:10}}></View>);
            // return <View style={{transform: [{ scaleY: -1 }]}}><View onLayout={this._onLayout} style={{width: '50%'}}>{fileArr}</View></View>;
            return (
                <View style={{width: '100%', minHeight: "100%", transform: [{ scaleY: -1 }]}}>
                    <View onLayout={this._onLayout} style={{width: '100%',minHeight: this.state.topHeight || "auto"}}>{fileArr}</View>
                </View>
            );
        }

    }

    chatListView =()=> {
        let winWidth = this.props.winWidth;
        return (
            <View style={{width:this.props.curOrt == 'PORTRAIT' ? winWidth / 2 + Display.w1(16) * 2 : 0,height:Display.w1(this.props.curOrt == 'PORTRAIT' ? Display.w1(240)  : 0),opacity:this.props.chatViewShow ? 0 : 1}}>
                <View style={[{width:'100%',height:Display.w1(240), paddingLeft:Display.w1(16), paddingRight:Display.w1(16),opacity:this.props.curOrt == 'PORTRAIT' ? 1 : 0}]}>
                    <SpringScrollView
                        inverted
                        ref={ref => (this._scrollView = ref)}
                        showsVerticalScrollIndicator={false}
                        onTouchBegin={()=>{
                            // 滑动时禁止手势
                            this.props.onTouchBegin();
                        }}
                        onTouchEnd={()=>{
                            // 停止滑动时恢复手势
                            this.props.onTouchEnd();
                        }}
                        contentStyle={{minHeight : "100%"}}
                        tapToHideKeyboard={true}
                    >
                        {
                            this.getChannelListView(this.state.chatList, 'all')
                        }
                    </SpringScrollView>
                </View>
            </View>
        );
    }

    _onLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
    }

    ImChatOrUserView =()=>{
        return (
            <View style={{flex:1}}>
                {
                    this.chatListView()
                }
            </View>
        );
    }

    render(){
        return(
            <View behavior="padding" style={[{width:'100%',height:Display.w1(240)}]}>
                {
                    this.ImChatOrUserView()
                }
            </View>
        )
    }

}

export default WrapComponent(ChatListView);
