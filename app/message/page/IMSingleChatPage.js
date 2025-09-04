import React, {
    Component,
    PureComponent
} from 'react'
import ReactNative, {
    View,
    Dimensions,
    KeyboardAvoidingView,
    NativeModules,
    NativeEventEmitter,
    Platform,
    DeviceEventEmitter,
    Keyboard,
    ActivityIndicator,
} from 'react-native'
import NavView from "../../core/NavView";
import IndustryConstant from "../../industry/IndustryConstant";
import styles from "../../core/styles";
import TitleBar from "../../component/TitleBar";
import {
    LoadingFooter,
    SpringScrollView
} from "react-native-spring-scrollview";
import {ChineseWithLastDateFooter} from "react-native-spring-scrollview/Customize";
import Display from "../../core/Display";
import IMFace from "../../huanxinim/ImInput/IMFace";
import PopupWindow from "../../component/PopupWindow";
import constant from "../../core/constant";
import DropDownMenu from "../../component/DropDownMenu";
import TextView from "../../component/TextView";
import IMMoreBottomView from "../component/IMMoreBottomView";
import IMSendBottomView from "../component/IMSendBottomView";
import {AudioRecorder, AudioUtils} from "react-native-audio";
import IMRightView from "../component/IMRightView";
import IMChatContentItem from "../view/IMChatContentItem";
import imUtil from "../util/imUtil";
import Toast from "react-native-root-toast";
import Sound from "react-native-sound";
import IMshareSuccessBox from "../component/IMshareSuccessBox";
import IMShareModule from "../component/IMShareModule";
import api from "../../core/api";
import {MenuProvider, Menu, MenuTrigger, MenuOptions, renderers,MenuOption} from "react-native-popup-menu";
import FolderListPop from "../../liveplay/FolderListPop";
import AnimatedBottomView from "../../component/AnimatedBottomView";
import util
    from "../../core/util";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
const { HZPushManager } = NativeModules;
const calendarManagerEmitter = new NativeEventEmitter(HZPushManager);
const dismissKeyboard = require('dismissKeyboard');

var allLoadedFooter = false;
export default class IMSingleChatPage extends NavView {

