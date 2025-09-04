import React, {Component} from 'react';
import {
    View, Image,TouchableOpacity,Platform,
    FlatList, PanResponder, Dimensions, Animated, Easing, ActivityIndicator, AppState,
    InteractionManager
} from 'react-native';

import PropTypes from "prop-types";

import IdleTimerManager from 'react-native-idle-timer';

import constant from "../../core/constant";
import AliyunPlayListView from "./AliyunPlayListView";
import CoverImage from "./CoverImage";
import styles from "../../core/styles"
import Display from "../../core/Display";
import ListDetailUI from "../../shortVideo/component/ListDetailUI";
import StatusBarAndroid from "../StatusBarAndroid";
import StatusBarIOS from "../StatusBar";
import TextView from "../TextView";
import api from "../../core/api";
import AliyunPlayListSecondView from "./AliyunPlayListSecondView";
import PlayerLoading from "./PlayerLoading";
/**
 *
 *  视频列表组件，滑动的只是视频的截图封面和UI封面，播放视频的组件是唯一的，只是切换播放视频源
 */

const { width, height } = Dimensions.get("window");
const refreshTop = Display.w1(70);
const TYPE_BACK = "BACK";
const TYPE_UP = "UP";
const TYPE_DOWN = "DOWN";
const SPEED_FAST = 200; //快速切换页面速度，毫秒
const SPEED_SLOW = 400; //缓慢切换页面速度，毫秒
const KEY = 'videoIndexKey'
export default class PlayerList extends Component {

    constructor() {
        super();
        this.state = {
            sports: new Animated.Value(-height), // 设置初始值
            list:[],
            page:0,
            paused:false,
            refreshing:false,
            releaseRefresh:false,
            offsetY: new Animated.Value(0),
            height:height,
            loadingMore:false,
            moreData:true,
        }

        this.startTimestamp = 0 // 拖拽开始时间戳（用于计算滑动速度）
        this.endTimestamp = 0 // 拖拽结束时间戳用于计算滑动速度）
        this.page = 0; // 首次展示第一条数据（page 最小值为0，即从0开始，1为第二个条目）

        //标记哪个已经标记过了,以传进来的id作为唯一标识，以作为播放视频的标识
        //要吗重新添加，要吗往后添加，就是
        this.addSourceMap = {};
        //是否还有更多数据
        this.moreData = true;
        this.loadingMore = false;

    }

    componentWillMount() {
        this.panResponder();
    }
    componentDidMount(): void {
        // 保持屏幕亮屏
        IdleTimerManager.setIdleTimerDisabled(true);

        //初始化
        if(this.props.data){
            this.initAddSource(this.props.data);
        }
        //添加监听
        this.animatedListener();
        AppState.addEventListener('change', this._handleAppStateChange);
        this.timerListener = setInterval(this.isTopScreen , 600);
    }
    componentWillUnmount(): void {
        // 屏幕熄屏
        IdleTimerManager.setIdleTimerDisabled(false);

        AppState.removeEventListener('change', this._handleAppStateChange);
        this.timerListener && clearInterval(this.timerListener);
        if (Platform.OS === 'ios') {
            if(this.videoListRef){
                this.videoListRef.stop();
            }
        }
    }

    _handleAppStateChange=(e)=>{
        if(AppState.currentState == "background"){
            if(this.videoListRef){
                this.setState({paused:true},()=>{
                    this.videoListRef.pause();
                })
            }
        }else if(AppState.currentState == "active"){
            //this.videoRef && this.videoRef.resume();
            //this.videoListRef.pause();
        }
    }

    ///如果列表不在最顶层就暂停
    isTopScreen = () =>{
        var scenes = api.d.scenes;
        if (scenes && scenes.length > 0) {
            let name = 'ShortVideoDetailList';
            if(this.props.listType == 'second'){
                name = 'ShortVideoDetailListSecond';
            }
            if (scenes[scenes.length - 1].route.routeName !== name) {
                if(!this.state.paused){
                    this.setState({paused:true},()=>{
                        this.videoListRef.pause();
                    })
                }

            }
        }
    }

