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
    SafeAreaView,
    DeviceEventEmitter,
} from 'react-native'
import NavView from "../../core/NavView";
import IndustryConstant from "../../industry/IndustryConstant";
import styles from "../../core/styles";
import TitleBar from "../../component/TitleBar";
import {SpringScrollView} from "react-native-spring-scrollview";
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
import imTextUtil from "../util/imTextUtil";
import Toast from "react-native-root-toast";
import Sound from "react-native-sound";
import IMshareSuccessBox from "../component/IMshareSuccessBox";
import IMShareModule from "../component/IMShareModule";
import api from "../../core/api";
import {MenuProvider, Menu, MenuTrigger, MenuOptions, renderers,MenuOption} from "react-native-popup-menu";
import {IndexPath, LargeList} from "react-native-largelist-v3";
import NewsUtil from "../../merchantNews/NewsUtil";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
const { HZPushManager } = NativeModules;
const calendarManagerEmitter = new NativeEventEmitter(HZPushManager);
const dismissKeyboard = require('dismissKeyboard');
export default class ChatExample extends NavView {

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
        // if (this.props.navigation.state.params && this.props.navigation.state.params.messageHistory)
        // {
        //     this.messageHistory = this.props.navigation.state.params.messageHistory;
        // }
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
        this.screenW = Dimensions.get('window').width;
        this.screenH = Dimensions.get('window').height;

