/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    TouchableOpacity,
    View,
    ScrollView,
    Image,
    FlatList,
    RefreshControl, DeviceEventEmitter
} from "react-native";
import NavView from "../core/NavView";
import styles from "../core/styles";
import TextView from "../component/TextView";
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import api from "../core/api";
import * as util from "../core/util";
import ImageCache from "../component/ImageCache";
import TeamTimeSelect from "./TeamTimeSelect";
import constant from "../core/constant";
import {createMaterialTopTabNavigator} from "react-navigation";
import TeamUserMerchantCuBuy from "./TeamUserMerchantCuBuy";
import TeamUserMerchantCuRelation from "./TeamUserMerchantCuRelation";
import Toast from "react-native-root-toast";
import ShareInvitationStaff from "../ShareInvitationStaff";
import * as Username from "../Username";

class TeamUserMerchantDetail extends NavView {
    constructor(props) {
        super(props);
        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
            api.d.TeamUserMerchantDetailData = this.data;
        }

        this.state={
            status:"content",
            list:[],
            isLoadMore:false,
            isRefreshing:false,
            soldStatus:"count_desc",
            bonusStatus:"price_esc",
            selectType:0,
            startTime:null,
            endTime:null,
            shareShow:false,
            role:this.data? this.data.role:-1,
            merchantInfo:null,
        }
        this.pageIndex = 0;
        this.pageLimit = 20;
        this.isLoadMore = false;
        this.selectType = 0;
        this.soldStatus = "count_desc";
        this.bonusStatus = "price_desc";
        this.startTime = null;
        this.endTime =  null;
        this.wHeight = constant.WINDOW.height;
    }

    static defaultProps = {
        height: 1,
        backgroundColor: '#FFFFFF',
        margin: 0,
    };

    props: {
        backgroundColor: any,
        height: PropTypes.number,
        margin: PropTypes.number,
    };

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        //this.setState({isRefreshing:true});
        this.load();
    }

    componentDidMount() {
        this.load();
    }
    componentWillUnmount(){

    }
    load =() =>{
        if(this.state.role!=undefined && this.state.role != null && this.state.role >=0){
            if(api.d.user && api.d.user.merchantCode){
                api.merchantInfo(api.d.user.merchantCode,(status, resultCode, message, data)=>{
                    this.setState({merchantInfo:data});
                })
            }
        }
    }
    updateClerkRole = () => {
        if (this.data) {
            var role = this.data.role == 0 ? 1 : 0;
            var params = {};
            params.merchantCode = api.d.user && api.d.user.merchantCode ? api.d.user.merchantCode:"";
            params.hisUserId = this.data.userId;
            params.clerkId = this.data.clerkId;
            params.role = role;
            this.setState({status:'loading'});
            api.updateClerkRole(params, this.updateClerkRoleSuccess, this.updateClerkRoleError);
        }
    }

    updateClerkRoleSuccess = (status, resultCode, message, data) => {
        this.data.role = this.data.role == 0 ? 1 : 0;
        this.setState({role:this.data.role});
        var str = this.data.role == 1 ? "晋升" : "撤销";
        Toast.show(str+'成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("updateClerkRole");
        this.setState({status:'content'});
    }

    updateClerkRoleError = (status, resultCode, message, data) => {
        var str = this.data.role == 0 ? "晋升" : "撤销";
        var errorMsg = '';
        if (resultCode == 'updateClerkRole.parent_error.error') {
            errorMsg = message;
        }
        Toast.show(str+'失败，'+errorMsg, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.wHeight = height;
    }

    renderView =()=> {
        let imgSource = '';
        let userName = "用户";
        if(this.data && this.data.headimg){
            imgSource = api.toSource(this.data.headimg);
        }
        if(this.data && this.data.nickname){
            userName = this.data.nickname;
        }
        let role = -1;
        if(this.data && this.data.clerkId && this.data.clerkId >0 && this.state.role != null && this.state.role != undefined){
            role = this.state.role;
        }
        var roleStr = '';
        if (role == 0) {
            roleStr = '共享合伙人';
        }else if (role == 1) {
            roleStr = '事业合伙人';
        }

        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                {/*用户头部信息*/}
                <View style={[styles.centerView,{marginTop:Display.w1(12),marginLeft:Display.w1(8),marginRight:Display.w1(8),width:Display.w1(359),height:Display.w1(194),borderRadius: 6,backgroundColor: "#ffffff"}]}>
                    <View style={[styles.middle,{flex:1,marginTop:Display.w1(16)}]}>
                        <View>
                            <ImageCache width={Display.w1(72)} height={Display.w1(72)} borderRadius={Display.w1(36)} source={imgSource}></ImageCache>
                            {
                                roleStr && roleStr.length > 0 ?
                                    <View style={[styles.absolute,styles.centerView,{bottom:0}]}>
                                        <View style={[styles.centerView,{borderRadius:16,backgroundColor:"#ffffff",padding:Display.w1(2)}]}>
                                            <View style={[styles.centerView,{paddingTop:Display.w1(4),paddingBottom:Display.w1(4),paddingLeft:Display.w1(6),paddingRight:Display.w1(6), borderRadius:16,backgroundColor:"#a0a0a0"}]}>
                                                <TextView style={[styles.fontWhiteMin12,]}>{roleStr}</TextView>
                                            </View>
                                        </View>
                                    </View>
                                    :null
                            }
                        </View>
                        <TextView style={[styles.fontTitle18,{marginTop:Display.w1(8)}]}>{userName}</TextView>
                    </View>
                    {
                        role < 0?
                            <View  style={[styles.line,styles.centerView,{marginBottom:Display.w1(24),width:Display.w1(359)}]}>
                                <TouchableOpacity onPress={()=>{
                                    this.setState({shareShow:true});
                                }} style={[styles.centerView,{borderWidth:1,borderColor:global_mainColor.mainColor,borderRadius:Display.w1(18),width:Display.w1(112),height:Display.w1(26)}]}>
                                    <TextView style={[styles.fontBlue12]}>邀请成为团队成员</TextView>
                                </TouchableOpacity>
                            </View>:null
                    }
                    {
                        role == 0?
                            <View style={[styles.line,styles.centerView,{marginBottom:Display.w1(24),width:Display.w1(359)}]}>
                                <TouchableOpacity onPress={this.updateClerkRole} style={[styles.centerView,{borderWidth:1,borderColor:global_mainColor.mainColor,borderRadius:Display.w1(18),width:Display.w1(112),height:Display.w1(26)}]}>
                                    <TextView style={[styles.fontBlue12]}>升级为事业合伙人</TextView>
                                </TouchableOpacity>
                            </View>:null
                    }
                    {
                        role == 1?
                            <View style={[styles.line,styles.centerView,{marginBottom:Display.w1(24),width:Display.w1(359)}]}>
                                <TouchableOpacity onPress={this.updateClerkRole} style={[styles.centerView,{borderWidth:1,borderColor:"#a0a0a0",borderRadius:Display.w1(18),width:Display.w1(112),height:Display.w1(26)}]}>
                                    <TextView style={[styles.fontNomal12]}>撤销事业合伙人</TextView>
                                </TouchableOpacity>
                            </View>:null
                    }
                </View>
                <View style={[styles.container,{borderTopLeftRadius:6,borderTopRightRadius:6,marginTop:Display.w1(12),marginLeft:Display.w1(8),marginRight:Display.w1(8),width:Display.w1(359),backgroundColor: "#ffffff"}]}>
                    <TabUser/>
                </View>

            </View>
        );
    }

    render(){
        let titleString = "";
        let imageUrl = "";
        if(this.state.merchantInfo){
            if(this.state.merchantInfo.bgUrls && this.state.merchantInfo.bgUrls.length>0){
                imageUrl = util.resizeImg(this.state.merchantInfo.bgUrls[0],500,400,"fill");
            }
            titleString = Username.merchantName(this.state.merchantInfo)+"诚邀您的加入！"
        }
        return(
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]} onLayout={this._onLayout}>
                <TitleBar titleView={"客户信息"} leftView={this.getBackView()}></TitleBar>
                <MultiView status={this.state.status} renderContentView={this.renderView} />

                {
                    this.state.shareShow && this.state.merchantInfo ?
                        <TouchableOpacity style = {[styles.absolute,{height:this.wHeight, width:constant.WINDOW.width, backgroundColor:"#40404070"}]}  mOpacity={1} onPress={()=>{this.setState({shareShow:false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <ShareInvitationStaff codeString={api.d.user ? api.d.user.merchantCode : null} titleString={titleString} onPress={()=>{this.setState({shareShow:false})}} imgUrl={imageUrl} role={2} type="merchant_clerk" id={api.d.user.merchantCode} userId={api.d.user.id}/>
                            </View>
                        </TouchableOpacity>: null
                }
            </View>
        );
    }
}
export default TeamUserMerchantDetail;

let TabUser = createMaterialTopTabNavigator(
    {
        TeamUserMerchantCuBuy: {
            screen: TeamUserMerchantCuBuy,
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

        TeamUserMerchantCuRelation: {
            screen: TeamUserMerchantCuRelation,
            navigationOptions : {
                tabBarLabel:  ({tintColor}) => {return (
                    <View style={{height:Display.w1(54)}}>
                        {
                            tintColor !="#ffffff" ?
                                <View style={[styles.center,styles.middle,{height:Display.w1(54)}]}>
                                    <TextView style={[styles.fontBlueTitle14]}>关联记录</TextView>
                                    <View style={[{marginTop:Display.w1(10),height:Display.w1(4),width:Display.w1(20),backgroundColor:tintColor,borderRadius:6}]}></View>
                                </View>:
                                <View style={[styles.center,styles.middle,{height:Display.w1(54)}]}>
                                    <TextView style={[styles.fontTitleLight14]}>关联记录</TextView>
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