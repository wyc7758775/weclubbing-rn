"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react'
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    FlatList,
    Platform,
    Text,
    Animated,
    Dimensions,
    ScrollView,
    RefreshControl,
    BackHandler,
    StyleSheet,
    PanResponder,
    NativeModules,
    NativeEventEmitter,
    AlertIOS,
    Alert
} from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import util from "../core/util";
import UserView from "../core/UserView";

import IMSessionItem from "./IMSessionItem";
import constant from "../core/constant";
import VideoCache from "../component/VideoCache";
import FitImage from "../FitImage";
import Divider from "../component/Divider";
import ImageCache from "../component/ImageCache";
import TitleBar from "../component/TitleBar";
import ArrowRight from "../component/ArrowRight";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import ActionView
    from "../component/ActionView";
import Toast from "react-native-root-toast";
import { Header } from 'react-navigation';
import * as OpenNativeModule from "../OpenNativeModule";
import ActionBar
    from "../component/ActionBar";
import SelectTheCardListItem from "./SelectTheCardListItem";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

var MessageModules = NativeModules.CalendarManager;
const { HZPushManager } = NativeModules;
const calendarManagerEmitter = new NativeEventEmitter(HZPushManager);
export class SelectTheCardList extends NavView {
    constructor(props) {
        super(props);

        this.selectDoctorCallBack = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.selectDoctorCallBack)
        {
            this.selectDoctorCallBack = this.props.navigation.state.params.selectDoctorCallBack;
        }

        this.translateY = -1600;
        this.state = {
            status:'loading',
            showShutdown:true,
            dataSource:[],
            isRefreshing:false,
            conversationId:'',
            list:[],
            sendData:{},
            grouplist:[],
            clerklist:[],
            userIdArr:[],
            selectedIndex:0,
            anStatus:false,
            longShow:false,
            groupListData:[],
            show: false,
            staffCount:0,
            sheetAnim1: new Animated.Value(this.translateY),
            sheetAnim2: new Animated.Value(this.translateY),
            sheetAnim3: new Animated.Value(this.translateY),
            sheetAnim4: new Animated.Value(this.translateY),
        }

