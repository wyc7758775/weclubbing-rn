/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    Platform,
    DeviceEventEmitter
} from "react-native";

import press from "../core/press";

import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";
import Toast
    from "react-native-root-toast";
import NavView
    from "../core/NavView";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";
import imUtil
    from "../message/util/imUtil";
import GroupPopupWindow
    from "../message/component/GroupPopupWindow";
import imApi
    from "../message/service";

class MerchantClerkMineCompanyItem extends NavView<{}> {

    constructor(props) {
        super(props);
        this.state = {
            image:null,
            name:null,
            user:null,
            isNew:true,
        };
        this.clerkImgUrl ="";
        this.groudData = null;
        this.isEnterprise = false;
        this.groupCallBackData = null;
    }

    info = () => {

    };
    componentDidMount() {

    }

    static defaultProps = {
        data:null,
        onPress:null,
        moreTouch:null,
        index:0,
    };

    props : {
        data:any,
        onPress:PropTypes.func,
        moreTouch:PropTypes.func,
        index:PropTypes.number,
    };

    setSelectDoctor = () =>{

    }

    enterpriseGroup = () =>{
        // 在群里的身份
        let groupIdentity = 1; //0=群主，1=成员
        if(api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA && api.d.user.merchantCode == this.props.data.item.merchantCode){
            //util.businessCardGroup(0,this.props.data.item,[],this.setSelectDoctor);
            groupIdentity = 0;
        }else {
            //util.businessCardGroup(1,this.props.data.item,[],this.setSelectDoctor);
            groupIdentity = 1;
        }
        // 多企业群暂时隐藏
        imUtil.pushGroupCard( groupIdentity, this.props.data.item, (callBackData)=>{
            if (callBackData && callBackData.type) {
                this.groupCallBackData = callBackData;
                if (callBackData.type == 'list') {

                }else if (callBackData.type == 'create') {

                    if (this.groupPopupRef) {
                        let params = {
                            title: '暂无企业群',
                            content: '是否创建企业群',
                            showAlert: true,
                        }
                        this.groupPopupRef.openAlert(params);
                    }
                }else if (callBackData.type == 'apply') {

                    if (this.groupPopupRef) {
                        let params = {
                            title: '温馨提示',
                            content: '您还未入群，申请加入群！',
                            showAlert: true,
                        }
                        this.groupPopupRef.openAlert(params);
                    }
                }
            }
        });
    }

