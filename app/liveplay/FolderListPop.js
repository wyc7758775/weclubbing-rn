/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Dimensions,
    Easing,
    Animated,
    BackHandler,
    RefreshControl,
    FlatList,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    Modal, Platform
} from "react-native";

import styles from "../core/styles";
import Display from '../core/Display';
import constant from "../core/constant";
import api from "../core/api";
import TextView from "../component/TextView";
import FolderItem from "./FolderItem";
import FolderRoowItem from "./FolderRoowItem";
import HtmlContent from "../HtmlContent"
import NomalEmpty from "../empty/NomalEmpty";
import FolderTopViewItem from "./FolderTopViewItem";
import Orientation from 'react-native-orientation';
/**
 * 资料库列表弹窗
 */
class FolderListPop extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            bShowAnimated:false,
            bHide:true,
            payCode:'',
            errorMessage:'',
            productList:[],
            isRefreshing:false,
        };
        this.pageIndex = 1;
        this.pageLimit = 10;
        this.more = false;
        this.isRefreshing = false;
    }

    static defaultProps = {
        userId:null,
        topViewList:null,
        isUserType:null,
        onSsendFolder:null,
        onMapViewPress:null,
        onClose:null,
        winWidth: api.d.WWIDTH,
        winHeight: api.d.WHEIGHT,
        curOrt:'PORTRAIT', //默认竖屏 //LANDSCAPE
        requstCurOrt:null,
    };

    props : {
        userId:any,
        topViewList:any,
        onSsendFolder:any,
        onMapViewPress:any,
        onClose:any,
        isUserType:PropTypes.bool,
        winWidth: PropTypes.number,
        winHeight: PropTypes.number,
        curOrt:PropTypes.string,
        requstCurOrt:any,
    };

    requstCurOrt= () => {
        if(this.props.requstCurOrt){
            this.props.requstCurOrt();
        }
    }
    show = () => {
        this.setState({bHide:false});
        this.loadData();
    }

    hide = () => {
        //this.setState({bHide:true});
        if(this.animateView){
            this.animateView.destory();
        }
    }
    componentDidUpdate(){
    }

    componentDidMount() {
        this.loadData();
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
    }
    componentWillUnmount(){
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
    }

    openDetail = (data) => {
        if(data&&data.url){
            switch (data.typeId) {
                case "1"://视频类型
                    // DeviceEventEmitter.emit('NavView',{func:'navigate', name:"PlayVideoView",options:{source:{uri:data.url,gpsdata:data, titleStr:data.title}}});
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"AliyunPlayView",options:{url:data.url}});
                    break;
                case "2"://图片类型
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MediaPageView",options:{list:[data.url],gpsdata:data, index:0}});
                    break;
                case "3"://文档类型
                    if(data.url.startsWith("https")){
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"HtmlContent",options:{content:{title:data.title,url:"https://vip.ow365.cn/?i=20952&ssl=1&furl="+data.url,gpsdata:data}}});
                    }else{
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"HtmlContent",options:{content:{title:data.title,url:"http://vip.ow365.cn/?i=20952&furl="+data.url,gpsdata:data}}});
                    }
                    break;
                case "4"://音乐类型
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"HtmlContent",options:{content:{title:data.title,url:data.url,gpsdata:data}}});
                    break;
                case "5"://3D类型
                    if(data.url){
                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"HtmlContent",options:{content:{title:data.title,url:data.url,gpsdata:data}}});
                    }else{
                        if(data && data.address && data.lng && data.lat){
                            let address=data.address.replace(/\s/g,"");
                            let lng=parseFloat(data.lng);
                            let lat=parseFloat(data.lat);
                            this.onGpsPress(data);
                            //DeviceEventEmitter.emit('NavView',{func:'navigate', name:"HtmlMapView",options:{location:{lng:lng, lat:lat, addr:address, name:"定位导航"}}});
                            //DeviceEventEmitter.emit('NavView',{func:'navigate', name:"LocationFullScreen",options:{location:{lng:lng, lat:lat, addr:address, name:"定位导航"}}});
                        }
                    }
                    break;
                default:
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"HtmlContent",options:{content:{title:data.title,url:data.url,gpsdata:data}}});
                    break;
            }
            this.requstCurOrt();
        }else if(data&&data.url==null){
            if(data.typeId=="5"){
                if(data && data.address && data.lng && data.lat){
                    this.onGpsPress(data);
                    this.requstCurOrt();
                }

            }

        }
    }
    onGpsPress= (data) => {
        if(this.props.onMapViewPress){
            this.props.onMapViewPress(data);
        }
        // if(data && data.address && data.lng && data.lat){
        //
        //     let address=data.address.replace(/\s/g,"");
        //     var lng=parseFloat(data.lng);
        //     var lat=parseFloat(data.lat);
        //     DeviceEventEmitter.emit('NavView',{func:'navigate', name:"HtmlMapView",options:{location:{lng:lng, lat:lat, addr:address, name:"定位导航"}}});
        //     // DeviceEventEmitter.emit('NavView',{func:'navigate', name:"LocationFullScreen",options:{location:{lng:lng, lat:lat, addr:address, name:"定位导航"}}});
        // }
    }
    loadData = () =>{
        if (this.isRefreshing){
            return;
        }
        if(this.props== null||this.props==undefined||this.props.userId==null||this.props.userId==undefined){return}
        this.pageIndex = 1;
        var params = {};
        params.index = this.pageIndex;
        params.limit = this.pageLimit;
        params.userId=this.props.userId;
        params.fileStatus=1;
        this.isRefreshing = true;

        api.getFolderFileStatus(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);

    }

    loadMoreData =()=>{
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        var params = {};
        params.index = this.pageIndex;
        params.limit = this.pageLimit;
        params.userId=this.props.userId;
        params.fileStatus=1;
        api.getFolderFileStatus(params, this.loadMoreSuccess, this.internalRewardEventPageError);
    }

    internalRewardEventPageSuccess =(status, resultCode, message, data)=>{

        if (data) {
            var datafilelist=[];
            if(data&&data.length>0){
                this.more = this.pageLimit == data.length;
                this.isRefreshing = false;
                this.isLoadMore = false;
                for(var i=0;i<data.length;i++){
                    if(data[i].typeId!="-1"){
                        datafilelist.push(data[i]);
                    }
                }

            }else {
                this.more = false;
            }
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({productList:datafilelist});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
        }
    }
    loadMoreSuccess =(status, resultCode, message, data)=>{

        if (data) {
            var datafilelist=this.state.productList;
            if(data&&data.length>0){
                this.more = this.pageLimit == data.length;
                this.isRefreshing = false;
                this.isLoadMore = false;
                var arrylist=[];
                for(var i=0;i<data.length;i++){
                    if(data[i].typeId!="-1"){
                        datafilelist.push(data[i]);
                    }
                }
            }else {
                this.more = false;
            }
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({productList:datafilelist});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
        }
    }
    internalRewardEventPageError =(status, resultCode, message, data)=>{
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
    }

    onBackAndroid = () => {
        // if (this.bHide){
        //     return false;
        // }
        // this.hide();
        //return true;
    };

    checkPinSuccess = (status, resultCode, pin, message, data) =>{
    }
    checkPinError = (status, resultCode, message, data) =>{
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }
    oLongPress = (data) => {
        if(this.props.onSsendFolder){
            this.props.onSsendFolder(data,'file');
        }

    }
    onClose = (data) => {
        if(this.props.onClose){
            this.props.onClose(data);
        }
    }
    //上拉刷新
    _onRefresh(){
        if(this.isLoadMore){
            return;
        }
        if(this.props.userId){
            this.loadData();
        }

    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {

        if(this.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            if(this.props.userId){

                this.loadMoreData();
            }
        }
    }

    flatListItem = (data) => {
        var item = data.item;
        if(item){
            return(
                <View>
                    {
                        this.props.isUserType ? <View key={"File" + item.id} style={[styles.centerView,{width:constant.WINDOW.width,marginBottom: Display.w1(2)}]}>
                                <FolderRoowItem onPress={this.openDetail} oLongPress={this.oLongPress} onGpsPress={this.onGpsPress} data={item} isUserType={this.props.isUserType}/>
                            </View>:
                            <View key={"File" + item.id} style={[styles.centerView,{width:constant.WINDOW.width, marginBottom: Display.w1(2)}]}>
                                <FolderItem onPress={this.openDetail} oLongPress={this.oLongPress} onGpsPress={this.onGpsPress}  data={item} isUserType={this.props.isUserType}/>
                            </View>
                    }
                </View>
            )
        }
    }

    topViewListItem = (data) => {
        var item = data.item;
        if(item){
            return(
                <View>
                    <View key={"top" + item.id} style={[styles.centerView,{width:constant.WINDOW.width,marginBottom: Display.w1(2)}]}>
                        <FolderTopViewItem onPress={this.openDetail} onClose={this.onClose} onGpsPress={this.onGpsPress} data={item} isUserType={this.props.isUserType}/>
                    </View>
                </View>
            )
        }
    }
    topView = () => {
        let winWidth = this.props.curOrt == 'PORTRAIT'? this.props.winWidth : this.props.winHeight;
        return(
            <View style={[styles.center,{width:winWidth,paddingTop:Display.w1(15),paddingBottom:Display.w1(8),backgroundColor:"#ffffff"}]}>
                <View style={[styles.line,styles.centerView]}>
                    <TextView style={[styles.fontDeep16]}>资料库</TextView>
                </View>
                {this.props.topViewList&&this.props.topViewList.length>0?<View>
                    <View style={[styles.line, styles.left, styles.middle, {
                        height: Display.w1(30),
                        marginLeft: Display.w1(15)
                    }]}>
                        <TextView style={[styles.fontDeep16]}>首页展示</TextView>
                    </View>
                    <FlatList
                        style={{backgroundColor: 'transparent'}}
                        renderItem={this.topViewListItem}
                        data={this.props.topViewList}
                        keyExtractor={this._keyExtractor}
                        removeClippedSubviews={Platform.OS === 'android'}
                        showsVerticalScrollIndicator={false}
                        numColumns={1}
                        key={"top" + 1}
                        ref={scrollView => this.scrollView = scrollView}
                        onScroll={this._onScroll.bind(this)}
                        scrollEventThrottle={50}

                    />
                    <View style={[{
                        width: constant.WINDOW.width,
                        height: Display.w1(4),
                        marginTop: Display.w1(8),
                        marginBottom: Display.w1(8),
                        backgroundColor: "#ededed"
                    }]}/>
                </View>:null
                }

                <View style={[styles.line,styles.left,styles.middle,{height:Display.w1(30),marginLeft:Display.w1(15)}]}>
                    <TextView style={[styles.fontDeep16]}>文件列表</TextView>
                </View>


            </View>
        )

    }


    render() {
        let winWidth = this.props.curOrt == 'PORTRAIT'? this.props.winWidth : this.props.winHeight;
        let winHeight=this.props.curOrt == 'PORTRAIT'?this.props.winHeight*5/7:this.props.winHeight;
        var topView = this.topView();
        var numColumns=1;
        if(this.props.isUserType){
            numColumns=1;
        }else{
            numColumns=3;
        }
        return (
            <View style={[styles.container,{width:winWidth,backgroundColor:'#ededed', height:winHeight}]}>
                {topView}
                <FlatList
                    style={{backgroundColor:'transparent'}}
                    renderItem={this.flatListItem}
                    data={this.state.productList}
                    keyExtractor={this._keyExtractor}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                !this.isRefreshing ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/> : null
                            }

                        </TouchableOpacity>
                    }
                    removeClippedSubviews={Platform.OS === 'android'}
                    showsVerticalScrollIndicator={false}
                    numColumns={1}
                    key={numColumns}
                    ref={scrollView => this.scrollView = scrollView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}

                />
            </View>
        );
    }
}
export default FolderListPop;
