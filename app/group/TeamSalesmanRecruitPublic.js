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
    Image,
    DeviceEventEmitter,
    Platform
} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import AutoExpandingInput from "../component/AutoExpandingInput";
import ImageEditor from "../component/ImageEditor";
import constant from "../core/constant";
import api from "../core/api";
import MediaView from "../component/MediaView";
import ArrowRight from "../component/ArrowRight";
import ImageCache from "../component/ImageCache";
import util from "../core/util";
import MultiView from "../component/multiview";
import Toast from "react-native-root-toast";
import PopupTips from "../component/PopupTips";
import TeamRecruitSquare from "./TeamRecruitSquare";
import ButtonText from "../component/ButtonText";
class TeamSalesmanRecruitPublic extends NavView {

    constructor(props) {
        super(props);

        this.merchantInfo = null;

        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantInfo)
        {
            this.merchantInfo = this.props.navigation.state.params.merchantInfo;
        }

        this.state = {
            status:"content",
            content:"",
            url:'',
            list:[],
            isRefreshing:false,
            merchantName:this.merchantInfo ? this.merchantInfo.name:null,
            showTip:false,
            myRecruit:null,
        };
        this.pageIndex = 0;
        this.pageLimit = 20;
        this.more = false;
        this.isLoadMore = false;
    }

    static defaultProps = {
        data:null,
    };

    props : {
        data:any,
    };
    componentDidMount() {
        this.addProduct = DeviceEventEmitter.addListener('ActivityNewSuccess',this.load);
        this.load();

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

    merchantInfoNext = (status, resultCode, message, data) => {
        if (data && data.name) {
            this.setState({merchantName:data.name});
            this.submit();
        }

    }

    delSuccess =(status, resultCode, message, data)=>{
        this.setState({status:"content",content:"",url:""});
        Toast.show("删除成功！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    delError =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        Toast.show("删除失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    delRecruit =()=>{
        util.AlertDialog("删除招聘信息","此操作无法撤回，是否要删除该招聘信息",this.deleteRecruit);

    }

    deleteRecruit =()=>{
        if(this.state.myRecruit && this.state.myRecruit.length>0 && this.state.myRecruit[0].id){
            this.setState({status:"loading"});
            api.biz_merchant_staffing_delete(this.state.myRecruit[0].id,this.delSuccess,this.delError);
        }

    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    getRecruitSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({myRecruit:data});
            if(data && data.length>0){
                var d = data[0];
                var description = d ? d.description:"";
                var jsonUrl = null;
                var url = ""
                if(d && d.jsonUrl){
                    jsonUrl = JSON.parse(d.jsonUrl);
                    if(jsonUrl.length>0){
                        for(var i =0 ;i<jsonUrl.length;i++){
                            if(jsonUrl[i].type == "image"){
                                url= jsonUrl[i].value;
                                break;
                            }
                        }
                    }
                }
                this.setState({content:description,url:url});
            }
        }
        this.setState({status:'content'})
    }

    getRecruitError =(status, resultCode, message, data)=>{
        this.setState({myRecruit:null,status:'content'});
    }
    load =(e)=>{
        var params = {};
        if(api.d.user && api.d.user.merchantCode){
            this.pageIndex = 1;
            params.storeCode = api.d.user.merchantCode;
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            if (Platform.OS === "ios" && api.d.event_hidden == 1) {
                params.excludedProductTypeCodes = JSON.stringify(['virtual']);
                params.hidden = 1;
            }
            api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
            this.setState({status:"loading"});
            api.biz_merchant_staffing_getBy_merchantCode(api.d.user.merchantCode,this.getRecruitSuccess,this.getRecruitError)
        }
        if(!this.state.merchantName){
            this.loadInfo();
        }
    }

    loadMore =()=>{
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }

        var params = {};
        if(api.d.user && api.d.user.merchantCode){
            this.pageIndex = this.pageIndex+ 1;
            this.isLoadMore = true;
            params.storeCode = api.d.user.merchantCode;
            params.pageIndex = this.pageIndex;
            params.pageLimit = this.pageLimit;
            if (Platform.OS === "ios" && api.d.event_hidden == 1) {
                params.excludedProductTypeCodes = JSON.stringify(['virtual']);
                params.hidden = 1;
            }
            api.internalRewardEventPage(params, this.internalRewardEventPageSuccess, this.internalRewardEventPageError);
        }
    }


    internalRewardEventPageSuccess =(status, resultCode, message, data)=>{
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
            this.isLoadMore = false;
            this.setState({list:list,isRefreshing:false});
        }else{
            this.more = false;
            this.isLoadMore = false;
            this.setState({status:'content',isRefreshing:false});
        }
    }
    internalRewardEventPageError =(status, resultCode, message, data)=>{
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }


    submitSuccess =(status, resultCode, message, data)=>{
        DeviceEventEmitter.emit('TeamSalesmanRecruitNewSuccess');
        this.setState({status:'content'});
        if(this.tipNotice){
            this.tipNotice.show("发布成功",
            "合伙人招聘已发布成功，可以前往合伙人招聘广场查看发布信息。",
            "前往查看",
            "完成",
                ()=>{
                    this.exitView();
                }, ()=>{
                    this.openView("TeamRecruitSquare");
                });
        }
    }
    submitError =(status, resultCode, message, data)=>{
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }
    //提交招聘信息
    submit = () =>{

        if(!this.state.myRecruit){
            Toast.show("获取信息出错，请下拉刷新数据再进行提交！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(this.state.content == null || this.state.content == undefined || this.state.content == ""){
            Toast.show("请填写招聘内容！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if(this.state.url == null || this.state.url == undefined || this.state.url == ""){
            Toast.show("请上传招聘详情页！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        // if(!this.state.list || this.state.list.length == 0){
        //     Toast.show("您还未发布内部提成商品，请先发布内部提成商品后发布招聘！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }

        if(!this.state.merchantName){
            if(api.d.user && api.d.user.merchantCode){
                this.setState({status:'loading'});
                api.merchantInfo(api.d.user.merchantCode, this.merchantInfoNext, this.merchantInfoError);
            }
            return;
        }
        var params = {};
        var jsonArr = [];
        var fileUrls = JSON.stringify([this.state.url]);
        jsonArr.push({type:"image",value:this.state.url});
        jsonArr.push({type:"text",value:this.state.content});

        params.description = this.state.content;
        params.fileUrls = fileUrls;
        params.json = JSON.stringify(jsonArr);
        params.userId = api.d.user.id;
        params.merchantCode = api.d.user.merchantCode;
        params.merchantName = this.state.merchantName;
        this.setState({status:'loading'});

        if(this.state.myRecruit && this.state.myRecruit.length>0){
            params.id = this.state.myRecruit[0].id;
            api.biz_merchant_staffing_edit(params,this.submitSuccess,this.submitError);
        }else{
            api.biz_merchant_staffing_add(params,this.submitSuccess,this.submitError);
        }
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    flatListItem =(data)=>{
        if(data){
            var item = data.item;
            var name = item.title;
            var source = "";
            var fileUrls = item.fileJson ? JSON.parse(item.fileJson) : null;
            if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
                source = api.toSource(fileUrls.illustration[0]);
            }
            var bound = 0;
            if(item.typeCode == 'inreward' && item.inRewardEventProduct){
                for (var i = 0; i < item.inRewardEventProduct.length; i++) {
                    var d = item.inRewardEventProduct[i];
                    if(d.bonus){
                        bound = util.fen2yuan(d.bonus);
                        break;
                    }
                }
            }

            return(
                <View style={{backgroundColor:"#ffffff",borderWidth:1,borderColor:"#eeeeee",width:Display.w1(105),marginLeft:Display.w1(15),marginTop:Display.w1(10),marginBottom:Display.w1(5),borderRadius:3}}>
                    <ImageCache source={source} width={Display.w1(103)} height={Display.w1(70)} borderRadius={3}></ImageCache>
                    <View style={{flex:1,marginTop:Display.w1(4),marginLeft:Display.w1(8),marginRight:Display.w1(8),marginBottom:Display.w1(8)}}>
                        <View style={{flex:1}}>
                            <TextView style={[styles.fontDeep12]}>{name}</TextView>
                        </View>
                        <TextView style={[styles.fontRed12,{marginTop:Display.w1(5)}]}>佣金值¥{bound}</TextView>
                    </View>
                </View>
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
        var productNum = this.state.list.length;
        return(
            <View style={{backgroundColor:"#ffffff"}}>
                <View style={{marginLeft:Display.w1(15),marginRight:Display.w1(15),backgroundColor:"#ffffff",}}>
                    <Image style={{width:Display.w1(345),height:Display.w1(80)}} source={require("../img/merchant/recruitAds.png")}></Image>
                    <View style={[styles.absolute,{top:Display.w1(30),right:Display.w1(50)}]}>
                        <TextView style={[styles.fontWhiteTitle16]}>发布招聘合伙人广告</TextView>
                    </View>
                </View>
                <View style={{marginTop:-Display.w1(15),borderColor:"#eeeeee",borderWidth:1,borderTopRightRadius:6,borderTopLeftRadius:6,paddingLeft:Display.w1(15),paddingRight:Display.w1(15),backgroundColor:"#ffffff",
                    }}>
                    <TextView style={[styles.fontDeepMid16,{marginTop:Display.w1(15),marginBottom:Display.w1(10)}]}>招聘内容</TextView>
                    <View style={{borderWidth:1,borderRadius:3,borderColor:"#eeeeee"}}>
                        <AutoExpandingInput onChangeText={(content) => { this.setState({content: content}) }}
                                            fontSize={16}
                                            height={Display.w1(80)}
                                            maxLength={100}
                                            placeholder="请填写招聘内容(必填)"
                                            multiline={true}
                                            value={this.state.content}/>
                    </View>
                    <TextView style={[styles.fontDeepMid16,{marginTop:Display.w1(15)}]}>上传招聘详情页</TextView>
                    <View style={{marginTop:Display.w1(15),marginBottom:Display.w1(15),width:Display.w1(60),height:Display.w1(60),borderRadius:3}}>
                        {
                            this.state.url == "" ?
                                <ImageEditor width={Display.w1(60)} height={Display.w1(60)}
                                             source={api.toSource(this.state.url)} data="url"
                                             onSave={(url,value)=>{this.setState({url:value})}} upload={api.uploadFile}
                                             uploadPath="merchant/recruit"/>
                                :
                                <MediaView showDelete={true} onSave={()=>{this.setState({url:""})}} resizeMode={"stretch"} width={Display.w1(60)} height={Display.w1(60)} source={api.toSource(this.state.url)} list={[this.state.url]} index={1}/>
                        }
                    </View>
                </View>
                <View style={{width:constant.WINDOW.width,height:Display.w1(9),backgroundColor:"#f4f4f4"}}></View>
                <TouchableOpacity onPress={()=>{this.openView("ActivityAndProductNew",{merchantData:this.state.merchantInfo,activityType:"inreward"})}} style={[styles.line,styles.middle,{backgroundColor:"#ffffff",paddingLeft:Display.w1(15),paddingRight:Display.w1(15),height:Display.w1(45)}]}>
                    <View style={[styles.line,styles.middle,{flex:1}]}>
                        <TextView style={[styles.fontDeepMid16]}>内部提成商品列表</TextView>
                        <TextView style={[styles.fontNomal12,{marginLeft:Display.w1(5)}]}>(共{productNum}件产品)</TextView>
                    </View>
                    <TextView style={[styles.fontBlue12]}>发布产品</TextView>
                    <View sytle={{width:6}}></View>
                    <ArrowRight strokeWidth={2} stroke={global_mainColor.mainColor}/>
                </TouchableOpacity>
            </View>
        )
    }

    renderContentView =()=> {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;

        var headView = this.headView();

        var titleStr = '发布合伙人招聘';
        if (this.state.myRecruit && this.state.myRecruit.length > 0) {
            titleStr = '编辑合伙人招聘';
        }

        // var rightView =
        //     <View >
        //         {
        //             this.state.myRecruit && this.state.myRecruit.length>0?
        //                 <TouchableOpacity onPress={this.delRecruit} style={{paddingRight:Display.w1(15),paddingLeft:Display.w1(15)}}>
        //                     <TextView style={[styles.fontDeep14]}>删除招聘</TextView>
        //                 </TouchableOpacity>:null
        //         }
        //     </View>


        return(
            <View style={[styles.container,{backgroundColor:"#ffffff"}]}>
                <TitleBar leftView={this.getBackView()} titleView={titleStr}/>
                <View style={{marginTop:Display.w1(15),marginBottom:Display.w1(150),backgroundColor:"#fff"}}>
                    <FlatList
                        renderItem={this.flatListItem}
                        data={this.state.list}
                        keyExtractor={this._keyExtractor}
                        ListHeaderComponent={headView}
                        removeClippedSubviews={true}
                        showsVerticalScrollIndicator={false}
                        ListFooterComponent ={
                            <View style={{paddingBottom:Display.w1(120)}}>
                                {more}
                            </View>
                        }
                        ListEmptyComponent={
                            <TouchableOpacity onPress={()=>{this.openView("ActivityAndProductNew",{merchantData:this.state.merchantInfo,activityType:"inreward"})}} style={[styles.centerView]}>
                                <View style={[styles.centerView,{marginTop:Display.w1(10),width:Display.w1(345),height:Display.w1(160),borderWidth:1,borderRadius:3,borderColor:global_mainColor.mainColor}]}>
                                    <Image source={require("../img/merchant/addBt.png")} style={{width:Display.w1(49),height:Display.w1(49)}}></Image>
                                    <TextView style={[styles.fontNomal14,{marginTop:Display.w1(10)}]}>您的企业还未添加任何商品</TextView>
                                </View>
                            </TouchableOpacity>
                        }
                        numColumns={3}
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
                <TouchableOpacity onPress={this.submit} style={[styles.absolute, {bottom:Display.w1(15),marginLeft:Display.w1(15),marginRight:Display.w1(15)}]}>
                    <View style={[styles.centerView,{borderRadius:3,backgroundColor:this.state.myRecruit?global_mainColor.mainColor:"#a0a0a0",width:Display.w1(345),height:Display.w1(44)}]}>
                        <TextView style={[styles.fontWhiteTitle16]}>确定发布</TextView>
                    </View>
                </TouchableOpacity>
                <PopupTips closeCallback={this.exitView} ref={(ref)=>{this.tipNotice = ref}}></PopupTips>
            </View>

        );
    }


    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    }
}

export default TeamSalesmanRecruitPublic;
