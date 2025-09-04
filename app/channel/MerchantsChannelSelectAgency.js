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
    BackHandler} from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import util from "../core/util";
import UserView from "../core/UserView";
import SelectAgencyItem from "./SelectAgencyItem";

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
import AgentApplyListIten
    from "./AgentApplyListIten";
import Toast
    from "react-native-root-toast";
import AlertPopups
    from "../component/AlertPopups";
import NomalEmpty from "../empty/NomalEmpty";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


class MerchantsChannelSelectAgency extends NavView {

    constructor(props) {
        super(props);

        this.type = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.type)
        {
            this.type = this.props.navigation.state.params.type;
        }
        this.groupData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupData)
        {
            this.groupData = this.props.navigation.state.params.groupData;
        }

        this.selectDoctorCallBack = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.selectDoctorCallBack)
        {
            this.selectDoctorCallBack = this.props.navigation.state.params.selectDoctorCallBack;
        }

        this.parameterData = {};
        this.state = {
            status:"content",
            list:[],
            groupArr:[],
            ids:'',
            selectedText: "全选",
            selectEditList:[],//选择list
            allSelected:false,
            isEmptyList:false,
            refresh:false,
            bShowCusNameInput:false,
        };
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        //收到监听
        this.listenerTask = DeviceEventEmitter.addListener('GroupForAgency',this.load);
        if (this.groupData != null){
            //群成员
            api.HuanXinImGroupMembers(this.groupData.groupId, this.thereAreGroupMembersSuccess, this.thereAreGroupMembersError);
        }else {
            this.load();
        }

    }
    componentWillUnmount(){
        // 移除监听
        this.listenerTask.remove();
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }

        this.isRefreshing = true;
        this.pageIndex = 0;

        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            storeCode:api.d.user.merchantCode,
            statuses:JSON.stringify([2]),
        };

        api.productAgentStorePage(params, this.loadSuccess, this.loadError);

        this.setState({status:'loading', isEmptyList:false});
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

        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            storeCode:api.d.user.merchantCode,
            statuses:JSON.stringify([2]),
        };

        api.productAgentStorePage(params, this.loadSuccess, this.loadError);
        this.setState({status:'loading', isEmptyList:false});
    }

    loadSuccess =(status, resultCode, message, data)=> {
        if (data) {
            let list = this.state.list;
            let selectEditList = this.state.selectEditList;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                    for (let i = 0; i < data.list.length; i++) {
                        selectEditList.push(false);
                    }
                } else if(data.list.length){
                    list = list.concat(data.list);
                    for (let i = 0; i < data.list.length; i++) {
                        selectEditList.push(false);
                    }
                }
            }

            let filterArr = [];
            if (this.state.groupArr.length > 0) {
                for(let i = 0;i<list.length;i++){
                    let listdata = list[i];
                    listdata.isSelected = true;
                    for(let j = 0;j<this.state.groupArr.length;j++){
                        let userId = this.state.groupArr[j];
                        if (listdata.agent.userId == userId) {
                            listdata.isSelected = false;
                        }
                    }
                    filterArr.push(listdata)
                }
            }else {
                for(let i = 0;i<list.length;i++){
                    let listdata = list[i];
                    listdata.isSelected = true;
                    filterArr.push(listdata)
                }
            }

            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            let isEmptyList = filterArr.length > 0 ? false : true;
            this.setState({list:filterArr, status:'content', isEmptyList:isEmptyList,selectEditList:selectEditList});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    }

    thereAreGroupMembersSuccess  = (status, resultCode, message, data) => {
        let arr = data;
        this.setState({groupArr:arr},()=>{
            this.load();
        });
    }

    thereAreGroupMembersError =(status, resultCode, message, data)=> {
        this.load();
    }

    loadError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.load();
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



    openSelectAll =()=> {

        //是否已全选
        let slectedAll = true;
        for (let i = 0; i < this.state.selectEditList.length; i++) {
            if (!this.state.selectEditList[i]) {
                slectedAll = false;
                break;
            }
        }

        for (let i = 0; i < this.state.selectEditList.length; i++) {
            if (slectedAll) {
                this.state.selectEditList[i] = false;
            }else {
                this.state.selectEditList[i] = true;
            }
        }
        this.setState({refresh:true});
    }

    footView=()=>{

        let slectedAll = true;
        for (let i = 0; i < this.state.selectEditList.length; i++) {
            if (!this.state.selectEditList[i]) {
                slectedAll = false;
                break;
            }
        }

        return(
            <View style={[styles.middle,styles.line,{width:constant.WINDOW.width,height:50,backgroundColor:'#ffffff',borderTopWidth: 1,borderTopColor:'#f4f4f4'}]}>
                <TouchableOpacity style={[styles.line,styles.centerView,{width:Display.w1(80),height:50}]} onPress={press.onPress(this.openSelectAll)}>
                    {
                        slectedAll ?
                            <Image source={require('../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                            :
                            <Image source={require('../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                    }
                    <TextView style={[styles.fontTitle14,{color:'#323232',marginLeft: 5,marginTop: 2.5}]}>{this.state.selectedText}</TextView>
                </TouchableOpacity>
                <View style={styles.flex}/>
                <TouchableOpacity style={[styles.centerView,{width:Display.w1(120),height:50,backgroundColor:global_mainColor.mainColor}]} onPress={press.onPress(this.gotoRemoveMembersGroup)}>
                    <TextView style={[styles.fontTitle14,{color:'#ffffff',marginLeft: 5,marginTop: 2.5}]}>{this.groupData != null ? '邀请成员' : '创建群聊' }</TextView>
                </TouchableOpacity>
            </View>
        )
    }


    showCusNameInput = () => {
        this.setState({bShowCusNameInput:!this.state.bShowCusNameInput});
    }

    btnCusType =(name)=> {

        let headimg = 'https://oss.vicpalm.com/upload/merchant/bgUrl/2019/10/17/19/32/01/433_53gvXr.jpg';
        let params = {
            groupname:name,
            owner:api.d.user.id,//群主的环信ID
            desc:"未设置",//群描述
            headimg:headimg,
            public:true, //是否公开群
            maxusers:2000, //最大人数，默认200，最大2000
            members_only:true, // 申请入群是否需要审核
            allowinvites:true, // 是否允许群成员邀请别人入群
            tags:"未设置",//群标签1
            type:2
        };
        let data = JSON.stringify(params);
        api.huanXinImGroupCreate(data,this.GroupCreateSuccess, this.GroupCreateError);

    }

    gotoRemoveMembersGroup =()=>{

        if (this.groupData != null){

            var userIdArr = [];
            for (var i = 0; i < this.state.selectEditList.length; i++) {
                if (this.state.selectEditList[i] && this.state.list[i]) {
                    userIdArr.push(this.state.list[i].agent.userId);
                }
            }

            if (userIdArr.length > 0){
                let ids = JSON.stringify(userIdArr);
                api.ImGroupAddmember(this.groupData.groupId,ids, this.ImGroupAddmemberSuccess, this.ImGroupAddmemberError);
            } else {
                Toast.show("请选择邀请的成员", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }

        }else {

            let userIdArr = [];
            for (let i = 0; i < this.state.selectEditList.length; i++) {
                if (this.state.selectEditList[i] && this.state.list[i]) {
                    userIdArr.push(this.state.list[i].agent.userId);
                }
            }

            if (userIdArr.length > 0){
                let ids = JSON.stringify(userIdArr);
                this.setState({bShowCusNameInput:true,ids:ids});
            } else {
                Toast.show("请选择需要邀请的代理商", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }

        }
    }

    GroupCreateSuccess = (status, resultCode, message, groupId) => {
        // this.parameterData = {groupId:message,name:'代理商群'};
        Toast.show('创建成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('GroupCreatedSuccessfully',null);
        this.exitView();
        api.ImGroupAddmember(groupId,this.state.ids, this.ImGroupAddmemberSuccess, this.ImGroupAddmemberError);
    }

    GroupCreateError= (status, resultCode, message, data) => {
        Toast.show("创建失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    ImGroupAddmemberSuccess  = (status, resultCode, message, data) => {
        //邀请成功
        if (this.groupData != null){
            Toast.show("邀请成员成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            if(this.selectDoctorCallBack){
                this.selectDoctorCallBack('refresh');
                this.exitView();
            }
        }
    }

    ImGroupAddmemberError = (status, resultCode, message, data) => {
       Toast.show(message, {duration: Toast.durations.SHORT, position: -100});
    }

    InviteGroupMembers  = (message) => {

        let userIdArr = [];
        for(let i = 0;i<this.state.list.length;i++){
            let listdata = this.state.list[i];
            if (listdata.selected == true) {
                userIdArr.push(listdata.agent.userId);
            }
        }

        if (userIdArr.length > 0) {
            let ids = JSON.stringify(userIdArr);
            api.ImGroupAddmember(message,ids, this.ImGroupAddmemberSuccess, this.ImGroupAddmemberError);
        }
    }

    selectedItem = (index) => {
        // for(var i = 0;i<this.state.list.length;i++){
        //     if (this.state.list[i].agent.userId == data.agent.userId) {
        //         this.state.list[i].selected =! data.selected;
        //     }
        // }
        if (this.state.selectEditList[index] !== undefined) {
            this.state.selectEditList[index] = !this.state.selectEditList[index];
            this.setState({refresh:true});
        }
    }

    flatListItem=(data)=>{
        let item = data.item;
        let slected = this.state.selectEditList[data.index];
        return(
            <View key={'id'+item.agent.userId}>
                <SelectAgencyItem data={item}
                                  allSelected={this.state.allSelected}
                                  onPress={() => this.selectedItem(data.index)}
                                  state={'Agent'}
                                  areArr={this.state.groupArr}
                                  type={this.type}
                                  slected={slected}
                />
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.agent.id;
    }


    // 确认
    openDetermine =()=> {

        // let userIdArr = [];
        // for(let i = 0;i<this.state.list.length;i++){
        //     let listdata = this.state.list[i];
        //     if (listdata.selected == true) {
        //         userIdArr.push(listdata.agent.userId);
        //     }
        // }

        let userIdArr = [];
        for (let i = 0; i < this.state.selectEditList.length; i++) {
            if (this.state.selectEditList[i] && this.state.list[i]) {
                userIdArr.push(this.state.list[i].agent.userId);
            }
        }

        let resultsArr  =  userIdArr.concat(this.state.groupArr).filter(function(v, i, arr) {
            return arr.indexOf(v) === arr.lastIndexOf(v);
        });
        if (userIdArr.length > 0  && resultsArr.length > 0){
            let ids = JSON.stringify(resultsArr);
            api.ImGroupAddmember(this.groupData.groupId,ids, this.ImGroupAddInvitationmemberSuccess, this.ImGroupAddmemberError);
        } else {
            Toast.show("请选择邀请的成员", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    ImGroupAddInvitationmemberSuccess = (status, resultCode, message, data) => {
        Toast.show("邀请成员成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        if(this.selectDoctorCallBack){
            this.selectDoctorCallBack('refresh');
            this.exitView();
        }
    }

    rightView = () => {
        return(
            <View style={[styles.middle]}>
                {
                    this.type == 2 ?
                        <TouchableOpacity style={[styles.centerView,{marginRight:Display.w1(14)}]} onPress={press.onPress(this.openDetermine)}>
                            <TextView style={[styles.fontTitle14,{color:global_mainColor.mainColor}]}>确定</TextView>
                        </TouchableOpacity> : null
                }
            </View>
        );
    }


    renderContentView = () => {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(15)}}/>;

        return (
            <View style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={"选择代理企业"}/>
                {
                    !this.state.isEmptyList ?
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            ListFooterComponent={more}
                            scrollEventThrottle={50}
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            onScroll={this._onScroll.bind(this)}
                        />
                        :
                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                }
                {this.state.bShowCusNameInput ? <AlertPopups showoPopup={this.state.bShowCusNameInput}  title={'请输入群名称'}  cancelButton={this.showCusNameInput} confirmButton={this.btnCusType}/> : null}
                {
                    this.state.list.length > 0 ? this.footView() : null
                }
            </View>

        )
    }

    render() {

        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default MerchantsChannelSelectAgency;
