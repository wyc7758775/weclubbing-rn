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
import util from "../core/util";

import ImageCache from "../component/ImageCache";

import TextView from "../component/TextView";
import Display from "../core/Display";

import Toast
    from "react-native-root-toast";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";



class IMNicknameImageCardItem extends NavView<{}> {

    constructor(props) {
        super(props);
        this.state = {
            groupdata:[],
            image:null,
            name:null,
            user:null,
            imageArr:[],
            isNew:true,
        };
        this.groupInfoData = [];
        this.clerkImgUrl ="";
        this.groudData = null;
        this.isEnterprise = false;
    }

    info = () => {

    };

    componentDidMount() {

    }

    componentWillUnmount(){

    }

    componentWillReceiveProps(nextProps: Readonly, nextContext: any): void {

    }

    static defaultProps = {
        data:null,
        index:null,
        onPress:null,
        width:null,
        imageArr:[],
        cardOnPress:null,
        moreTouch:null,
        staffCount:null,
    };

    props : {
        data:any,
        index:any,
        staffCount:any,
        width:any,
        imageArr:any,
        cardOnPress:PropTypes.func,
        onPress:PropTypes.func,
        moreTouch:PropTypes.func,
    };


    setSelectDoctor = (data) => {
        // this.props.cardOnPress();
    }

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

