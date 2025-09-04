'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, DeviceEventEmitter, TouchableOpacity, FlatList, RefreshControl, Image, Dimensions} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";
import NavView from '../core/NavView';

import MultiView from "../component/multiview/index";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import DropDownMenu from "../component/DropDownMenu";
import PopupWindow from "../component/PopupWindow";
import constant from "../core/constant";

import TextInput from "../component/textinput/index";
import Display from "../core/Display";
import Divider from "../component/Divider";
import FooterView from "../component/FooterView";
import MerchantClerkListItem from "./MerchantClerkListItem";
import MerchantClerkSearch from "./MerchantClerkSearch";
import MerchantCardHolderDetails from "./MerchantCardHolderDetails";
import ShareInvitationStaff from "../ShareInvitationStaff";
import * as Username from "../Username";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
class MerchantClerkManager extends NavView {

    constructor(props) {
        super(props);


        this.cityList = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.cityList)
        {
            this.cityList = this.props.navigation.state.params.cityList;
        }

        this.state = {
            status:"content",
            city:api.d.city,
            list:[],
            showEdit:false,
            editArr:["分享","删除店员"],
            shareShow:false,
            isRefreshing:false,
            merchantData:null,
            imageSize:null,
            searchClerk:"",
            staffCount:0,
        };
        this.skip = 0;
        this.limit= 20;
        this.isLoadMore = false;
        this.more = false;
        this.clerkImgUrl = "";

