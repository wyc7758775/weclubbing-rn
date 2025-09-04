import React, {Component} from 'react';

import {View, DeviceEventEmitter, TouchableOpacity, Image, Dimensions} from 'react-native';

import PropTypes from 'prop-types';
import LinearGradient from "react-native-linear-gradient";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import util from "../core/util";
import Display from "../core/Display";
import NavView from '../core/NavView';

import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
import Divider from "../component/Divider";
import PopupWindow from "../component/PopupWindow"
import constant from "../core/constant";
import Toast from "react-native-root-toast";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class EditOrDeleteClerk extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            showLine:false,
            width:constant.WINDOW.width - Display.w1(100),
            height:Display.w1(50)
        }

    }
    static defaultProps = {
        data:null,
        clerkId:null,
        dotType:"0",
        exitView:null,
        setLoading:null,
    }

    props : {
        data:any,
        dotType:PropTypes.string,
        clerkId:PropTypes.string,
        exitView:PropTypes.func,
        setLoading:PropTypes.func,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    ///删除名片
    delSuccess = (status, resultCode, message, data) => {
        if(this.props.setLoading){
            this.props.setLoading("content")
        }
        Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("MerchantClerkDel");
        if(this.props.exitView){
            this.props.exitView();
        }
    }

    delError = (status, resultCode, message, data) => {
        if(this.props.setLoading){
            this.props.setLoading("content")
        }
        Toast.show("删除失败，"+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    deleteClerk =()=>{
        this.setState({showLine:false});
        util.AlertDialog("提示","是否要删除该名片",this.comfirmDel);

    }

    comfirmDel =()=>{
        if(this.props.data){
            if(this.props.setLoading){
                this.props.setLoading("loading");
            }
            if (this.props.data.merchantCode === "temporary") {
                //删除临时名片
                if (api.d.user && this.props.data.userId == api.d.user.id) {
                    api.clerk_temporary_delete(this.props.clerkId, api.d.user.id, this.props.data.merchantCode,this.delSuccess,this.delError);
                }
            }else {
                api.clerk_apply_merchant_del(this.props.clerkId,this.props.data.merchantCode,this.delSuccess,this.delError);
            }

        }
    }

    //编辑名片
    editClerk =()=>{
        this.setState({showLine:false});
        this.changeView("SelectCardTemplate",{data:this.props.data});

    }

    showList = () =>{
        if(this.state.showLine){
            this.setState({showLine:false});
        }else{
            this.setState({showLine:true});
        }

    }
    _onLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({width:x + width/2,height:y + height});
    }

    render () {

        return (
            <TouchableOpacity onLaout={this._onLayout} style={[styles.centerView,{marginLeft:Display.w1(15),width:Display.w1(80),height:Display.w1(36)}]} onPress={this.showList}>
                {
                    this.props.dotType == "0" ?
                        <TextView style={[styles.fontWhite14]}>编辑/删除</TextView>:
                        <Image source={require("../img/mine/more.png")} style={{width:Display.w1(30),height:Display.w1(30)}}></Image>
                }

                {
                    this.state.showLine ?
                        <PopupWindow
                            visible={this.state.showLine}
                            onClose={this.showList}
                        >
                            <View style={[styles.absolute,{width:constant.WINDOW.width,bottom:0,backgroundColor:"#ffffff"}]}>
                                <TouchableOpacity  onPress={this.editClerk} style={[styles.centerView,{height:Display.w1(50)}]}>
                                    <TextView style={[styles.fontBlue16,{paddingRight:4,paddingLeft:4}]}>编辑名片</TextView>
                                </TouchableOpacity>
                                <Divider></Divider>
                                <TouchableOpacity onPress={this.deleteClerk} style={[styles.centerView,{height:Display.w1(50)}]}>
                                    <TextView style={[styles.fontBlue16,{paddingRight:4,paddingLeft:4}]}>删除名片</TextView>
                                </TouchableOpacity>
                                <Divider></Divider>
                                <TouchableOpacity onPress={this.showList} style={[styles.centerView,{height:Display.w1(50)}]}>
                                    <TextView style={[styles.fontNomal16,{paddingRight:4,paddingLeft:4}]}>取消</TextView>
                                </TouchableOpacity>
                            </View>
                        </PopupWindow>:null
                }
            </TouchableOpacity>
        );

    }
}

export default EditOrDeleteClerk;