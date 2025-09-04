'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, DeviceEventEmitter, TouchableOpacity, FlatList, RefreshControl, Image, Dimensions
, StyleSheet} from 'react-native';

import Toast from "react-native-root-toast";
import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import util from "../core/util";
import NavView from '../core/NavView';
import MultiView from "../component/multiview/index";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import Display from "../core/Display";
import WordLimitTextArea from "../component/WordLimitTextArea";
class MerchantClertNoteNew extends NavView {

    constructor(props) {
        super(props);


        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }

        this.clerkId = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.clerkId)
        {
            this.clerkId = this.props.navigation.state.params.clerkId;
        }
        this.state = {
            status:"content",
            list:[],
            isRefreshing:false,
            content:""
        };
        this.content = "";
        this.title = "名片留言";
    }

    componentDidMount() {
        if(this.data){
            if (this.WordLimitTextArea){
                this.WordLimitTextArea.setContentArea(this.data.content);
                this.content = this.data.content;
            }
        }

    }
    componentWillUnmount(){
    }

    submitSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        DeviceEventEmitter.emit("MerchantClerkNoteAdd");
        Toast.show("保存成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.exitView();
    }

    submitError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show("保存失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    submit =()=>{

        var params = {};

        if(this.clerkId == null && this.data ==null){
            Toast.show("未绑定名片，请退出后再试", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if(this.content == "" || this.content == null || this.content ==undefined){
            Toast.show("请填写留言信息", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        params.content = this.content;

        this.setState({status:"loading"});
        if(this.data){
            params.id = this.data.id;
            params.url = this.data.url;
            params.title = this.data.title;
            api.clerk_template_edit(params,this.submitSuccess,this.submitError);
        }else{
            params.clerkId = this.clerkId;
            params.title = this.title;
            api.clerk_template_add(params,this.submitSuccess,this.submitError);
        }

    }

    renderContentView = () => {
        var title =  "新建名片留言";
        if(this.data){
            title = "编辑名片留言";
        }
        var rightView = <TouchableOpacity
            onPress = {this.submit}
            style={{paddingRight:Display.w1(16)}}
        >
            <TextView style={[styles.fontDeep16]}>保存</TextView>
        </TouchableOpacity>
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={title} rightView={rightView}/>
                <View style={{height:Display.w1(100),marginTop:Display.w1(15),marginRight:Display.w1(15),marginLeft:Display.w1(15)}}>
                    <WordLimitTextArea ref={(WordLimitTextArea)=>{this.WordLimitTextArea = WordLimitTextArea;}}
                                       maxLength={80}
                                       borderWidth={0}
                                       placeholderString={"请文明填写，勿含任何涉及政治、暴力、色情、侮辱等信息"}
                                       onPressChangeText={(text)=>{
                                           this.content=text;
                                       }}
                    />
                </View>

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


export default MerchantClertNoteNew;