        this.croWidth = null;
        this.croHeight = null;
        this.croX = null;
        this.croY = null;
        this.filter = "";
    }

    componentDidMount() {
        this.load();
        this.refreshListener = DeviceEventEmitter.addListener('MerchantClerkAccept',this.refresh);
        this.updateClerkRoleListener = DeviceEventEmitter.addListener('updateClerkRole',this.refresh);
        this.delListener = DeviceEventEmitter.addListener('MerchantClerkDel',this.refresh);
    }
    componentWillUnmount(){
        this.refreshListener.remove();
        this.updateClerkRoleListener.remove();
        this.delListener.remove();
    }

    refresh = (e) =>{
        this.load();
    }

    load = () => {
        if (this.state.status == "loading"){
            return;
        }
        this.setState({status:"loading"});
        this.skip = 0;
        api.clerk_list(this.skip,this.limit,this.filter,this.clerkListSuccess,this.clerkListError);

        if(api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA){
            //获取职员数量
            api.clerk_user_count(api.d.user.merchantCode,this.clerkStaffSuccess,this.clerkStaffError);
        }
    };


    loadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.isLoadMore = true;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.skip = this.skip +1;
        api.clerk_list(this.skip*this.limit,this.limit,this.filter,this.clerkMoreListSuccess,this.clerkListError);

    };

    clerkListSuccess = (status, resultCode, message, data) => {
        var arr = [];
        if(data){
            arr = data;
            this.setState({list:arr,status:"content",isRefreshing:false});
        }else{
            this.setState({status:"content",isRefreshing:false});
        }
        this.more = data.length == this.limit;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(data.length != this.limit);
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
        this.more = data.length == this.limit;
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

    /**
     * 获取职员数量
     * @param status
     * @param resultCode
     * @param message
     * @param data
     */
    clerkStaffSuccess = (status, resultCode, message, data) =>{
        if(data != null && data != undefined){
            this.setState({staffCount:data});
        }
    }
    clerkStaffError = (status, resultCode, message, data) =>{
    }

    submit = () => {
        this.openView("MerchantClerkSearch");
    };

    select = (data) =>{
        if(data && data.userId && data.userId != api.d.user.id){
            this.openView("MerchantCardHolderDetails",{data:data, manager:true});
        }else{
            this.openView("MerchantClertDetail",{data:data, isMine:true});
        }
    }

    moreTouch =(data,imgUrl)=>{
        if(data){
            this.editData = data;
            if(imgUrl){
                this.clerkImgUrl = imgUrl;
            }else{
                this.clerkImgUrl = data.merchantBgUrls ? data.merchantBgUrls[0]:"";
            }
            this.setState({showEdit:true});
        }

    }

    showEidtOff = () =>{
        this.setState({showEdit:false});
    }

    showEditLineOff =(line)=>{

        if(line == 1){
            util.AlertDialog("提示","是否删除"+this.editData.name+"的名片",this.deleteClerk);
        }
        else if(line == 0){
            //分享
            this.setState({showEdit:false});
            this.setState({shareShow:true});
        }

    }

    delSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content",showEdit:false});
        this.load();
        Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    delError = (status, resultCode, message, data) => {
        this.setState({status:"content",showEdit:false});
        Toast.show("删除失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    deleteClerk =()=>{
        this.setState({status:"loading"});
        api.clerk_apply_del(this.editData.id,this.delSuccess,this.delError);
    }


    footView=()=>{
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
                    <MerchantClerkListItem key={'a' + item.id} moreTouch={this.moreTouch} onPress={this.select} data={item} bShowRole={true}/>
                    <View style={{marginLeft:Display.w(40),marginRight:Display.w(40)}}>
                        <Divider backgroundColor={"#ffffff"} key={'d' + item.id} height={Display.w1(10)}/>
                    </View>
                </View>
            )
        }
    }


    getMerchantAndShare = () =>{
        if(api.d.user && api.d.user.merchantCode){
            this.setState({status:"loading"})
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
    }

    //获取商家信息begin
    merchantInfoSuccess =(status, resultCode, message, data)=>{

        if(data){
            this.setState({merchantData:data});
            if(data){
                if(data.bgUrls && data.bgUrls.length>0){
                    api.get_image_url_size(data.bgUrls[0],this.getImageSizeSuccess,this.getImageError);
                }
            }
        }
    }

    getImageSizeSuccess = (data) =>{
        if(data){
            try{
                var d = JSON.parse(data);
                if(d && d.FileSize && d.FileSize.value && d.ImageWidth.value && d.ImageHeight.value){
                    var width = parseInt(d.ImageWidth.value);
                    var height = parseInt(d.ImageHeight.value);
                    if(width>500 && height>400){
                        this.croWidth = null;
                        this.croHeight = null;
                    }else{
                        if(width > height){
                            this.croWidth = parseInt(height * 5/4);
                            this.croHeight = parseInt(height);
                            this.croY = 0;
                            this.croX = parseInt((width - this.croWidth)/2);
                            if(this.croX<0){
                                this.croX = 0;
                            }
                        }else{
                            this.croWidth = parseInt(width);
                            this.croHeight = parseInt(width * 4/5);
                            this.croY = parseInt((height -  this.croHeight)/2);
                            this.croX = 0;
                            if(this.croY<0){
                                this.croY = 0;
                            }
                        }
                    }
                }
            }catch (e) {

            }

        }
        this.setState({status:"content",shareShow:true});
    }
    getImageError =(data)=>{
        this.setState({status:"content",shareShow:true});
    }

    merchantInfoError =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        Toast.show("获取企业信息失败，请重新邀请", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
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

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }

    searchClerk =()=>{
        this.filter = this.state.searchClerk;
        this.load();
    }

    searchView = () =>{
        return(
            <View style={[styles.line,styles.middle,styles.center,{marginBottom:Display.w1(15),marginLeft:Display.w1(15),marginRight:Display.w1(15),width:constant.WINDOW.width-Display.w1(30)}]}>
                <View style={[styles.padding4,styles.line, styles.middle,{height:Display.w1(30),width:constant.WINDOW.width - Display.w1(75),backgroundColor:"#F4F4F4",borderRadius:30}]}>
                    <Image source = {require("../img/search.png")} style={[{width:16,height:16, tintColor:'#A0A0A0'}]}></Image>
                    <TextInput onChangeText={(value) => {
                        this.setState({searchClerk:value})
                        if(value == ""){
                            this.filter = "";
                            this.load();
                        }
                    }} placeholder="请输入姓名或者职位信息" underlineColor='#32323200' value={this.state.searchClerk} style={[styles.edit, styles.padding10]}
                               returnKeyType='search'
                               onSubmitEditing={()=>this.searchClerk()}
                    />
                </View>
                <View style={{flex:1}}></View>
                <TouchableOpacity onPress={this.searchClerk}>
                    <TextView style={[styles.padding6,styles.fontNomal16]}>搜索</TextView>
                </TouchableOpacity>

            </View>
        )
    }

    renderContentView = () => {
        var title = "团队成员";
        if(this.state.staffCount > 0){
            title = title +"("+this.state.staffCount+")";
        }
        var rightView = <TouchableOpacity
            onPress={this.getMerchantAndShare}
            style={{paddingRight:Display.w1(16)}}
        >
            <TextView style={[styles.fontDeep16]}>邀请成员</TextView>
        </TouchableOpacity>
        var imageUrl = null;
        var titleString = "";
        if(this.state.merchantData){
            if(this.state.merchantData.bgUrls && this.state.merchantData.bgUrls.length>0){
                imageUrl = util.resizeImg(this.state.merchantData.bgUrls[0],500,400,"fill");
                //imageUrl = util.resizeImg(this.state.merchantData.bgUrls[0],500,400,"fixed");
                //imageUrl = this.state.merchantData.bgUrls[0]+"@640h_800w_2e";
            }

            titleString = Username.merchantName(this.state.merchantData)+"诚邀您的加入！"
        }

        return (
            <View onLayout={this._onLayout} style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={title} rightView={rightView}/>
                <View style={{marginTop:Display.w1(10)}}></View>
                    <FlatList
                        renderItem={this.flatListItem}
                        data={this.state.list}
                        keyExtractor={this._keyExtractor}
                        ListHeaderComponent={this.searchView}
                        ListFooterComponent ={this.footView}
                        removeClippedSubviews={true}
                        showsVerticalScrollIndicator ={false}
                        ListEmptyComponent={
                            <View style={[styles.middle,styles.center,{height:constant.WINDOW.width,width:constant.WINDOW.width}]}>
                                <Image source={require("../img/empty/clerkEmpty.png")} style={{width:Display.w1(160),height:Display.w1(160)}}></Image>
                                <View style={[{margin:Display.w1(16)}]}>
                                <TextView style={[styles.fontNomal14]}>暂无名片！</TextView>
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
                {
                    this.state.showEdit ?
                        <PopupWindow visible={this.state.showEdit} onClose={this.showEidtOff} backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width, bottom:0}]}>
                                <DropDownMenu callback={this.showEditLineOff} mText = {this.state.editArr} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :
                        null
                }

                {
                    this.state.shareShow && this.state.merchantData ?
                        <TouchableOpacity style = {[styles.absolute,{height:this.screenH, width:screenW, backgroundColor:"#40404070"}]}  mOpacity={1} onPress={()=>{this.setState({shareShow:false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <ShareInvitationStaff codeString={api.d.user ? api.d.user.merchantCode : null} titleString={titleString} onPress={()=>{this.setState({shareShow:false})}} imgUrl={imageUrl} role={3} type="merchant_clerk" id={api.d.user.merchantCode} userId={api.d.user.id}/>
                            </View>
                        </TouchableOpacity>: null
                }
            </View>
        );
    };

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    // render() {
    //     return (
    //         <UserView  view={this.renderView} />
    //     );
    // }

}


export default MerchantClerkManager;