'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import {View, DeviceEventEmitter,TouchableOpacity,
    RefreshControl,
    Image,
    Dimensions,
    Platform,
} from 'react-native';

import Toast from "react-native-root-toast";

import {createMaterialTopTabNavigator} from "react-navigation";

import api from "../core/api";
import Display from "../core/Display";
import NavView from '../core/NavView';

import TitleBar from "../component/TitleBar";

import MerchantHomeCategorySelectPageEvent from "./MerchantHomeCategorySelectPageEvent";
import MerchantHomeCategorySelectPageProduct from "./MerchantHomeCategorySelectPageProduct";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//商家主页分类选择页面
class MerchantHomeCategorySelectPage extends NavView {
    constructor(props) {
        super(props);
        //商家code 必传
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode) {
            api.d.CategorySelectPageMerchantCode = this.props.navigation.state.params.merchantCode;
        }

        //是否是该店员工，商家主页使用
        if (this.props.navigation.state.params && this.props.navigation.state.params.IsStaff) {
            api.d.CategorySelectPageIsStaff = this.props.navigation.state.params.IsStaff;
        }

        //string类型
        var jumpTabName = null;
        var defaultPageName = 'MerchantHomeCategorySelectPageEvent';
        if (this.props.navigation.state.params && this.props.navigation.state.params.jumpTabName) {
            jumpTabName = this.props.navigation.state.params.jumpTabName;
        }
        if (jumpTabName == 'MerchantHomeCategorySelectPageEvent' || jumpTabName == 'MerchantHomeCategorySelectPageProduct') {
            defaultPageName = jumpTabName;
        }

        this.tabView = createMaterialTopTabNavigator(
            {
                MerchantHomeCategorySelectPageEvent: {
                    screen: MerchantHomeCategorySelectPageEvent,
                    navigationOptions : {
                        tabBarLabel: '商品分类',
                    },
                },
                MerchantHomeCategorySelectPageProduct: {
                    screen: MerchantHomeCategorySelectPageProduct,
                    navigationOptions : {
                        tabBarLabel: '仓货分类',
                    }
                },
            },
            {
                initialRouteName:defaultPageName,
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
                },
            }
        );
    }

    componentDidMount() {
    }

    componentWillUnmount(){
        api.d.CategorySelectPageMerchantCode = null;
        api.d.CategorySelectPageIsStaff = false;
    }

    render () {
        return (
            <View style={{flex:1, backgroundColor:'#fff'}}>
                <TitleBar leftView={this.getBackView()} titleView="查看分类" bShowBottomLine={false}/>
                <this.tabView/>
            </View>
        );
    };
}


export default MerchantHomeCategorySelectPage;