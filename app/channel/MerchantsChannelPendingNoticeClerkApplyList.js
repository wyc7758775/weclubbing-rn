"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    TouchableOpacity,
    View,
    Image,
    DeviceEventEmitter,
    FlatList,
    RefreshControl,
    NativeEventEmitter,
    NativeModules,
    Platform
} from 'react-native';
import { createMaterialTopTabNavigator } from 'react-navigation';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from "../core/Display";
import api from "../core/api";
import constant from "../core/constant";
import util from "../core/util";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import ButtonSubmitTask from "../component/ButtonSubmitTask";
import FooterView from "../component/FooterView";
import MultiView from "../component/multiview";
//import AnalyticsUtil from "../AnalyticsUtil";
import imUtil from "../message/util/imUtil";
const calendarManagerEmitter = new NativeEventEmitter(NativeModules.HZPushManager);
class MerchantsChannelPendingNoticeClerkApplyList extends NavView {
    constructor(props) {
        super(props);
        this.merchantCode = api.d.pendingNoticeMerchantCode;

        this.state = {
            status:"content",
            city:api.d.city,
            list:[],
            isRefreshing:false,
        };
        this.skip = 0;
        this.limit= 20;
        this.joinGroupArr = [];
    }

    componentDidMount() {
        // 入群监听
        this.userDidJoinGroup = calendarManagerEmitter.addListener('userDidJoinGroupListen',this.userDidJoinGroupListen);
        this.load();
    }
    componentWillUnmount(){
        this.userDidJoinGroup && this.userDidJoinGroup.remove();
    }

    load = () => {
        if (this.state.status == "loading"){
            return;
        }
        this.setState({status:"loading"});
        this.skip = 0;
        let params = {};
        params.merchantCode = this.merchantCode;
        api.clerk_apply_list_params(params,this.skip,this.limit,this.clerkListSuccess,this.clerkListError);
    };


    loadMore = () => {
        if (this.isLoadMore){
            return;
        }
        this.isLoadMore = true;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.skip = this.skip +1;
        let params = {};
        params.merchantCode = this.merchantCode;
        api.clerk_apply_list_params(params,this.skip*this.limit,this.limit,this.clerkMoreListSuccess,this.clerkListError);

    };

    clerkListSuccess = (status, resultCode, message, data) => {
        var arr = [];
        if(data && data.length>0){
            arr = data;
            this.setState({list:arr,status:"content",isRefreshing:false});
            if(this.FooterView){
                this.FooterView.setLoadding(false);
                this.FooterView.setEnd(data.length != this.limit);
            }
        }else{
            if(this.FooterView){
                this.FooterView.setLoadding(false);
                this.FooterView.setEnd(false);
            }
            this.setState({status:"content",list:[],isRefreshing:false});
        }

    };

