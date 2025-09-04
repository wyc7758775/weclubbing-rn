"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    RefreshControl,
    FlatList,
    TouchableOpacity, Image, DeviceEventEmitter, Dimensions
} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import Divider from "../component/Divider";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview/index";
import FooterView from "../component/FooterView";
import TextView from "../component/TextView";
import press from "../core/press";
import api from "../core/api";
import * as Display from "../core/Display";
import Toast from "react-native-root-toast";
import constant from "../core/constant";

import MerchantClerkOccasionEditItem from "./MerchantClerkOccasionEditItem";
import DropDownMenu from "../component/DropDownMenu";
import MerchantClerkOccasionQrcode from "./MerchantClerkOccasionQrcode";
import util from "../core/util";
import MerchantClerkOccasionEditInfo from "./MerchantClerkOccasionEditInfo";
import PopupWindow from "../component/PopupWindow";
import ImageCache from "../component/ImageCache";
import FlatMainTabsListItem from '../huanxinim/components/FlatMainTabsListItem'
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";

class MerchantClerkOccasionDetail extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        this.groupId = null;
        this.relationId = null
        if(this.props.navigation.state.params && this.props.navigation.state.params.data){
            this.data = this.props.navigation.state.params.data;
            this.relationId = this.data.id;
            this.groupId = this.data.groupId ? this.data.groupId : this.data.id;
        }

        if(this.props.navigation.state.params && this.props.navigation.state.params.groupId){
            this.groupId = this.props.navigation.state.params.groupId;
        }

        this.state = {
            list:[],
            listAll:[],//场合里前十个的信息
            codeList:[],
            isRefreshing: false,
            status:'content',
            selectTagIndex:0,
            selectedItem:null,
            currentIndex:0,
            showMainSelect:false,
            isMineOccasion:false,
            showEditSelect:false,
            showAddClerk:false,
            allSelected:false,
            showCard:false,
        };

        //看权限，编辑选项
        this.isMineOccasionFuc();
        this.more = true;
        this.isLoadMore = false;
        this.screenH = Dimensions.get('screen').height

        this.skip = 0;
        this.limit= 20;
        this.filter = null;
        this.lng = api.d.lng;
        this.lat = api.d.lat;
        this.orderBy = "distance";
        this.tagCode = null;

        this.reloadListAllCount = 0;
    }

    componentDidMount() {
        this.load();
        this.interval = setInterval(this.refresh,10000);
    }

    componentWillUnmount(){
        this.timer && clearTimeout(this.timer);
        if(this.interval){
            clearInterval(this.interval);
        }
    }

    static defaultProps = {
        type:null,
    };

    props : {
        type:any,
    };

    isMineOccasionFuc =()=>{
        this.isMineOccasion = false;
        this.occasionEdit = this.relationId ? ["场合二维码","退出场合"] : ["场合二维码"];
        if(this.data && this.data.situation && api.d.user.id == this.data.situation.userId){
            this.isMineOccasion = true;
            this.occasionEdit = ["编辑场合信息","场合二维码","删除场合"];
            this.setState({isMineOccasion:this.isMineOccasion});
        }
    }

    refresh = () =>{
        if(this.groupId != null && this.groupId != undefined){
            api.getOccasionInfo(this.groupId,this.getOccasionInfoSuccess,this.getOccasionInfoError);
        }
    }

    getCodeSuccess =(status, resultCode, message, data)=>{
        if(data){
            if(data.length>0){
                if(data[this.state.currentIndex]){
                    this.tagCode =data[this.state.currentIndex].code;
                    this.reLoad();
                }else{
                    this.tagCode =data[0].code;
                    this.setState({currentIndex:0});
                    this.reLoad();
                }
            }
            this.setState({codeList:data,status:"content"});

        }else{
            this.setState({status:"content"});
        }

    }

    getCodeError =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
    }

    getOccasionInfoSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.data = data;
            this.isMineOccasionFuc();
            api.clerk_situation_get_code(this.groupId,this.getCodeSuccess,this.getCodeError);
        }else{
            this.setState({status:'content'});
        }

    }

    getOccasionInfoError =(status, resultCode, message, data)=>{
        this.setState({status:'content'});
    }

    load = () => {
        if(this.groupId != null && this.groupId != undefined){
            this.setState({status:'loading'});
            api.getOccasionInfo(this.groupId,this.getOccasionInfoSuccess,this.getOccasionInfoError);
        }
    };

    reLoad = () => {
        if(this.state.isRefreshing){
            return;
        }
        if(this.groupId != null && this.groupId != undefined){
            this.setState({status:'loading',isRefreshing:true});
            this.skip = 0;
            api.clerk_situation_page_list(api.d.user.id,this.groupId,this.skip*this.limit,this.limit,this.lng,this.lat,this.orderBy,this.filter,this.tagCode,this.loadSuccess,this.loadError);

            //一次获取10条信息保存至场合对象里
            this.loadListALL();
        }

    };

    loadListALL = () => {
        this.timer && clearTimeout(this.timer);
        api.clerk_situation_page_list(api.d.user.id,this.groupId,0,10,this.lng,this.lat,this.orderBy,this.filter,null,this.loadSuccess1,this.loadError1);
    }

    loadSuccess1 = (status, resultCode, message, data) => {
        if(data){
            if (data.length > 0) {
                var headImgArrr = [];
                for (var i = 0; i < data.length; i++) {
                    if (data[i].clerk) {
                        headImgArrr.push(data[i].clerk.headimg)
                    }
                }
                if (!api.d.OccasionListUserDataMap) {
                    api.d.OccasionListUserDataMap = {};
                }
                api.d.OccasionListUserDataMap[this.groupId] = headImgArrr;
                api.save('OccasionListUserDataMap', api.d.OccasionListUserDataMap);
                DeviceEventEmitter.emit("OccasionListHeadReLoad");
            }
        }
    };

    loadError1 = (status, resultCode, message, data) => {
        if (this.reloadListAllCount <= 2) {
            this.reloadListAllCount++;
            this.timer && clearTimeout(this.timer);
            this.timer = setTimeout(() => {this.loadListALL();}, 1000);
        }
    };

    loadMore = () => {
        if(this.state.isRefreshing || this.isLoadMore){
            return;
        }

        if(this.groupId != null && this.groupId != undefined){
            if(this.FooterView){
                this.FooterView.setLoadding(true);
            }
            this.isLoadMore = true;
            this.skip = this.skip+1;
            api.clerk_situation_page_list(api.d.user.id,this.groupId,this.skip*this.limit,this.limit,this.lng,this.lat,this.orderBy,this.filter,this.tagCode,this.loadMoreSuccess,this.loadError);
        }

    };

    loadSuccess = (status, resultCode, message, data) => {
        if(data){
            this.setState({status:'content',isRefreshing:false,list:data});
            if(data.length>0){
                if(this.FooterView){
                    this.FooterView.setLoadding(false);
                }
            }
        }else{
            this.setState({status:'content',isRefreshing:false});
        }
        this.isLoadMore = false;
    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        if(!list){
            list = [];
        }
        if(data){
            list.concat(data);
            this.setState({status:'content',isRefreshing:false,list:list});
        }else{
            this.setState({status:'content',isRefreshing:false});
        }
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        this.isLoadMore = false;
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'error', isRefreshing:false});
        this.isLoadMore = false;

    };

    //批量收藏
    addForeachSuccess = (status, resultCode, message, data) =>{
        if(data){
            this.reLoad();
        }
        Toast.show("收藏成功！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content",showAddClerk:false});
    }

    addForeachError = (status, resultCode, message, data) =>{
        Toast.show("收藏失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
    }

    addForeach =() =>{
        var arr = this.state.list;
        var clerks = [];
        for(var i = 0;i<arr.length;i++){
            if(arr[i].selected){
                clerks.push({merchantCode:arr[i].merchantCode,clerkId:arr[i].clerkId});
            }
        }
        if(api.d.user){
            if(clerks.length>0){
                this.setState({status:"loading"});
                api.clerk_situation_add_foreach(clerks,this.addForeachSuccess,this.addForeachError);
            }else{
                Toast.show("请选择要收藏的名片！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }

    }
    select = (item) => {
        if(item){
            this.openView("GuideRealEstate",{userId:item.userId, code:item.code});
            //util.touchRouterWechat(item.code,'home', {userId:item.userId, code:item.code});
        }
    };

    selectTag = (tag) => {

    };


    selectItem =(index)=>{
        if(this.state.showAddClerk){
            var arr = this.state.list;
            if(arr[index] && arr[index].clerk){
                if(arr[index].follow){
                    Toast.show("您已经收藏该名片！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }else if(arr[index].userId == api.d.user.id){
                    Toast.show("不能收藏自己的名片！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }else if(arr[index].merchantCode == "temporary" ){
                    Toast.show("不能收藏临时名片！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }else{
                    arr[index].selected = !arr[index].selected;
                }
            }
            this.setState({list:arr});
        }else{
            var item = this.state.list[index];
            if(item && item.clerk && item.clerk.merchantCode == "temporary"){
                if(item.clerk.userId && item.clerk.userId != api.d.user.id){
                    Toast.show("该临时名片不能查看！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }else{
                    if(api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA){
                        Toast.show("该临时名片不能查看！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});

                    }else{
                        this.setState({showCard:true});
                        Toast.show("临时名片不能查看,可入驻企业或申请名片！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    }
                }
            }else if(item && item.clerk && item.clerk.userId && item.clerk.userId != api.d.user.id){
                this.openView("MerchantCardHolderDetails",{Occasiondata:item,allowUnfollow:true});
            }else if(item && item.clerk){
                this.openView("MerchantClertDetail",{data:item.clerk,isMine:true});
            }

        }
    }

    flatTabsListItem=(data)=>{
        if (data) {
            return(
                <View style={{marginRight:Display.w1(15),marginLeft:Display.w1(15)}}>
                    <MerchantClerkOccasionEditItem onPress={this.selectItem} index={data.index} data={data.item}></MerchantClerkOccasionEditItem>
                </View>
            )
        }
    }

    btnSortMainTag =(index)=>{
        this.setState({currentIndex:index});
        var item = this.state.codeList[index];
        if(item && item.code){
            this.tagCode = item.code;
            this.reLoad();
        }

    }


    deleteOccasionSuccess =(status, resultCode, message, data)=>{
        Toast.show("删除场合成功！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        DeviceEventEmitter.emit("MerchantOccasionDel");
        this.exitView();
    }
    deleteOccasionError =(status, resultCode, message, data)=>{
        Toast.show("删除场合失败！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }
    deleteOccasion = () =>{
        if(this.groupId){
            api.clerk_situation_delete([this.groupId],this.deleteOccasionSuccess,this.deleteOccasionError);
        }
    }
    exitOccasion = () =>{
        if(this.relationId){
            this.setState({status:'loading'});
            api.clerk_situation_delete_clerk(this.relationId,this.exitOccasionSuccess,this.exitOccasionError);
        }
    }

    exitOccasionSuccess =(status, resultCode, message, data)=>{
        Toast.show("退出场合成功！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        DeviceEventEmitter.emit("MerchantOccasionDel");
        this.setState({status:'content'});
        this.exitView();
    }

    exitOccasionError =(status, resultCode, message, data)=>{
        this.setState({status:'content'});
        Toast.show("退出场合失败！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }

    updateName =()=>{
        this.setState({status:'loading'});
        api.getOccasionInfo(this.groupId,this.getOccasionInfoSuccess,this.getOccasionInfoError);
        api.getOccasionInfo(this.groupId,this.getOccasionInfoSuccess,this.getOccasionInfoError);
    }

    showEidtLineOff =(index)=>{
        if(this.state.isMineOccasion){
            if(index == 0) {
                this.openView("MerchantClerkOccasionEditInfo",{data:this.data.situation, callback:this.updateName});
                this.setState({showEditSelect:false});
            }else if(index == 1) {
                var name = this.data && this.data.situation ? this.data.situation.groupName : null;
                this.openView("MerchantClerkOccasionQrcode",{id:this.groupId, occasionName:name,goBackView:true});
                this.setState({showEditSelect:false});
            }else if(index == 2) {
                this.setState({showEditSelect:false});
                util.AlertDialog("提示","是否删除该场合",this.deleteOccasion);
            }else{
                this.setState({showEditSelect:false});
            }
        }else{
            if(index == 0){
                var name = this.data && this.data.situation ? this.data.situation.groupName : null;
                this.openView("MerchantClerkOccasionQrcode",{id:this.groupId, occasionName:name,goBackView:true});
                this.setState({showEditSelect:false});
                // this.setState({showAddClerk:true,showEditSelect:false});
            }else if(index == 1 && this.relationId) {
                util.AlertDialog("提示","是否退出该场合",this.exitOccasion);
            }else{
                this.setState({showEditSelect:false});
            }
        }
    }

    showEidtOff = () =>{
        this.setState({showEditSelect:false});
    }

    showAddClerkOff = () =>{
        var arr = this.state.list;
        var arrSelect = []
        for(var i = 0;i<arr.length;i++){
            var item = arr[i];
            item.selected = false;
            arrSelect.push(item);
        }
        this.setState({list:arrSelect,showAddClerk:false});
    }
    allSelected = () =>{
        var arr = this.state.list;
        var arrSelect = []
        for(var i = 0;i<arr.length;i++){
            var item = arr[i];
            if(!item.follow && item.userId != api.d.user.id && item.merchantCode != "temporary"){
                item.selected = !this.state.allSelected;
            }
            arrSelect.push(item);
        }
        this.setState({list:arrSelect,allSelected:!this.state.allSelected});
    }


    //上拉刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.state.isRefreshing){
            return;
        }
        this.reLoad();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        if(this.isLoadMore || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }


    _keyExtractorTag=(item, index)=>{
        return "tags"+item.id+"index"+index;
    }

    _keyExtractorMainTag = (item, index) =>{
        return "main"+item.id+"index"+index;
    }


    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    getRightView =()=>{
        return(
            <View>
                <TouchableOpacity onPress={()=>{this.setState({showEditSelect:!this.state.showEditSelect})}} style={[styles.line,styles.center,styles.middle,{paddingRight:Display.w1(16),height:Display.w1(28)}]}>
                    <TextView style={[styles.fontTitle20]}>···</TextView>
                    <View style={{width:Display.w1(6)}}></View>
                </TouchableOpacity>
            </View>
        )
        // return(
        //     <View>
        //         {
        //             this.state.isMineOccasion ?
        //                 <TouchableOpacity onPress={()=>{this.setState({showEditSelect:!this.state.showEditSelect})}} style={[styles.line,styles.center,styles.middle,{paddingRight:Display.w1(16),height:Display.w1(28)}]}>
        //                     <TextView style={[styles.fontTitle20]}>···</TextView>
        //                     <View style={{width:Display.w1(6)}}></View>
        //                 </TouchableOpacity>:
        //                 <TouchableOpacity onPress={()=>{
        //                     var name = this.data && this.data.situation ? this.data.situation.groupName : null;
        //                     this.openView("MerchantClerkOccasionQrcode",{id:this.groupId, occasionName:name,goBackView:true}
        //                     )}} style={[styles.line,styles.center,styles.middle,{paddingRight:Display.w1(16),height:Display.w1(28)}]}>
        //                     <Image source={require("../img/icon/Hpqrcode.png")} style={{width:Display.w1(22),height:Display.w1(22)}}></Image>
        //                     <View style={{width:Display.w1(6)}}></View>
        //                 </TouchableOpacity>
        //         }
        //     </View>
        // )
    }

    _keyExtractor=(item, index)=>{
        return "merchant"+item.code +"index" +index;
    }

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
        this.setState({topHeight:y});
    }



    flatMainTabsListItems = (data) => {
        return (
            <FlatMainTabsListItem data={data} btnSortMainTag={this.btnSortMainTag}/>
        )
    }
    renderContentView =()=> {
        var name = "场合名称";
        var count = 0;
        if(this.data && this.data.situation && this.data.situation.groupName){
            name = this.data.situation.groupName;

        }
        if(this.data && this.data.count){
            count = this.data.count;
            name = name +"("+count+")";
        }

        var list = [];

        if(this.state.codeList){
            for(var i = 0;i<this.state.codeList.length;i++){
                var item = this.state.codeList[i];
                if(this.state.currentIndex == i){
                    item.selcted = true;
                }else{
                    item.selcted = false;
                }
                list.push(item);
            }
        }

        var rightView = this.getRightView();

        return (
            <View style={[styles.container, { backgroundColor: '#efefef' }]}>
                <TitleBar  dividerHeight={0} leftView={this.getBackView()} titleView={name}
                    rightView={rightView}></TitleBar>
                <View style={[styles.line,{marginBottom:this.state.showAddClerk ? Display.w1(65):Display.w1(15)}]}>
                    <View style={{backgroundColor: 'rgba(1, 1, 1, 0)'}}>
                        <FlatList
                            ListHeaderComponent={this.topViewHeader}
                            renderItem={this.flatMainTabsListItems}
                            data={list}
                            keyExtractor={this._keyExtractorMainTag}
                            scrollEventThrottle={50}
                            showsVerticalScrollIndicator ={false}/>
                    </View>
                    <View  style={[{width:constant.WINDOW.width-Display.w1(75), marginBottom:this.state.showAddClerk ? Display.w1(65):Display.w1(15),paddingTop:Display.w1(6)}]}>
                        <FlatList
                            renderItem={this.flatTabsListItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractorTag}
                            ListFooterComponent ={this.footView}
                            showsHorizontalScrollIndicator={false}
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
                </View>

                {
                    this.state.showEditSelect ?
                        <TouchableOpacity style = {[styles.absolute,{height: this.screenH, width:constant.WINDOW.width,  backgroundColor:"#40404070"}]}  mOpacity={1} onPress={press.onPress(this.showEidtOff)}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width, bottom:0}]}>
                                <DropDownMenu callback={this.showEidtLineOff} mText = {this.occasionEdit} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </TouchableOpacity>
                        :
                        null
                }

                {
                    this.state.showAddClerk ?
                        <View style={[styles.absolute,{bottom:0}]}>
                            <View style={{width:constant.WINDOW.width,backgroundColor:'#ffffff',height:Display.w1(65)}}>
                                <Divider backgroundColor={"#f4f4f4"}/>
                                <View style={[styles.line,styles.middle,styles.center,{width:constant.WINDOW.width,height:Display.w(216)}]}>
                                    <TouchableOpacity onPress={this.allSelected} style={[styles.center,styles.middle,{flex:1}]}>
                                        <Image style={{width:Display.w(60),height:Display.w(60),margin:4}} source={require('../img/merchant/all_select.png')} />
                                        <TextView style={[styles.fontDeep12]}>全选</TextView>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={this.addForeach}  style={[styles.center,styles.middle,{flex:1}]}>
                                        <Image style={{width:Display.w(60),height:Display.w(60),margin:4}} source={require('../img/merchant/clerk_file.png')} />
                                        <TextView style={[styles.fontDeep12]}>存入名片夹</TextView>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={this.showAddClerkOff} style={[styles.center,styles.middle,{flex:1}]}>
                                        <Image style={{width:Display.w(60),height:Display.w(60),margin:4}} source={require('../img/merchant/clerk_cancel.png')} />
                                        <TextView style={[styles.fontDeep12]}>取消</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>:null
                }


                {
                    this.state.showCard ?
                        <PopupWindow onClose={()=>{this.setState({showCard:false})}} visible={this.state.showCard} mOpacity={1} backgroundColor="#40404030">
                            <View style={[styles.absolute,styles.middle,styles.center, {height:Display.w1(369),width:constant.WINDOW.width}]}>
                                <ImageCache thumbnailRatio={1} resizeMode={"contain"} width={Display.w1(300)} height={Display.w1(369)} source={api.toSource("https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/weclubbing/images/tips.png")}></ImageCache>
                                <View style={[styles.absolute,styles.line,styles.middle,{bottom:Display.w1(2)}]}>
                                    <View style={[styles.line,styles.middle]}>
                                        <TouchableOpacity onPress={()=>{
                                            this.setState({showCard:false});
                                            this.openView("MerchantClerkSearch");
                                        }} style={[styles.middle,styles.center]}>
                                            <Image style={{resizeMode:"contain",width:Display.w1(120),height:Display.w1(65)}} source={require("../img/merchant/settledApply.png")}></Image>
                                        </TouchableOpacity>
                                        <View style={{width:Display.w1(30)}}></View>
                                        <TouchableOpacity onPress={()=>{
                                            this.setState({showCard:false});
                                            this.openView("MerchantEnter");
                                        }}  style={[styles.middle,styles.center]}>
                                            <Image  style={{resizeMode:"contain",width:Display.w1(120),height:Display.w1(65)}} source={require("../img/merchant/settledButton1.png")}></Image>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </PopupWindow> :null
                }
            </View>
        );
    }
    topViewHeader = () => {
        return (
            <View style={{backgroundColor: '#efefef', height: Display.w1(12), width: Display.w1(75)}}></View>
        )
    }
    render (){
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}

export default MerchantClerkOccasionDetail;
