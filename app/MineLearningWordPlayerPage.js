"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {  
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    FlatList,
    Platform,
    Dimensions,
    ScrollView,
    RefreshControl,
    StatusBar,
    BackHandler} from 'react-native';

import styles from "./core/styles";
import api from "./core/api";
import Display from "./core/Display";
import press from "./core/press";
import NavView from "./core/NavView";
import util from "./core/util";
import UserView from "./core/UserView";

import constant from "./core/constant";
import VideoCache from "./component/VideoCache";
import FitImage from "./FitImage";
import Divider from "./component/Divider";
import ImageCache from "./component/ImageCache";
import TitleBar from "./component/TitleBar";
import ArrowRight from "./component/ArrowRight";
import TextView from "./component/TextView";
import MultiView from "./component/multiview";
import ButtonText from "./component/ButtonText";
import PagePlayerVideo from "./component/PagePlayerVideo";
import AliyunVideo from "./component/AliyunVideo";
import StatusBarAndroid from "./component/StatusBarAndroid";
import StatusBarIOS from "./component/StatusBar";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//学习园地播放页面
class MineLearningWordPlayerPage extends NavView {

    constructor(props) {
        super(props);

        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.source = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.source)
        {
            this.source = this.props.navigation.state.params.source;
        }
        var icon = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.icon)
        {
            icon = this.props.navigation.state.params.icon;
        }
        var titleStr = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.titleStr)
        {
            titleStr = this.props.navigation.state.params.titleStr;
        }
        var sourceType = null;
        if (this.source) {
            if (util.isAudio(this.source.uri)) {
                sourceType = 'audio';
            }else if (util.isVideo(this.source.uri)) {
                sourceType = 'video';
            }
        }

        this.state = {
            status:'content',
            list:[],//纵向列表
            listOther:[],//横向列表
            bFullScreen:false,
            source:this.source,
            audioBgUrl:icon,
            titleStr:titleStr,
            sourceType:sourceType,
        }
    }

    componentDidMount() {
        this.load();
        this.loadOther();
        if(Platform.OS === 'android'){
            //初始化颜色
            StatusBar.setBarStyle("light-content"); //状态栏文字颜色
        }
    }
    componentWillUnmount(){
        if(Platform.OS === 'android'){
            StatusBar.setBarStyle("dark-content"); //状态栏文字颜色
        }
    }

    loadOther = () => {
        //读取横向滑动的media列表
        if (this.state.sourceType && this.state.sourceType == 'video') {
            if (api.d.user && api.d.user.promoter && api.d.user.promoter == 1) {
                api.promoter_biz_doc_page_filter("promoter", 0, 8, 'audio', this.loadOtherSuccess, this.loadOtherError);
            }else{
                api.promoter_biz_doc_page_filter("all", 0, 8, 'audio',this.loadOtherSuccess, this.loadOtherError);
            }
        }else {
            if (api.d.user && api.d.user.promoter && api.d.user.promoter == 1) {
                api.promoter_biz_doc_page_filter("promoter", 0, 8, 'video', this.loadOtherSuccess, this.loadOtherError);
            }else{
                api.promoter_biz_doc_page_filter("all", 0, 8, 'video',this.loadOtherSuccess, this.loadOtherError);
            }
        }
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;
        this.setState({status:'loading'});
        if (api.d.user && api.d.user.promoter && api.d.user.promoter == 1) {
            api.promoter_biz_doc_page_filter("promoter", this.pageIndex, this.pageLimit, this.state.sourceType, this.loadSuccess, this.loadError);
        }else{
            api.promoter_biz_doc_page_filter("all", this.pageIndex, this.pageLimit, this.state.sourceType,this.loadSuccess, this.loadError);
        }

        // if(this.source && this.source.uri && util.isVideo(this.source.uri)){
        //     api.convert_vod_info(this.source.uri,this.convertSuccess,this.convertError);
        // }

    }

    loadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        if (api.d.user && api.d.user.promoter && api.d.user.promoter == 1) {
            api.promoter_biz_doc_page_filter("promoter", this.pageIndex, this.pageLimit, this.state.sourceType, this.loadSuccess, this.loadError);
        }else{
            api.promoter_biz_doc_page_filter("all", this.pageIndex, this.pageLimit, this.state.sourceType, this.loadSuccess, this.loadError);
        }
        this.setState({status:'loading'});

    }
    convertSuccess = (status, resultCode, message, data) =>{
        if(data && data.desUri){
            this.setState({source:api.toSource(data.desUri)});
        }else{
            this.setState({source:this.source ? this.source:''});
        }
    }

    convertError = (status, resultCode, message, data) =>{
        this.setState({source:this.source ? this.source:''});
    }

    loadSuccess =(status, resultCode, message, data)=> {
        if (data) {
            var list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }

            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({list:list, status:'content'});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    }

    loadError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    loadOtherSuccess =(status, resultCode, message, data)=> {
        if (data) {
            var list = this.state.listOther;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }

            this.setState({listOther:list});
        }
    }

    loadOtherError =(status, resultCode, message, data)=> {
    }

    //上拉刷新
    _onRefresh(){
        if(this.state.isLoadMore){
            return;
        }
        this.setState({list:[], listOther:[]});
        this.load();
        this.loadOther();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        if(this.isLoadMore || !this.more || this.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    selectOther = (data) => {
        if (data) {
            let sourceData = {uri:data.url};
            let playType = 'video';
            if (util.isAudio(data.url)) {
                playType = 'audio';
            }

            this.source = sourceData;
           // this.state.sourceType = playType;
            this.setState({source:sourceData, audioBgUrl:data.icon, titleStr:data.titleStr, sourceType:playType},()=>{
                this.load();
                this.loadOther();
            });
        }
    }

    selectVideo = (data) => {
        if (data) {
            var sourceData = {uri:data.url};
            var playType = 'video';
            if (util.isAudio(data.url)) {
                playType = 'audio';
            }else{
                this.source = {uri:data.url};
                api.convert_vod_info(data.url,this.convertSuccess,this.convertError);
            }
            this.setState({source:sourceData, audioBgUrl:data.icon, titleStr:data.titleStr, sourceType:playType});
        }
    }

    getOtherListView = (videoListData) => {
        var fileArr = [];

        for (var i = 0; i < videoListData.length; i++) {
            let index = i;
            let cache = null;
            let item = videoListData[i];

            if (util.isAudio(item.url)) {
                cache = <TouchableOpacity key={index} style={[styles.center, {width:Display.w1(155), height:Display.w1(60), marginRight:Display.w1(10), paddingLeft:Display.w1(5), borderRadius:2, backgroundColor: "#f4f4f4"}]}
                                          onPress={press.onPress(this.selectOther, {
                                              url: item.url,
                                              icon:item.icon,
                                              titleStr: item.title
                                          })}>
                    <View style={[styles.centerView, styles.line]}>
                        {
                            item.icon ?
                                <ImageCache width={Display.w1(50)} height={Display.w1(50)}
                                            source={api.toSource(item.icon)} borderRadius={2}/>
                                :
                                <ImageCache width={Display.w1(50)} height={Display.w1(50)}
                                            source={api.toSource('https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/miniProgramBusiness/assets/learning_garden.jpg')} borderRadius={2}/>
                        }
                        <View style={[styles.center, {marginLeft:Display.w1(10)}]}>
                            <TextView style={{fontSize: 14, color:'#323232', width:Display.w1(85)}} ellipsizeMode={"tail"} numberOfLines={2}>{item.title}</TextView>
                        </View>
                    </View>
                </TouchableOpacity>
            } else if (util.isVideo(item.url)) {
                cache = <TouchableOpacity key={index} style={[styles.center, {width:Display.w1(155), height:Display.w1(60), marginRight:Display.w1(10), paddingLeft:Display.w1(5), borderRadius:2, backgroundColor: "#f4f4f4"}]}
                                          onPress={press.onPress(this.selectOther, {
                                              url: item.url,
                                              icon:item.icon,
                                              titleStr: item.title
                                          })}>
                    <View style={[styles.centerView, styles.line]}>
                        <ImageCache width={Display.w1(50)} height={Display.w1(50)} source={api.toSource(util.videoShotImg(item.url))} borderRadius={2}/>
                        <View style={[styles.center, {marginLeft:Display.w1(10)}]}>
                            <TextView style={{fontSize: 14, color:'#323232', width:Display.w1(85)}} ellipsizeMode={"tail"} numberOfLines={2}>{item.title}</TextView>
                        </View>
                    </View>
                </TouchableOpacity>
            }

            fileArr.push(cache)
        }
        return (
            <View style={[styles.line, styles.middle]}>
                {
                    fileArr
                }
            </View>
        );
    }

    getVideoListView = (videoListData) => {
        var fileArr = [];

        for (var i = 0; i < videoListData.length; i++) {
            let index = i;
            var cache = null;
            var item = videoListData[i];
            if (util.isAudio(item.url)) {
                cache = <TouchableOpacity key={"video" + index} style={[styles.line, styles.middle, {marginBottom:Display.w1(16)}]}
                                          onPress={press.onPress(this.selectVideo, {
                                              url: item.url,
                                              icon:item.icon,
                                              titleStr: item.title,
                                          })}>
                    <View style={[styles.centerView, {width:Display.w1(90), height:Display.w1(90), backgroundColor:'#000000', borderRadius: 2}]}>
                        {
                            item.icon ?
                                <ImageCache width={Display.w1(90)} height={Display.w1(90)}
                                            source={api.toSource(item.icon)} borderRadius={2}/>
                                :<ImageCache width={Display.w1(90)} height={Display.w1(90)}
                                             source={api.toSource('https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/miniProgramBusiness/assets/learning_garden.jpg')} borderRadius={2}/>
                        }
                        <View style={[styles.center, styles.middle, styles.absolute, {
                            width: Display.w1(90),
                            height: Display.w1(90)
                        }]}>
                            <Image style={{width: Display.w1(30), height: Display.w1(30)}}
                                   source={require("./img/icon/VideoPlayer/audio.png")}></Image>
                        </View>
                    </View>
                    <View style={[ {marginTop:Display.w1(10),marginLeft:Display.w1(20), height:Display.w1(90)}]}>
                        <View style={[styles.flex]}>
                            <TextView style={{fontSize: 14, color:'#323232', width:Display.w1(220)}} ellipsizeMode={"tail"} numberOfLines={4}>{item.title}</TextView>
                        </View>
                        {
                            item.duration ?
                                <View style={[styles.flex, styles.center]}>
                                    <TextView style={{fontSize: 14, color:'#a0a0a0'}}>{item.duration}</TextView>
                                </View>
                                :
                                null
                        }
                    </View>
                </TouchableOpacity>
            } else if (util.isVideo(item.url)) {
                cache = <TouchableOpacity key={"video" + index} style={[styles.line, styles.middle, {marginBottom:Display.w1(16)}]}
                                          onPress={press.onPress(this.selectVideo, {
                                              url: item.url,
                                              icon:item.icon,
                                              titleStr: item.title
                                          })}>
                    <View>
                        <ImageCache width={Display.w1(90)} height={Display.w1(90)}
                                    source={api.toSource(util.videoShotImg(item.url))} borderRadius={2}/>
                        <View style={[styles.center, styles.middle, styles.absolute, {
                            width: Display.w1(90),
                            height: Display.w1(90)
                        }]}>
                            <Image style={{width: Display.w1(60), height: Display.w1(60), borderRadius: 2}}
                                   source={require("./img/merchant/videoDefault.png")}></Image>
                        </View>
                    </View>
                    <View style={[{marginTop:Display.w1(10),marginLeft:Display.w1(20), height:Display.w1(90)}]}>
                        <View style={[styles.flex]}>
                            <TextView style={{fontSize: 14, color:'#323232', width:Display.w1(220)}} ellipsizeMode={"tail"} numberOfLines={3}>{item.title}</TextView>
                        </View>
                        {
                            item.duration ?
                                <View style={[styles.flex, styles.center]}>
                                    <TextView style={{fontSize: 14, color:'#a0a0a0'}}>{item.duration}</TextView>
                                </View>
                                :
                                null
                        }
                    </View>
                </TouchableOpacity>
            }
            fileArr.push(cache);
        }
        return (
            <View>
                {
                    fileArr
                }
            </View>
        );
    }

    fullScressOnPress = (bFullScreen) => {
        this.setState({bFullScreen:bFullScreen});
    }

    renderContentView = () => {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;
        var otherStr = this.state.sourceType && this.state.sourceType == 'video' ? '推荐音频教学' : '推荐视频教学';
        var listStr = this.state.sourceType && this.state.sourceType == 'video' ? '相关视频教学' : '相关音频教学';

        //全屏
        var videoHeight = this.state.bFullScreen ? '100%' : Display.w1(250);

        return (
            <View style={styles.container}>
                <View style={{width:constant.WINDOW.width,height:Display.w1(45),backgroundColor:"#323232"}}></View>
                <PagePlayerVideo width={'100%'} height={videoHeight} source={this.state.source} audioBgSource={this.state.audioBgUrl} titleStr={this.state.titleStr} exitViewOnPress={this.exitView} FullScreenOnPress={this.fullScressOnPress} bFullScreen={this.state.bFullScreen}/>
                <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15),paddingTop:Display.w1(12)}}>
                    <TextView style={[styles.fontDeepMid14]}>{this.state.titleStr}</TextView>
                </View>
                {
                    !this.state.bFullScreen ?
                        <ScrollView style={[styles.container,{backgroundColor:"#ffffff"}]}
                                    refreshControl={
                                        <RefreshControl
                                            refreshing={this.isRefreshing}
                                            onRefresh={this._onRefresh.bind(this)}
                                        />
                                    }
                                    onScroll={this._onScroll.bind(this)}
                        >
                            {
                                this.state.listOther.length > 0 ?
                                    <View style={{paddingLeft:Display.w1(15), marginTop:Display.w1(20)}}>
                                        <TextView style={[styles.fontDeepMid14,{marginBottom:Display.w1(5)}]}>{otherStr}</TextView>
                                        <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
                                            {
                                                this.getOtherListView(this.state.listOther)
                                            }
                                        </ScrollView>
                                    </View>
                                    :
                                    null
                            }
                            {
                                this.state.list.length > 0 ?
                                    <View style={{paddingLeft:Display.w1(15), marginTop:Display.w1(20)}}>
                                        <TextView style={[styles.fontDeepMid14,{marginBottom:Display.w1(15)}]}>{listStr}</TextView>
                                        {
                                            this.getVideoListView(this.state.list)
                                        }
                                    </View>
                                    :
                                    null
                            }
                            {more}
                        </ScrollView>
                        :null
                }
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
export default MineLearningWordPlayerPage;