    //初始化添加
    initAddSource = (data) =>{
        if(data && data.length>0){
            this.addSourceMap = {};
            let arr = [];
            for(let i = 0;i<data.length;i++){
                let item = data[i];
                //判断一下
                if(!this.addSourceMap[item.id]){
                    this.addSourceMap[item.id] = item;
                    if(this.videoListRef){
                        const source = this.getSource(item);
                        if(source){
                            item.source = source;
                            this.videoListRef.addSource(source,item.id + "")
                        }
                    }
                    arr.push(item);
                }
            }
            this.setState({list:arr});

            //第一次进来的时候，数量过少时候加载
            if(arr.length < 5){
                //判断一下页面剩余多少，加载更多,只管调用不管其他
                if(this.state.list.length - this.page < 5){
                    if(this.moreData){
                        this.props.onLoadMore();
                    }
                }
            }
        }
    }
    //继续添加
    addMoreSource =(data)=>{
        if(data && data.length>0){
            if(!this.addSourceMap){
                this.addSourceMap = {};
            }
            let arr = this.state.list;
            for(let i = 0;i<data.length;i++){
                let item = data[i];
                if(!this.addSourceMap[item.id]){
                    this.addSourceMap[item.id] = item;
                    arr.push(item);
                    if(this.videoListRef){
                        const source = this.getSource(item);
                        if(source){
                            item.source = source;
                            this.videoListRef.addSource(source,item.id + "")
                        }
                    }
                }
            }
            this.setState({list:arr})
        }
    }

    //加载更多结束
    loadEnd = () =>{
        if(this.loadingMore){
            this.setState({loadingMore:false});
            this.loadingMore = false;
            this.callOffsetYDistance(TYPE_BACK, - Display.w1(160),0)
        }
    }

    //加载更多结束
    setMoreData = (more) =>{
        this.setState({moreData:more});
    }

    //获取source
    getSource = (data) =>{
        let url = ''
        try{
            if(data && data.jsonUrl){
                const array = JSON.parse(data.jsonUrl);
                for(let i = 0;i<array.length;i++){
                    if(array[i].type == 'video'){
                        url = array[i].value;
                        break;
                    }
                }
            }
        }catch (e) {
        }
        return url;
    }

