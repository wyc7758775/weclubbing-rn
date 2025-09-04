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
import MerchantClerkQrcode from "../card/MerchantClerkQrcode";
import * as Animatable from 'react-native-animatable';

const fadeIn = {
    0: {
        opacity: 0,
        scale: 0.3,
    },
    0.2: {
        scale: 1.1,
    },
    0.4: {
        scale: 0.9,
    },
    0.6: {
        opacity: 1,
        scale: 1.03,
    },
    0.8: {
        scale: 0.97,
    },
    1: {
        opacity: 1,
        scale: 1,
    },
};
class ClerkImListItem extends Component<{}> {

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
    };

    props : {
        data:any,
        onPress:PropTypes.func,
        moreTouch:PropTypes.func,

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

    action = () =>{
        if(this.clerkView){
            this.clerkView.animate(fadeIn);
        }
    }

    render() {
        // if(this.props.data == null || this.props.data == undefined){
        //     return ;
        // }
        let mName = "我的名字";
        if(this.props.data && this.props.data.name){
            mName = this.props.data.name;
            if(mName.length>10){
                mName = mName.substring(0,10);
            }
        }

        var role = "职位";
        if(this.props.data && this.props.data.position){
            role = this.props.data.position;
        }
        var company = "企业";
        if(this.props.data && this.props.data.merchantName){
            company = this.props.data.merchantName;
        }
        if(company == null || company == undefined || company == ""){
            if(this.props.data && this.props.data.company){
                company = this.props.data.company;
            }
        }

        var addr = "地址";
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
            if(phone.length>11){
                phone = phone.substring(0,11);
            }
        }

        var merchantCode = "";
        if(this.props.data && this.props.data.merchantCode){
            merchantCode = this.props.data.merchantCode;
        }

        return (
            <Animatable.View animation={fadeIn} duration={500}  ref={(ref) => { this.clerkView = ref; }}>
                <TouchableOpacity
                    onPress={press.onPress(this.onPressDetails)} activeOpacity={0.9}  style={[{
                    height:Display.w1(109),
                    width:Display.w1(345),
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
                    marginTop:Display.w1(4),
                    marginBottom:Display.w1(6),
                    paddingLeft:Display.w1(10), paddingRight:Display.w1(10),
                }]}>
                    <View style={[styles.line,{width:Display.w1(325),paddingTop:Display.w1(10),height:Display.w1(73)}]}>
                        {
                            this.props.data && this.props.data.headimg ?
                                <ImageCache width={Display.w1(40)} height={Display.w1(40)} borderRadius={4} source={headimg} />
                                :<Image style={{tintColor:"#A0A0A0",width:Display.w1(40),height:Display.w1(40),borderRadius:4}} source={headimg} />
                        }
                        <View style={{flex:1,marginLeft:Display.w1(10)}}>
                            <View style={[styles.line, styles.middle]}>
                                <TextView style={[styles.fontDeep16]}>{mName}</TextView>
                                <View style={{width:Display.w1(20)}}></View>
                                <TextView style={[styles.fontNomal14]}>{phone}</TextView>
                            </View>
                            <View style={[styles.line]}>
                                <View style={styles.flex}>
                                    <TextView style={[styles.fontNomal14]} ellipsizeMode={"tail"} numberOfLines={1}>{role}</TextView>
                                    <TextView style={[styles.fontNomal14]}>{company}</TextView>
                                </View>
                                {
                                    merchantCode != "temporary" ?
                                        <View>
                                            {
                                                this.props.data && this.props.data.status == 2 ?
                                                    <TextView style={[styles.fontRed14]}>审核中</TextView>:
                                                    <TouchableOpacity style={[styles.padding6]} onPress={this.openQrcode}>
                                                        <Image source={require("../img/icon/Hpqrcode.png")} style={{width:Display.w1(16),height:Display.w1(16)}}></Image>
                                                    </TouchableOpacity>
                                            }
                                        </View>: null
                                }
                            </View>

                        </View>
                    </View>
                    <View style={{backgroundColor:"#eeeeee",height:1,width:Display.w1(325)}}></View>
                    <View style={[styles.line,styles.middle,{height:Display.w1(36),flex:1}]}>
                        <TouchableOpacity style={[styles.line,styles.middle,styles.center,{height:Display.w1(36),flex:1}]}>
                            <TextView style={[styles.fontBlue14]}>企业同事</TextView>
                        </TouchableOpacity>
                        <View style={{backgroundColor:"#eeeeee",width:1,height:Display.w1(20)}}></View>
                        <TouchableOpacity style={[styles.line,styles.middle,styles.center,{height:Display.w1(36),flex:1}]}>
                            <TextView style={[styles.fontBlue14]}>企业群</TextView>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Animatable.View>

        );
    }
}

export default ClerkImListItem;