        this._panResponder = PanResponder.create({
            onPanResponderRelease: this._handlePanResponderEnd
        })

        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){

    }

    load = () => {

        this.loadSessionList();

        var params = {};
        params.filter = null;
        api.getClerkMineListByFilter(params,this.clerkListSuccess, this.clerkListError);
    }

    loadSessionList = () => {

        if(Platform.OS === "ios"){

            MessageModules.getAllConversations()
                .then(events =>{
                    // console.warn(events);
                    if (events.length > 0) {
                        let userIdArr = [];
                        let dguserIdArr = [];
                        let dataSource = events;
                        this.setState({dataSource:dataSource});
                        for (let i = 0; i < dataSource.length; i++)  {
                            let data = dataSource[i];
                            userIdArr.push(data.userId);

                            let parameter = {};
                            parameter.id = data.userId;
                            if (data.type == 0){
                                parameter.type = 0;
                            } else if (data.type == 1){
                                parameter.type = 1;
                            }
                            dguserIdArr.push(parameter);
                        }
                        this.setState({userIdArr:userIdArr}, () =>{
                            if (dguserIdArr.length > 0){
                                let jsonStr = JSON.stringify(dguserIdArr);
                                api.HuanXinImMsgChatlist(jsonStr, this.HuanXinImUserListSuccess, this.HuanXinImUserListError);
                            }
                            // if (groupArr.length > 0){
                            //     this.ImGroupInfo(groupArr);
                            // }
                        });

                    }
                }).catch(error=>{
                if (error.code == '500'){
                    this.setState({list:[]});
                }
            });
        }else{
            OpenNativeModule.imGetAllConversations(events =>{
                if (events.length > 0) {
                    let userIdArr = [];
                    let dataSource = events;
                    this.setState({dataSource:dataSource});
                    for (let i = 0; i < dataSource.length; i++)  {
                        let data = dataSource[i];
                        userIdArr.push(data.userId);
                        //Toast.show('data='+data.count, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                    this.setState({userIdArr:userIdArr});
                    let jsonStr = JSON.stringify(userIdArr);
                    api.HuanXinImUserList(jsonStr, this.HuanXinImUserListSuccess, this.HuanXinImUserListError);
                }
            },err=>{
                if (error == 'fail'){
                    this.setState({list:[]});
                }
            });
        }
    }

    clerkListSuccess = (status, resultCode, message, data) => {

        if(data && data.length != 0){

            var dataArr = data;
            var arr = [];
            let dataSource = [];

            //按热度排序
            var s;
            for (var i = 1; i < dataArr.length; i++) {
                for (var j = i; j > 0; j--) {
                    if (dataArr[j].shares > dataArr[j - 1].shares) {
                        s= dataArr[j];
                        dataArr[j] = dataArr[j-1];
                        dataArr[j-1] = s;
                    }
                }
            }

            for(var i=0;i<dataArr.length;i++) {

                if(api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA && api.d.user.merchantCode == dataArr[i].merchantCode){
                    if (dataArr[i].merchantCode && dataArr[i].merchantCode != "temporary") {
                        arr.unshift(dataArr[i]);
                    }
                }else {
                    arr.push(dataArr[i]);
                }
            }

            for(let i=0;i<arr.length;i++) {
                dataSource.push(arr[i]);
            }
            // api.d.mineMerchantClerkList = dataSource;
            this.setState({clerklist:dataSource,sendData:dataSource[0],status:"content",isRefreshing:false});
        }else{
            this.setState({status:"content",clerklist:[],isRefreshing:false});
        }
        //this.firtLoad = false;
    };

    clerkListError = (status, resultCode, message, data) => {
        this.isLoadMore = false;
        this.firtLoad = false;
        this.setState({status:"content",isRefreshing:false});
        Toast.show("获取不到数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };



    loadMore = () => {
        // if(!this.more){
        //     return;
        // }
        // if (this.isLoadMore){
        //     return;
        // }
        // this.pageIndex = this.pageIndex + 1;
        // this.isLoadMore = true;
        //
        // if (api.d.user && api.d.user.promoter && api.d.user.promoter == 1) {
        //     api.promoter_biz_doc_page_filter("promoter", this.pageIndex, this.pageLimit, 'audio', this.loadSuccess, this.loadError);
        // }else{
        //     api.promoter_biz_doc_page_filter("all", this.pageIndex, this.pageLimit, 'audio', this.loadSuccess, this.loadError);
        // }
        // this.setState({status:'loading'});
    }


    loadError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    select = (data) =>{
        this.setState({selectedIndex:data.index,sendData:data});
    }


    getClerkListView = (videoListData) => {
        var fileArr = [];
        for (var i = 0; i < videoListData.length; i++)  {
            let data = videoListData[i];
            data['index'] = i;
            let index = i;
            fileArr.push(<SelectTheCardListItem key={'a' + i} data={data} onPress={this.select} index={index} selectedIndex={this.state.selectedIndex} staffCount={this.state.staffCount} width={Display.w1(300)}/>);
        }
        return (
            <View>
                {
                    fileArr
                }
            </View>
        );
    }

    //上拉刷新
    _onRefresh(){
        this.show();
        this.setState({anStatus: true});
        // if(this.state.isLoadMore || this.state.isRefreshing){
        //     return;
        // }
        // this.reLoad();
    }

    sendCard  = () => {

        if(this.selectDoctorCallBack){
            this.selectDoctorCallBack(this.state.sendData);
            this.exitView();
        }else{

        }
    }

    rightView = () => {
        return(
            <View style={[styles.middle,styles.line]}>
                <TouchableOpacity style={[styles.centerView,{marginRight:Display.w1(14)}]} onPress={press.onPress(()=>{this.sendCard()})} activeOpacity={0.6}>
                    <TextView style={[{fontSize:14,color:'#323232'}]}>发送</TextView>
                </TouchableOpacity>
            </View>
        );
    }


    renderContentView = () => {

        // var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        // let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(20)}}/>;

        return (
            <View style={[styles.container,{backgroundColor:'#fff'}]}>
                <TitleBar leftView={this.getBackView()} titleView={'选择名片'} rightView={this.rightView()}/>
                <ScrollView style={{}}
                            {...this._panResponder.panHandlers} // 绑定手势响
                    // onScroll={this._onScroll.bind(this)}
                >
                    {
                        this.state.clerklist.length > 0 ?
                            this.getClerkListView(this.state.clerklist, 'all')
                            :
                            null
                    }
                </ScrollView>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={'content'} emptyImgSource={require("../img/empty/orderEmpty.png")} renderContentView={this.renderContentView} />
        );
    };
}

export default SelectTheCardList;