    clerkMoreListSuccess = (status, resultCode, message, data) => {
        var arr = this.state.list;
        if(data){
            arr = arr.concat(data);
            this.setState({list:arr,status:"content",isRefreshing:false});
        }else{
            this.setState({status:"content",isRefreshing:false});
        }
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(data.length != this.limit);
        }
        this.isLoadMore = false;
    };

    clerkListError = (status, resultCode, message, data) => {
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        this.isLoadMore = false;
        this.setState({status:"content"});
        Toast.show("获取不到数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    submit = () => {
        //this.openView("MerchantClerkSearch");
    };

    userDidJoinGroupListen = (JoinData) => {
        if (JoinData && JoinData.groupId && JoinData.userId && JoinData.owner && api.d.user && JoinData.owner == api.d.user.id && this.comfirmData && this.comfirmData.name && this.comfirmData.name != undefined) {
            if (this.joinGroupArr){
                let ll = '"';
                let RR = '"';
                let text =  '欢迎'+ ll + this.comfirmData.name + RR + "加入群聊" ;
                if (this.joinGroupArr.length == 0){
                    imUtil.joinTheGroupChat(JoinData,text);
                    this.joinGroupArr.push(JoinData);
                } else{
                    let isRepeat = false;
                    for(let i = 0; i < this.joinGroupArr.length; i++) {
                        if(this.joinGroupArr[i].userId == JoinData.userId) {
                            isRepeat = true;//有重复
                        }
                    }
                    if (!isRepeat) {
                        imUtil.joinTheGroupChat(JoinData,text);
                        this.joinGroupArr.push(JoinData);
                    }
                }
            }
        }
    }

    applySuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        this.load();
        Toast.show("操作成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('MerchantClerkAccept',null);
    }
    applyError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show("请求出错", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});

    }

    select = (data) =>{
        if(data){
            //操作埋点
            //AnalyticsUtil.eventCount('business_push_passcard');

            this.comfirmData = data;
            util.AlertDialog("提示","是否通过"+data.name+"的名片申请？",this.comfirmAllow);
        }
    }

    reject = (data) =>{
        if(data){
            //操作埋点
            //AnalyticsUtil.eventCount('business_push_refusecard');

            this.comfirmData = data;
            util.AlertDialog("提示","是否驳回"+data.name+"的名片申请？",this.comfirmReject);
        }
    }

    comfirmAllow =()=>{
        if(this.comfirmData){
            this.setState({status:"loading"});
            if(this.merchantCode){
                api.clerk_apply_merchant_handle(this.comfirmData.id,1,this.merchantCode,this.applySuccess,this.applyError);

            }else{
                api.clerk_apply_handle(this.comfirmData.id,1,this.applySuccess,this.applyError);
            }
        }
    }

    comfirmReject =()=>{
        if(this.comfirmData){
            this.setState({status:"loading"});
            if(this.merchantCode){
                api.clerk_apply_merchant_handle(this.comfirmData.id,0,this.merchantCode,this.applySuccess,this.applyError);
            }else{
                api.clerk_apply_handle(this.comfirmData.id,0,this.applySuccess,this.applyError);
            }
        }
    }

    footView=()=>{
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }

        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }
    _keyExtractor=(item, index)=>{
        return "mainMerchant"+item.merchantCode + "index"+index;
    }

    flatListItem=(data)=>{
        var item = data.item;
        if(item){
            return(
                <View>
                    <MerchantClerkListItemApply key={'a' + item.id} reject={this.reject} onPress={this.select} data={item}/>
                </View>
            )
        }
    }

    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    renderContentView = () => {
        var title = "申请列表";
        return (
            <View style={{backgroundColor:'#f4f4f4', flex:1}}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent ={this.footView}
                    ListEmptyComponent={
                        <View style={[styles.middle,styles.center,{height:constant.WINDOW.width,width:constant.WINDOW.width}]}>
                            <Image source={require("../img/empty/clerkEmpty.png")} style={{width:Display.w1(160),height:Display.w1(160)}}></Image>
                            <View style={[{margin:Display.w1(16)}]}>
                                <TextView style={[styles.fontNomal14]}>暂无人申请！</TextView>
                            </View>
                        </View>
                    }
                    ref={scrollView => this.scrollView = scrollView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                >
                </FlatList>
            </View>
        );
    };

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
export default MerchantsChannelPendingNoticeClerkApplyList;

class MerchantClerkListItemApply extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            image:null,
            name:null,
            user:null,
            isNew:true,
        };
    }

    info = () => {

    };
    componentDidMount() {

    }

    static defaultProps = {
        data:null,
        onPress:null,
        reject:null,
    };

    props : {

        data:any,
        onPress:PropTypes.func,
        reject:PropTypes.func,

    };

    onPressDetails = () => {
        this.props.onPress(this.props.data);
        this.setState({isNew:false});
    }

    render() {

        let mName = "我的名字";
        if(this.props.data && this.props.data.name){
            mName = this.props.data.name;
        }

        var role = "职位";
        if(this.props.data && this.props.data.position){
            role = this.props.data.position;
        }
        var company = "xxx公司";
        if(this.props.data && this.props.data.company){
            company = this.props.data.company;
        }

        var addr = "广西壮族自治区南宁良庆区大沙";
        if(this.props.data && this.props.data.addr){
            addr = this.props.data.addr;
        }

        var headimg = "";
        if(this.props.data && this.props.data.headimg){
            headimg = api.toSource(this.props.data.headimg);
        }

        var phone = "号码";
        if(this.props.data && this.props.data.phone){
            phone = this.props.data.phone;
        }

        var time = '';
        if(this.props.data && this.props.data.modifiedTime){
            time = util.format(this.props.data.modifiedTime);
        }


        return (
            <View style={{width:Display.w1(345), borderRadius:6, backgroundColor:"#ffffff", marginTop:Display.w1(15), paddingTop:Display.w1(15), marginLeft:Display.w1(15), marginRight:Display.w1(15)}}>
                <View style={[styles.line, styles.middle, {marginLeft:Display.w1(15)}]}>
                    <ImageCache thumbnailRatio={1} width={Display.w1(40)} height={Display.w1(40)} borderRadius={3} source={headimg}/>
                    <View style={{marginLeft:Display.w1(15)}}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={{maxWidth: Display.w1(80),fontSize:14, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={1}>{mName}</TextView>
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(10)}}>{phone}</TextView>
                        </View>
                        <TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(150),marginTop:5}} ellipsizeMode={"tail"} numberOfLines={1}>{role}</TextView>
                        <TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(150),marginTop:2}} ellipsizeMode={"tail"} numberOfLines={1}>{company}</TextView>
                    </View>
                </View>
                <View style={{width:Display.w1(325), height:1, marginTop:Display.w1(15), marginLeft:Display.w1(10), backgroundColor:'#eee'}}/>
                <View style={[styles.line, styles.middle, styles.right, {height:Display.w1(60)}]}>
                    <View style={{marginRight:Display.w1(20)}}>
                        <ButtonSubmitTask onPress={this.props.onPress} data={this.props.data} tWidth={Display.w1(80)} backgroundColor={global_mainColor.mainColor} borderColor={global_mainColor.mainColor} colorType={true} other={true} label={"同意"} />
                    </View>
                    <View style={{marginRight:Display.w1(10)}}>
                        <ButtonSubmitTask onPress={this.props.reject} data={this.props.data} tWidth={Display.w1(80)} backgroundColor={global_mainColor.mainColor} borderColor={"#A0A0A0"} colorType={true} other={true} label={"驳回申请"} />
                    </View>
                </View>

                <View style={[styles.absolute,{top:Display.w1(15),right:Display.w1(15)}]}>
                    {
                        time ?
                            <TextView style={[styles.fontRed12]}>{time}</TextView>:null
                    }

                </View>
            </View>
        );
    }
}