        this.state = {
            status:'content',
            dataSources:[{items: []}],
            viewHeight:0,
            sessionInfo:this.sessionInfo,
            voiceorText:true,
            showLine:false,
            showbottom:false,
            editorType:false,
            showExp:false,
            showMicrophone:false,
            listHeight:0,
            audioIndex:-1,
            list:[],
            allLoaded:false,
            showBox:false,
            showShare:false,
        }
        this.longShareData = null;
        this.isShare = false;
        this.imageHistoryArr = [];
    }
    componentWillMount() {
        // 新消息监听
        this.receiveMessage = calendarManagerEmitter.addListener('receiveMessage',this.receiveMessageContent);
        // 撤回监听
        this.recallNotice = calendarManagerEmitter.addListener('recallNoticeListening',this.recallNoticeListening);
        if (this.state.sessionInfo && this.state.sessionInfo.userId) {
            // 获取所有历史记录图片
            imUtil.getAllMessageImageHistory(this.state.sessionInfo.userId,0,(imageHistoryArr)=>{
                this.imageHistoryArr = imageHistoryArr;
            });
        }
        // 创建会话
        this.createaSessionList();
    }
    componentDidMount() {
        if (api.d.user && api.d.user.merchantCode){
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
        // 计算列表高度
        this.calculateHeight();
    }
    componentWillUnmount() {
        this.receiveMessage.remove();
        this.recallNotice && this.recallNotice.remove();
        if(this.selectDoctorCallBack){
            this.selectDoctorCallBack();
        }else {
            DeviceEventEmitter.emit('MessageCallbackRefresh',null);
        }
        if (this.shareData && this.goBackKey){
            this.props.navigation.goBack(this.goBackKey);
        }
        api.d.sessionId = null;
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
                if (delIndex != null) {
                    this.state.dataSources.splice(delIndex, 1);
                }
                this.setState({dataSources:list});
            }
        }
    }

    receiveMessageContent = (data) => {
        if (data && data != null && data != undefined){
            let obj = {};
            if(data.type){
                obj = data;
            }else{
                try{
                    obj = JSON.parse(data);
                }catch(e){}
            }
            if (this.state.sessionInfo) {
                if (this.state.sessionInfo.userId == obj.from){
                    let jsonTxt = '';
                    if(data.type){
                        jsonTxt = {ext:data};
                    }else {
                        jsonTxt = {text:data};
                    }
                    this.state.dataSources.push(jsonTxt);
                    this.setState({status:'content'});
                    imUtil.markAllMessagesAsRead(this.state.sessionInfo.userId,0);
                }
            }
        }
    }

    createaSessionList = () => {
        if (this.state.sessionInfo && this.state.sessionInfo.userId){
            imUtil.createaMessageSession(this.state.sessionInfo.userId,0,this.messageHistory,(list)=>{
                api.d.sessionId = this.state.sessionInfo.userId;
                if (list && list.length > 0){
                    const histories = this.state.dataSources;
                    for (let i = 0; i < list.length; i++)  {
                        let data = list[i];
                        if(Platform.OS === "ios"){
                            histories[0].items.unshift(data);
                        }else {
                            histories[0].items.unshift(data);
                        }
                    }
                    this.setState({dataSources:histories,status:'content'},()=>{
                        this.calculateHeight();
                    });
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
    }

    listeningscallback = (callbackData) => {
        let messageArr = this.state.dataSources;
        let list = [{items:[]}];
        messageArr[0].items.map((item,index)=>{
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
                    list[0].items.push(jsonTxt);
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
                            othersData={this.state.sessionInfo}
                            openLearnWeb={this.openLearnWeb}
                            chatType={0}
                            messageRecall={this.messageRecall}
                            listeningscallback={this.listeningscallback}
                            AudioPlayback={this.AudioPlayback}
                            audioIndex={this.state.audioIndex}
                            shareSuccess={this.shareSuccess}
                            sessionId={sessionId}
                            imageHistoryArr={this.imageHistoryArr}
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

    _heightForIndexPath = (path: IndexPath) => {
        // if (this.state.dataSources[path.section].items.length > 0) {
        //     const item = this.state.histories[path.section].items[path.row];
        //     let itemData = imUtil.parseTheMessage(item);
        //     let itemTextHeight = NewsUtil.getNewTextHeight(itemData.text);
        //     return itemTextHeight;
        // }else {
        //     return 50;
        // }
        return 50;
    }

    _renderItem = (path: IndexPath) => {
        const dataSource = this.state.dataSources[path.section].items[path.row];
        let itemData = imUtil.parseTheMessage(dataSource);
        let itemKey = dataSource && dataSource.timestamp ? dataSource.timestamp : itemData && itemData.timestamp ? itemData.timestamp : path.row;
        return (
                <IMChatContentItem
                    key={'message' + itemKey}
                    indexItem={path.row}
                    state={'others'}
                    data={dataSource}
                    othersData={this.state.sessionInfo}
                    openLearnWeb={this.openLearnWeb}
                    chatType={0}
                    messageRecall={this.messageRecall}
                    listeningscallback={this.listeningscallback}
                    AudioPlayback={this.AudioPlayback}
                    audioIndex={this.state.audioIndex}
                    shareSuccess={this.shareSuccess}
                    sessionId={this.state.sessionInfo && this.state.sessionInfo.userId ? this.state.sessionInfo.userId : ''}
                    imageHistoryArr={this.imageHistoryArr}
                    longShare={(data)=>{
                        this.longShareData = data;
                        this.setState({showShare:true})
                    }}
                    callBackItemHeight={(height)=>{
                        // viewHeight = viewHeight + height;
                        // if (i == videoListData.length - 1){
                        //     this.setState({viewHeight:viewHeight});
                        // }
                    }}
                />

        );
    };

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
                        this.setState({allLoaded:true},()=>{
                            Toast.show('没有更多了', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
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
                loadingFooter={ChineseWithLastDateFooter}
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
        messageArr[0].items.unshift(jsonTxt);
        if (this.shareData && this.isShare){
            this.setState({dataSources:messageArr,showBox:true},()=>{
                this.isShare = false;
                this.calculateHeight();
            });
        } else {
            this.setState({dataSources:[...messageArr]},()=>{
                this.isShare = false;
                this.calculateHeight();
            });
        }
        //
        // const histories = this.state.dataSources;
        // histories[0].items.unshift(jsonTxt);
        // this.setState({ dataSources: histories },()=>{
        //     this.calculateHeight();
        // });
    }

    shareSuccess= (jsonTxt)=>{
        // 分享过来要说的话
        this.sendaMessage(jsonTxt);
    }

    _faceClick = (face)=>{
        this._sendaMessage.faceClick(face);
    }

    bottomView = ()=>{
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
                {this.state.showbottom ? <IMMoreBottomView sessionInfo={this.state.sessionInfo} sendGoodsBack={this.sendaMessage}/> : null}
                {/*表情*/}
                <View style={[{backgroundColor:'#ffffff',height:this.state.showExp ? Display.w1(150) : 0,width:'100%'}]}>
                    <IMFace callback = {this._faceClick}/>
                </View>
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

    calculateHeight  = () => {
        let height = 0;
        if (this.state.dataSources[0].items.length > 0) {
            this.state.dataSources[0].items.map((item,index)=>{
                let itemTextHeight = imTextUtil.calculateHeightMessageBody(item);
                height += itemTextHeight;
            });
            console.warn(height + 'vi')
            this.setState({ listHeight:height  + 40 });
        }
    }

    render() {

        let serviceName = this.state.sessionInfo && this.state.sessionInfo.merchantName ? this.state.sessionInfo.merchantName : this.state.sessionInfo && this.state.sessionInfo.nickname ? this.state.sessionInfo.nickname : '';
        if (this.kfName){
            serviceName = IndustryConstant.Customer_NAME;
        }
        if (this.titleName && this.titleName.length > 0) {
            serviceName = this.titleName;
        }
        return (
            <MenuProvider style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                <TitleBar leftView={this.getBackView()} titleView={serviceName} rightView={ (this.state.sessionInfo && this.state.sessionInfo.merchantCode) || this.kfName  ? <IMRightView ref={ref => (this._rightView = ref)} showLine={()=>{this.setState({showLine:true});}} kfName={this.kfName} phoneList={this.phoneList} sessionInfo={this.state.sessionInfo}/> : null}/>
                {/*由于平台不兼容，做平台判断*/}
                {/*{*/}
                {/*    Platform.OS === "ios" ?*/}
                {/*        <KeyboardAvoidingView behavior="padding" style={[styles.container,{backgroundColor:'#f4f4f4'}]}>*/}
                {/*            <TitleBar leftView={this.getBackView()} titleView={serviceName} rightView={ (this.state.sessionInfo && this.state.sessionInfo.merchantCode) || this.kfName  ? <IMRightView ref={ref => (this._rightView = ref)} showLine={()=>{this.setState({showLine:true});}} kfName={this.kfName} phoneList={this.phoneList} sessionInfo={this.state.sessionInfo}/> : null}/>*/}
                {/*            /!*列表*!/*/}
                {/*            {this.scrollView()}*/}
                {/*            {this.bottomView()}*/}
                {/*        </KeyboardAvoidingView>*/}
                {/*        :*/}
                {/*        <View style={[styles.container]}>*/}
                {/*            <TitleBar leftView={this.getBackView()} titleView={serviceName} rightView={ (this.state.sessionInfo && this.state.sessionInfo.merchantCode) || this.kfName  ? <IMRightView ref={ref => (this._rightView = ref)} showLine={()=>{this.setState({showLine:true});}} kfName={this.kfName} phoneList={this.phoneList} sessionInfo={this.state.sessionInfo}/> : null}/>*/}
                {/*            <KeyboardAvoidingView style={[styles.container,{backgroundColor:'#f4f4f4'}]}>*/}
                {/*                /!*列表*!/*/}
                {/*                <View style={[styles.container,{backgroundColor: '#f4f4f4'}]}>*/}
                {/*                    {this.scrollView()}*/}
                {/*                </View>*/}
                {/*                {this.bottomView()}*/}
                {/*            </KeyboardAvoidingView>*/}
                {/*        </View>*/}
                {/*}*/}
                <View style={{ height: this.state.listHeight,maxHeight: screenH - 50 - 150 }}>
                    <LargeList
                        inverted
                        style={{backgroundColor:'#43b70b'}}
                        data={this.state.dataSources}
                        heightForIndexPath={(path: IndexPath) => {
                            if (this.state.dataSources[path.section].items.length > 0) {
                                const item = this.state.dataSources[path.section].items[path.row];
                                let itemTextHeight = imTextUtil.calculateHeightMessageBody(item);
                                console.warn(itemTextHeight)
                                return itemTextHeight;
                            }else {
                                return 50;
                            }
                        }}
                        renderIndexPath={this._renderItem}
                    />
                </View>
                <View style={{ flex:1 }}/>
                {this.bottomView()}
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
