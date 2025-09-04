import React from "react";
import {
    DeviceEventEmitter,
    Dimensions,
    FlatList,
    Image,
    NativeModules,
    Platform,
    RefreshControl,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../core/NavView";
import styles from "../../core/styles";
import constant from "../../core/constant";
import Display from "../../core/Display";
import press from "../../core/press";
import TextView from "../../component/TextView";
import TitleBar from "../../component/TitleBar";
import NomalEmpty from "../../empty/NomalEmpty";
import MultiView from "../../component/multiview";
import LiveRecordedItem from "../view/LiveRecordedItem";
import liveApi from "../service";
import liveUtil from "../liveUtil";
import api from "../../core/api";
import Toast from "react-native-root-toast";
import AlertPopupBox from "../../component/AlertPopupBox";
import FooterView from "../../component/FooterView";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
const LivePlayViewNativeModulePlay = NativeModules.LivePlayView;
const LivePlayViewNativeModulePush = NativeModules.LivePushView;
export default class LiveRecordedList extends NavView {

    constructor(props) {
        super(props);

        this.chatroomId = null;
        this.pageCallback = null;
        this.beginToLivePlay = 0;
        this.liveType = 'push';
        this.merchantCode = null;
        const { chatroomId, pageCallback, beginToLivePlay, liveType, merchantCode } = this.props.navigation.state.params;
        if (chatroomId){
            this.chatroomId = chatroomId;
        }
        if (pageCallback){
            this.pageCallback = pageCallback;
        }
        if (beginToLivePlay){
            this.beginToLivePlay = beginToLivePlay;
        }
        if (liveType){
            this.liveType = liveType;
        }
        if (merchantCode){
            this.merchantCode = merchantCode;
        }

        this.itemIndex = -1;
        this.state = {
            status:"content",
            list:[],
            showAlert:false,
            alertData:null,
            slectedIndex:this.itemIndex,
            recordingStatus:0,
        };
        this.index = 1;
        this.limit = 10;
        this.playData = null;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.liveData = null;
        this.loadingHint = '加载中...';
        this.checkVideo = false;
    }

    componentWillMount() {
        this.pastDuePayListener = DeviceEventEmitter.addListener('pastDuePay', this.recordingService);
    }

    componentDidMount() {
        //获取增值服务（总共录制数量）
        this.recordingService();
        this.load();
    }

    componentWillUnmount(){
        this.pastDuePayListener && this.pastDuePayListener.remove();
        if (this.checkVideo) {
            this.pageCallback({type:'check'});
        }
    }

    load = () => {
        if (this.isRefreshing) {
            return;
        }
        this.isRefreshing = true;
        this.index = 1;
        if (this.chatroomId){
            this.setState({status:'loading'});
            liveApi.recordingHistoryPage(this.index,this.limit,this.chatroomId,this.recordingHistoryListSuccess, this.recordingHistoryListError);
        }
    }

    loadMore = () => {
        if (this.isLoadMore || this.isRefreshing) {
            return
        }
        this.isLoadMore = true;
        if (this.FooterView) {
            this.FooterView.setLoadding(true)
        }
        this.index = this.index + 1;
        if (this.chatroomId){
            liveApi.recordingHistoryPage(this.index,this.limit,this.chatroomId,this.recordingHistoryListSuccess, this.recordingHistoryListError);
        }
    }

    recordingHistoryListSuccess  = (status, resultCode, message, data) => {
        if (data){
            let cuIndex = -1;
            let list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1 && this.index == 1) {
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }
            list.map((item,index)=>{
                if (item && item.isPlay == 1){
                    cuIndex = index;
                }
            })
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.more = false;
            if (data.list.length === 0) {
                if (this.FooterView) {
                    this.FooterView.setLoadding(false)
                    this.FooterView.setEnd(true)
                }
            }
            this.setState({list:list,slectedIndex:cuIndex,status:'content'});
        } else {
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if (this.FooterView) {
                this.FooterView.setLoadding(false)
                this.FooterView.setEnd(true)
            }
            this.setState({slectedIndex:-1,status:'content'});
        }
    }

    recordingHistoryListError  = (status, resultCode, message, data) => {
        console.warn('Error', message, data);
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        if (this.FooterView) {
            this.FooterView.setLoadding(false)
        }
        this.setState({status:'content'});
    }

    recordingService = () => {
        if (this.merchantCode){
            liveApi.recordingServiceCount(this.merchantCode,this.recordingServiceCountSuccess, this.recordingServiceCountError);
        }
    }

    recordingServiceCountSuccess  = (status, resultCode, message, data) => {
        if (data != null && data != undefined){
            this.setState({recordingStatus:data.status});
        }
    }

    recordingServiceCountError  = (status, resultCode, message, data) => {
        console.warn(message, data);
    }

    //上拉刷新
    _onRefresh() {
        if (this.isRefreshing|| this.isLoadMore) {
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if (this.isRefreshing || this.isLoadMore || this.more) {
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.loadMore();
        }
    }

    footView = () => {
        return (
            <View>
                {
                    this.state.list.length > 0 ?
                        <FooterView ref={(ref) => {
                            this.FooterView = ref;
                        }} callback={this.loadMore}></FooterView> : null

                }
            </View>
        )
    }


    showCusNameInput = () => {

    }

    btnCusType =(name)=> {

    }

    selectedItem = (data,index) => {
        console.warn(data);
        this.setState({slectedIndex:index,playData:data});
    }

    recordScreenPlay = (playData,index,type) => {
        if (type == 'set'){
            if (this.beginToLivePlay == 1){
                liveUtil.AlertGeneralPopup("正在直播中",'当前正在直播中，无法播放录播视频，是否关闭当前直播并开启播放？','取消','关闭并播放',()=>{

                    let param = {};
                    param.bool = true;
                    if(Platform.OS === "ios"){
                        LivePlayViewNativeModulePush.stopPush();
                    }else {
                        NativeModules.LivePlayNativeModule.jsToJava("stopPush",param,events=>{});
                        NativeModules.LivePlayNativeModule.jsToJava("stopPreview",param,events=>{});
                    }
                    // 有录制停止录制
                    liveApi.recordingTaskStop(this.chatroomId,(status, resultCode, message, data) => {

                    });
                    this.loadingHint = '正在关闭直播，请稍候...';
                    this.setState({status:'loading'});
                    this.pageCallback({type:'down'});
                    let radarTime = setInterval(() => {
                        this.beginToLivePlay = 0;
                        this.itemIndex = index;
                        if (playData && this.chatroomId && playData.file_id && playData.video_url){
                            // 停止播放源,先停止，再播放
                            liveApi.recordingHistoryStopPlay(this.chatroomId,(status, resultCode, message, data) => {
                                // 设置播放源
                                this.playData = playData;
                                liveApi.recordingHistorySetPlay(this.chatroomId,playData.file_id,playData.video_url,this.recordingSetPlaySuccess, this.recordingSetPlayError);
                            }, (status, resultCode, message, data) => {
                                console.warn('停止失败', message, data);
                            });
                        }
                        this.loadingHint = '加载中...';
                        this.setState({status:'content'});
                        radarTime && clearTimeout(radarTime);

                    }, 5000);
                },()=>{

                });
            }else{
                this.itemIndex = index;
                if (playData && this.chatroomId && playData.file_id && playData.video_url){
                    // 停止播放源,先停止，再播放
                    liveApi.recordingHistoryStopPlay(this.chatroomId,(status, resultCode, message, data) => {
                        // 设置播放源
                        this.playData = playData;
                        this.loadingHint = '正在为您切换，请稍候...';
                        this.setState({status:'loading'});
                        liveApi.recordingHistorySetPlay(this.chatroomId,playData.file_id,playData.video_url,this.recordingSetPlaySuccess, this.recordingSetPlayError);
                    }, (status, resultCode, message, data) => {
                        console.warn('停止失败', message, data);
                    });
                }
            }
        } else {
            this.openPlayView(playData);
        }
    }

    openPlayView = (data) => {
        this.liveData = data;
        if (this.beginToLivePlay == 1){
            let param = {
                title:'提示',
                sureText:'前往',
                cancelText:'取消',
                type:'check',
                content:'当前正在直播中，前往观看录播视频会关闭当前直播，是否前往',
            }
            this.setState({alertData:param,showAlert:true});
        }else {
            this.jumpToWatch(data);
        }
    }

    alertOnPressSure = () => {
        const { alertData } = this.state;
        if (alertData && alertData.type && this.liveData){

            if (alertData.type == 'check'){
                // 前往查看视频
                let param = {};
                param.bool = true;
                if(Platform.OS === "ios"){
                    LivePlayViewNativeModulePush.stopPush();
                }else {
                    NativeModules.LivePlayNativeModule.jsToJava("stopPush",param,events=>{});
                    NativeModules.LivePlayNativeModule.jsToJava("stopPreview",param,events=>{});
                }
                this.jumpToWatch(this.liveData);

            } else if (alertData.type == 'delete'){
                // 删除视频
                if (this.liveData && this.liveData.file_id) {
                    liveApi.recordingHistoryDel(this.liveData.file_id,(status, resultCode, message, data) => {
                        Toast.show('删除成功', {duration: Toast.durations.SHORT, position: -120});
                        this.load();
                        this.pageCallback({type:'del'});
                    }, (status, resultCode, message, data) => {
                        Toast.show('删除失败', {duration: Toast.durations.SHORT, position: -120});
                    });
                }

            }
        }

        this.setState({showAlert:false});
    }

    alertOnPressCancel = () => {
        this.setState({showAlert:false});
    }

    jumpToWatch = (data) => {
        if (this.beginToLivePlay == 1){
            this.pageCallback({type:'down'});
        }else {
            this.pageCallback({type:'closedVideo'});
        }
        if (data && data.video_url){
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"AliyunPlayView",options:{url:data.video_url}});
            this.checkVideo = true;
            //DeviceEventEmitter.emit('NavView',{func:'navigate', name:"PlayVideoView",options:{source:{uri:data.video_url}}});
            // if (this.beginToLivePlay == 1){
            //     this.pageCallback({type:'down'});
            //     this.beginToLivePlay = 0;
            // }
            // this.pageCallback({type:'down'});
            this.beginToLivePlay = 0;
        }
    }

    popupDownMenu = (num,text,data) => {
        if (text == '停止播放'){
            // 停止播放源
            liveApi.recordingHistoryStopPlay(this.chatroomId,(status, resultCode, message, data) => {
                console.warn('停止成功', message, data);
                this.setState({slectedIndex:-1},()=>{
                    if (this.pageCallback){
                        this.pageCallback({type:'set',statu:false});
                    }
                });
            }, (status, resultCode, message, data) => {
                console.warn('停止失败', message, data);
            });
        }else if (text == '删除'){
            this.liveData = data;
            if (data && data.file_id) {
                let param = {
                    title:'通知',
                    sureText:'删除',
                    type:'delete',
                    content:'是否删除该视频文件？',
                }
                this.setState({alertData:param,showAlert:true});
            }
        }else if (text == '编辑'){
            if (data && data.file_name && data.file_bg && data.file_id) {
                let parame = {description:data.file_name,bgUrl:data.file_bg,file_id:data.file_id,id:this.chatroomId};
                if (Platform.OS === 'ios') {
                    this.props.navigation.push("LiveInfoEditor", {chatroomId: this.chatroomId, data:parame, newSuccessCallback:()=>{
                            this.load();
                        }});
                }else {
                    this.openView("LiveInfoEditor", {chatroomId: this.chatroomId, data:parame, newSuccessCallback:()=>{
                            this.load();
                        }});
                }
            }

        }
    }

    flatListItem=(data)=>{
        let item = data.item;
        return(
            <View key={'id'+item.id}>
                <LiveRecordedItem data={item}
                                  itemIndex={data.index}
                                  slectedIndex={this.state.slectedIndex}
                                  recordScreenPlay={this.recordScreenPlay}
                                  popupDownMenu={this.popupDownMenu}
                                  liveType={this.liveType}
                                  beginToLivePlay={this.beginToLivePlay}
                />
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index" + index;
    }

    // 确认
    openDetermine =()=> {
        const { playData } = this.state;
    }

    recordingSetPlaySuccess  = (status, resultCode, message, data) => {
        // 播放后修改直播间标题与封面
        if (this.playData && this.playData.file_bg && this.playData.file_name && this.chatroomId){
            let params = {};
            params.bgUrl = this.playData.file_bg;
            params.chatroomId = this.chatroomId;
            params.description = this.playData.file_name;
            api.updateChatroomInfo(params);
        }
        this.setState({slectedIndex:this.itemIndex,status:'content'});
        let closeData = {type:'set',statu:true,playUrl:this.playData.video_url};
        if (this.pageCallback){
            this.pageCallback(closeData);
        }else {
            DeviceEventEmitter.emit('liveClose', closeData)
        }
        Toast.show('设置成功，录播开始', {duration: Toast.durations.SHORT, position: -120});
    }

    recordingSetPlayError  = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        console.warn('设置失败', message, data);
        Toast.show(message, {duration: Toast.durations.SHORT, position: -120});
    }

    rightView = () => {
        return(
            <View style={[styles.middle]}>
                <TouchableOpacity style={[styles.centerView,{marginRight:Display.w1(16),width:Display.w1(60),height:Display.w1(30)}]} onPress={press.onPress(this.openDetermine)}>
                    <TextView style={[styles.fontTitle14,{color:global_mainColor.mainColor}]}>确定播放</TextView>
                </TouchableOpacity>
            </View>
        );
    }

    toBuy = () => {
        DeviceEventEmitter.emit('NavView', {func: 'navigate', name: "MerchantAddServices", options:{defSelectServicesCode:['merchant.live.record']}});
    }

    renderContentView = () => {
        const { alertData, showAlert, recordingStatus } = this.state;
        let emptyTitle = '暂无录播内容';
        if (recordingStatus == -1){
            emptyTitle = '未开通直播录播增值服务';
        } else if (recordingStatus == 0){
            emptyTitle = '直播录播增值服务已过期';
        } else if (recordingStatus == 1){
            if (this.state.list.length == 0){
                emptyTitle = '暂无录播内容';
            }
        }

        return (
            <View style={[styles.container,{backgroundColor:'#F6F6F6'}]}>
                <TitleBar leftView={this.getBackView()} titleView={"录播管理"}/>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent={this.footView}
                    scrollEventThrottle={50}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                this.state.status != "loading" && this.state.list.length == 0 ?
                                    <View style={[styles.centerView,{height:constant.WINDOW.width,width:'100%'}]}>
                                        <Image source={require("../../img/empty/merchantNomalEmpty.png")} style={{width:Display.w1(120),height:Display.w1(120)}}></Image>
                                        <View style={[{marginTop:Display.w1(26)}]}>
                                            <TextView style={{fontSize:14,color:"#5fa4e9"}}>{emptyTitle}</TextView>
                                        </View>
                                        {
                                            recordingStatus == -1 ?
                                                <TouchableOpacity onPress={press.onPress(this.toBuy)} style={[styles.centerView,{width:Display.w1(80),height:Display.w1(28),backgroundColor:global_mainColor.mainColor,borderRadius:14,marginTop:Display.w1(16)}]}>
                                                    <TextView style={{fontSize:12,color:"#ffffff"}}>{'前往开通'}</TextView>
                                                </TouchableOpacity> : null
                                        }
                                    </View>:null
                            }
                        </TouchableOpacity>
                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                />
                <AlertPopupBox alertData={alertData} showAlert={showAlert} onPressSure={this.alertOnPressSure} onPressCancel={this.alertOnPressCancel}/>
            </View>

        )
    }
    //onEmptyPress={reLoad}
    render() {
        return (
            <View style={[styles.container,{backgroundColor:'#F6F6F6'}]}>
                <MultiView status={this.state.status} emptyImgSource={require("../../img/empty/orderEmpty.png")} loadingHint={this.loadingHint}  emptyBtnText={"刷新"} renderContentView={this.renderContentView} />
            </View>
        );
    }
}
