import React, {Component} from 'react';
import {
    View, Image,TouchableOpacity,Platform,
    FlatList, PanResponder, Dimensions, Animated, Easing, ActivityIndicator, AppState
} from 'react-native';

import PropTypes from "prop-types";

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
const SPEED_SLOW = 500; //缓慢切换页面速度，毫秒
const KEY = 'videoIndexKey'
export default class PlayerListIOS extends Component {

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
    }
    componentDidMount(): void {
        //初始化
        //添加监听
        AppState.addEventListener('change', this._handleAppStateChange);
        this.timerListener = setInterval(this.isTopScreen , 600);
    }
    componentWillUnmount(): void {
        AppState.removeEventListener('change', this._handleAppStateChange);
        this.timerListener && clearInterval(this.timerListener);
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
                this.setState({paused:true},()=>{
                    this.videoListRef.pause();
                })
            }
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

    // 三种类型恢复位置，或者上下滑动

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

    /*
    * 取图片第 x 帧
    */
    videoShotImg = function (uri) {
        if (!uri) {
            return '';
        }
        return uri + '?x-oss-process=video/snapshot,t_0,f_jpg,w_0,h_0,m_fast';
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
                    <ListDetailUI listType={this.props.listType} exitView = {this.props.exitView} data={item} shortVideoHome={this.props.shortVideoHome} uiType={this.props.uiType}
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
                <ListDetailUI listType={this.props.listType} exitView = {this.props.exitView} data={item} shortVideoHome={this.props.shortVideoHome} uiType={this.props.uiType}
                              eventDetail={this.props.eventDetail} deleteOnPress={this.props.deleteOnPress} titleBar={this.props.titleBar} editOnPress={this.props.editOnPress}/>
            </View>
        )
    }
    _keyExtractor = (item, index) => ("item"+index);

     _onViewableItemsChanged = ( viewableItems ) => {
        // 这个方法为了让state对应当前呈现在页面上的item的播放器的state
        // 也就是只会有一个播放器播放，而不会每个item都播放
        // 可以理解为，只要不是当前再页面上的item 它的状态就应该暂停
        // 只有100%呈现再页面上的item（只会有一个）它的播放器是播放状态
        // if (viewableItems.length === 1) {
        //     setCurrentItem(viewableItems[0].index);
        // }
    }

    render() {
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
            >
                <View style={{
                    position:'absolute',
                    width:constant.WINDOW.width,
                }}>
                    <StatusBarAndroid isWhite={true}/>
                    <StatusBarIOS/>
                </View>
                {/*列表图片占位*/}
                <FlatList
                    ref={(flatList) => this._flatList = flatList}
                    data={data}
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
                    pagingEnabled={true}
                    removeClippedSubviews={true}
                    getItemLayout={(item, index) => {
                        return { length: this.state.height, offset: this.state.height * index, index };
                    }}
                    onViewableItemsChanged={this.onViewableItemsChanged}
                    keyExtractor={(item, index) => index.toString()}
                    viewabilityConfig={{
                        viewAreaCoveragePercentThreshold: 60, // item滑动80%部分才会到下一个
                    }}
                />

            </View>
        );
    }

}
