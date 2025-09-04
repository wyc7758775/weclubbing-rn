'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';
import {View, DeviceEventEmitter,TouchableOpacity,ScrollView,
    RefreshControl,
    Image,
    Dimensions,
    Platform,
} from 'react-native';

import Toast from "react-native-root-toast";
import {createMaterialTopTabNavigator} from "react-navigation";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import Display from "../core/Display";
import NavView from '../core/NavView';

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import ActionAdd from "../component/ActionAdd";
import TextView from "../component/TextView";
import TextInput from "../component/textinput";

import CategoryManagerPage from "./CategoryManagerPage";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

const maxCategoryLength = 20;

var DelTypeFunc = null;

class CategoryManager extends NavView {
    constructor(props) {
        super(props);
        this.state = {
            bShowNewPop:false,
            newType:'',
            bShowNewClassInputPop:false,
            inputName:"",
            bShowDelPop:false,
        };

        DelTypeFunc = this.btnShowDelPop;
        this.curDelTypeData = null;
        this.curDelType = null;

        this.tabView = createMaterialTopTabNavigator(
            {
                ProductCategory: {
                    screen: ProductCategory,
                    navigationOptions : {
                        tabBarLabel: '仓货分类',
                    }
                },
                eventCategory: {
                    screen: EventCategory,
                    navigationOptions : {
                        tabBarLabel: '商品分类',
                    },
                },
            },
            {
                initialRouteName:"ProductCategory",
                tabBarPosition : 'top',
                animationEnabled : false,
                swipeEnabled : true,
                backBehavior: 'none',
                tabBarOptions : {
                    allowFontScaling : false,   //IOS屏蔽系统字体大小设置
                    tintColor : global_mainColor.mainColor,
                    activeTintColor : global_mainColor.mainColor,
                    activeBackgroundColor : '#37424d',
                    inactiveTintColor : '#37424d',
                    inactiveBackgroundColor : '#fff',
                    showIcon : false,
                    showLabel : true,
                    indicatorStyle : {height:2, width:Display.w1(16), marginLeft:(screenW/2-Display.w1(16))/2, borderRadius:5, backgroundColor:global_mainColor.mainColor},      //指示器
                    style: {backgroundColor: 'transparent', height:Display.w1(36)},
                    tabStyle:{padding:0},
                    labelStyle: {//文字的样式
                        fontSize:16,
                    },
                    // labelStyle:{padding:8, margin:8, fontSize:14},
                    // tabStyle:{padding:8, margin:0},
                },
            }
        );
    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    btnShowDelPop = (data, type) => {
        this.curDelTypeData = data;
        this.curDelType = type;
        this.setState({bShowDelPop:!this.state.bShowDelPop});
    }

    btnSureDelClass = () => {
        if (api.d.user && this.curDelTypeData) {
            var codeArray = JSON.stringify([this.curDelTypeData.code]);
            var params = {storeCode:api.d.user.merchantCode, codeArray:[codeArray]};
            this.setState({status:"loading", bShowDelPop:!this.state.bShowDelPop});
            Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            api.eventType_del(params,
                (status, resultCode, message, data)=>{
                    Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    this.setState({status:"content"});

                    DeviceEventEmitter.emit('eventTypeDelSuccess', {code:this.curDelTypeData.code, type:this.curDelType});
                    this.curDelTypeData = null;
                    this.curDelType = null;
                },
                (status, resultCode, message, data)=>{
                    Toast.show("删除失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    this.setState({status:"content"});
                    this.curDelTypeData = null;
                    this.curDelType = null;
                },
            );
        }
    }

    btnSureNewClass = () => {
        if (!api.d.user) {
            return;
        }

        if (this.state.inputName.length == 0) {
            Toast.show("请填写分类名称", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        var type = 0;
        if (this.state.newType == "product") {
            type = 1;
        }else if (this.state.newType == "event") {
            type = 0;
        }

        var params = {
            name:this.state.inputName,
            storeCode:api.d.user.merchantCode,
            type:type,
        };
        this.setState({status:"loading", bShowNewClassInputPop:false, inputName:"", newType:""});
        api.eventType_add(params,
            (status, resultCode, message, data)=>{
                DeviceEventEmitter.emit('eventTypeReload', type);
                this.setState({status:"content"});
                Toast.show("添加分类成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            },
            (status, resultCode, message, data)=>{
                this.setState({status:"content"});
                Toast.show("添加分类失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            },
        );
    }

    btnNewCategory = (type) => {
        if (type == 'product') {
            this.setState({bShowNewClassInputPop:true, newType:'product'});
        }else if (type == 'event') {
            this.setState({bShowNewClassInputPop:true, newType:'event'});
        }
        this.setState({bShowNewPop:false});
    }

    renderContentView = () => {
        var typeStr = "";
        if (this.state.newType == 'product') {
            typeStr = "仓货";
        }else if (this.state.newType == 'event') {
            typeStr = "商品";
        }

        var rightView = <TouchableOpacity style={{padding:Display.w1(16)}} activeOpacity={0.6}
            onPress={press.onPress(()=>{ this.setState({bShowNewPop:!this.state.bShowNewPop}) })}
        >
            <View style={[styles.centerView, {width:Display.w1(20), height:Display.w1(20), borderWidth:1, borderRadius:Display.w1(10), borderColor:global_mainColor.mainColor}]}>
                <ActionAdd width={Display.w1(9)} height={Display.w1(10)} stroke={global_mainColor.mainColor} strokeWidth={1}/>
            </View>
        </TouchableOpacity>

        return (
            <View style={{flex:1, backgroundColor:'#fff'}}>
                <TitleBar leftView={this.getBackView()} titleView="分类管理" rightView={rightView} bShowBottomLine={false}/>
                <this.tabView/>
                {
                    this.state.bShowNewPop ?
                        <TouchableOpacity activeOpacity={1} style={[styles.absolute, {width:'100%', height:'100%', backgroundColor:'transparent'}]} onPress={()=>{this.setState({bShowNewPop:!this.state.bShowNewPop});}}>
                            <View style={[styles.absolute, {width:Display.w1(164), borderRadius:6, right:Display.w1(12), top:Display.w1(80),backgroundColor:'#ffffff',
                                shadowColor: "rgba(128, 128, 128, 0.5)",
                                shadowOffset: {
                                    width: 0,
                                    height: 2
                                },
                                shadowRadius: 3,
                                shadowOpacity: 1,
                                elevation:3}]}>
                                <TouchableOpacity style={[styles.centerView, styles.line, {height:Display.w1(48), width:'100%'}]}
                                                  onPress={press.onPress(this.btnNewCategory, 'product')}
                                >
                                    <Image style={{width:Display.w1(20), height:Display.w1(18), resizeMode:"contain"}} source={require("../img/merchant/eventType/productTypeNew.png")}/>
                                    <TextView style={{fontSize:14, color:'#202020', marginLeft:Display.w1(17)}}>新增仓货分类</TextView>
                                </TouchableOpacity>
                                <View style={{height:1, width:Display.w1(120), marginLeft:Display.w1(19), backgroundColor:"#eee"}}/>
                                <TouchableOpacity style={[styles.centerView, styles.line, {height:Display.w1(48), width:'100%'}]}
                                                  onPress={press.onPress(this.btnNewCategory, 'event')}
                                >
                                    <Image style={{width:Display.w1(19), height:Display.w1(17), resizeMode:"contain"}} source={require("../img/merchant/eventType/eventTypeNew.png")}/>
                                    <TextView style={{fontSize:14, color:'#202020', marginLeft:Display.w1(17)}}>新增商品分类</TextView>
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                        :null
                }
                {
                    this.state.bShowNewClassInputPop ?
                        <TouchableOpacity activeOpacity={1} style={[styles.absolute, styles.centerView, {width:'100%', height:'100%', backgroundColor:'#20202080'}]} onPress={()=>{this.setState({bShowNewClassInputPop:!this.state.bShowNewClassInputPop, inputName:"", newType:""});}}>
                            <TouchableOpacity activeOpacity={1} style={[styles.middle, {width:Display.w1(280), height:Display.w1(160), borderRadius:6, backgroundColor:'#ffffff'}]}>
                                <TextView style={{fontSize:16, color:'#323232', marginTop:Display.w1(20)}}>新增{typeStr}分类</TextView>
                                <TextInput onChangeText={(content) => { this.setState({inputName:content}); }}
                                           placeholder="填写分类名称"
                                           autoFocus={true}
                                           underlineColor='transparent'
                                           placeholderTextColor={"#d8d8d8"}
                                           style={[{width:Display.w1(256), height:Display.w1(44), marginTop:Display.w1(16), borderRadius: 8, borderWidth:1, borderColor: "#eeeeee"}]}
                                           />
                                <View style={[styles.editLine, {marginTop:Display.w1(14), flex:1}]}>
                                    <TouchableOpacity style={[styles.centerView, {flex:1, height:'100%'}]}
                                                      onPress={press.onPress( ()=>{ this.setState({bShowNewClassInputPop:!this.state.bShowNewClassInputPop, inputName:"", newType:""});} )}
                                    >
                                        <TextView style={{fontSize:14, color: "#808080"}}>取消</TextView>
                                    </TouchableOpacity>
                                    <View style={{height:Display.w1(20), width:1, backgroundColor:"#eeeeee"}}/>
                                    <TouchableOpacity style={[styles.centerView, styles.line, {flex:1, height:'100%'}]}
                                                      onPress={press.onPress(this.btnSureNewClass)}
                                    >
                                        <TextView style={{fontSize:14, color: global_mainColor.mainColor}}>确定</TextView>
                                    </TouchableOpacity>
                                </View>
                            </TouchableOpacity>
                        </TouchableOpacity>
                        :null
                }
                {
                    this.state.bShowDelPop ?
                        <TouchableOpacity activeOpacity={1} style={[styles.absolute, styles.centerView, {width:'100%', height:'100%', backgroundColor:'#20202080'}]} onPress={()=>{this.setState({bShowDelPop:!this.state.bShowDelPop});}}>
                            <View style={[styles.middle, {width:Display.w1(280), borderRadius:6, backgroundColor:'#ffffff'}]}>
                                <TextView style={{fontSize:16, color:"#202020", marginTop:Display.w1(20)}}>删除分类</TextView>
                                <TextView style={{fontSize:14, color:"#202020", marginTop:Display.w1(12), marginLeft:Display.w1(20), marginRight:Display.w1(20)}}>删除的分类将无法恢复，分类下的产品将移动到“未分类”</TextView>
                                <View style={[styles.editLine, {marginTop:Display.w1(18), height:Display.w1(44)}]}>
                                    <TouchableOpacity style={[styles.centerView, {flex:1, height:'100%'}]}
                                                      onPress={press.onPress( ()=>{ this.setState({bShowDelPop:!this.state.bShowDelPop}); } )}
                                    >
                                        <TextView style={{fontSize:14, color: "#808080"}}>取消</TextView>
                                    </TouchableOpacity>
                                    <View style={{height:Display.w1(20), width:1, backgroundColor:"#eeeeee"}}/>
                                    <TouchableOpacity style={[styles.centerView, styles.line, {flex:1, height:'100%'}]}
                                                      onPress={press.onPress(this.btnSureDelClass)}
                                    >
                                        <TextView style={{fontSize:14, color: "#ff3b30"}}>确定删除</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableOpacity>
                        :null
                }
            </View>
        );
    };

    render () {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}


export default CategoryManager;

class ProductCategory extends NavView {
    constructor(props) {
        super(props);
        this.eventType = 1;

        this.state = {
            status:"content",
            typeList:[],
            SortClassList:[],   //排序后的list
            allCount:0,
            otherCount:0,
        };
    }

    componentDidMount() {
        this.reloadListener = DeviceEventEmitter.addListener('eventTypeReload', (e)=>{
            if (e === this.eventType || e === undefined) {
                this.load();
            }
        });
        this.delSuccessListener = DeviceEventEmitter.addListener('eventTypeDelSuccess', this.delTypeSuccess);

        this.load();
    }

    componentWillUnmount(){
        this.reloadListener.remove();
        this.delSuccessListener.remove();
    }

    load = () => {
        var params = {storeCode:api.d.user.merchantCode, type:this.eventType};
        this.setState({status:"loading"});
        api.eventType_get(params,
            (status, resultCode, message, data)=>{
                if (data) {
                    this.setState({typeList:data.typeList, otherCount:data.otherCount, allCount:data.allCount});
                }
                this.setState({status:"content"});
            },
            (status, resultCode, message, data)=>{
                this.setState({status:"content"});
            },
        );
    }

    delTypeSuccess = (data) => {
        if (data && data.type == this.eventType) {
            if (data.code) {
                for (var i = 0; i < this.state.typeList.length; i++) {
                    if (data.code == this.state.typeList[i].code) {
                        this.state.typeList.splice(i, 1);
                        break;
                    }
                }
                console.warn(JSON.parse(JSON.stringify(this.state.typeList)));
                this.setState({status:"content"});
            }
        }
    }

    btnDelActionX = (data) => {
        if (DelTypeFunc) {
            DelTypeFunc(data, this.eventType);
        }
    }

    renderContentView = () => {
        return (
            <View style={{flex:1, backgroundColor:'#f6f7f8'}}>
                <ScrollView>
                    <CategoryManagerPage ref={(ref) => { if (!this.classMgrPageRef) { this.classMgrPageRef = ref; } }}
                                               delTypeFunc={this.btnDelActionX}
                                               typeList={this.state.typeList} allCount={this.state.allCount}
                                               otherCount={this.state.otherCount}
                    />
                </ScrollView>
            </View>
        );
    }

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    };
}

class EventCategory extends NavView {
    constructor(props) {
        super(props);
        this.eventType = 0;

        this.state = {
            status:"content",
            typeList:[],
            SortClassList:[],   //排序后的list
            allCount:0,
            otherCount:0,
        };
    }

    componentDidMount() {
        this.reloadListener = DeviceEventEmitter.addListener('eventTypeReload', (e)=>{
            if (e === this.eventType || e === undefined) {
                this.load();
            }
        });
        this.delSuccessListener = DeviceEventEmitter.addListener('eventTypeDelSuccess', this.delTypeSuccess);
        this.load();
    }

    componentWillUnmount(){
        this.reloadListener.remove();
    }

    delTypeSuccess = (data) => {
        if (data && data.type == this.eventType) {
            if (data.code) {
                for (var i = 0; i < this.state.typeList.length; i++) {
                    if (data.code == this.state.typeList[i].code) {
                        this.state.typeList.splice(i, 1);
                        break;
                    }
                }
                console.warn(JSON.parse(JSON.stringify(this.state.typeList)));
                this.setState({status:"content"});
            }
        }
    }

    load = () => {
        var params = {};
        params.storeCode = api.d.user.merchantCode;
        params.countEvent = 1;
        params.excludeEmpty = 0;
        params.statuses = JSON.stringify([1, 2]);
        // params.typeCodes = JSON.stringify(['original','inreward','universalRebate']);
        // var params = {storeCode:api.d.user.merchantCode, type:this.eventType, countEvent:1, excludeEmpty:0, typeCodes:};
        this.setState({status:"loading"});
        api.eventType_eventTypeListget(params,
            (status, resultCode, message, data)=>{
                if (data) {
                    this.setState({typeList:data.typeList, otherCount:data.otherCount, allCount:data.allCount});
                }
                this.setState({status:"content"});
            },
            (status, resultCode, message, data)=>{
                this.setState({status:"content"});
            },
        );
    }

    btnDelActionX = (data) => {
        if (DelTypeFunc) {
            DelTypeFunc(data, this.eventType);
        }
    }

    renderContentView = () => {
        return (
            <View style={{flex:1, backgroundColor:'#f6f7f8'}}>
                <ScrollView>
                    <CategoryManagerPage ref={(ref) => { if (!this.classMgrPageRef) { this.classMgrPageRef = ref; } }}
                                               delTypeFunc={this.btnDelActionX}
                                               typeList={this.state.typeList} allCount={this.state.allCount}
                                               otherCount={this.state.otherCount}
                    />
                </ScrollView>
            </View>
        );
    }

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    };
}