    ClickEventJump = () =>{
        if(api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) && api.d.user.merchantCode == this.props.data.merchantCode){
            this.openView("IMMerchantClerksManager",{data:this.props.data,showHead:true});
        }else {
            this.openView("IMMerchantClerksManager",{data:this.props.data,showHead:false});
        }
    }

    GroupJoinedgroupsSuccess = (status, resultCode, message, data) => {

        this.HuanXinImGroupInfodata(data);
    };

    HuanXinImGroupInfodata = (infodata) => {

        if (infodata == null || infodata == undefined){
            return;
        }

        if (infodata.length > 0){

            var isEnterprise = false;
            let groudData = {};
            for (let i = 0; i < infodata.length; i++)  {
                let datasou = infodata[i];
                if (datasou.type == 1 && datasou.owner == this.props.data.merchantUserId){
                    groudData = datasou;
                    isEnterprise = true;
                }
            }

            if (isEnterprise){
                this.openView('IMGroupChatPage', {data:groudData,MerchantData:this.props.data,selectDoctorCallBack:((data)=>{
                        this.setSelectDoctor()
                    })});
            } else {

                let userId = api.d.user.id;
                let params = {
                    groupname:this.props.data.merchantName,
                    owner:userId,//群主的环信ID
                    desc:"未设置",//群描述
                    headimg:this.props.data.headimg,
                    public:true, //是否公开群
                    maxusers:2000, //最大人数，默认200，最大2000
                    members_only:true, // 申请入群是否需要审核
                    allowinvites:false, // 是否允许群成员邀请别人入群
                    tags:"未设置",//群标签1
                    type:1
                };
                let data = JSON.stringify(params);
                api.huanXinImGroupCreate(data,this.GroupCreateSuccess, this.GroupCreateError);
            }

        }else {
            let userId = api.d.user.id;
            let params = {
                groupname:this.props.data.merchantName,
                owner:userId,//群主的环信ID
                desc:"未设置",//群描述
                headimg:this.props.data.headimg,
                public:true, //是否公开群
                maxusers:2000, //最大人数，默认200，最大2000
                members_only:true, // 申请入群是否需要审核
                allowinvites:false, // 是否允许群成员邀请别人入群
                tags:"未设置",//群标签1
                type:1
            };
            let data = JSON.stringify(params);
            api.huanXinImGroupCreate(data,this.GroupCreateSuccess, this.GroupCreateError);
        }
    }

    GroupMerchantuserIdSuccess  = (status, resultCode, message, data) => {

        if (data.length > 0){
            for (let i = 0; i < data.length; i++)  {
                let datasou = data[i];
                if (datasou.type == 1 && datasou.owner == this.props.data.merchantUserId){
                    this.groudData = datasou;
                    this.isEnterprise = true;
                }
            }

            if (this.isEnterprise){
                api.huanXinImGroupJoinedgroups(api.d.user.id,this.UserIdGroupMerchantSuccess, this.GroupJoinedgroupsError);
            }else {
                Toast.show('该企业暂无企业群', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }else {
            Toast.show('该企业暂无企业群', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }


    UserIdGroupMerchantSuccess  = (status, resultCode, message, data) => {
        if (data == null || data == undefined){
            return;
        }
        if (data.length > 0){
            let isEnterprise = false;
            let groudData = {};
            for (let i = 0; i < data.length; i++)  {
                let datasou = data[i];
                if (datasou.type == 1 && datasou.groupId == this.groudData.groupId){
                    groudData = datasou;
                    isEnterprise = true;
                }
            }

            if (isEnterprise){
                this.openView('IMGroupChatPage', {data:this.groudData,MerchantData:this.props.data,selectDoctorCallBack:((data)=>{
                        this.setSelectDoctor()
                    })});
            }else {
                Toast.show('你还不是该企业群成员', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }
    }

    GroupJoinedgroupsError = (status, resultCode, message, data) => {
        //  Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    GroupCreateSuccess = (status, resultCode, message, data) => {
        console.warn('创建成功');
        let groudData = {groupId:message,name:this.props.data.merchantName};
        this.openView('IMGroupChatPage', {data:groudData,MerchantData:this.props.data});
    }

    GroupCreateError= (status, resultCode, message, data) => {
        Toast.show("创建失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    NotApproved  = () =>{
        Toast.show('您还未通过审核，无法进入', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    render() {
        if(this.props.data == null || this.props.data == undefined){
            return;
        }
        let mName = "我的名字";
        if(this.props.data && this.props.data.name){
            mName = this.props.data.name;
        }

        var position = "职位";
        if(this.props.data && this.props.data.position){
            position = this.props.data.position;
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
        if(api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) && api.d.user.merchantCode == this.props.data.merchantCode){
            rightText = '旗下精英' + '(' + this.props.staffCount + ')';
        }

        return (
            <TouchableOpacity
                ref={(ref) => { this.clerkView = ref; }}
                onPress={press.onPress(this.onPressDetails)} activeOpacity={0.9}  style={[styles.line,styles.middle,{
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
                height:Display.w1(100),
                marginTop:Display.w1( this.props.index == 0 ? 10 : 0),
                marginBottom:Display.w1(10),
                paddingLeft:Display.w1(10),
                paddingRight:Display.w1(10),
            }]}>
                <View style={[styles.line,{maxWidth:this.props.width - Display.w1(100),marginTop:Display.w1(16),marginLeft:Display.w1(8)}]}>
                    {
                        this.props.data.headimg ?
                            <ImageCache thumbnailRatio={1.2} width={Display.w1(40)} height={Display.w1(40)} borderRadius={Display.w1(6)} source={headimg} />
                            :<Image style={{tintColor:"#A0A0A0",width:Display.w1(40),height:Display.w1(40),borderRadius:Display.w1(6)}} source={headimg} />
                    }
                    <View style={{height:Display.w1(60), marginLeft:Display.w1(10)}}>
                        <View style={styles.line}>
                            <TextView style={{fontSize:14, color:'#323232',maxWidth: Display.w1(100)}} ellipsizeMode={"tail"} numberOfLines={1}>{mName}</TextView>
                            {
                                this.props.data  && this.props.data.role == 1 ?
                                    <View style={[styles.line, styles.middle, {marginLeft:Display.w1(8)}]}>
                                        <Image style={{width:Display.w1(10), height:Display.w1(10)}} source={require('../img/clerk/businessManager.png')}/>
                                        <TextView style={{fontSize:10, color:'#2E6DFF', marginLeft:Display.w1(3)}}>事业合伙人</TextView>
                                    </View> : null
                            }
                        </View>
                        <TextView style={{width:Display.w1(230), marginTop:4, fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{position}</TextView>
                        <TextView style={{width:Display.w1(230), marginTop:2, fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{company}</TextView>
                    </View>
                </View>
                {
                    merchantCode != "temporary" ?
                        <View>
                            {
                                this.props.data.status == 2 ?
                                    <TextView style={[styles.fontRed14,{marginRight:Display.w1(20)}]}>审核中</TextView>:
                                    <TouchableOpacity onPress={this.openQrcode}>
                                        <Image source={require("../img/icon/Hpqrcode.png")} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                                    </TouchableOpacity>
                            }
                        </View>:null
                }
            </TouchableOpacity>
        );
    }
}

export default IMNicknameImageCardItem;
