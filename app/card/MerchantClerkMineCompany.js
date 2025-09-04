"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, DeviceEventEmitter, RefreshControl, FlatList, TouchableOpacity, Image} from 'react-native';
import {createMaterialTopTabNavigator} from "react-navigation";

import Toast from "react-native-root-toast";

import NavView from '../core/NavView';

import api from "../core/api";
import styles from "../core/styles";
import press from "../core/press";

import MultiView from "../component/multiview/index";
import ScrollView from "../component/scrollview/index";

import MerchantClerkMineCompanyItem from "./MerchantClerkMineCompanyItem";

import * as Display from "../core/Display";
import constant from "../core/constant";
import TextView from "../component/TextView";
import Pinyin from "../component/Pinyin";
import ImageCache from "../component/ImageCache";
import TitleBar from "../component/TitleBar";
import TextInput from "../component/textinput/index";

class MerchantClerkMineCompany extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:'content',
            currentIndex:0,
            selectSortIndex:0,
            list:[],
            codeList:[],
            bIsEmpty:false,
            searchClerk:"",
            topHeight:20,
        };
        this.searResult = [];
        this.isRefreshing = false;
        this.tagCode = null;
        this.tagCodeName = {};
        this.allList = [];
    }

    componentDidMount() {
        this.refreshListener = DeviceEventEmitter.addListener('MerchantClerkEdit',this.load);
        this.delListener = DeviceEventEmitter.addListener('MerchantClerkDel',this.load);
        this.load();
    }
    componentWillUnmount(){
        // 移除监听
        this.refreshListener.remove();
        this.delListener.remove();
    }

    load = () => {
        this.setState({status:'loading', bIsEmpty:false});
        this.bIsOnlyOther = false;
        var params = {};
        params.filter = null;
        api.getClerkMineListByFilter(params,this.getCodeSuccess, this.getCodeError);
    };

    getCodeSuccess =(status, resultCode, message, data)=>{
        if(data && data.length>0){
            this.tagCodeName = {};
            var clerks = [];
            var tags = [];
            var obj = {};
            obj.tagCode = "";
            obj.tagName = "全部";
            tags.push(obj);
            for(var i = 0;i<data.length;i++){
                var item = data[i];
                if(item.merchantCode !="temporary"){
                    var obj = {};
                    obj.tagCode = item.tagCode;
                    obj.tagName = item.tagName;
                    if(this.tagCodeName[item.tagCode] == null || this.tagCodeName[item.tagCode] == undefined){
                        tags.push(obj);
                    }
                    this.tagCodeName[item.tagCode] = obj;
                    clerks.push(item);
                }
            }
            if(tags.length>0){
                this.allList = clerks;
                this.setState({list:clerks,codeList:tags,status:"content",bIsEmpty:false,currentIndex:0});
            }else{
                this.allList = clerks;
                this.setState({list:clerks,codeList:tags,status:"content",bIsEmpty:true,currentIndex:0});
            }

        }else{
            this.setState({status:"content",bIsEmpty:true,currentIndex:0});
        }
    }

    getCodeError =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
    }

    reLoad = () => {
        this.setState({bIsEmpty:false});
        this.bIsOnlyOther = false;
        var params = {};
        params.filter = this.tagCode;
        api.getClerkMineListByFilter(params,this.loadSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            var clerks = [];
            for(var i = 0;i<data.length;i++){
                var item = data[i];
                if(item.merchantCode !="temporary"){
                    clerks.push(item);
                }
            }
            this.setState({list:clerks});
        }
        this.setState({status:'content'});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('获取列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    //搜索名片
    searchClerk =(value)=>{
        this.setState({searchClerk:value});
        this.searResult=[];
        if(!value){
            return;
        }
        var clerkList = this.allList;
        var text = value;
        var reg = /^[\u4E00-\u9FA5]+$/;
        var regPiny = /[a-z]/i;
        //判断是否是中文
        if(reg.test(text)){
            for(var i = 0;i< clerkList.length;i++){
                var item = clerkList[i].merchantName;
                var num = item.indexOf(text);
                if(num>-1){
                    if(item == text){
                        this.searResult=[];
                        this.searResult.push(clerkList[i]);
                        break;
                    }else{
                        if(num == 0){
                            this.searResult.splice(0,0,clerkList[i]);
                        }else{
                            this.searResult.push(clerkList[i]);
                        }
                    }
                }
            }
        }else if(regPiny.test(text)){ //是否全部是拼音
            for(var i = 0;i< clerkList.length;i++){
                var item = clerkList[i].merchantName;
                var pinyin = Pinyin.getFullChars(item);
                var text1 = text.toLowerCase();
                var pinyin = pinyin.toLowerCase();
                var num = pinyin.indexOf(text1);
                if(num>-1){
                    if(item == text){
                        this.searResult=[];
                        this.searResult.push(clerkList[i]);
                        break;
                    }else{
                        if(num == 0){
                            this.searResult.splice(0,0,clerkList[i]);
                        }else{
                            this.searResult.push(clerkList[i]);
                        }
                    }
                }

            }
        }

    }

    //上拉刷新
    _onRefresh = () =>{
        if(this.isRefreshing){
            return;
        }
        this.reLoad();
    }

    select = (data) =>{
        if(data && data){
            if(data && data.userId == api.d.user.id){
                var obj = data;
                this.openView("MerchantClertDetail",{data:obj,isMine:true});
            }
        }

    }

    btnSortMainTag =(index)=>{
        this.setState({currentIndex:index});
        var item = this.state.codeList[index];
        if(item && item.tagCode){
            this.tagCode = item.tagCode;
            this.reLoad();
        }else{
            this.tagCode = null;
            this.load();
        }
    }

    flatMainTabsListItem=(data)=>{
        if (data) {
            var item = data.item;
            if (item.selcted){
                return(
                    <View>
                        <TouchableOpacity activeOpacity={0.9} style={[styles.middle,styles.center, {backgroundColor:"#ffffff",width:Display.w1(75),height:Display.w1(60)}]} onPress={press.onPress(this.btnSortMainTag, data.index)}>
                            <View style={[styles.middle,{width:Display.w1(75),backgroundColor:"#ffffff",}]}>
                                <TextView numberOfLines={1} style={[styles.fontBlue14]}>{item.tagName}</TextView>
                                <TextView numberOfLines={1} style={[styles.fontBlue12]}>({this.state.list.length})</TextView>
                            </View>
                        </TouchableOpacity>
                        <View style={{height:2,width:Display.w1(75),backgroundColor:"#ffffff"}}></View>
                    </View>

                )
            }else{
                return(
                    <View>
                        <TouchableOpacity activeOpacity={0.9} style={[styles.middle,styles.center, {backgroundColor:"#f4f4f4",width:Display.w1(75), height:Display.w1(60)}]} onPress={press.onPress(this.btnSortMainTag, data.index)}>
                            <View style={[styles.middle,{backgroundColor:"#f4f4f4",width:Display.w1(75)}]}>
                                <TextView numberOfLines={1} style={[styles.fontDeep14]}>{item.tagName}</TextView>
                            </View>
                        </TouchableOpacity>
                        <View style={{height:2,width:Display.w1(75),backgroundColor:"#ffffff"}}></View>
                    </View>
                )
            }
        }
    }

    _keyExtractorMainTag = (item, index) =>{
        return "main"+item.id+"index"+index;
    }

    _keyExtractorTag=(item, index)=>{
        return "company"+item.id+"index"+index;
    }

    openQrcode = (data) =>{
        this.openView("MerchantClerkQrcode",{data:data});
    }

    flatCompanyListItem =(data)=>{
        return(<MerchantClerkMineCompanyItem data={data} onPress={this.select} />);
    }

    //搜索item,长会不一样
    flatCompanyListSearchItem =(data)=>{
        if (data && data.item) {
            var item = data.item;
            var headimg = null;
            if(item && item.headimg){
                headimg = item.headimg;
            }
            var phone = "";
            if(item && item.phone){
                phone = item.phone;
            }
            var name = "";
            if(item && item.name){
                name = item.name;
            }

            var merchantName = "";
            if(item && item.merchantName){
                merchantName = item.merchantName;
                // if(item.company){
                //     merchantName = item.company;
                // }
            }
            var tagName  = "";
            if(item && item.tagName){
                tagName = item.tagName;
            }

            return(
                <TouchableOpacity style={[styles.line, styles.middle, {width:Display.w1(345), height:Display.w1(100),marginRight:Display.w1(15),marginLeft:Display.w1(15), marginTop:Display.w1(6),marginBottom:Display.w1(10), borderRadius:6,
                    backgroundColor:'#fff',
                    shadowColor: "rgba(0, 0, 0, 0.16)",
                    shadowOffset: {
                        width: 0,
                        height: 1
                    },
                    shadowRadius: 2,
                    shadowOpacity: 1,
                    elevation:5,
                }]} onPress={press.onPress(this.select, item)} activeOpacity={1}>
                    <View style={{backgroundColor:"#a0a0a0",marginLeft:Display.w1(15),width:Display.w1(50),height:Display.w1(50),borderRadius:Display.w1(30)}}>
                        <ImageCache thumbnailRatio={1} width={Display.w1(50)}  height={Display.w1(50)} borderRadius={Display.w1(30)} source={api.toSource(headimg)}/>
                    </View>
                    <View style={{height:Display.w1(60), marginLeft:Display.w1(10),marginRight:Display.w1(10), flex:1}}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={{fontSize:16, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={1}>{name}</TextView>
                            {
                                item.role == 1 ?
                                    <View style={[styles.line, styles.middle, {marginLeft:Display.w1(8)}]}>
                                        <Image style={{width:Display.w1(15), height:Display.w1(15)}} source={require('../img/clerk/businessManager.png')}/>
                                        <TextView style={{fontSize:14, color:global_mainColor.mainColor, marginRight:Display.w1(8)}}>事业合伙人</TextView>
                                    </View>
                                    :
                                    null
                            }
                            <View style={styles.flex}/>
                            <TextView style={{fontSize:12, color:'#323232'}}>{phone}</TextView>
                        </View>
                        <View style={styles.flex}/>
                        <TextView style={{width:Display.w1(180), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{tagName}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{width:Display.w1(180), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={2}>{merchantName}</TextView>
                    </View>
                </TouchableOpacity>
            )
        }

        return null;
    }
    renderContentView = () => {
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
        return (
            <View style={[styles.container]}>

                {
                    this.state.bIsEmpty ?
                        <View style={[styles.middle,styles.center,{height:constant.WINDOW.width,width:constant.WINDOW.width}]}>
                            <Image source={require("../img/empty/clerkEmpty.png")} style={{width:Display.w1(110),height:Display.w1(110)}}></Image>
                            <View style={[{margin:Display.w1(16)}]}>
                                <TextView style={[styles.fontNomal14]}>您的名片空空如也</TextView>
                            </View>
                        </View>
                        :
                        <View style={[styles.line]}>
                            <View style={{backgroundColor:"#ffffff",width:Display.w1(75)}}>
                                <FlatList
                                    renderItem={this.flatMainTabsListItem}
                                    data={list}
                                    keyExtractor={this._keyExtractorMainTag}
                                    scrollEventThrottle={50}
                                    showsVerticalScrollIndicator ={false}
                                    style={{backgroundColor:"#ffffff"}}
                                />
                            </View>
                            <View  style={[{width:constant.WINDOW.width-Display.w1(75), marginBottom:Display.w1(6),paddingTop:Display.w1(6)}]}>
                                <FlatList
                                    // ListFooterComponent ={this.footView}
                                    removeClippedSubviews={true}
                                    renderItem={this.flatCompanyListItem}
                                    data={this.state.list}
                                    keyExtractor={this._keyExtractorTag}
                                    scrollEventThrottle={50}
                                    showsHorizontalScrollIndicator={false}
                                    refreshControl={
                                        <RefreshControl
                                            refreshing={this.isRefreshing}
                                            onRefresh={this._onRefresh.bind(this)}
                                        />
                                    }
                                />
                            </View>
                        </View>
                }
            </View>
        );
    };

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({topHeight:y+height});
    }

    render() {

        let rightView = <TouchableOpacity  style={[styles.centerView,{paddingLeft:Display.w1(5),paddingBottom:Display.w1(5),paddingTop:Display.w1(5),paddingRight:Display.w1(10)}]} onPress={()=>{this.setState({searchClerk:""})}}>
            <TextView style={[styles.fontNomal14]}>清除</TextView>
        </TouchableOpacity>

        let titleView =
            <View style={[styles.padding4,styles.line, styles.middle,{height:Display.w1(30),width:constant.WINDOW.width - 110,backgroundColor:"#F4F4F4",borderRadius:30}]}>
                <Image source = {require("../img/search.png")} style={[{width:16,height:16, tintColor:'#A0A0A0'}]}></Image>
                <TextInput onChangeText={(value) => {this.searchClerk(value)}} placeholder="输入名片所属企业名称" underlineColor='#32323200' value={this.state.searchClerk} style={[styles.edit, styles.padding10]}/>
            </View>

        let arr = [];
        if(this.state.searchClerk){
            if(this.searResult.length==0){
                arr.push(
                    <View key={"empty"} style={[styles.line,styles.middle,styles.center,{backgroundColor:"#ffffff"}]}>
                        <TextView style={[styles.nomalDFontColor,styles.padding6,]} >抱歉，未找到相关名片，可尝试修改后重试</TextView>
                    </View>
                );
            }else{
                for(var i=0;i<this.searResult.length;i++){
                    var data = {};
                    data.item = this.searResult[i];
                    arr.push(
                        <TouchableOpacity activeOpacity={0.6} onPress={press.onPress(this.select,this.searResult[i])} key={"result"+i} style={[styles.line,styles.middle,{backgroundColor:"#ffffff"}]}>
                            {/*<TextView style={[styles.fontSize16,styles.nomalDFontColor,styles.padding12]} >{this.searResult[i].merchantName}</TextView>*/}
                            {this.flatCompanyListSearchItem(data)}
                        </TouchableOpacity>
                    );
                }
            }
        }else{
            arr=[];
        }

        return (
            <View style={[styles.container]}>
                <View onLayout={this._onLayout}>
                    <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={titleView} rightView={rightView}/>
                </View>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/fensiEmpty.png")} renderContentView={this.renderContentView} />
                <View style={[{position:'absolute',top:this.state.topHeight}]}>
                    {
                        this.state.searchClerk ?
                            <View style={{
                                flexDirection:'column',width:constant.WINDOW.width,height:constant.WINDOW.height-this.state.topHeight,backgroundColor:'#E5E5E5'}}
                            >
                                <ScrollView style={[{backgroundColor:"#ffffff"}]} keyboardShouldPersistTaps="always">
                                    {arr}
                                </ScrollView>
                            </View>:null
                    }
                </View>
            </View>
        );
    }
}

export default MerchantClerkMineCompany;