    NotApproved  = () =>{
        Toast.show('您还未通过审核，无法进入', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    GroupMerchantuserIdSuccess  = (status, resultCode, message, data) => {

        if (data.length > 0){

            for (let i = 0; i < data.length; i++)  {
                let datasou = data[i];
                if (datasou.type == 1 && datasou.owner == this.props.data.item.merchantUserId){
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
                this.openView('IMGroupChatPage', {data:this.groudData,MerchantData:this.props.data.item});
            }else {
                Toast.show('你还不是该企业群成员', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }

    }

    GroupJoinedgroupsError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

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
                if (datasou.type == 1 && datasou.owner == this.props.data.item.merchantUserId){
                    groudData = datasou;
                    isEnterprise = true;
                }
            }

            if (isEnterprise){
                this.openView('IMGroupChatPage', {data:groudData,MerchantData:this.props.data.item});
            } else {

                let userId = api.d.user.id;
                let params = {
                    groupname:this.props.data.item.merchantName,
                    owner:userId,//群主的环信ID
                    desc:"未设置",//群描述
                    headimg:this.props.data.item.headimg,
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
                groupname:this.props.data.item.merchantName,
                owner:userId,//群主的环信ID
                desc:"未设置",//群描述
                headimg:this.props.data.item.headimg,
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

    GroupCreateSuccess = (status, resultCode, message, data) => {
        console.warn('创建成功');
        let groudData = {groupId:message,name:this.props.data.item.merchantName};
        this.openView('IMGroupChatPage', {data:groudData,MerchantData:this.props.data.item});
    }

    GroupCreateError= (status, resultCode, message, data) => {
        Toast.show("创建失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    onPressDetails = () => {
        this.props.onPress(this.props.data.item);
        this.setState({isNew:false});
    }

    openQrcode = () =>{
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantClerkQrcode", options:{data:this.props.data.item}});
    }

    ClickEventJump = () =>{
        if(api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA && api.d.user.merchantCode == this.props.data.item.merchantCode){
            this.openView("IMMerchantClerksManager",{data:this.props.data.item,showHead:true});
        }else {
            this.openView("IMMerchantClerksManager",{data:this.props.data.item,showHead:false});
        }
    }

    groupPopupWindow = () => {
        return (
            <GroupPopupWindow
                ref={(ref) => {
                    this.groupPopupRef = ref
                }}
                onPressSure={() => {
                    if (this.groupCallBackData && this.groupCallBackData.type) {
                        if (this.groupCallBackData.type == 'list') {

                        } else if (this.groupCallBackData.type == 'create') {

                            if(api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE)){
                                this.openView('IMSelectInvitedMerchants',{pageType:'create',returnCallback:()=>{
                                        // console.warn('jinlai')
                                    }});
                            }else {
                                Toast.show('您还未入驻企业，请入驻', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                            }

                        } else if (this.groupCallBackData.type == 'apply') {
                            if (this.groupCallBackData.item && this.groupCallBackData.item.clerkId && this.groupCallBackData.item.merchantCode) {
                                let params = {
                                    merchantCode: this.groupCallBackData.item.merchantCode,
                                    clerkId: this.groupCallBackData.item.clerkId,
                                }
                                imApi.postMultipleGroupsMerchantGroupApplyAdd(params, (data) => {
                                    Toast.show('申请成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                                }, (status, resultCode, message, data) => {
                                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                                });
                            }
                        }
                    }
                }}
            />
        );
    }



    render() {

        if (this.props.data == null || this.props.data.item == undefined) {
            return null;
        }

        var item = this.props.data.item;
        var headimg = null;
        if(item && item.headimg){
            headimg = item.headimg;
        }

        var name = "";
        if(item && item.name){
            name = item.name;
        }

        var merchantName = "";
        if(item && item.merchantName){
            merchantName = item.merchantName;
            if(item.company){
                merchantName = item.company;
            }
        }
        var tagName  = "";
        if(item && item.tagName){
            tagName = item.tagName;
        }

        let rightText = '企业同事';
        if(api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA && api.d.user.merchantCode == item.merchantCode){
            rightText = '旗下精英';
        }

        //onPress={ press.onPress(this.select, item)}
        return (
            <TouchableOpacity style={[styles.middle,styles.center, {width:Display.w1(275), marginRight:Display.w1(15),marginLeft:Display.w1(15), marginTop:Display.w1(6),marginBottom:Display.w1(10), borderRadius:6,
                backgroundColor:'#fff',
                shadowColor: "rgba(0, 0, 0, 0.16)",
                shadowOffset: {
                    width: 0,
                    height: 1
                },
                shadowRadius: 2,
                shadowOpacity: 1,
                elevation:5,
            }]} onPress={press.onPress(this.onPressDetails)} activeOpacity={1}>
                <View style={[styles.line,styles.middle]}>
                    <View style={{backgroundColor:"#a0a0a0",marginLeft:Display.w1(15),width:Display.w1(50),height:Display.w1(50),borderRadius:Display.w1(30)}}>
                        <ImageCache thumbnailRatio={1} width={Display.w1(50)}  height={Display.w1(50)} borderRadius={4} source={api.toSource(headimg)}/>
                    </View>
                    <View style={{marginLeft:Display.w1(10),marginRight:Display.w1(10), flex:1}}>
                        <View style={[styles.line, styles.middle]}>
                            <View style={styles.flex}>
                                <TextView style={{fontSize:16, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={1}>{name}</TextView>
                            </View>
                            {
                                item.role == 1 && !(item.data && item.data.merchantStatus == 3 || item.status == 2) ?
                                    <View style={[styles.line, styles.middle]}>
                                        <Image style={{width:Display.w1(15), height:Display.w1(15)}} source={require('../img/clerk/businessManager.png')}/>
                                        <TextView style={{fontSize:14, color:'#5b86fe', marginRight:Display.w1(8)}}>事业合伙人</TextView>
                                    </View>
                                    :
                                    null
                            }
                            {
                                item.data && item.data.merchantStatus == 3?
                                    <View>
                                        <TextView style={[styles.fontNomal14]}>企业已过期</TextView>
                                    </View>
                                    :
                                    <View>
                                        {
                                            item.status == 2 ?
                                                <TextView style={[styles.fontRed14,{marginRight:Display.w1(16),marginTop:Display.w1(10)}]}>审核中</TextView>
                                                :
                                                <TouchableOpacity onPress={press.onPress(this.openQrcode,item)}>
                                                    <Image source={require("../img/icon/Hpqrcode.png")} style={{width:Display.w1(24),height:Display.w1(24),marginRight:Display.w1(16),marginTop:Display.w1(10)}}></Image>
                                                </TouchableOpacity>
                                        }
                                    </View>
                            }
                        </View>
                        <View style={styles.flex}/>
                        <TextView style={{width:Display.w1(180), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{tagName}</TextView>
                        <View style={styles.flex}/>
                        <View style={styles.line}>
                            <TextView style={{maxWidth:Display.w1(180), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={2}>{merchantName}</TextView>

                        </View>
                    </View>
                </View>
                {/*{*/}
                {/*    item.status == 2 ? null :*/}
                {/*        <TouchableOpacity onPress={()=>{ this.enterpriseGroup() }} style={[styles.centerView,{right:Display.w1(10),bottom:Display.w1(10)}]}>*/}
                {/*            <Image style={{width:Display.w1(15),height:Display.w1(15)}} source={require("../img/huanxinIM/IMYourcommunity.png")}></Image>*/}
                {/*            <TextView style={[styles.fontBlue10,{marginTop:4}]}>企业群</TextView>*/}
                {/*        </TouchableOpacity>*/}
                {/*}*/}
                <View style={[styles.line,styles.centerView,{height:Display.w1(30),width:Display.w1(275),marginTop:5}]}>
                    <TouchableOpacity onPress={()=>{item.status == 2 ? this.NotApproved() : this.ClickEventJump()}} style={[styles.line,styles.middle,styles.center,{flex:1}]}>
                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/merchant/elite.png")}></Image>
                        <View style={{width:Display.w1(6)}}></View>
                        <TextView style={[styles.fontBlue12]}>{rightText}</TextView>
                    </TouchableOpacity>
                    <View style={{backgroundColor:"#eeeeee",width:1,height:Display.w1(14)}}></View>
                    <TouchableOpacity onPress={()=>{ item.status == 2 ? this.NotApproved() :  this.enterpriseGroup() }} style={[styles.line,styles.middle,styles.center,{flex:1}]}>
                        <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require("../img/huanxinIM/IMYourcommunity.png")}></Image>
                        <View style={{width:Display.w1(6)}}></View>
                        <TextView style={[styles.fontBlue12]}>企业群</TextView>
                        {/*{*/}
                        {/*    this.state.applyList.length>0?*/}
                        {/*        <View style={[{backgroundColor:"#fb5c56",width:Display.w1(8),height:Display.w1(8),borderRadius:Display.w1(4)}]}></View>:null*/}
                        {/*}*/}
                    </TouchableOpacity>
                </View>
                {/*{ this.groupsPopupWindow() }*/}
                {this.groupPopupWindow()}
            </TouchableOpacity>
        );
    }
}

export default MerchantClerkMineCompanyItem;
