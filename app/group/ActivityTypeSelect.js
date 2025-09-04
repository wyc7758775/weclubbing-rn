'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View, Image, ImageBackground, TouchableOpacity, ListView, Dimensions,
    DeviceEventEmitter
} from 'react-native';
import Swiper from 'react-native-swiper';

import styles from "../core/styles";
import util from "../core/util";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import ScrollView from "../component/scrollview";
import Display from "../core/Display";

import TextView from "../component/TextView";

import constant from "../core/constant";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import PlayVideoView from "../PlayVideoView";
import AliyunPlayView from "../AliyunPlayView";
//import AnalyticsUtil from "../AnalyticsUtil";
import IndustryConstant from "../industry/IndustryConstant";


class ActivityTypeSelect extends NavView {

    constructor(props) {
        super(props);

        this.goBackKey = this.props.navigation.state.key;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        this.onPress = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPress){
            this.onPress = this.props.navigation.state.params.onPress;
        }

        this.state = {
            status:'content',
            merchantData:null,
        }
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    typeSelect = (type) => {
        if (this.onPress) {
            this.onPress(type, this.goBackKey);
        }

        //操作埋点
        if (type == 'original') {
            //AnalyticsUtil.eventCount('example_original');
        }else if (type == 'universalRebate') {
            //AnalyticsUtil.eventCount('example_rebate');
        }else if (type == 'inreward') {
            //AnalyticsUtil.eventCount('example_inreward');
        }else if (type == 'inneraddrebate') {
            //AnalyticsUtil.eventCount('example_comprehensive');
        }
    }

