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
    Keyboard,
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
import AgentManagementItem from "./AgentManagementItem";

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
import AutoExpandingInput
    from "../component/AutoExpandingInput";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


class MerchantsChannelBusinessStars extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            nickname:'',
            referred:''
        }
    }

    componentDidMount() {
        this.load();
    }

    componentWillMount () {

    }

    componentWillUnmount () {

    }

    load = () => {

    }

    determineTheClick = () => {

    }

    renderContentView = () => {

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={'企业名称'}/>
                <View style={{marginTop:Display.w1(20),marginLeft:Display.w1(16),marginRight:Display.w1(16)}}>
                    <TextView style={[styles.fontTitle16,{color:'#323232'}]}>企业全称</TextView>
                    <View style={{marginTop:Display.w1(16),paddingLeft:Display.w1(0), paddingRight:Display.w1(0), paddingTop:Display.w1(0), paddingBottom:Display.w1(10),borderWidth:0.5,borderRadius:3,borderColor:'#eeeeee'}}>
                        <AutoExpandingInput onChangeText={(content) => { this.setState({content: content}) }}
                                            fontSize={14}
                                            height={Display.w1(80)}
                                            maxLength={200}
                                            placeholder="请填写全称（必填）"
                                            multiline={true}
                                            value={this.state.nickname}/>
                        <View style={[styles.bottom]}>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{this.state.nickname.length+'/20'}</TextView>
                        </View>
                    </View>

                    <TextView style={[styles.fontTitle16,{marginTop:Display.w1(26),color:'#323232'}]}>企业简称</TextView>
                    <View style={{marginTop:Display.w1(16),paddingLeft:Display.w1(0), paddingRight:Display.w1(0), paddingTop:Display.w1(0), paddingBottom:Display.w1(10),borderWidth:0.5,borderRadius:3,borderColor:'#eeeeee'}}>
                        <AutoExpandingInput onChangeText={(content) => { this.setState({content: content}) }}
                                            fontSize={14}
                                            height={Display.w1(80)}
                                            maxLength={200}
                                            placeholder="简称方便名称过长时展示（选填）"
                                            multiline={true}
                                            value={this.state.referred}/>
                        <View style={[styles.bottom]}>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{this.state.referred.length+'/20'}</TextView>
                        </View>
                    </View>

                    <TouchableOpacity style={[styles.centerView, {marginTop:Display.w1(46),backgroundColor:global_mainColor.mainColor, height:Display.w1(48),borderRadius:3}]} activeOpacity={1}
                                      onPress={press.onPress(this.determineTheClick)}>
                        <TextView style={{color:'#ffffff', fontSize:16}}>确定</TextView>
                    </TouchableOpacity>

                </View>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
export default MerchantsChannelBusinessStars;