    animatedListener = () =>{
        this.state.offsetY.addListener((obj)=>{
            if(obj && obj.value){
                if(this._flatList){
                    if(Platform.OS == 'ios'){
                        this._flatList.setNativeProps({top: obj.value});
                    }else{
                        this._flatList.scrollToOffset({offset: this.page * this.state.height - obj.value});
                    }

                }
                if(this._refView){
                    this._refView.setNativeProps({top: obj.value});
                }
            }
        })
    }
    // 三种类型恢复位置，或者上下滑动
    callOffsetYDistance = (type,cuValue,toValue, speed) =>{
        //设置两档速度，如果快读则快点，速度慢则慢点
        let duration = !speed || speed > 300 ? SPEED_SLOW : SPEED_FAST;
        if(type == TYPE_BACK){ //回弹
            //初始化
            this.state.offsetY.setValue(cuValue);
            Animated.timing(
                this.state.offsetY,
                {
                    toValue: toValue,
                    duration: 300,
                    easing: Easing.out(Easing.ease),
                    useNativeDriver:true,
                }
            ).start(()=>{
                //动画完成后回调
                if(this._refView && Platform.OS == 'android'){
                    this._refView.setNativeProps({top: 0});
                }

                //动画结束恢复位置
                if(this._flatList){
                    this._flatList.scrollToIndex({ animated: true, index: this.page });
                    if(Platform.OS == 'ios'){
                        this._flatList.setNativeProps({top: 0});
                        if(this._refView){
                            this._refView.setNativeProps({top: 0});
                        }
                    }
                }
            });
        }else if(type == TYPE_UP){//上滑
            //初始化
            if(this.page != 0){
                this.state.offsetY.setValue(cuValue);
                Animated.timing(
                    this.state.offsetY,
                    {
                        toValue: toValue,
                        duration: duration,
                        easing: Easing.linear(Easing.ease),
                        useNativeDriver:true,
                    }
                ).start(()=>{
                    //动画完成后回调
                    this.page -= 1;
                    if(this.videoListRef && this.state.list[this.page] && this.state.list[this.page].id){
                        this.videoListRef.moveTo(this.state.list[this.page].id + "");
                    }
                    //去掉封面，给一秒钟视频加载时间，怕网络差，后续再优化
                    setTimeout(()=>{
                        this.setState({page:this.page,paused:false})
                    },200)

                    if(this._refView && Platform.OS == 'android'){
                        this._refView.setNativeProps({top: 0});
                    }

                    //动画结束恢复位置
                    if(this._flatList){

                        this._flatList.scrollToIndex({ animated: true, index: this.page });

                        setTimeout(()=>{
                            if(Platform.OS == 'ios'){
                                this._flatList.setNativeProps({top: 0});
                                if(this._refView){
                                    this._refView.setNativeProps({top: 0});
                                }
                            }
                        },250)
                    }

                    //回调切换雷达
                    if(this.props.changeCallBack){
                        this.props.changeCallBack(this.state.list[this.page])
                    }
                });
            }
        }else if(type == TYPE_DOWN){//下滑
            //初始化
            if(this.state.list.length!==(this.page+1)){
                this.state.offsetY.setValue(cuValue);
                Animated.timing(
                    this.state.offsetY,
                    {
                        toValue: toValue,
                        duration: duration,
                        easing: Easing.linear(Easing.ease),
                        useNativeDriver:true,
                    }
                ).start(()=>{
                    //动画完成后回调
                    this.page += 1;
                    if(this.videoListRef && this.state.list[this.page] && this.state.list[this.page].id){
                        this.videoListRef.moveTo(this.state.list[this.page].id + "");
                    }
                    //去掉封面，给一秒钟视频加载时间，怕网络差，后续再优化
                    setTimeout(()=>{
                        this.setState({page:this.page,paused:false})
                    },200)


                    if(this._refView && Platform.OS == 'android'){
                        this._refView.setNativeProps({top: 0});
                    }

                    //动画结束恢复位置
                    if(this._flatList){
                        this._flatList.scrollToIndex({ animated: true, index: this.page });
                        setTimeout(()=>{
                            if(Platform.OS == 'ios'){
                                this._flatList.setNativeProps({top: 0});
                                if(this._refView){
                                    this._refView.setNativeProps({top: 0});
                                }
                            }
                        },250)
                    }

                    //判断一下页面剩余多少，加载更多,只管调用不管其他
                    if(this.state.list.length - this.page < 5){
                        if(this.moreData){
                            if(this.props.onLoadMore){
                                this.props.onLoadMore();
                            }
                        }
                    }

                    //回调切换雷达
                    if(this.props.changeCallBack){
                        this.props.changeCallBack(this.state.list[this.page])
                    }
                });
            }
        }
    }

    static defaultProps = {
        refreshing:null,
        sources:[],
        initIndex:0,
        exitView:null,
        onLoadMore:null,
        shortVideoHome: null,
        eventDetail: null,
        deleteOnPress: null,
        titleBar:null,
        editOnPress:null,
        uiType: 'C',
        changeCallBack:null,
        listType:"first",
    };

    props : {
        refreshing:any,
        sources:any,
        data:any,
        initIndex:any,
        exitView:any,
        onLoadMore:any,
        shortVideoHome: PropTypes.func,
        eventDetail: PropTypes.func,
        deleteOnPress: PropTypes.func,
        titleBar: any,
        editOnPress: PropTypes.func,
        uiType: PropTypes.string,
        changeCallBack: PropTypes.func,
        listType: PropTypes.string,
    };

    refreshingList = () =>{
        if(this.props.refreshing){
            this.props.refreshing();
        }else{
            this.setState({refreshing:false,releaseRefresh:false})
            if(this._refRefresh){
                this._refRefresh.setNativeProps({top:-refreshTop});
            }
        }
    }

