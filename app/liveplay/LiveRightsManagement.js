'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    DeviceEventEmitter,
    Platform,
    TouchableOpacity,
    NativeModules,
    FlatList,
    RefreshControl,
    Image,
    Dimensions,
    AlertIOS,
    Alert
} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import ButtonSubmit from "../component/ButtonSubmit";
import ImageEditor from "../component/ImageEditor";
import TextView from "../component/TextView";
import constant from "../core/constant";
import Display from "../core/Display";
import MineNickName from "../MineNickName";
import * as OpenNativeModule from "../OpenNativeModule";
import ActionPrompt
    from "../component/ActionPrompt";
import ActionBar
    from "../component/ActionBar";
import MySwtich
    from "../component/MySwtich";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

var MessageModules = NativeModules.CalendarManager;
class LiveRightsManagement extends NavView {

    constructor(props) {
        super(props);

        this.chatroomData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.chatroomData)
        {
            this.chatroomData = this.props.navigation.state.params.chatroomData;
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        this.state = {
            status:"content",
        };
    }

    componentDidMount() {

    }


    componentWillUnmount(){

    }

    administrator = (type) => {
        this.openView("LiveManagementListView",{chatroomData:this.chatroomData,type:type});
    }

    renderContentView = () => {

        return (
            <View onLayout={this._onLayout} style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                <TitleBar leftView={this.getBackView()} titleView={'权限管理'}/>
                <View style={{marginTop:Display.w1(10)}}></View>
                <View>
                    <View style={{width:constant.WINDOW.width,height:0.5,backgroundColor:'#eeeeee',marginLeft:16}}></View>
                    <View style={[styles.center,{backgroundColor:'#ffffff',height:Display.w(160)}]}>
                        <ActionPrompt  padding ={15} imageWidth ={Display.w(70)} imageHeight ={Display.w(70)} title="管理员" onPress={()=>{this.administrator('0')}} />
                    </View>
                    <View style={{width:constant.WINDOW.width,height:10,backgroundColor:'#f4f4f4'}}></View>
                    <View>
                        <View style={{width:constant.WINDOW.width,height:0.5,backgroundColor:'#eeeeee',marginLeft:16}}></View>
                        <View style={[styles.center,{backgroundColor:'#ffffff',height:Display.w(160)}]}>
                            <ActionPrompt  padding ={15} imageWidth ={Display.w(70)} imageHeight ={Display.w(70)}  title="禁言名单" onPress={()=>this.administrator('1')} />
                        </View>
                    </View>
                    <View style={{width:constant.WINDOW.width,height:10,backgroundColor:'#f4f4f4'}}></View>
                    {/*<View>*/}
                    {/*    <View style={{width:constant.WINDOW.width,height:0.5,backgroundColor:'#eeeeee',marginLeft:16}}></View>*/}
                    {/*    <View style={[styles.center,{backgroundColor:'#ffffff',height:Display.w(160)}]}>*/}
                    {/*        <ActionPrompt  padding ={15} imageWidth ={Display.w(70)} imageHeight ={Display.w(70)}  title="黑名单" onPress={()=>this.administrator('2')} />*/}
                    {/*    </View>*/}
                    {/*</View>*/}
                </View>
            </View>
        );
    };

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

}


export default LiveRightsManagement;
