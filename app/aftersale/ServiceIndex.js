"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, TouchableOpacity,Image, Dimensions} from 'react-native';


import styles from "../core/styles";
import Display from "../core/Display";
import NavView from "../core/NavView";
import press from "../core/press";
import util from "../core/util";
import MerchantTypePermission from "../core/util/MerchantTypePermission";

import TextView from "../component/TextView";
import MultiView from "../component/multiview/index";
import TitleBar from "../component/TitleBar";

import ServiceCore from "../aftersale/ServiceCore";
import ButtonSubmit from "../component/ButtonSubmit";
import api from "../core/api";
import IndustryConstant from "../industry/IndustryConstant";

/**
 * action 客服中心首页
 * author lhf
 * date s2019-12-5
 */
class ServiceIndex extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
        }

    }

    componentDidMount() {

    }
    componentWillUnmount(){
    }
    ckCore = () => {
        if(api.d.user && !MerchantTypePermission.isMerchantCheckIn()){
            util.merchantCheckInPage();
        }else{
            this.openView('ServiceCore',{type:1});
        }

    }

    renderContentView = () => {

        return (
            <View style={styles.container}>
                <View  style={[styles.centerView,{marginTop: Display.w1(22)}]} >
                    <Image style={{width:Display.w1(200),height:Display.w1(225)}} source={require("../img/aftersale/service_icon.png")}/>
                </View>
                <View style={[styles.centerView,{width:'100%',marginTop: Display.w1(28)}]}>
                    <TextView style={styles.fontBlueMin18}>欢迎进入{IndustryConstant.Customer_NAME}中心</TextView>
                    <TextView style={[styles.fontBlueMin14,{marginTop: Display.w1(33)}]}>你的身份是?</TextView>
                </View>
                <View style={{marginRight:Display.w1(40),marginLeft:Display.w1(40)}}>
                    <ButtonSubmit style={{height:Display.w1(80)}} onPress={press.onPress( () => { this.openView('ServiceCore',{type:0}); })} label='我是"普通用户"'/>
                </View>
                <View style={{marginRight:Display.w1(40),marginLeft:Display.w1(40)}}>
                    <ButtonSubmit style={{height:Display.w1(80)}} backgroundColor={"#55c6fe"} onPress={press.onPress( () => { this.ckCore()})} label='我是"入驻企业"'/>
                </View>
                <View style = {[styles.centerView,{marginTop:Display.w1(10)}]}>
                    <TextView style={[styles.fontLight14,{paddingTop:Display.w1(5),paddingBottom:Display.w1(5) }]}>进入角色后，右上角可以切换角色</TextView>
                </View>
            </View>
        );
    }

    render() {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'客服中心'}/>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    };
}

export default ServiceIndex;
