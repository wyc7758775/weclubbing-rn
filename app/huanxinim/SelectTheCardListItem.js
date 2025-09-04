/**
 *
 */
import React from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Platform, DeviceEventEmitter} from "react-native";

import press from "../core/press";

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";
import Toast
    from "react-native-root-toast";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";


class SelectTheCardListItem extends NavView<{}> {

    constructor(props) {
        super(props);
        this.state = {
            image:null,
            name:null,
            user:null,
        };
        this.clerkImgUrl ="";
    }

    info = () => {

    };
    componentDidMount() {

    }

    static defaultProps = {
        data:null,
        index:null,
        onPress:null,
        selectedIndex:0,
        width:null,
        moreTouch:null,
        staffCount:null,
    };

    props : {
        data:any,
        index:any,
        staffCount:any,
        selectedIndex:any,
        width:any,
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
    }

    openQrcode = () =>{
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantClerkQrcode", options:{data:this.props.data}});
    }

    GroupJoinedgroupsError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    NotThrough = () =>{
        Toast.show('未通过审核，不可选', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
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

        let rightText = '企业同事';
        if(api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA && api.d.user.merchantCode == this.props.data.merchantCode){
            rightText = '旗下精英' + '(' + this.props.staffCount + ')';
        }

        return (
            <View style={[styles.line,styles.middle]}>
                {
                    this.props.data.status != 2 ?
                        <TouchableOpacity onPress={press.onPress(this.onPressDetails)} style={[{marginLeft:Display.w1(10)}]}>
                            {
                                this.props.selectedIndex ==  this.props.data.index?
                                    <Image source={require('../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                                    :
                                    <Image source={require('../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                            }
                        </TouchableOpacity> : null

                }
                {
                    this.props.data.status == 2 ?
                    <View style={[{marginLeft:Display.w1(8)}]}>
                        <Image source={require('../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:'#b8b8b8'}]}/>
                    </View> : null
                }
                <TouchableOpacity
                    ref={(ref) => { this.clerkView = ref; }}
                    onPress={press.onPress(this.props.data.status == 2 ? this.NotThrough : this.onPressDetails)} activeOpacity={0.9}  style={[styles.line,{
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
                    marginLeft:Display.w1(16),
                    // marginRight:Display.w1(50),
                    width:this.props.width,
                    height:Display.w1(80),
                    marginTop:Display.w1(10),
                    marginBottom:Display.w1(10),
                    paddingLeft:Display.w1(10),
                    paddingRight:Display.w1(10),
                }]}>
                    <View style={[styles.line,{width:this.props.width - Display.w1(this.props.data.status == 2 ? 70 : 56),marginTop:Display.w1(16),marginLeft:Display.w1(8)}]}>
                        {
                            this.props.data.headimg ?
                                <ImageCache thumbnailRatio={1.2} width={Display.w1(40)} height={Display.w1(40)} borderRadius={Display.w1(6)} source={headimg} />
                                :<Image style={{tintColor:"#A0A0A0",width:Display.w1(40),height:Display.w1(40),borderRadius:Display.w1(6)}} source={headimg} />
                        }
                        <View style={{height:Display.w1(60), marginLeft:Display.w1(10)}}>
                            <TextView style={{width:Display.w1(150), fontSize:14, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={1}>{mName}</TextView>
                            <TextView style={{width:Display.w1(230), marginTop:4, fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{role}</TextView>
                            <TextView style={{width:Display.w1(230), marginTop:2, fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{company}</TextView>
                        </View>
                    </View>
                    {
                        merchantCode != "temporary" ?
                            <View style={{marginTop:Display.w1(16)}}>
                                {
                                    this.props.data.status == 2 ?
                                        <TextView style={[styles.fontRed14]}>审核中</TextView>:
                                        <TouchableOpacity onPress={this.openQrcode}>
                                            <Image source={require("../img/icon/Hpqrcode.png")} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                                        </TouchableOpacity>
                                }
                            </View>:null
                    }
                </TouchableOpacity>
            </View>
        );
    }
}

export default SelectTheCardListItem;
