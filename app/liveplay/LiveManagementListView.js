"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, TouchableOpacity, DeviceEventEmitter, Image, FlatList, Dimensions, RefreshControl} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import NavView from "../core/NavView";
import constant from "../core/constant";
import press from "../core/press";
import util from "../core/util";
import TextView from "../component/TextView";
import MultiView from "../component/multiview/index";
import ButtonText from "../component/ButtonText";
import PopupWindow from "../component/PopupWindow";
import TitleBar from "../component/TitleBar";
import LiveManagementItem from "./LiveManagementItem";
import PopupTips from "../component/PopupTips";
//import AnalyticsUtil from "../AnalyticsUtil";
import AlertPopups
    from "../component/AlertPopups";
import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class LiveManagementListView extends NavView {

    constructor(props) {
        super(props);


        this.chatroomData = null;
        var params = this.props.navigation.state.params;
        if (params && params.chatroomData){
            this.chatroomData = params.chatroomData;
        }

        this.type = null;
        var params = this.props.navigation.state.params;
        if (params && params.type){
            this.type =  parseInt(params.type);
        }

        this.state = {
            status:'content',
            list:[],
            selectedIndex:0,
            selectEditList:[],//选择list
            merchantData:null,
            userId:null,
            filter:null,
            listTitle:'你的列表空空如也',
            searchAdminis:false,
            bShowCusNameInput:false,
            refresh:false,
            bIsEdit:false,
            bShowProductNewPop:0,
        }
        this.pageIndex = 1;
        this.pageLimit = 20;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;

        //控制只有一个更多按钮弹框
        this.refMap = {};
        this.refShowMore = null;
    }

    componentDidMount() {
        this.load();
    }
    componentWillUnmount(){

    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        // this.pageIndex = 1;
        // this.isRefreshing = true;
        if (api.d.user && this.chatroomData) {
            if (this.type == 0){
                api.chatroomAdminsList(this.chatroomData.id, this.loadSuccess, this.loadError);
            } else {
                api.chatroomMutesList(this.chatroomData.id, this.loadSuccess, this.loadError);
            }
        }
    }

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
        // if (api.d.user) {
        //     var params = {
        //         pageIndex:this.pageIndex,
        //         pageLimit:this.pageLimit,
        //         sourceTypes:JSON.stringify(['self_sell', 'agent']),
        //         storeCode:this.storeCode,
        //         statuses:JSON.stringify([1, 2, 4]),
        //     };
        //     api.productStorePage(params, this.loadSuccess, this.loadError);
        // }
    }

    loadSuccess =(status, resultCode, message, data)=> {
        if (data) {
            var list = data;
            // if (data && data.list) {
            //     if(this.pageIndex <= 1){
            //         list = data.list;
            //     } else if(data.list.length){
            //         list = this.state.list;
            //         list = list.concat(data.list);
            //     }
            // }
            var selectEditList = [];
            for (var i = 0; i < list.length; i++) {
                selectEditList.push(false);
            }

            // this.pageIndex = data.index;
            //this.pageLimit = data.limit;

            this.isRefreshing = false;
            this.isLoadMore = false;

            this.setState({
                list:list,
                selectEditList:selectEditList,
                status:'content',
                searchAdminis:false,
                listTitle:list.length <=0 && this.type == 0 ? '还未有管理员' : '你的列表空空如也',
                userId:list.length > 0 ? list[0].userId : null,
                selectedIndex:0
            });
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

    loadAdministrator = () => {
        if (this.isRefreshing){
            return;
        }

        this.pageIndex = 0;
        this.pageLimit = 20;
        this.isRefreshing = true;
        if (api.d.user && this.state.filter) {
            var params = {
                index:this.pageIndex,
                limit:this.pageLimit,
                filter:this.state.filter
            };

            api.chatroomSearchUser(params, this.AdministratorSuccess, this.AdministratorError);
        }
        // this.hideAllShowMore();
    }

    loadAdministratorMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex =  this.pageIndex + 1;
        this.isLoadMore = true;

        if (api.d.user && this.state.filter) {
            var params = {
                index:this.pageIndex,
                limit:this.pageLimit,
                filter:this.state.filter
            };
            api.chatroomSearchUser(params, this.AdministratorSuccess, this.AdministratorError);
        }
    }

    AdministratorSuccess =(status, resultCode, message, data)=> {
        if (data) {
            var list = [];
            if (data) {
                if(this.pageIndex <= 1){
                    list = data;
                } else if(data.length){
                    list = this.state.list;
                    list = list.concat(data);
                }
            }
            var selectEditList = [];
            for (var i = 0; i < list.length; i++) {
                selectEditList.push(false);
            }

            this.more = data.length == 20;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({
                list:list,
                selectEditList:selectEditList,
                status:'content',
                searchAdminis:true,
                bIsEdit:list.length > 0 ? true : false,
                listTitle:list.length <= 0 ? '未找到该成员' : '',
                userId:list.length > 0 ? list[0].userId : null,
                selectedIndex:0
            });
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    }

    AdministratorError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }



    addAdministrator  = () => {
        this.setState({bShowCusNameInput:true});
    }

    btnChoose = (filter) => {
        this.setState({filter:filter,bShowCusNameInput:false},()=>{
            this.loadAdministrator();
        });
    }

    cancelShowInput = () => {
        this.setState({bShowCusNameInput:false});
    }

    //上拉刷新
    _onRefresh(){
        if(this.state.isLoadMore){
            return;
        }
        if (this.state.searchAdminis){
            this.loadAdministrator();
        } else {
            this.load();
        }

    }

    // hideShowMore = () => {
    //     this.setState({bShowMore:false});
    // }
    //
    // hideAllShowMore = () => {
    //     if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
    //         this.refShowMore.hideShowMore();
    //     }
    // }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        // this.hideAllShowMore();
        if(this.isLoadMore || !this.more || this.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadAdministratorMore();
        }
    }

    _keyExtractor=(item, index)=>{
        if(item && item.userId){
            return "id"+item.userId+index;
        }else{
            return "index"+index;
        }
    }

    btnEdit = () => {
        if (this.state.searchAdminis){
            this.load();
        } else {
            if (this.state.bIsEdit) {
                for (var i = 0; i < this.state.selectEditList.length; i++) {
                    this.state.selectEditList[i] = false;
                }
            }
        }
        this.setState({bIsEdit:!this.state.bIsEdit});
    }

    btnSelectAll = () => {
        //是否已全选
        var slectedAll = true;
        for (var i = 0; i < this.state.selectEditList.length; i++) {
            if (!this.state.selectEditList[i]) {
                slectedAll = false;
                break;
            }
        }

        for (var i = 0; i < this.state.selectEditList.length; i++) {
            if (slectedAll) {
                this.state.selectEditList[i] = false;
            }else {
                this.state.selectEditList[i] = true;
            }
        }
        this.setState({refresh:true});
    }

    btnAddSelect  = () => {
        if (this.state.userId){
            let params = {
                chatroomId:this.chatroomData.id,
                userId:this.state.userId,
            };
            api.addChatroomAdmin(params, this.deleteChatroomMuteSuccess, this.deleteChatroomMuteError);
            this.setState({status:'loading'});
        }
    }

    btnDelSelect = () => {

        if (this.type == 0){
            if (this.state.userId){
                let params = {
                    chatroomId:this.chatroomData.id,
                    userId:this.state.userId,
                };
                api.deleteChatroomAdmin(params, this.deleteChatroomMuteSuccess, this.deleteChatroomMuteError);
                this.setState({status:'loading'});
            }
        } else {

            var productCodes = [];
            for (var i = 0; i < this.state.selectEditList.length; i++) {
                if (this.state.selectEditList[i] && this.state.list[i]) {
                    productCodes.push(this.state.list[i].userId);
                }
            }
            if (this.chatroomData) {
                if (productCodes.length > 0){
                    let ids = JSON.stringify(productCodes);
                    let params = {
                        chatroomId:this.chatroomData.id,
                        ids:ids,
                    };
                    api.deleteChatroomMute(params, this.deleteChatroomMuteSuccess, this.deleteChatroomMuteError);
                    this.setState({status:'loading'});
                }else {
                    Toast.show('请选择要移除的成员', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }

        }
    }

    deleteChatroomMuteSuccess =(status, resultCode, message, data)=> {
        if (this.state.searchAdminis){
            this.setState({status:'content',bIsEdit:false},()=>{
                Toast.show('添加成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                this.load();
            });
        } else {
            Toast.show('移除成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            this.load();
        }

    }

    deleteChatroomMuteError =(status, resultCode, message, data)=> {
        this.setState({status:'content'});
        if (this.state.searchAdminis){
            Toast.show('添加失败:' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {

        }
    }

    selectEidtItem = (userId,index) => {
        if (this.type == 0){
            this.setState({selectedIndex:index,userId:userId});
        } else {
            if (this.state.selectEditList[index] !== undefined) {
                this.state.selectEditList[index] = !this.state.selectEditList[index];
                this.setState({refresh:true});
            }
        }
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            let index = data.index;
            var slected = this.state.selectEditList[index];
            if(item){
                return (
                    <View key={'a'+item.userId} >
                        <LiveManagementItem  merchantData={this.merchantData}
                                             permissionCode={this.permissionCode}
                                             data={item} slected={slected}
                                             itemType={'mgr'}
                                             selectedIndex={this.state.selectedIndex}
                                             pageType={this.type}
                                             index={data.index}
                                             onPressDel={this.delProductOnPress}
                                             onPressStatus={this.productSetStatusOnPress}
                                             onPressEdit={this.productEditOnPress}
                                             ref={(ref)=>{this.refMap[index]=ref;}}
                                             bIsEdit={this.state.bIsEdit}
                                             onPressSelectEdit={()=>{ this.selectEidtItem(item.userId,index); }}
                                             onPressShowMore={()=>{
                                               this.showMore(index);
                                             }}
                        />
                    </View>
                );
            }
        }
    }

    renderContentView = () => {

        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.searchAdminis ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadAdministratorMore} label={str}/></View> : <View style={{height:Display.w1(20)}}/>;

        var slectedAll = true;
        for (var i = 0; i < this.state.selectEditList.length; i++) {
            if (!this.state.selectEditList[i]) {
                slectedAll = false;
                break;
            }
        }

        return (
            <View style={{flex:1, backgroundColor:'#f4f4f4'}}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    ListEmptyComponent={
                        this.state.status == 'content' ?
                            <NomalEmpty noticeString={this.state.listTitle}/>
                            :null
                    }
                    ListFooterComponent ={more}
                    onScroll={this._onScroll.bind(this)}
                />
                {
                    this.state.bIsEdit && this.state.list.length > 0?
                        <View style={[styles.line, styles.middle, {width:'100%', height:Display.w1(50), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                            {
                                this.type == 1 ?
                                    <TouchableOpacity style={[styles.line, styles.middle]} onPress={this.btnSelectAll}>
                                        {
                                            slectedAll ?
                                                <Image source={require('../img/icon/select.png')} style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image>
                                                :
                                                <Image source={require('../img/merchant/dotUnselect.png')} style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image>
                                        }
                                        <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(5)}}>全选</TextView>
                                    </TouchableOpacity> : null
                            }
                            <View style={{flex:1}}></View>
                            <TouchableOpacity style={[styles.centerView,{width:Display.w1(80), height:Display.w1(30), borderRadius:4, borderWidth:1, borderColor:'#a0a0a0'}]}
                                              onPress={press.onPress(this.state.searchAdminis ? this.btnAddSelect : this.btnDelSelect)}
                            >
                                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{this.state.searchAdminis ? '添加' : '移除'}</TextView>
                            </TouchableOpacity>
                        </View>
                        :
                        <View>
                            {
                                this.type == 0 ?
                                    <TouchableOpacity style={[styles.centerView, {width:'100%', height: Display.w1(44), backgroundColor: global_mainColor.mainColor}]}
                                                      onPress={press.onPress(this.addAdministrator)}
                                    >
                                        <TextView style={{fontSize:18, color:'#ffffff', fontWeight:'600'}}>添加管理员</TextView>
                                    </TouchableOpacity> : null
                            }
                        </View>
                }
                {this.state.bShowCusNameInput ? <AlertPopups showoPopup={this.state.bShowCusNameInput} title={'请输入关键字'} placeholder={'用户昵称或手机号码'} cancelButton={this.cancelShowInput} confirmButton={this.btnChoose}/> : null}
            </View>
        );
    }

    render() {
        var rightView = this.state.list.length > 0  ? this.getPressView(this.state.bIsEdit ? '取消' : '编辑', this.btnEdit) : null;

        return (
            <View style={{flex:1}}>
                <TitleBar leftView={this.getBackView()} titleView={this.type == 0 ? '管理员' : '禁言列表'} rightView={rightView}/>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    };
}

export default LiveManagementListView;
