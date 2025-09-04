/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    TextInput,
    TouchableOpacity,
    Text,
    View,
    StyleSheet,
    ScrollView,
    Image,
    FlatList,
    RefreshControl
} from "react-native";
import NavView from "../core/NavView";
import styles from "../core/styles";
import TextView from "../component/TextView";
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import api from "../core/api";
import * as util from "../core/util";
import ImageCache from "../component/ImageCache";
import ButtonText from "../component/ButtonText";
import TeamTimeSelect from "./TeamTimeSelect";
import constant from "../core/constant";
import ShareInvitationStaff from "../ShareInvitationStaff";

class TeamSalesman extends NavView {
    constructor(props) {
        super(props);
        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }

        this.merchant = null;
        if(this.props.navigation.state.params && this.props.navigation.state.params.merchant){
            this.merchant = this.props.navigation.state.params.merchant;
        }

        this.state={
            status:"content",
            list:[],
            isLoadMore:false,
            isRefreshing:false,
            soldStatus:"count_desc",
            bonusStatus:"price_esc",
            selectType:0,
            startTime:null,
            endTime:null,
            shareShow:false,
        }
        this.pageIndex = 0;
        this.pageLimit = 20;
        this.isLoadMore = false;
        this.selectType = 0;
        this.soldStatus = "count_desc";
        this.bonusStatus = "price_desc";
        this.startTime = null;
        this.endTime =  null;
        this.wHeight = constant.WINDOW.height;
    }

    static defaultProps = {
        height: 1,
        backgroundColor: '#FFFFFF',
        margin: 0,
    };

    props: {
        backgroundColor: any,
        height: PropTypes.number,
        margin: PropTypes.number,
    };

    changeTime =(startTime,endTime)=>{

        this.startTime =null;
        this.endTime =  null;
        var st = null;
        var et = null;
        if(startTime && endTime){
            st = util.format(startTime);
            et = util.format(endTime);
            this.startTime = util.format(startTime) + " 00:00:00";
            this.endTime =  util.format(endTime) + " 23:59:59";
        }
        this.setState({startTime:st,endTime:et,isRefreshing:true});
        this.load();
    }


    load=()=>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;

        var newParams = {};
        newParams.skip = this.pageIndex;
        newParams.limit = this.pageLimit;
        if(this.selectType == 0){
            newParams.orderBy = this.soldStatus;
        }else{
            newParams.orderBy = this.bonusStatus;
        }
        newParams.merchantCode = this.merchant ? this.merchant.code:null;
        newParams.userCode = this.data ? this.data.userCode:null;

        newParams.startTime = this.startTime;
        newParams.endTime = this.endTime;
        if(this.data){
            newParams.userId = this.data.userId;
            newParams.merchantCode = this.data.merchantCode;
            api.team_count_get_its_elist(newParams, this.merchantNewSuccess, this.merchantNewError)
        }
        if(this.merchant){
            api.team_count_get_page_list(newParams, this.merchantNewSuccess, this.merchantNewError);
        }
        if (this.data) {
            api.merchantInfo(this.data.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }

    }
    loadMore = () => {
        if(this.more){
            return;
        }
        if (this.state.isLoadMore){
            return;
        }

        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        var newParams = {};
        newParams.skip = this.pageIndex * this.pageLimit;
        newParams.limit = this.pageLimit;
        if(this.selectType == 0){
            newParams.orderBy = this.soldStatus;
        }else{
            newParams.orderBy = this.bonusStatus;
        }
        newParams.merchantCode = this.merchant ? this.merchant.code:null;
        newParams.userCode = this.data ? this.data.userCode:null;
        newParams.startTime = this.startTime;
        newParams.endTime = this.endTime;

        this.setState({isLoadMore:true});
        if(this.data){
            newParams.userId = this.data.userId;
            newParams.merchantCode = this.data.merchantCode;
            api.team_count_get_its_elist(newParams, this.merchantNewSuccess, this.merchantNewError)
        }
        if(this.merchant){
            api.team_count_get_page_list(newParams, this.merchantNewSuccess, this.merchantNewError);
        }

    };
    merchantNewSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.list;
            if (data) {
                if(this.pageIndex <= 0){
                    var arr = [];
                    for(var i = 0;i<data.length;i++){
                        var item = data[i];
                        if(item.clerk){
                            arr.push(item);
                        }
                    }
                    list = arr;
                } else if(data.length){
                    var arr = [];
                    for(var i = 0;i<data.length;i++){
                        var item = data[i];
                        if(item.clerk){
                            arr.push(item);
                        }
                    }
                    list = list.concat(arr);
                }
            }
            this.more = data.length != this.pageLimit;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({isRefreshing:false,isLoadMore:false,list:list, status:'content'});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({isRefreshing:false,isLoadMore:false,status:'content'});
        }
    };

    merchantNewError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({isRefreshing:false,isLoadMore:false,status:'content'});
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantData:data});
        }
    }
    merchantInfoError = (status, resultCode, message, data) => {
        this.setState({status:'content'})
    }
    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.setState({isRefreshing:true});
        this.load();
    }
    /**
     * 滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(this.isLoadMore || !this.more){
            return;
        }
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }
    //列表的key
    _keyExtractor = (item, index) => ("item"+index);


    componentDidMount() {
        this.setState({status:'loading'});
        this.load();

    }
    componentWillUnmount(){

    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.wHeight = height;
    }

    getItem = (data) => {
        if(!data){
            return null;
        }
        var item = data.item;
        var index = data.index;
        if(!item){
            return null;
        }

        var clerk = item.clerk;

        var source="";
        if(clerk && clerk.headimg){
            source = api.toSource(clerk.headimg);
        }
        var role="共享合伙人";
        if(clerk && clerk.role && clerk.role == 1){
            role = "事业合伙人";
        }
        var name = "";
        if(clerk && clerk.name){
            name = clerk.name;
        }
        var orderNum = item.orderCount;
        var money = 0;
        if(item.bonusSum){
            money = util.fen2yuan(item.bonusSum)
        }
        var employees = 0;
        if(role == "事业合伙人" && item.employees){
            employees =item.employees;
        }

        return (
            <TouchableOpacity onPress={
                ()=>{
                    if(clerk && clerk.role && clerk.role == 1){
                        this.openView("TeamManagerDetails",{data:item});
                    }else{
                        this.openView("TeamSalesmanDetails",{data:item});
                    }
                }
            } style={{borderRadius:3,backgroundColor:"#ffffff",paddingTop:Display.w1(10),paddingBottom:Display.w1(8),width:Display.w1(346),marginTop:Display.w1(10),marginLeft:Display.w1(15),paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}}>
                <View style={[styles.line,{width:Display.w1(315)}]}>
                    <ImageCache source={source} borderRadius={3} width={Display.w1(40)}height={Display.w1(40)}></ImageCache>
                    <View style={{marginLeft:Display.w1(15),width:Display.w1(260)}}>
                        <View style={[styles.line,styles.middle]}>
                            <View style={{flex:1}}>
                                <TextView style={[styles.fontDeepMid14,{width:Display.w1(150)}]} ellipsizeMode={"tail"} numberOfLines={1}>{name}</TextView>
                            </View>
                            {
                                index == 0?
                                    <View style={[styles.line,styles.middle]}>
                                        <Image source={require('../img/merchant/NO1.png')} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                        <TextView style={{marginLeft:Display.w1(4),fontSize:10,color:"#ffde0d"}}>NO.1</TextView>
                                    </View>:null
                            }
                            {
                                index == 1?
                                    <View style={[styles.line,styles.middle]}>
                                        <Image source={require('../img/merchant/NO2.png')} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                        <TextView style={{marginLeft:Display.w1(4),fontSize:10,color:"#a0a0a0"}}>NO.2</TextView>
                                    </View>:null
                            }
                            {
                                index == 2?
                                    <View style={[styles.line,styles.middle]}>
                                        <Image source={require('../img/merchant/NO3.png')} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                                        <TextView style={{marginLeft:Display.w1(4),fontSize:10,color:"#f9ba2c"}}>NO.3</TextView>
                                    </View>:null
                            }
                        </View>
                        <View style={[styles.line,{flex:1}]}>
                            <TextView style={[styles.fontBlue12]}>{role}</TextView>
                        </View>
                    </View>

                </View>
                <View style={[styles.line,styles.middle,{flex:1,marginTop:Display.w1(15)}]}>
                    {
                        role == "事业合伙人" ?
                            <TextView style={[styles.fontNomal12,{marginRight:Display.w1(15)}]}>旗下共享合伙人 {employees}</TextView>:null
                    }
                    <TextView style={[styles.fontNomal12,{marginRight:Display.w1(15)}]}>订单总量 {orderNum}</TextView>
                    <TextView style={[styles.fontNomal12]}>返佣收入 {money}</TextView>
                </View>
            </TouchableOpacity>
        );
    }

    renderView =()=> {
        var str = this.state.isLoadMore ? "正在加载" : "查看更多";
        let more = !this.more && this.state.list.length>0 ? <View style={[styles.center, styles.middle,{marginTop:Display.w1(10)}]}><ButtonText onPress={this.loadMore} label={str}/></View> :
            <View style={[styles.centerView,{paddingTop:Display.w1(10)}]}>
                {
                    this.state.list.length>0 ?
                        <TextView style={[styles.fontNomal14,{padding:4}]}>没有更多数据了</TextView>:null
                }
            </View>;

        var imageUrl = null;
        var titleString = "诚邀您的加入";
        if(this.state.merchantData && this.state.merchantData.bgUrls && this.state.merchantData.bgUrls.length>0){
            imageUrl = util.resizeImg(this.state.merchantData.bgUrls[0], 500, 400);
        }

        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <View style={[styles.line,styles.middle,{height:Display.w1(26),backgroundColor:"#ffffff"}]}>
                    <View style={{flex:1}}>
                    </View>
                    <View style={{marginRight:Display.w1(15)}}>
                        <TeamTimeSelect tiemBack={this.changeTime} startTime={this.state.startTime} endTime={this.state.endTime}/>
                    </View>

                </View>
                <View style={[styles.line,styles.middle,{paddingLeft:Display.w1(30),height:Display.w1(36),backgroundColor:'#ffffff'}]}>
                    <TouchableOpacity onPress={
                        ()=>{
                            if(this.state.selectType == 0){
                                if(this.state.soldStatus == "count_desc"){
                                    this.setState({selectType:0,soldStatus:"count_esc",isRefreshing:true});
                                    this.soldStatus = "count_esc";
                                }else{
                                    this.setState({selectType:0,soldStatus:"count_desc",isRefreshing:true});
                                    this.soldStatus = "count_desc";
                                }
                            }else{
                                this.setState({selectType:0,isRefreshing:true})
                            }

                            this.selectType = 0;
                            this.load();

                        }
                    } style={[styles.line,styles.middle]}>
                        {
                            this.state.selectType == 0?
                                <TextView style={[styles.fontDeepMid14]}>销售量</TextView>:
                                <TextView style={[styles.fontNomal14]}>销售量</TextView>
                        }
                        {
                            this.state.selectType == 0?
                                <View style={{marginLeft:Display.w1(6)}}>
                                    {
                                        this.state.soldStatus == "count_desc"?
                                            <Image source={require("../img/sortDesc.png")} style={{width:Display.w1(6),height:Display.w1(12)}}></Image>:
                                            <Image source={require("../img/sortAsc.png")} style={{width:Display.w1(6),height:Display.w1(12)}}></Image>
                                    }
                                </View>:
                                <View style={{marginLeft:Display.w1(6)}}>
                                    {
                                        this.state.soldStatus == "count_desc"?
                                            <Image source={require("../img/sortDesc.png")} style={{tintColor:"#f4f4f4",width:Display.w1(6),height:Display.w1(12)}}></Image>:
                                            <Image source={require("../img/sortAsc.png")} style={{tintColor:"#f4f4f4",width:Display.w1(6),height:Display.w1(12)}}></Image>
                                    }
                                </View>
                        }
                    </TouchableOpacity>

                    <TouchableOpacity onPress={
                        ()=>{
                            if(this.state.selectType == 1){
                                if(this.state.bonusStatus == "price_desc"){
                                    this.setState({selectType:1,bonusStatus:"price_esc",isRefreshing:true});
                                    this.bonusStatus = "price_esc";
                                }else{
                                    this.setState({selectType:1,bonusStatus:"price_desc",isRefreshing:true})
                                    this.bonusStatus = "price_desc";
                                }
                            }else{
                                this.setState({selectType:1,isRefreshing:true});
                            }
                            this.selectType = 1;
                            this.load();

                        }
                    } style={[styles.line,styles.middle,{marginLeft:Display.w1(30)}]}>
                        {
                            this.state.selectType == 1?
                                <TextView style={[styles.fontDeepMid14]}>返佣收入</TextView>:
                                <TextView style={[styles.fontNomal14]}>返佣收入</TextView>
                        }
                        {
                            this.state.selectType == 1?
                                <View style={{marginLeft:Display.w1(6)}}>
                                    {
                                        this.state.bonusStatus == "price_desc"?
                                            <Image source={require("../img/sortDesc.png")} style={{width:Display.w1(6),height:Display.w1(12)}}></Image>:
                                            <Image source={require("../img/sortAsc.png")} style={{width:Display.w1(6),height:Display.w1(12)}}></Image>
                                    }
                                </View>:
                                <View style={{marginLeft:Display.w1(6)}}>
                                    {
                                        this.state.bonusStatus == "price_desc"?
                                            <Image source={require("../img/sortDesc.png")} style={{tintColor:"#f4f4f4",width:Display.w1(6),height:Display.w1(12)}}></Image>:
                                            <Image source={require("../img/sortAsc.png")} style={{tintColor:"#f4f4f4",width:Display.w1(6),height:Display.w1(12)}}></Image>
                                    }
                                </View>
                        }
                    </TouchableOpacity>
                </View>
                <FlatList
                    ListFooterComponent ={more}
                    renderItem={this.getItem}
                    data={this.state.list}
                    removeClippedSubviews={true}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]} onPress={()=>{
                            this.setState({shareShow:true});
                        }}>
                            <View style={[styles.centerView,{width:Display.w1(345),height:Display.w1(160)}]}>
                                <Image source={require("../img/merchant/rankEmpty.png")} style={{width:Display.w1(60),height:Display.w1(60)}}></Image>
                                <TextView style={[styles.fontNomal16]}>您旗下还没有共享合伙人</TextView>
                            </View>
                        </TouchableOpacity>
                    }
                    keyExtractor={this._keyExtractor}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                />
                {
                    this.state.shareShow && this.data ?
                        <TouchableOpacity style = {[styles.absolute,{height:this.wHeight, width:constant.WINDOW.width, bottom:0, backgroundColor:"#40404070"}]}  mOpacity={1} onPress={()=>{this.setState({shareShow:false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <ShareInvitationStaff odeString={this.data.merchantCode} titleString={titleString} onPress={()=>{this.setState({shareShow:false})}} imgUrl={imageUrl} role={1} type="merchant_clerk" id={this.data.merchantCode} userId={this.data.userId}/>
                            </View>
                        </TouchableOpacity>: null
                }
            </View>
        );
    }

    render(){
        return(
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]} onLayout={this._onLayout}>
                <TitleBar titleView={"旗下共享合伙人"} leftView={this.getBackView()}></TitleBar>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
            </View>
        );
    }
}
export default TeamSalesman;