    panResponder = () => {
        this._panResponder = PanResponder.create({
            // 要求成为响应者：
            //onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => false,
            onMoveShouldSetPanResponder: (evt, gestureState) => true,
            onMoveShouldSetPanResponderCapture: (evt, gestureState) => true,

            onPanResponderGrant: (evt, gestureState) => {
                // 开始手势操作。给用户一些视觉反馈，让他们知道发生了什么事情！
                // 滑动开始，记录时间戳
                this.startTimestamp = evt.nativeEvent.timestamp
            },
            onPanResponderMove: (evt, gestureState) => {
                // 最近一次的移动距离为gestureState.move{X,Y}
                // 从成为响应者开始时的累计手势移动距离为gestureState.d{x,y}
                // 滑动纵向距离
                let y = gestureState.dy
                // 实时改变滑动位置
                if (y > 0) {
                    //重新加载
                    if(this.page > 0){
                        if(Platform.OS == 'ios'){
                            this._flatList.setNativeProps({top: y});
                        }else{
                            this._flatList.scrollToOffset({animated: true,offset: this.page*this.state.height-y});
                        }
                        //this._flatList.scrollToOffset({animated: true,offset: this.page*this.state.height-y});
                        if(this._refView){
                            this._refView.setNativeProps({top: y});
                        }
                    }else{
                        //切换页面
                        // if(this._refRefresh){
                        //     if(!this.state.refreshing){
                        //         if(y > refreshTop){
                        //             this.setState({releaseRefresh:true});
                        //             if(y > Display.w1(160)){
                        //                 this._refRefresh.setNativeProps({top: Display.w1(160)});
                        //             }else{
                        //                 this._refRefresh.setNativeProps({top:y});
                        //             }
                        //         }else{
                        //             this._refRefresh.setNativeProps({top:y});
                        //         }
                        //     }
                        // }
                    }
                } else if(y<=0){
                    if(this.state.list.length !== this.page+1){
                        //y = Math.abs(y)
                        if(Platform.OS == 'ios'){
                            this._flatList.setNativeProps({top: y});
                        }else{
                            this._flatList.scrollToOffset({animated: true, offset: this.page * this.state.height - y});
                        }
                        if(this._refView){
                            this._refView.setNativeProps({top: y});
                        }
                    }else{
                        //最后一页,下拉刷新，滑到最后三个前，提前获取数据，不过拉到底也要刷新
                        if(!this.loadingMore || !this.state.moreData){
                            y = Math.abs(y)
                            if(y > refreshTop && this.state.moreData){
                                this.loadingMore = true;
                                this.setState({loadingMore:true});
                                if(this.props.onLoadMore){
                                    this.props.onLoadMore();
                                }
                                //限制一直划上去
                            }
                            if(y <= Display.w1(160)){
                                if(this._refView){
                                    this._refView.setNativeProps({top: - y});
                                }

                                if(Platform.OS == 'ios'){
                                    this._flatList.setNativeProps({top: - y});
                                }else{
                                    this._flatList.scrollToOffset({animated: true, offset: this.page * this.state.height + y});
                                }
                            }

                        }
                    }
                }
            },
            onPanResponderRelease: (evt, gestureState) => {
                // 用户放开了所有的触摸点，且此时视图已经成为了响应者。
                // 一般来说这意味着一个手势操作已经成功完成。
                // 滑动结束时间戳
                this.endTimestamp = evt.nativeEvent.timestamp
                // 滑动距离，根据滑动距离与时间戳计算是否切换到下一个条目
                let y = gestureState.dy
                if (y > 0) {
                    ///设置正在刷新中
                    if(this.page == 0 && ( y > refreshTop || this.state.releaseRefresh) && !this.state.refreshing){
                        this.setState({refreshing:true,releaseRefresh:false});
                        if(this._refRefresh){
                            this._refRefresh.setNativeProps({top:refreshTop});
                        }
                        //调用刷新函数
                        this.refreshingList();
                    }

                    // 滑动距离大于屏幕1半，开启动画，滑动到下一个界面，或者滑动速度很快，并且滑动距离大于20，也滑动到下一个条目
                    if (y > this.state.height / 2 || (this.endTimestamp - this.startTimestamp < 300 && y > 20)) {
                        this.callOffsetYDistance(TYPE_UP, gestureState.dy,this.state.height,this.endTimestamp - this.startTimestamp)
                    }else{
                        //回弹
                        this.callOffsetYDistance(TYPE_BACK, gestureState.dy,0)
                    }

                    // if(this._flatList){
                    //     this._flatList.scrollToIndex({ animated: true, index: this.page });
                    // }
                } else if (y < 0) {
                    y = Math.abs(y)
                    // 滑动距离大于屏幕1半，开启动画，滑动到下一个界面，或者滑动速度很快，并且滑动距离大于20，也滑动到下一个条目
                    if ( this.state.list.length != this.page+1 && (y > this.state.height / 2 || ((this.endTimestamp - this.startTimestamp < 300) && y > 20)) ) {
                        this.callOffsetYDistance(TYPE_DOWN,gestureState.dy,-this.state.height ,this.endTimestamp - this.startTimestamp)
                    }else{
                        //回弹
                        if(this.state.list.length == this.page+1 && this.loadingMore && this.state.moreData){
                            //正在加载中不回弹
                        }else{
                            if(this.state.list.length == this.page+1 &&!this.state.moreData){
                                this.callOffsetYDistance(TYPE_BACK,gestureState.dy,0)
                            }else{
                                this.callOffsetYDistance(TYPE_BACK,-Display.w1(160),0)
                            }
                        }

                    }
                }

                //点击事件
                if( Math.abs(y) < 15 && (this.endTimestamp - this.startTimestamp < 200)){
                    if(this.videoListRef){
                        if(!this.state.paused){
                            this.setState({paused:true},()=>{
                                this.videoListRef.pause();
                            })
                        }else{
                            this.setState({paused:false},()=>{
                                this.videoListRef.resume();
                            })
                        }
                    }
                }

                //恢复移动位置
                // if(this._refView){
                //     this._refView.setNativeProps({bottom: 0});
                // }
            },
            // onPanResponderTerminate: (evt, gestureState) => {
            //     // 另一个组件已经成为了新的响应者，所以当前手势将被取消。
            // },
            // onShouldBlockNativeResponder: (evt, gestureState) => {
            //     // 返回一个布尔值，决定当前组件是否应该阻止原生组件成为JS响应者
            //     // 默认返回true。目前暂时只支持android。
            //     return false;
            // },
        });
    }
    /*
    * 取图片第 x 帧
    */
    videoShotImg = function (uri) {
        if (!uri) {
            return '';
        }
        return uri + '?x-oss-process=video/snapshot,t_200,f_jpg,w_200,h_0,m_fast';
    };