    renderContentView=()=> {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'选择玩法'} rightView={this.getPressView("玩法说明", ()=>{
                    //操作埋点
                    //AnalyticsUtil.eventCount('example_explain');

                    this.openView('HtmlContent',{content:{title:'产品玩法说明',url:IndustryConstant.link_playIntroduce}});
                })}/>
                <View style={{flex:1, backgroundColor:'#f4f4f4'}}>
                    <TouchableOpacity style={{marginLeft:Display.w1(15), marginTop:Display.w1(15)}}
                                      onPress={press.onPress(this.typeSelect, 'original')}
                    >
                        <ImageBackground source={require('../img/merchant/group/activityNewOne.png')} style={[styles.center, {width:Display.w1(345), height:Display.w1(88)}]}>
                            <View style={[styles.line, styles.middle]}>
                                <TextView style={{fontSize:16, color:"#ffc916", marginLeft:Display.w1(53)}}>原价商品</TextView>
                                <Image style={{width:Display.w1(40), height:Display.w1(10), marginLeft:Display.w1(10)}} source={require('../img/merchant/group/activityLabelOne.png')}/>
                            </View>
                            <TextView style={{fontSize:12, color:"#a0a0a0", marginLeft:Display.w1(53), marginTop:Display.w1(5)}}>不参与任何活动</TextView>
                        </ImageBackground>
                        <TouchableOpacity onPress={()=>{
                            this.openView('AliyunPlayView',{url:IndustryConstant.link_originSample});
                            //操作埋点
                            //AnalyticsUtil.eventCount('example_original_ex');
                        }} style={[styles.line, styles.middle, styles.absolute, {right:Display.w1(25), top:Display.w1(15)}]}>
                            <Image style={{width:Display.w1(15), height:Display.w1(15), tintColor:global_mainColor.mainColor}} source={require('../img/icon/help.png')}/>
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginLeft:Display.w1(5)}}>示例</TextView>
                        </TouchableOpacity>
                    </TouchableOpacity>
                    <TouchableOpacity style={{marginLeft:Display.w1(15), marginTop:Display.w1(15)}}
                                      onPress={press.onPress(this.typeSelect, 'universalRebate')}
                    >
                        <ImageBackground source={require('../img/merchant/group/activityNewTwo.png')} style={[styles.center, {width:Display.w1(345), height:Display.w1(88)}]}>
                            <View style={[styles.line, styles.middle]}>
                                <TextView style={{fontSize:16, color:global_mainColor.mainColor, marginLeft:Display.w1(53)}}>全民赚佣</TextView>
                                <Image style={{width:Display.w1(40), height:Display.w1(10), marginLeft:Display.w1(10)}} source={require('../img/merchant/group/activityLabelTwo.png')}/>
                            </View>
                            <TextView style={{fontSize:12, color:"#a0a0a0", marginLeft:Display.w1(53), marginTop:Display.w1(5)}}>分享给他人，他人购买后分享人获得佣金</TextView>
                        </ImageBackground>
                        <TouchableOpacity onPress={()=>{
                            this.openView('AliyunPlayView',{url:IndustryConstant.link_universalRebateSample});
                            //操作埋点
                            //AnalyticsUtil.eventCount('example_rebate_ex');
                        }} style={[styles.line, styles.middle, styles.absolute, {right:Display.w1(25), top:Display.w1(15)}]}>
                            <Image style={{width:Display.w1(15), height:Display.w1(15), tintColor:global_mainColor.mainColor}} source={require('../img/icon/help.png')}/>
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginLeft:Display.w1(5)}}>示例</TextView>
                        </TouchableOpacity>
                    </TouchableOpacity>
                    <TouchableOpacity style={{marginLeft:Display.w1(15), marginTop:Display.w1(15)}}
                                      onPress={press.onPress(this.typeSelect, 'inreward')}
                    >
                        <ImageBackground source={require('../img/merchant/group/activityNewThree.png')} style={[styles.center, {width:Display.w1(345), height:Display.w1(88)}]}>
                            <TextView style={{fontSize:16, color:"#ff7c17", marginLeft:Display.w1(53)}}>名片商城</TextView>
                            <TextView style={{fontSize:12, color:"#a0a0a0", marginLeft:Display.w1(53), marginTop:Display.w1(5)}}>共享合伙人零售价格，共享合伙人销售获得提成金</TextView>
                        </ImageBackground>
                        <TouchableOpacity onPress={()=>{
                            this.openView('AliyunPlayView',{url:IndustryConstant.link_inrewardSample});
                            //操作埋点
                            //AnalyticsUtil.eventCount('example_inreward_ex');
                        }} style={[styles.line, styles.middle, styles.absolute, {right:Display.w1(25), top:Display.w1(15)}]}>
                            <Image style={{width:Display.w1(15), height:Display.w1(15), tintColor:global_mainColor.mainColor}} source={require('../img/icon/help.png')}/>
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginLeft:Display.w1(5)}}>示例</TextView>
                        </TouchableOpacity>
                    </TouchableOpacity>
                    <TouchableOpacity style={{marginLeft:Display.w1(15), marginTop:Display.w1(15)}}
                                      onPress={press.onPress(this.typeSelect, 'inneraddrebate')}
                    >
                        <ImageBackground source={require('../img/merchant/group/activityNewFour.png')} style={[styles.center, {width:Display.w1(345), height:Display.w1(88)}]}>
                            <TextView style={{fontSize:16, color:"#fe2130", marginLeft:Display.w1(53)}}>名片商城+全民赚佣</TextView>
                            <TextView style={{fontSize:12, color:"#a0a0a0", marginLeft:Display.w1(53), marginTop:Display.w1(5)}}>有零售价和提成金，同时商品参与分享佣金</TextView>
                        </ImageBackground>
                        <TouchableOpacity onPress={()=>{
                            this.openView('AliyunPlayView',{url:IndustryConstant.link_inneraddrebateSample});
                            //操作埋点
                            //AnalyticsUtil.eventCount('example_comprehensive_ex');
                        }} style={[styles.line, styles.middle, styles.absolute, {right:Display.w1(25), top:Display.w1(15)}]}>
                            <Image style={{width:Display.w1(15), height:Display.w1(15), tintColor:global_mainColor.mainColor}} source={require('../img/icon/help.png')}/>
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginLeft:Display.w1(5)}}>示例</TextView>
                        </TouchableOpacity>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView} />
        );
    }



}

export default ActivityTypeSelect;
