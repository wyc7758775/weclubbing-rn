/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Platform, DeviceEventEmitter} from "react-native";

import press from "../core/press";

import styles from "../core/styles";
import api from "../core/api";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";

import MerchantClerkQrcode from "./MerchantClerkQrcode";

class MerchantClerkListItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            image:null,
            name:null,
            user:null,
            isNew:true,
        };
        this.clerkImgUrl ="";
    }

    info = () => {

    };
    componentDidMount() {

    }

    static defaultProps = {
        data:null,
        onPress:null,
        moreTouch:null,
        bShowRole:false,        //事业合伙人角色标识
    };

    props : {
        data:any,
        onPress:PropTypes.func,
        moreTouch:PropTypes.func,
        bShowRole:PropTypes.bool,
    };

    more =()=>{
        if(this.props.moreTouch){
            this.props.moreTouch(this.props.data,this.clerkImgUrl);
        }
    }

    onPressDetails = () => {
        this.props.onPress(this.props.data);
        this.setState({isNew:false});
    }

    openQrcode = () =>{
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantClerkQrcode", options:{data:this.props.data}});
    }

    render() {
        if(this.props.data == null || this.props.data == undefined){
            return;
        }
        let mName = "我的名字";
        if(this.props.data && this.props.data.name){
            mName = this.props.data.name;
        }

        var role = "职位";
        if(this.props.data && this.props.data.position){
            role = this.props.data.position;
        }
        var company = "";
        if(this.props.data && this.props.data.merchantName){
            company = this.props.data.merchantName;
        }
        if(company == null || company == undefined || company == ""){
            if(this.props.data && this.props.data.company){
                company = this.props.data.company;
            }
        }

        var addr = "";
        if(this.props.data && this.props.data.addr){
            addr = this.props.data.addr;
        }

        if(this.props.data && this.props.data.merchantAddr){
            if(addr == ""){
                addr = this.props.data.merchantAddr;
            }
        }

        var headimg = require("../img/home/user.png");
        if(this.props.data && this.props.data.headimg){
            headimg = api.toSource(this.props.data.headimg);
        }

        var phone = "号码";
        if(this.props.data && this.props.data.phone){
            phone = this.props.data.phone;
        }

        var merchantCode = "";
        if(this.props.data && this.props.data.merchantCode){
            merchantCode = this.props.data.merchantCode;
        }

        return (
            <TouchableOpacity
                ref={(ref) => { this.clerkView = ref; }}
                onPress={press.onPress(this.onPressDetails)} activeOpacity={0.9}  style={[styles.line,styles.middle,{
                height:Display.w1(100),
                borderRadius:6,
                borderColor:"#eeeeee",
                backgroundColor:'#fff',
                shadowOffset: {
                    width: 0,
                    height: 1
                },
                shadowColor: "rgba(0, 0, 0, 0.16)",
                shadowRadius: 2,
                shadowOpacity: 1,
                elevation:5,
                marginLeft:Display.w1(15),marginRight:Display.w1(15),
                marginTop:Display.w1(6),
                marginBottom:Display.w1(10),
                paddingLeft:Display.w1(10), paddingRight:Display.w1(10),
            }]}>
                <View style={[styles.line]}>
                    {
                        this.props.data.headimg ?
                            <ImageCache thumbnailRatio={1} width={Display.w1(60)} height={Display.w1(60)} borderRadius={4} source={headimg} />
                            :<Image style={{tintColor:"#A0A0A0",width:Display.w1(60),height:Display.w1(60),borderRadius:4}} source={headimg} />
                    }
                    <View style={{height:Display.w1(60), marginLeft:Display.w1(10), flex:1}}>
                        <View style={[styles.line, styles.middle]}>
                            <View style={[styles.line, styles.middle, {width:Display.w1(140)}]}>
                                <TextView style={{fontSize:16, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={1}>{mName}</TextView>
                                {
                                    this.props.data && this.props.bShowRole && this.props.data.role == 1 ?
                                        <View style={[styles.line, styles.middle, {marginLeft:Display.w1(8)}]}>
                                            <Image style={{width:Display.w1(15), height:Display.w1(15)}} source={require('../img/clerk/businessManager.png')}/>
                                            <TextView style={{fontSize:14, color:global_mainColor.mainColor, marginRight:Display.w1(8)}}>事业合伙人</TextView>
                                        </View>
                                        :
                                        null
                                }
                            </View>
                            <View style={[styles.flex]}></View>
                            {
                                this.props.data && this.props.data.merchantStatus == 3?
                                    <View>
                                        <TextView style={[styles.fontNomal14]}>企业已过期</TextView>
                                    </View>:
                                    <View>
                                        {
                                            merchantCode != "temporary" ?
                                                <View>
                                                    {
                                                        this.props.data.status == 2 ?
                                                            <TextView style={[styles.fontRed14]}>审核中</TextView>:
                                                            <TouchableOpacity onPress={this.openQrcode}>
                                                                <Image source={require("../img/icon/Hpqrcode.png")} style={{width:Display.w1(24),height:Display.w1(24)}}></Image>
                                                            </TouchableOpacity>
                                                    }
                                                </View>:null
                                        }
                                    </View>
                            }

                        </View>
                        <View style={styles.flex}/>
                        <TextView style={{width:Display.w1(230), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{role}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{width:Display.w1(230), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{company}</TextView>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }
}

export default MerchantClerkListItem;
