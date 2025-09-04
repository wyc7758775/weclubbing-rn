'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    FlatList,
    TouchableOpacity,
    Image,
    NativeModules,
    DeviceEventEmitter,
    RefreshControl,
    Platform
} from 'react-native';

import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from '../core/Display';


import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import TitleBar from "../component/TitleBar";

import constant from "../core/constant";
import TextView from "../component/TextView";
import * as press from "../core/press";
import Toast from "react-native-root-toast";
import * as util from "../core/util";
import ShareInvitationStaff from "../ShareInvitationStaff";
import * as Username from "../Username";
import UserView from "../core/UserView";
import TeamRecruitManage from "./TeamRecruitManage";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import IndustryConstant from "../industry/IndustryConstant";
import TeamManageHomeSalesBank from "./TeamManageHomeSalesBank";
import TeamManageHomeCustomerBank from "./TeamManageHomeCustomerBank";
import {createMaterialTopTabNavigator} from "react-navigation";
import ImageCache from "../component/ImageCache";
import ShareMerchantClerk from "../ShareMerchantClerk";
import {captureRef} from "react-native-view-shot";

class TeamManageHome extends NavView {

    constructor(props) {
        super(props);

        this.type = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.type)
        {
            this.type = this.props.navigation.state.params.type;
        }
        this.merchantInfo = null;

        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantInfo)
        {
            this.merchantInfo = this.props.navigation.state.params.merchantInfo;
        }

        this.endTime =null;
        this.startTime = null;
        this.state = {
            status:'content',
            shareShowExhibition:false,
            shareCustomerShow:false,
            merchantInfo:this.merchantInfo,
            isRefreshing:false,
            startTime:this.startTime,
            endTime:this.endTime,
            clerkData:null,
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.wHeight = constant.WINDOW.height;



    }

    componentDidMount() {
        this.loadInfo();

    }
    componentWillUnmount(){
    }

    loadInfo =()=>{
        if(!this.state.merchantName && api.d.user && api.d.user.merchantCode){
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
        //获取名片数据
        if(api.d.user && api.d.user.merchantCode){
            api.get_clerk_mine_info(api.d.user.merchantCode,(status, resultCode, message, data)=>{
                if(data && data.id){
                    this.setState({clerkData:data});
                }
            },()=>{})
        }
    }
    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantInfo:data});
        }
    }
    merchantInfoError = (status, resultCode, message, data) => {
        this.setState({status:'content'})
    }

    btnInviteTeamMember =()=> {
        if (this.state.merchantInfo) {
            if (this.state.merchantInfo.status == 1 || this.state.merchantInfo.status == 3) {
                this.setState({shareShow:true});
            }
        }
    }
    //分享邀请客户截图布局
    shareClerkView = () =>{
        if(this.clerkView){
            captureRef(this.clerkView,{
                format: "png",
                quality: 0.8,
                result: "tmpfile",
                width:200,
                height:160,
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    if(Platform.OS === 'ios'){
                        this.clerkImgUrl = 'file:///' + uri;
                    }else{
                        this.clerkImgUrl = uri;
                    }
                    this.setState({shareCustomerShow:true});
                }
            ).catch(
                (error) => {
                    this.setState({shareCustomerShow:true});
                }
            );
        }else{
            util.AlertDialog("提示","您还未创建商家名片，请设置名片后再进行邀请客户！",this.addMerchantClerk)
        }

    }

    addMerchantClerk =()=>{
        if(api.d.user && api.d.user.merchantCode){
            if (this.state.merchantInfo){
                this.openView("MerchantClertApply",{data:this.state.merchantInfo,isManage:true});
            } else {
                Toast.show("正在加载商家数据，请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                this.loadInfo();
            }
        }
    }

    shotClerkCard = () =>{
        if(!this.state.clerkData){
            return null;
        }
        let data = this.state.clerkData;
        let mName = "我的名字";
        if(data.name){
            mName = data.name;
        }
        let role = "职位";
        if(data.role){
            role = data.role;
        }

        let phone = "电话";
        if(data.phone){
            phone = data.phone;
        }

        let company = "";
        if(data.merchantName){
            company = data.merchantName;
        }
        if(mName && company){
            this.clerkTitleString = company + " "+mName
        }

        let merchantBg = "";
        if(data.merchantBgUrls && data.merchantBgUrls.length>0){
            merchantBg = api.toSource(util.resizeImg(data.merchantBgUrls[0], 300, 300));
        }

        let img = null;
        if(data.headimg){
            img = api.toSource(data.headimg);
        }
        return(
            <View style={[styles.centerView,{width:Display.w1(375),height:Display.w1(306),backgroundColor:"#ffffff"}]} ref={(ref) => { this.clerkView = ref; }}>
                <View style={{
                    paddingBottom:Display.w1(15),
                    width:Display.w1(345),
                    borderWidth:1,
                    borderRadius:8,
                    borderColor:"#eeeeee",
                    backgroundColor:'#fff',
                    shadowColor: "rgba(0, 0, 0, 0.16)",
                    shadowOffset: {
                        width: 0,
                        height: 1
                    },
                    shadowRadius: 2,
                    shadowOpacity: 1,
                    elevation:5,}}>
                    {
                        this.data && this.data.merchantCode && this.data.merchantCode != "temporary" ?
                            <TouchableOpacity onPress={this.openMerchant} style={{overflow: 'hidden'}}>
                                <Image style={{borderTopLeftRadius:6,borderTopRightRadius:6,width:Display.w1(345),height:Display.w1(200)}} source={merchantBg}></Image>
                            </TouchableOpacity>
                            :
                            <View>
                                <Image style={{borderTopLeftRadius:6,borderTopRightRadius:6,width:Display.w1(345),height:Display.w1(200)}} source={merchantBg}></Image>
                            </View>
                    }
                    <View style={[styles.line, styles.middle, {marginLeft:Display.w1(15), marginTop:Display.w1(18)}]}>
                        {
                            img ?
                                <Image style={{borderRadius:4, width:Display.w1(56), height:Display.w1(56)}} source={img}/>
                                :
                                null
                        }
                        <View style={{marginLeft:Display.w1(15), width:Display.w1(190)}}>
                            <View style={[styles.line, styles.bottom]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{fontSize:16, color:'#323232', width:Display.w1(120)}}>{mName}</TextView>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(12), width:Display.w1(120)}}>{role}</TextView>
                            </View>
                            <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{marginTop:Display.w1(10), width:Display.w1(170)}}>{company}</TextView>
                        </View>
                        <View style={{width:1, height:Display.w1(50), backgroundColor:'#eee'}}/>
                        <TouchableOpacity style={{marginLeft:Display.w1(20)}}>
                            <Image source={require("../img/clerk/phone.png")} style={{width:Display.w1(18),height:Display.w1(18)}}></Image>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        )
    }


    headView =()=>{
        return(
            <View>
                {/*<ImageCache height={Display.w1(130)} width={constant.WINDOW.width} source={source}></ImageCache>*/}
                <TouchableOpacity onPress={()=>{
                    this.openView("TeamUserRelationSearch",{code:"",role:1})
                }} style={[styles.line,styles.middle,{marginLeft:Display.w1(16),marginTop:Display.w1(12),backgroundColor:"#ffffff",width:Display.w1(343),height:Display.w1(32),borderRadius:Display.w1(16)}]}>
                    <Image source={require('../img/search.png')} style={[{marginLeft:Display.w1(15),width:16,height:16, tintColor:'#bbbec1'}]}/>
                    <View style={{width:Display.w1(6)}}></View>
                    <TextView style={{color:"#bbbec1",fontSize:12}}>手机号/名称/企业名称</TextView>
                </TouchableOpacity>
                <View style={{padding:Display.w1(10),paddingBottom:Display.w1(15),borderRadius:4,marginLeft:Display.w1(15),marginRight:Display.w1(15),marginTop:Display.w1(12),
                    backgroundColor:"#ffffff"}}>
                    <TextView style={[styles.fontDeepMid18]}>团队功能</TextView>
                    <View style={[styles.line,styles.middle,{marginTop:Display.w1(10)}]}>
                        <TouchableOpacity onPress={press.onPress(this.btnInviteTeamMember)} style={[styles.centerView,{marginRight:Display.w1(20)}]}>
                            <Image source={require("../img/merchant/invitePM.png")} style={{width:Display.w1(28),height:Display.w1(28)}}></Image>
                            <TextView style={[styles.fontDeep14]}>邀请团队成员</TextView>
                            {
                                clerkRead ?
                                    <View style={{width:8, height:8, top:1, right:4, position:'absolute', borderRadius:4,backgroundColor:'#FF0000'}}/>
                                    :null
                            }
                        </TouchableOpacity>

                        <TouchableOpacity onPress={press.onPress(this.shareClerkView)} style={[styles.centerView,{marginRight:Display.w1(20)}]}>
                            <Image source={require("../img/merchant/group/icon_client_28.png")} style={{width:Display.w1(28),height:Display.w1(28)}}></Image>
                            <TextView style={[styles.fontDeep14]}>邀请客户</TextView>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{width:constant.WINDOW.width,height:Display.w1(9)}}></View>
            </View>
        )
    }

    renderContainView = () =>{
        var headView = this.headView();
        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                {headView}
                <View style={{flex:1,borderRadius:8,backgroundColor:"#ffffff",marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                    <View style={{marginBottom:8,flex:1}}>
                        <TabUser></TabUser>
                    </View>
                </View>
                <TouchableOpacity onPress={()=>{
                    if (this.state.merchantInfo) {
                        if (this.state.merchantInfo.status == 1 || this.state.merchantInfo.status == 3) {
                            this.openView("TeamRecruitManage",{merchantInfo:this.state.merchantInfo});
                        }
                    }
                }} style={{marginTop:Display.w1(10),marginBottom:Display.w1(10),marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                    <Image style={{width:Display.w1(345),height:Display.w1(80)}} source={require("../img/merchant/recruitAds.png")}></Image>
                    <View style={[styles.absolute,{top:Display.w1(26),right:Display.w1(50)}]}>
                        <TextView style={[styles.fontWhiteTitle16]}>发布招聘合伙人广告</TextView>
                        <View style={[styles.centerView,{borderRadius:10,width:Display.w1(56),backgroundColor:"#ffffff",paddingLeft:Display.w1(4),paddingRight:Display.w1(4),paddingTop:Display.w1(2),paddingBottom:Display.w1(2),}]}>
                            <TextView style={[styles.fontBlue10]}>发布编辑</TextView>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.wHeight = height;
    }
    renderView = ()=> {
        var title = "业务团队";
        var imageUrl = null;
        var titleString = "";
        if(this.state.merchantInfo){
            if(this.state.merchantInfo.bgUrls && this.state.merchantInfo.bgUrls.length>0){
                imageUrl = util.resizeImg(this.state.merchantInfo.bgUrls[0],500,400,"fill");
            }
            titleString = Username.merchantName(this.state.merchantInfo)+"诚邀您的加入！"
        }
        var rightView = <TouchableOpacity onPress={()=>{
            this.openView('HtmlContent',{content:{title:'团队说明',url:IndustryConstant.link_groupIntroduce}});
        }} style={[styles.line,styles.middle,{padding:Display.w1(15)}]}>
            <Image source={require("../img/icon/help.png")} style={{tintColor:"#C0C0C0",width:Display.w1(14),height:Display.w1(14)}}></Image>
            <TextView style={[styles.fontDeep14,{marginLeft:4}]}>团队说明</TextView>
        </TouchableOpacity>
        //分享截图view
        let shotClerkCard = this.shotClerkCard();
        return (
            <View onLayout={this._onLayout} style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <View style={[styles.absolute,{top:-Display.w1(500)}]}>
                    {shotClerkCard}
                </View>
                <TitleBar leftView={this.getBackView()} titleView={title} rightView={rightView}/>
                <MultiView status={this.state.status} renderContentView={this.renderContainView} />
                {
                    this.state.shareShow && this.state.merchantInfo ?
                        <TouchableOpacity style = {[styles.absolute,{height:this.wHeight, width:constant.WINDOW.width, backgroundColor:"#40404070"}]}  mOpacity={1} onPress={()=>{this.setState({shareShow:false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <ShareInvitationStaff codeString={api.d.user ? api.d.user.merchantCode : null} titleString={titleString} onPress={()=>{this.setState({shareShow:false})}} imgUrl={imageUrl} role={3} type="merchant_clerk" id={api.d.user.merchantCode} userId={api.d.user.id}/>
                            </View>
                        </TouchableOpacity>: null
                }

                {
                    this.state.shareCustomerShow && this.state.clerkData ?
                        <TouchableOpacity style = {[styles.absolute,{height:this.wHeight, width:constant.WINDOW.width, backgroundColor:"#40404070"}]}  mOpacity={1} onPress={()=>{this.setState({shareCustomerShow:false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <ShareMerchantClerk userCode={this.state.clerkData.userCode} data={this.state.clerkData} isMine = {true} headImg = {this.state.clerkData.headimg} codeString={this.state.clerkData.merchantCode} content={this.clerkTitleString} titleString={this.clerkTitleString} onPress={()=>{this.setState({shareCustomerShow:false})}} imgUrl={this.clerkImgUrl}  type="merchant_clerk" id={this.state.clerkData.id} userId={this.state.clerkData.userId}/>
                            </View>
                        </TouchableOpacity>: null
                }
            </View>
        );
    }
    render() {
        return(
            <UserView view={this.renderView}/>
        )
    }

}

export default TeamManageHome;


const TabUser = createMaterialTopTabNavigator(
    {
        TeamManageHomeCustomerBank: {
            screen: TeamManageHomeCustomerBank,
            navigationOptions : {
                tabBarLabel:  ({tintColor}) => {return (
                    <View style={{height:Display.w1(54)}}>
                        {
                            tintColor !="#ffffff" ?
                                <View style={[styles.center,styles.middle,{height:Display.w1(54)}]}>
                                    <TextView style={[styles.fontBlueTitle14]}>最近购买</TextView>
                                    <View style={[{marginTop:Display.w1(10),height:Display.w1(4),width:Display.w1(20),backgroundColor:tintColor,borderRadius:6}]}></View>
                                </View>:
                                <View style={[styles.center,styles.middle,{height:Display.w1(54)}]}>
                                    <TextView style={[styles.fontTitleLight14]}>最近购买</TextView>
                                    <View style={[{marginTop:Display.w1(10),height:Display.w1(4),width:Display.w1(20),backgroundColor:"#ffffff",borderRadius:6}]}></View>
                                </View>
                        }
                    </View>

                )},
            }
        },

        TeamManageHomeSalesBank: {
            screen: TeamManageHomeSalesBank,
            navigationOptions : {
                tabBarLabel:  ({tintColor}) => {return (
                    <View style={{height:Display.w1(54)}}>
                        {
                            tintColor !="#ffffff" ?
                                <View style={[styles.center,styles.middle,{height:Display.w1(54)}]}>
                                    <TextView style={[styles.fontBlueTitle14]}>销售榜单</TextView>
                                    <View style={[{marginTop:Display.w1(10),height:Display.w1(4),width:Display.w1(20),backgroundColor:tintColor,borderRadius:6}]}></View>
                                </View>:
                                <View style={[styles.center,styles.middle,{height:Display.w1(54)}]}>
                                    <TextView style={[styles.fontTitleLight14]}>销售榜单</TextView>
                                    <View style={[{marginTop:Display.w1(10),height:Display.w1(4),width:Display.w1(20),backgroundColor:"#ffffff",borderRadius:6}]}></View>
                                </View>
                        }
                    </View>
                )},
            }
        },
    },
    {
        tabBarPosition : 'top',
        animationEnabled : false,
        swipeEnabled : true,
        backBehavior: 'none',
        tabBarOptions : {
            tintColor : '#ffffff',
            activeTintColor : global_mainColor.mainColor,
            activeBackgroundColor : '#DFDFDF',
            inactiveTintColor : '#ffffff',
            inactiveBackgroundColor : '#DFDFDF',
            showIcon : false,
            showLabel : true,
            indicatorStyle : {height:0,width:Display.w1(20),backgroundColor:global_mainColor.mainColor},
            style: {backgroundColor: 'transparent',height:Display.w1(54),justifyContent: 'center'},
        },
    }
);