    constructor(props) {
        super(props);

        this.sessionInfo = null;
        this.phoneList = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.sessionInfo = this.props.navigation.state.params.data;
            if (this.sessionInfo && this.sessionInfo.merchantPhone && this.sessionInfo.merchantPhone.length > 0) {
                let arr = this.sessionInfo.merchantPhone.split(',');
                for(let i = 0;i<arr.length;i++){
                    let item = arr[i];
                    if(item.length>0){
                        this.phoneList.push(item);
                    }
                }
            }
        }
        this.selectDoctorCallBack = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.selectDoctorCallBack)
        {
            this.selectDoctorCallBack = this.props.navigation.state.params.selectDoctorCallBack;
        }
        this.kfName = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.kfName)
        {
            this.kfName = this.props.navigation.state.params.kfName;
            if (this.sessionInfo != null) {
                let kPhone = 4000032229;
                this.phoneList.push(kPhone);
            }
        }
        this.titleName = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.titleName)
        {
            this.titleName = this.props.navigation.state.params.titleName;
        }
        this.learnData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.learnData)
        {
            this.learnData = this.props.navigation.state.params.learnData;
        }
        this.messageHistory = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.messageHistory)
        {
            this.messageHistory = this.props.navigation.state.params.messageHistory;
        }
        this.shareData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.shareData)
        {
            this.shareData = this.props.navigation.state.params.shareData;
        }
        this.goBackKey = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.goBackKey)
        {
            this.goBackKey = this.props.navigation.state.params.goBackKey;
        }
        this.isSearch = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.isSearch)
        {
            this.isSearch = this.props.navigation.state.params.isSearch;
        }
        this.screenW = Dimensions.get('window').width;
        this.screenH = Dimensions.get('window').height;

        this.state = {
            status:'content',
            dataSources:this.messageHistory,
            viewHeight:0,
            sessionInfo:this.sessionInfo,
            voiceorText:true,
            showLine:false,
            showbottom:false,
            editorType:false,
            showExp:false,
            showMicrophone:false,
            audioIndex:-1,
            list:[],
            imageHistoryArr:[],
            allLoaded:false,
            showBox:false,
            showShare:false,
            bottomHeight:Display.w1(150)
        }
        this.longShareData = null;
        this.isShare = false;
        this.keyboarShow = false;

        //创建一个对象防止两条消息
        this.messageMap = {};
        if(this.messageHistory && this.messageHistory.length>0){
            for(let i = 0;i<this.messageHistory.length;i++){
                let item = this.messageHistory[i];
                if(item && item.messageId && !this.messageMap[item.messageId]){
                    this.messageMap[item.messageId] = item;
                }
            }
        }
    }
    componentWillMount() {
        // 新消息监听
        this.receiveMessage = calendarManagerEmitter.addListener('receiveMessage',this.receiveMessageContent);
        // 撤回监听
        this.recallNotice = calendarManagerEmitter.addListener('recallNoticeListening',this.recallNoticeListening);
        if (this.state.sessionInfo && this.state.sessionInfo.userId) {
            // 获取所有历史记录图片
            imUtil.getAllMessageImageHistory(this.state.sessionInfo.userId,0,(imageHistoryArr)=>{
                let arr = imageHistoryArr;
                this.setState({imageHistoryArr:arr});
            });
        }
        this.createaSessionList();
        this.keyboardWillShowListener = Keyboard.addListener('keyboardWillShow', this._keyboardWillShow.bind(this));
        this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', this._keyboardDidShow.bind(this));
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this._keyboardDidHide.bind(this));
    }
    componentDidMount() {
        if (api.d.user && api.d.user.merchantCode){
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
    }
    componentWillUnmount() {
        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }
        this.receiveMessage.remove();
        this.recallNotice && this.recallNotice.remove();
        if(this.selectDoctorCallBack){
            this.selectDoctorCallBack();
            if (this.isSearch){
                DeviceEventEmitter.emit('MessageCallbackRefresh',null);
            }
        }else {
            DeviceEventEmitter.emit('MessageCallbackRefresh',null);
        }
        if (this.shareData && this.goBackKey){
            this.props.navigation.goBack(this.goBackKey);
        }
        api.d.sessionId = null;
        allLoadedFooter = false;
        this.keyboardDidShowListener && this.keyboardDidShowListener.remove();
        this.keyboardDidHideListener && this.keyboardDidHideListener.remove();
        this.keyboardWillShowListener && this.keyboardWillShowListener.remove();
    }

    _keyboardWillShow(event) {
        // if (!this.keyboarShow) {
        //     let h = event.endCoordinates.height;
        //     this.setState({bottomHeight: h})
        // }
        // this.keyboarShow = true;
    }

    _keyboardDidShow(event) {
        // let h = event.startCoordinates.height;
        // this.setState({bottomHeight: h})
        // this.keyboarShow = true;
        // let buttonHeight = screenH > 800 && Platform.OS === "ios"  ? 90 : 50;
        //this.setState({keyBoardHeight:h})
        // this.animatedStart(1);
    }

    _keyboardDidHide(event) {
        // this.setState({outputRangeY:-150},()=>{
        //     this.animatedStart(0,300);
        // })
        // this.setState({outputRangeY:0});
        // this.setState({bottomHeight: Display.w1(150)})
        // this.keyboarShow = false;
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data && data.name) {
            api.save("selfMerchantName", data.name);
        }else {
            api.save("selfMerchantName", '');
        }
    }
    merchantInfoError = (status, resultCode, message, data) => {}

    // 发送学习与分享卡片
    sendLearning = (data) => {
        if (data && data.item != null && data.item != undefined){
            let dataJSON = JSON.stringify(data.item);
            let parameter = {};
            parameter.type = data.type;
            parameter.text = dataJSON;
            let jsonTxt = imUtil.messageBody(parameter);
            this.sendaMessage(jsonTxt);
        }
    }

    recallNoticeListening = (data) => {
        if (data && data != null && data != undefined){
            if (data.messageId){
                let delIndex = null;
                let list = [];
                for (let i = 0; i < this.state.dataSources.length; i++) {
                    let dataSources = this.state.dataSources[i];
                    let mesData = imUtil.parseTheMessage(this.state.dataSources[i]);
                    if (mesData) {
                        let messageId = dataSources && dataSources.messageId ? dataSources.messageId : '';
                        if(dataSources.ext){
                            messageId = dataSources && dataSources.messageId ? dataSources.messageId : mesData && mesData.messageId ? mesData.messageId : '';
                        }
                        if (mesData.messageLoad) {
                            delete mesData.messageLoad;
                        }
                        if (messageId == data.messageId) {
                            delIndex = i;
                        }else {
                            if (mesData){
                                let jsonTxt = {messageId:messageId,ext:mesData};
                                list.push(jsonTxt);
                            }
                        }
                    }
                }
                if (delIndex != null) {
                    this.state.dataSources.splice(delIndex, 1);
                }
                this.setState({dataSources:list});
                imUtil.getAllMessageImageHistory(this.state.sessionInfo.userId,0,(imageHistoryArr)=>{
                    let arr = imageHistoryArr;
                    this.setState({imageHistoryArr:arr});
                });
            }
        }
    }

    receiveMessageContent = (data) => {
        if (data && data != null && data != undefined){
            //判断是否已经存在,存在就不处理了
            if(data.messageId && this.messageMap[data.messageId]){
                return;
            }
            this.messageMap[data.messageId] = data;

            let obj = {};
            if(data.type){
                obj = data;
            }else{
                try{
                    obj = JSON.parse(data);
                }catch(e){}
            }
            if (this.state.sessionInfo) {
                if (this.state.sessionInfo.userId == obj.from && !obj.groupId){
                    let jsonTxt = '';
                    if(data.type){
                        jsonTxt = {ext:data};
                    }else {
                        jsonTxt = {text:data};
                    }
                    this.state.dataSources.push(jsonTxt);
                    this.setState({status:'content'});
                    imUtil.markAllMessagesAsRead(this.state.sessionInfo.userId,0);
                    imUtil.getAllMessageImageHistory(this.state.sessionInfo.userId,0,(imageHistoryArr)=>{
                        let arr = imageHistoryArr;
                        this.setState({imageHistoryArr:arr});
                    });
                }
            }
        }
    }

    createaSessionList = () => {
        if (this.state.sessionInfo && this.state.sessionInfo.userId){
            imUtil.createaMessageSession(this.state.sessionInfo.userId,0,this.messageHistory,(list)=>{
                if(this.selectDoctorCallBack){
                    this.selectDoctorCallBack();
                    if (this.isSearch){
                        DeviceEventEmitter.emit('MessageCallbackRefresh',null);
                    }
                }else {
                    DeviceEventEmitter.emit('MessageCallbackRefresh',null);
                }
                api.d.sessionId = this.state.sessionInfo.userId;
                if (list && list.length > 0){
                    let historyArr = [];
                    for (let i = 0; i < list.length; i++)  {
                        let data = list[i];
                        if(Platform.OS === "ios"){
                            historyArr.push(data);
                        }else {
                            historyArr.unshift(data);
                        }
                    }
                    this.setState({dataSources:historyArr,status:'content'});
                }
                if (this.learnData && this.sessionInfo) {
                    this.sendLearning({item:this.learnData,type:'learn'})
                }
                if (this.shareData && this.shareData.type && this.shareData.data){
                    let shareType = imUtil.judgeShareType(this.shareData.type);
                    let messageData = imUtil.shareMessageBody(this.shareData);
                    this.isShare = true;
                    this.sendLearning({item:messageData,type:shareType});
                }
            });
        }
    }

    addbutton = () => {
        this.setState({showbottom:true,voiceorText:true,showExp:false});
        dismissKeyboard();
    }

    messageRecall = (index) => {
        let list = [];
        this.state.dataSources.splice(index, 1);
        this.state.dataSources.map((item,index)=>{
            if (item) {
                let itemData = imUtil.parseTheMessage(item);
                if (itemData){
                    if (itemData.messageLoad) {
                        delete itemData.messageLoad;
                    }
                    let messageId = item && item.messageId ? item.messageId : '';
                    let jsonTxt = {messageId:messageId,ext:itemData};
                    list.push(jsonTxt);
                }
            }
        });
        this.setState({dataSources:list});
        imUtil.getAllMessageImageHistory(this.state.sessionInfo.userId,0,(imageHistoryArr)=>{
            let arr = imageHistoryArr;
            this.setState({imageHistoryArr:arr});
        });
    }

    listeningscallback = (callbackData) => {
        let list = [];
        this.state.dataSources.map((item,index)=>{
            if (item && callbackData && callbackData.messageId) {
                let backData = imUtil.parseTheMessage(callbackData);
                let itemData = imUtil.parseTheMessage(item);
                if (itemData){
                    if (item && callbackData && backData){
                        if (backData.timestamp && itemData.timestamp && itemData.timestamp == backData.timestamp){
                            item.messageId = callbackData.messageId;
                            if (itemData.text && backData.text) {
                                itemData.text = backData.text;
                            }
                        }
                    }
                    if (itemData.messageLoad) {
                        delete itemData.messageLoad;
                    }
                    let messageId = item && item.messageId ? item.messageId : '';
                    let jsonTxt = {messageId:messageId,ext:itemData};
                    list.push(jsonTxt);
                }
            }
        });
        this.setState({dataSources:list});
    }

    AudioPlayback = (data) => {

        if (this.Sound) {
            this.Sound.stop();
            this.Sound.release();
        }

        this.setState({audioIndex:data.index});
        if (data && data.item.text){

            let audioPlay = data.item.text;
            if (Platform.OS == 'android' && data.item.audioLoading){
                let audioData = data.item.text;
                let index = audioData.lastIndexOf("://");
                audioPlay = audioData.slice(index+3,audioData.length);
            }

            this.Sound = new Sound(audioPlay,null, (err) => {
                if(err) {
                    return console.log(err)
                }
                this.Sound.play(success => {
                    this.Sound.release();
                    this.Sound.stop();
                    if(success) {
                        this.setState({audioIndex:-1});
                    }else {
                        this.setState({audioIndex:-1});
                    }
                })
            })
        }
    }

    getChannelListView = (videoListData) => {
        if (videoListData.length > 0){
            let sessionId = this.state.sessionInfo && this.state.sessionInfo.userId ? this.state.sessionInfo.userId : '';
            let fileArr = [];
            let viewHeight = 0;
            for (let i = 0; i < videoListData.length; i++)  {
                let dataSource = videoListData[i];
                if (dataSource && dataSource != undefined && dataSource != null){
                    let time = imUtil.whetherToDisplayTime(videoListData,dataSource,i);
                    if (time){
                        viewHeight = viewHeight + Display.w1(40);
                        fileArr.push(<View key={'g' + i} style={[styles.centerView,{width:'100%',height:Display.w1(40)}]}><TextView style={[{fontSize:14,color:'#a6a6a6'}]}>{time}</TextView></View>)
                    }
                    let itemKey = dataSource && dataSource.timestamp ? dataSource.timestamp : i;
                    fileArr.push(
                        <IMChatContentItem
                            key={'message' + itemKey}
                            indexItem={i}
                            state={'others'}
                            data={dataSource}
                            sessionInfo={this.state.sessionInfo}
                            openLearnWeb={this.openLearnWeb}
                            chatType={0}
                            messageRecall={this.messageRecall}
                            listeningscallback={this.listeningscallback}
                            AudioPlayback={this.AudioPlayback}
                            audioIndex={this.state.audioIndex}
                            shareSuccess={this.shareSuccess}
                            sessionId={sessionId + ''}
                            imageHistoryArr={this.state.imageHistoryArr}
                            longShare={(data)=>{
                                this.longShareData = data;
                                this.setState({showShare:true})
                            }}
                            callBackItemHeight={(height)=>{
                                viewHeight = viewHeight + height;
                                if (i == videoListData.length - 1){
                                    this.setState({viewHeight:viewHeight});
                                }
                            }}
                        />);
                }
            }
            return <View style={{width: '100%', minHeight: this.state.viewHeight > screenH ? this.state.viewHeight : "100%",backgroundColor:'#f4f4f4', transform: [{ scaleY: -1 }]}}>{fileArr}</View>;
        }
    }

    // 下拉加载
    startLoading = () => {
        const { dataSources, sessionInfo } = this.state;
        let messageId = '';
        if (dataSources && dataSources.length > 0){
            messageId = dataSources[0].messageId ? dataSources[0].messageId : '';
        }
        let sessionId = sessionInfo && sessionInfo.userId ? sessionInfo.userId : null;
        if (sessionInfo && sessionId){
            imUtil.getsTheMessageHistory(sessionId,messageId,50,0,(data)=>{
                if (data && data.type){
                    if (data.type == 'data' && data.list && data.list.length > 0){
                        let messageArr = dataSources;
                        let arr = data.list;
                        let historyArr = [];
                        for (let i = 0; i < arr.length; i++)  {
                            let data = arr[i];
                            if(Platform.OS === "ios"){
                                historyArr.push(data);
                            }else {
                                historyArr.unshift(data);
                            }
                        }
                        historyArr = historyArr.concat(messageArr);
                        this.setState({dataSources:historyArr});
                    } else if (data.type == 'empty'){
                        allLoadedFooter = true;
                        this.setState({allLoaded:true},()=>{
                            // Toast.show('没有更多了', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                        });
                    }
                }
                this.setState({status:'content'},()=>{
                    this._scrollView.endLoading();
                });
            });
        }else {
            this.setState({status:'content'},()=>{
                this._scrollView.endLoading();
            });
        }
    }

    scrollView = ()=> {
        return(
            <SpringScrollView
                inverted
                ref={ref => (this._scrollView = ref)}
                loadingFooter={MessageMyHeader}
                onLoading={()=>this.startLoading()}
                allLoaded={this.state.allLoaded}
                onTouchEnd={()=>{
                    this.setState({showbottom:false,showExp:false});
                }}
                tapToHideKeyboard={true}
                contentStyle={{minHeight : "100%"}}
                onScroll={({nativeEvent:{contentOffset:{x, y}}})=>{}}
            >
                {
                    this.getChannelListView(this.state.dataSources, 'all')
                }
            </SpringScrollView>
        );
    }

    sendaMessage = (jsonTxt) => {
        let messageArr = this.state.dataSources;
        let historyArr = [];
        if (messageArr.length == 0){
            messageArr.push(jsonTxt);
        } else {
            historyArr.push(jsonTxt);
            messageArr = messageArr.concat(historyArr);
        }
        if (this.shareData && this.isShare){
            this.setState({dataSources:messageArr,showBox:true},()=>{
                this.isShare = false;
            });
        } else {
            this.setState({dataSources:messageArr},()=>{
                this.isShare = false;
            });
        }
        if (this._scrollView) {
            this._scrollView.scrollTo({x:0,y: 0,animated:true});
        }
    }

    shareSuccess= (jsonTxt)=>{
        // 分享过来要说的话
        this.sendaMessage(jsonTxt);
    }

    _faceClick = (face)=>{
        this._sendaMessage.faceClick(face);
    }

    bottomView = ()=>{
        const { bottomHeight } = this.state;
        return(
            <View>
                {/*发送button*/}
                <IMSendBottomView
                    ref={ref => (this._sendaMessage = ref)}
                    sendaMessage={this.sendaMessage}
                    voiceorText={this.state.voiceorText}
                    addbutton={this.addbutton}
                    switchVoice={()=>{this.setState({voiceorText:!this.state.voiceorText,showbottom:false,editorType:false,showExp:false})}}
                    showExpression={()=>{
                        this.setState({showExp:true,showbottom:false,voiceorText:true});
                        dismissKeyboard();
                    }}
                    onBlur={()=>{this.setState({editorType:false})}}
                    onFocus={()=>{this.setState({showbottom:false,editorType:true,showExp:false})}}
                />
                {/*更多功能*/}
                {
                    this.state.showbottom ?
                        <IMMoreBottomView
                            heightView={bottomHeight}
                            sessionInfo={this.state.sessionInfo}
                            sendGoodsBack={this.sendaMessage}
                            listeningscallback={this.listeningscallback}
                        /> : null
                }
                {/*表情*/}
                {
                    this.state.showExp ?
                        <View style={[{backgroundColor:'#ffffff',height:bottomHeight,width:'100%'}]}>
                            <IMFace callback = {this._faceClick}/>
                        </View> : null
                }
                {/*打电话*/}
                {
                    this.state.showLine ?
                        <PopupWindow visible={this.state.showLine} mOpacity={1}
                                     backgroundColor="#40404030" onClose={()=>{this.setState({showLine: false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width, bottom: 0}]}>
                                <DropDownMenu callback={(num)=>{
                                    this.setState({showLine: false},()=>{
                                        this._rightView.showLineOff(num);
                                    });
                                }} mText = {this.phoneList} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :null
                }
            </View>
        );
    }

    render() {

        let serviceName = this.state.sessionInfo && this.state.sessionInfo.merchantName ? this.state.sessionInfo.merchantName : this.state.sessionInfo && this.state.sessionInfo.nickname ? this.state.sessionInfo.nickname : '';
        if (this.titleName && this.titleName.length > 0) {
            serviceName = this.titleName;
        }
        return (
            <MenuProvider style={styles.container}>
                {/*由于平台不兼容，做平台判断*/}
                <View style={[styles.container]}>
                    <TitleBar leftView={this.getBackView()} titleView={util.filter365Name(serviceName)} rightView={ (this.state.sessionInfo && this.state.sessionInfo.merchantCode) || this.kfName  ? <IMRightView ref={ref => (this._rightView = ref)} showLine={()=>{this.setState({showLine:true});}} kfName={this.kfName} phoneList={this.phoneList} sessionInfo={this.state.sessionInfo}/> : null}/>
                    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : ''} style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                        {/*列表*/}
                        <View style={[styles.container,{backgroundColor: '#EEEEEE'}]}>
                            {this.scrollView()}
                        </View>
                        {this.bottomView()}
                    </KeyboardAvoidingView>
                </View>
                {
                    this.state.showBox ?
                        <IMshareSuccessBox
                            visible={this.state.showBox}
                            leaveChat={()=>{this.setState({showBox:false})}}
                            returnSharePage={()=>{
                                if (this.shareData && this.goBackKey){
                                    this.props.navigation.goBack(this.goBackKey);
                                }
                            }}
                        /> : null
                }
                {
                    this.state.showShare?<IMShareModule data={this.longShareData} shareShow={this.state.showShare} cancleShare={()=>{this.setState({showShare:false})}}/>:null
                }
            </MenuProvider>
        );
    }
}

class MessageMyHeader extends LoadingFooter {
    render() {
        return(
            <View style={[styles.centerView,{width:screenW,height:30}]}>
                {
                    allLoadedFooter ?
                        <TextView numberOfLines={1} style={[{fontSize:14, color: '#9f9f9f', fontWeight:'400'}]}>{'没有更多了'}</TextView>
                        :
                        <ActivityIndicator color={"#525758aa"}/>
                }
            </View>
        );
    }
}
