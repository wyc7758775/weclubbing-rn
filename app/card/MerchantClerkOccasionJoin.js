'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, TouchableOpacity, Dimensions, DeviceEventEmitter, RefreshControl} from 'react-native';
import Toast from "react-native-root-toast";
import styles from "../core/styles";
import util from "../core/util";
import NavView from '../core/NavView';
import ScrollView from "../component/scrollview/index";
import press from "../core/press";
import Display from "../core/Display";
import UserView from "../core/UserView";
import api from "../core/api";

import TextInput from "../component/textinput/index";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import ArrowLeft from "../component/ArrowLeft";
import MultiView from "../component/multiview/index";
import ActionAdd from "../component/ActionAdd";
import MerchantClerkOccasionQrcode from "./MerchantClerkOccasionQrcode";
import MerchantClerkOccasionDetail from "./MerchantClerkOccasionDetail";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//加入场合
class MerchantClerkOccasionJoin extends NavView {

    constructor(props) {
        super(props);

        //默认名填时间
        var strTime = util.format(new Date().getTime(), 'YYYY年MM月DD日');
        this.state = {
            status:'content',
            name:strTime,
            list:[],//所有名片列表
            curSelectIndex:0,//当前选择的名片
            isRefreshing:false,
            groupName:null,
            personNum:null,
            clerk:null,
        };
        this.skip = 0;
        this.limit= 20;
        this.more = true;
        this.isLoadMore = false;

        this.groupId = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.id){
            this.groupId = this.props.navigation.state.params.id;
        }
    }

    componentDidMount() {
        this.load();
        this.listener = DeviceEventEmitter.addListener('ClerkListReload', this.load);
        this.listenerClerkEdit = DeviceEventEmitter.addListener('MerchantClerkEdit', this.load);
    }

    componentWillUnmount() {
        this.listener.remove();
        this.listenerClerkEdit.remove();
    }

    load = () => {
        if (this.state.status == "loading" || this.state.isRefreshing){
            return;
        }
        this.more = true;
        this.state.isRefreshing = true;
        this.setState({status:"loading"});
        this.skip = 0;
        api.getOccasionInfo(this.groupId, this.OccasionInfoSuccess, this.OccasionInfoError);
        api.clerk_mine_list(this.skip*this.limit,this.limit,'',this.clerkListSuccess,this.clerkListError);
    }

    OccasionInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            if(data && data.situation){
                this.setState({clerk:data.situation.clerk, groupName:data.situation.groupName});
            }
            this.setState({personNum:data.count});
        }
    };

    OccasionInfoError = (status, resultCode, message, data) => {
    };

    loadMore = () => {
        if (this.isLoadMore || !this.more){
            return;
        }
        this.isLoadMore = true;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.skip = this.skip +1;
        api.clerk_mine_list(this.skip*this.limit,this.limit,'',this.clerkMoreListSuccess,this.clerkListError);

    };

    clerkListSuccess = (status, resultCode, message, data) => {
        var arr = [];
        if(data){
            for (var i = 0; i < data.length; i++) {
                //已通过的
                if (data[i].status == 1) {
                    arr.push(data[i]);
                }
            }
            this.setState({list:arr,status:"content",isRefreshing:false});
        }else{
            this.setState({status:"content",list:[],isRefreshing:false});
        }
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }

        this.more = data.length == this.limit;
    };

    clerkMoreListSuccess = (status, resultCode, message, data) => {
        var arr = this.state.list;
        if(data){
            var arrMore = [];
            for (var i = 0; i < data.length; i++) {
                //已通过的
                if (data[i].status == 1) {
                    arrMore.push(data[i]);
                }
            }
            arr = arr.concat(arrMore);
            this.setState({list:arr,status:"content",isRefreshing:false});
        }else{
            this.setState({status:"content",isRefreshing:false});
        }
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(data.length != this.limit);
        }
        this.isLoadMore = false;
        this.more = data.length == this.limit;
    };

    clerkListError = (status, resultCode, message, data) => {
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        this.isLoadMore = false;
        this.setState({status:"content"});
        Toast.show("获取不到数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    selectClerk = (index) => {
        this.setState({curSelectIndex:index});
    }

    btnJoinOccasion = () => {
        if (this.state.list.length == 0) {
            Toast.show('请创建并选择名片', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.list[this.state.curSelectIndex]) {
            var clerk = this.state.list[this.state.curSelectIndex];

            var params = {};
            params.userId = api.d.user.id;
            params.groupId = this.groupId;
            params.merchantCode = clerk.merchantCode;
            params.clerkId = clerk.id;
            api.addClerkToOccasion(params, this.clerk_situation_add_success, this.clerk_situation_add_error);
            this.setState({status:'loading'});
        }
    }

    clerk_situation_add_success = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        this.changeViewAuto('MerchantClerkOccasionDetail', {groupId:this.groupId});
    }

    clerk_situation_add_error = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        if (resultCode == 'biz.clerkusersituationrel.add.repeat') {
            Toast.show('加入场合失败 重复加入', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {
            Toast.show('加入场合失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    btnNewClerkTemp = () => {
        this.openView('MerchantClerkTempNew');
    }

    _onRefresh(){
        if(this.isLoadMore || this.state.isRefreshing){
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isLoadMore || !this.state.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    openQrcode = (data) =>{
        this.openView('MerchantClerkQrcode', {data:data});
    }

    getClerkItemView = (data, index) => {
        if (!data) {
            return null;
        }

        //判断是否是临时名片
        var merchantName = '';
        var merchantAddr = '';
        if (data.merchantCode == "temporary") {
            merchantName = data.company ? data.company : '';
            merchantAddr = data.addr ? data.addr : '';
        }else {
            merchantName = data.merchantName ? data.merchantName : '';
            merchantAddr = data.merchantAddr ? data.merchantAddr : '';
        }

        var merchantCode = "";
        if(data.merchantCode){
            merchantCode = data.merchantCode;
        }

        return (
            <View key={index}>
                <TouchableOpacity activeOpacity={1} style={[{height:Display.w1(186), borderRadius:6, marginTop:Display.w1(10),
                    marginLeft:Display.w1(15), marginRight:Display.w1(15), paddingLeft:Display.w1(15), paddingRight:Display.w1(15), paddingTop:Display.w1(10), paddingBottom:Display.w1(10), borderWidth:1, borderColor:this.state.curSelectIndex == index ? global_mainColor.mainColor : '#eeeeee'}]}
                    onPress={press.onPress(this.selectClerk, index)}
                >
                    <View style={[styles.line]}>
                        <Image style={{width:Display.w1(60), height:Display.w1(60), borderRadius:Display.w1(30)}} source={api.toSource(data.headimg)}/>
                        <View style={styles.flex}/>
                        {
                            data.merchantCode == "temporary" ?
                                null
                                :
                                <TouchableOpacity onPress={press.onPress(this.openQrcode, data)}>
                                    <Image style={{width:Display.w1(24), height:Display.w1(24)}} source={require('../img/icon/Hpqrcode.png')}/>
                                </TouchableOpacity>
                        }
                    </View>
                    <View style={[styles.line, styles.bottom, {marginTop:Display.w1(10)}]}>
                        <TextView style={{fontSize:18, color:'#323232'}}>{data.name}</TextView>
                        <TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(10)}}>{data.position}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:'#323232'}}>{data.phone}</TextView>
                    </View>
                    <View style={[styles.flex, styles.line, styles.middle]}>
                        <View style={{width:Display.w1(44), height:1, backgroundColor:'#eee'}}/>
                        <View style={styles.flex}/>
                    </View>
                    <View>
                        <TextView style={{fontSize:14, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={2}>{merchantName}</TextView>
                        <TextView style={{fontSize:14, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={2}>{merchantAddr}</TextView>
                    </View>
                    {
                        merchantCode == "temporary" ?
                            <Image source={require("../img/merchant/temporary.png")} style={[styles.absolute,{top:0,left:0,width:Display.w1(40),height:Display.w1(40)}]}></Image>:null

                    }
                </TouchableOpacity>
                {/*选择钩*/}
                {
                    this.state.curSelectIndex == index ?
                        <View style={[styles.absolute, {top:Display.w1(10)-Display.w1(12), right:Display.w1(15)-Display.w1(12)}]}>
                            <Image source={require('../img/icon/hook.png')} style={{width:Display.w1(24), height:Display.w1(24)}}/>
                        </View>
                        :
                        null
                }
            </View>
        );
    }

    renderContentView = () => {
        var listClerkView = [];
        for (var i = 0; i < this.state.list.length; i++) {
            var item = this.getClerkItemView(this.state.list[i], i);
            listClerkView.push(item);
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'加入场合'}/>
                <ScrollView
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                >
                    {
                        this.state.groupName && this.state.clerk ?
                            <View style={[styles.centerView, {marginTop:Display.w1(10), marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>
                                <Image style={{width:Display.w1(70), height:Display.w1(70), borderRadius:4}} source={api.toSource(this.state.clerk.headimg)}/>
                                <TextView style={{fontSize:14, color:'#323232'}}>{this.state.groupName}</TextView>
                                <TextView style={{fontSize:14, color:'#a0a0a0'}}>{'(共'+this.state.personNum+'人)'}</TextView>
                                <View style={{width:'100%', height:1, backgroundColor:'#eeeeee', marginTop:Display.w1(10)}}/>
                            </View>
                            :
                            null
                    }
                    <TextView style={{fontSize:18, color:'#323232', fontWeight:'500', marginLeft:Display.w1(15), marginTop:Display.w1(10)}}>选择要加入的名片</TextView>
                    {
                        listClerkView
                    }
                    <TouchableOpacity style={[styles.centerView, {backgroundColor:'#ffffff', height:Display.w1(186), borderRadius:6, marginTop:Display.w1(10), marginBottom:Display.w1(20), marginLeft:Display.w1(15), marginRight:Display.w1(15), padding:Display.w1(5),
                        shadowColor:"#000000",
                        shadowOffset:{width:0, height:2},
                        shadowOpacity:0.6,
                        shadowRadius:6,
                        elevation:5,
                        // position:'absolute'
                    }]} activeOpacity={1} onPress={press.onPress(this.btnNewClerkTemp)}>
                        <View style={[styles.centerView, styles.flex, {width:Display.w1(334), borderColor: '#eeeeee', borderRadius:6, borderWidth: 1, borderStyle: 'dashed'}]}>
                            <ActionAdd stroke={'#a0a0a0'} strokeWidth={Display.w1(3)} width={Display.w1(30)} height={Display.w1(30)} padding={0} onPress={this.btnNewClerkTemp}/>
                            <TextView style={{marginTop:Display.w1(15), fontSize:14, color:'#a0a0a0'}}>新增并使用临时名片</TextView>
                        </View>
                    </TouchableOpacity>
                </ScrollView>
                <TouchableOpacity style={[styles.centerView, {backgroundColor: global_mainColor.mainColor, width:screenW, height:Display.w1(44)}]} activeOpacity={0.95}
                                  onPress={press.onPress(this.btnJoinOccasion)}>
                    <TextView style={{color:'#ffffff', fontSize:16}}>加入场合</TextView>
                </TouchableOpacity>
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }

}

export default MerchantClerkOccasionJoin;