    textShotImageItem = (data) =>{
        const item = data.item;
        const index = data.index;
        const source = this.getSource(item)
        //这个状态最好等视频加载完后去掉封面
        if(index == this.state.page){
            return (
                <TouchableOpacity activeOpacity={1} style={{
                    width:constant.WINDOW.width,
                    height:this.state.height,
                    backgroundColor:'#00000000'
                }}
                  onPress={()=>{
                      if(!this.state.paused){
                          this.setState({paused:true},()=>{
                              this.videoListRef.pause();
                          })
                      }else{
                          this.setState({paused:false},()=>{
                              this.videoListRef.resume();
                          })
                      }
                  }}
                >
                    <ListDetailUI currentIndex={this.state.page} index={index} listType={this.props.listType} exitView = {this.props.exitView} data={item} shortVideoHome={this.props.shortVideoHome} uiType={this.props.uiType}
                                  eventDetail={this.props.eventDetail} deleteOnPress={this.props.deleteOnPress} titleBar={this.props.titleBar} editOnPress={this.props.editOnPress}/>
                    {/* 暂停放在这里防止滑动不跟随 */}
                    {
                        this.state.paused ?
                            <View style={[
                                styles.centerView,{
                                    position:'absolute',
                                    width:constant.WINDOW.width,
                                    height:this.state.height,
                                }]}>
                                <Image
                                    style={{width:Display.w1(40),height:Display.w1(40)}}
                                    source={require("../../shortVideo/img/play.png")}
                                />
                            </View>:null
                    }
                </TouchableOpacity>
            )
        }
        return(
            <View style={[
                styles.centerView,{
                width:constant.WINDOW.width,
                height:this.state.height,
            }]}
            >
                <View>
                    <View style={[
                        styles.centerView,{
                            position:'absolute',
                            width:constant.WINDOW.width,
                            height:this.state.height,
                            backgroundColor:'#000000'
                        }]}>
                        <CoverImage
                            source={this.videoShotImg(source)}
                        ></CoverImage>
                    </View>
                    <ListDetailUI currentIndex={this.state.page} index={index} listType={this.props.listType} exitView = {this.props.exitView} data={item} shortVideoHome={this.props.shortVideoHome} uiType={this.props.uiType}
                                  eventDetail={this.props.eventDetail} deleteOnPress={this.props.deleteOnPress} titleBar={this.props.titleBar} editOnPress={this.props.editOnPress}/>
                </View>

            </View>
        )
    }
    _keyExtractor = (item, index) => ("item"+index);
    render() {

       // console.warn('renderlist')
        const data =[];
        for(let i = 0; i<this.state.list.length;i++){
            let item = this.state.list[i];
            //item.page = this.state.page;
            data.push(item);
        }
        return (
            <View
                onLayout={(e) => {
                    let {height} = e.nativeEvent.layout;
                    this.setState({height: height}) // 给头部高度赋值
                }}
                style={{
                    width:constant.WINDOW.width,
                    flex:1,
                    backgroundColor:'#000000'
                }}
                {...this._panResponder.panHandlers}
            >

                <View style={{
                    position:'absolute',
                    width:constant.WINDOW.width,
                }}>
                    <StatusBarAndroid isWhite={true}/>
                    <StatusBarIOS/>
                </View>
                {/*视频部分*/}
                <View style={{
                    position:'absolute',
                    width:constant.WINDOW.width,
                    height:this.state.height,
                    backgroundColor:'#00000000',
                    top:0,
                }}
                      ref={(refView) => this._refView = refView}
                >
                    {
                        this.props.listType != 'second' ?
                            <AliyunPlayListView
                                ref={ref => {
                                    this.videoListRef = ref;
                                }}
                                style={[{width:constant.WINDOW.width,height:this.state.height}]}
                                prepareAsyncParams={{
                                    type: 'url',
                                    url: this.state.list[0] && this.state.list[0].source ? this.state.list[0].source:'',
                                }}

                                onPlayingCallback={data => {

                                    //判断是否是这个类型消息
                                    if(data.nativeEvent && data.nativeEvent.currentTime){
                                        let currentTime = data.nativeEvent.currentTime/1000;
                                        if(this._refLoadingView){
                                            this._refLoadingView.setCurrentTime(currentTime);
                                        }
                                    }
                                    //判断加载到哪里
                                    if(data.nativeEvent && data.nativeEvent.buffered){
                                        let buffered = data.nativeEvent.buffered/1000;
                                        if(this._refLoadingView){
                                            this._refLoadingView.setBufferedTime(buffered);
                                        }
                                    }

                                }}
                            >
                            </AliyunPlayListView>:
                            <AliyunPlayListSecondView
                                ref={ref => {
                                    this.videoListRef = ref;
                                }}
                                style={[{width:constant.WINDOW.width,height:this.state.height}]}
                                prepareAsyncParams={{
                                    type: 'url',
                                    url: this.state.list[0] && this.state.list[0].source ? this.state.list[0].source:'',
                                }}

                                onPlayingCallback={data => {
                                    //判断是否是这个类型消息
                                    if(data.nativeEvent && data.nativeEvent.currentTime){
                                        let currentTime = data.nativeEvent.currentTime/1000;
                                        if(this._refLoadingView){
                                            this._refLoadingView.setCurrentTime(currentTime);
                                        }
                                    }
                                    //判断加载到哪里
                                    if(data.nativeEvent && data.nativeEvent.buffered){
                                        let buffered = data.nativeEvent.buffered/1000;
                                        if(this._refLoadingView){
                                            this._refLoadingView.setBufferedTime(buffered);
                                        }
                                    }

                                }}

                            >
                            </AliyunPlayListSecondView>
                    }

                </View>

                <View style={[styles.centerView,{
                    position:'absolute',
                    width:constant.WINDOW.width,
                    height:this.state.height,
                    backgroundColor:'#00000000',
                    top:0,
                }]}
                >
                    <PlayerLoading ref={(refView) => this._refLoadingView = refView }/>
                </View>
                {/*列表图片占位*/}
                <FlatList
                    ref={(flatList) => this._flatList = flatList}
                    data={this.state.list}
                    renderItem={this.textShotImageItem}
                    ListFooterComponent={
                        <View
                            style={[
                                styles.line,
                                styles.centerView,{
                                    width:constant.WINDOW.width,
                                    height:refreshTop,
                                }]}>
                            {
                                this.state.moreData ?
                                    <ActivityIndicator size="small" color="#ffffff"/>:null
                            }
                            <TextView style={{color:'#ffffff',fontSize:14,marginLeft:Display.w1(8)}}>{this.state.moreData ? '正在加载中 ...' :'没有更多数据了~~'}</TextView>
                        </View>

                    }
                    keyExtractor={this._keyExtractor}
                    scrollEnabled={false}
                />

            </View>
        );
    }

}
