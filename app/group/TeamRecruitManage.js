"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    ScrollView,
    TouchableOpacity,
    FlatList,
    RefreshControl,
    Image, DeviceEventEmitter
} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import api from "../core/api";
import ImageCache from "../component/ImageCache";
import util from "../core/util";
import MultiView from "../component/multiview";
import Toast from "react-native-root-toast";
import PopupTips from "../component/PopupTips";
import Divider from "../component/Divider";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
class TeamRecruitManage extends NavView {

    constructor(props) {
        super(props);

        this.merchantInfo = null;

        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantInfo)
        {
            this.merchantInfo = this.props.navigation.state.params.merchantInfo;
        }

        this.state = {
            status:"content",
            list:[],
            isRefreshing:false,
        };
    }

    static defaultProps = {
        data:null,
    };

    props : {
        data:any,
    };
    componentDidMount() {
        this.addProduct = DeviceEventEmitter.addListener('TeamSalesmanRecruitNewSuccess',this.load);
        this.load();
        // 检测公域流量
        util.promptForPublicTraffic('staffing');
    }

    componentWillUnmount(){
        // 移除监听
        this.addProduct.remove();
    }

    loadInfo =()=>{
        if(api.d.user && api.d.user.merchantCode){
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }

    }
    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data && data.name) {
            this.setState({merchantName:data.name});
        }
    }

    delSuccess =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        this.load();
        Toast.show("删除成功！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    delError =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        Toast.show("删除失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    delRecruit =(data)=>{
        this.myRecruit = data;
        util.AlertDialog("删除招聘信息","此操作无法撤回，是否要删除该招聘信息",this.deleteRecruit);
    }

    deleteRecruit =()=>{
        if(this.myRecruit && this.myRecruit.id){
            this.setState({status:"loading"});
            api.biz_merchant_staffing_delete(this.myRecruit.id,this.delSuccess,this.delError);
        }

    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    getRecruitSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({list:data});
        }
        this.setState({status:'content'})
    }

    getRecruitError =(status, resultCode, message, data)=>{
        this.setState({myRecruit:null,status:'content'});
    }

    load =(e)=>{
        if(api.d.user && api.d.user.merchantCode){
            this.setState({status:"loading"});
            api.biz_merchant_staffing_getBy_merchantCode(api.d.user.merchantCode,this.getRecruitSuccess,this.getRecruitError)
        }
        MessagePushServiceReceive.messageReq();
        if(!this.state.merchantName){
            this.loadInfo();
        }
    }


    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    flatListItem =(data)=>{
        if(data){
            let d = data.item;
            if(!d){
                return <View/>;
            }
            var source="";
            if(d.jsonUrl){
                var jsonUrl = JSON.parse(d.jsonUrl);
                if(jsonUrl.length>0){
                    for(var i =0 ;i<jsonUrl.length;i++){
                        if(jsonUrl[i].type == "image"){
                            source = api.toSource(jsonUrl[i].value);
                            break;
                        }
                    }
                }
            }
            var content = d.description;
            var time = '';
            if(d.createdTime){
                time = util.timeChangeDateNoZiYear(d.createdTime);
            }


            return(
                <TouchableOpacity onPress={()=>{this.openView("TeamRecruitDynamicDetail",{data:d})}} style={[{borderRadius:6,marginLeft:Display.w1(15),marginRight:Display.w1(15),marginTop:Display.w1(10),marginBottom:Display.w1(5),paddingRight:Display.w1(15),paddingTop:Display.w1(15),paddingLeft:Display.w1(15),backgroundColor:"#ffffff"}]}>
                    <View style={[styles.line]}>
                        <ImageCache source={source} width={Display.w1(70)} height={Display.w1(70)} borderRadius={3}></ImageCache>
                        <View style={{marginLeft:Display.w1(8)}}>
                            <TextView numberOfLines={2} style={[styles.fontDeepMid14,{width:Display.w1(235)}]}>{content}</TextView>
                            <View style={{flex:1}}></View>
                            <TextView style={[styles.fontBlue12]}>发布时间：{time}</TextView>
                        </View>
                    </View>
                    <View style={{marginTop:Display.w1(10)}}>
                        <Divider/>
                    </View>
                    <View style={[styles.line,styles.middle,{height:Display.w1(60)}]}>
                        <View style={{flex:1}}></View>
                        <TouchableOpacity onPress={
                            ()=>{this.openView("TeamSalesmanRecruitPublic",{merchantInfo:this.merchantInfo});}
                        } style={[styles.centerView,{borderRadius:2,borderWidth:1,borderColor:"#a0a0a0",width:Display.w1(80),height:Display.w1(30)}]}>
                            <TextView style={[styles.fontNomal14]}>编辑</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={
                            ()=>{
                                this.delRecruit(d);
                            }
                        } style={[styles.centerView,{marginLeft:Display.w1(10),borderRadius:2,borderWidth:1,borderColor:"#a0a0a0",width:Display.w1(80),height:Display.w1(30)}]}>
                            <TextView style={[styles.fontNomal14]}>删除</TextView>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            )
        }else{
            return <View/>
        }

    }

    _onRefresh =(e)=>{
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
        if(this.isLoadMore || !this.more || this.state.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    headView = () =>{
        return(
            <View style={{marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                <Image style={{width:Display.w1(345),height:Display.w1(80)}} source={require("../img/merchant/recruitAds.png")}></Image>
            </View>
        )
    }

    recuirtPublic =()=>{
        if(this.merchantInfo){
            if(this.merchantInfo.status && this.merchantInfo.status == 1){
                this.openView("TeamSalesmanRecruitPublic",{merchantInfo:this.merchantInfo});
            }else{
                let statusString = util.getMerchantStatusString(this.merchantInfo);
                if(statusString){
                    Toast.show(statusString+'，暂不支持发布招聘', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }
        }

    }

    renderContentView =()=> {
        var headView = this.headView();
        return(
            <View style={[styles.container,{backgroundColor:"#f4f4f4f4"}]}>
                <TitleBar leftView={this.getBackView()} titleView={"招聘管理"}/>
                <View style={{marginTop:Display.w1(15),marginBottom:Display.w1(15)}}>
                    <FlatList
                        renderItem={this.flatListItem}
                        data={this.state.list}
                        keyExtractor={this._keyExtractor}
                        removeClippedSubviews={true}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <TouchableOpacity onPress={this.recuirtPublic} style={[styles.centerView]}>
                                <View style={[styles.centerView,{marginTop:Display.w1(10),width:Display.w1(345),height:Display.w1(160),borderWidth:1,borderRadius:3,borderColor:global_mainColor.mainColor}]}>
                                    <Image source={require("../img/merchant/addBt.png")} style={{width:Display.w1(49),height:Display.w1(49)}}></Image>
                                    <TextView style={[styles.fontNomal14,{marginTop:Display.w1(10)}]}>您暂还未发布招聘广告</TextView>
                                </View>
                            </TouchableOpacity>
                        }
                        ref={scrollView => this.scrollView = scrollView}
                        refreshControl={
                            <RefreshControl
                                refreshing={this.state.isRefreshing}
                                onRefresh={this._onRefresh.bind(this)}
                            />
                        }
                        scrollEventThrottle={50}
                    >
                    </FlatList>
                </View>
                <TouchableOpacity onPress={()=>{
                    if(this.state.list && this.state.list.length == 0 ){
                        this.recuirtPublic();
                    }else{
                        Toast.show('只能发布一条招聘信息！',{duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                }} style={[styles.absolute, {bottom:Display.w1(15),marginLeft:Display.w1(15),marginRight:Display.w1(15)}]}>
                    <View style={[styles.centerView,{borderRadius:3,backgroundColor:this.state.list && this.state.list.length == 0 ?global_mainColor.mainColor:"#a0a0a0",width:Display.w1(345),height:Display.w1(44)}]}>
                        <TextView style={[styles.fontWhiteTitle16]}>新增发布</TextView>
                    </View>
                </TouchableOpacity>
                <PopupTips ref={(ref)=>{this.tipNotice = ref}}></PopupTips>
            </View>

        );
    }


    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    }
}

export default TeamRecruitManage;
