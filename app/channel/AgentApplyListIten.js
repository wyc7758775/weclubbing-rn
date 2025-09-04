"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    ListView,
    TouchableOpacity,
    Image,
    DeviceEventEmitter,
    Platform,
    AlertIOS,
    Alert
} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import api from "../core/api";
import press from "../core/press";
import TextView from "../component/TextView";
import Display from "../core/Display";
import PropTypes
    from "prop-types";
import Toast
    from "react-native-root-toast";
//import AnalyticsUtil from "../AnalyticsUtil";
import util from "../core/util";
import ImageCache from "../component/ImageCache";

class AgentApplyListItem extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            bShowMore:false,
        };
    }

    static defaultProps = {
        data:null,
        onPress:null,
        state:null,
        merchantData:null,
    };

    props : {
        data:any,
        onPress:PropTypes.func,
        state:any,
        merchantData:any,
    };

    messagePage = (data) =>{
        if (this.props.state === 'Agent') {
            //操作埋点
            //AnalyticsUtil.eventCount('business_vip_agent_im');
        }else {
            //操作埋点
            //AnalyticsUtil.eventCount('business_svip_agent_im');
        }
        api.HuanXinImUserInfo(data.userId, this.HuanXinImUserInfoSuccess, this.HuanXinImUserInfoError);
    }

    HuanXinImUserInfoSuccess  = (status, resultCode, message, data) => {
        if (data) {
            this.openView('IMSingleChatPage', {data:data});
        }
    }

    HuanXinImUserInfoError  = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }



    btnAgentAll = () => {
        //操作埋点
        this.hideShowMore();
        let data = this.props.data;
        let content = "开启一键代理后供应商上架新货源时将由系统自动发起代理申请";
        let title = "开启一键代理";
        let btnText = "确定开启";
        if(data.agentAll){
            content = "取消一键代理后供应商上架新货源时系统不会自动发起代理申请";
            title = "取消一键代理";
            btnText = "确定取消";
        }
        if (Platform.OS === 'ios'){
            AlertIOS.alert(title, content, [
                {
                    text: '取消',
                    textColor:'#d1d1d1',
                },
                {
                    text: btnText,
                    textColor:global_mainColor.mainColor,
                    onPress:this.agentAll
                },
            ])
        }else{
            Alert.alert(title,content,
                [
                    {
                        text:"取消",
                        textColor:'#d1d1d1',
                    },
                    {
                        text:btnText,
                        textColor:global_mainColor.mainColor,
                        onPress:this.agentAll
                    },
                ]
            );
        }
    }

    agentAll = () =>{

        let data = this.props.data;
        if(data){
            let params = {};
            params.storeCode = data.storeCode;
            params.agentCode = api.d.user && api.d.user.merchantCode ? api.d.user.merchantCode:data.agentCode;
            if(data.agentAll){
                api.productAgentAllCancel(params,
                    (status, resultCode, message, data)=>{
                        Toast.show("取消一键代理，"+ message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                        DeviceEventEmitter.emit("GroupForAgency");

                    },(status, resultCode, message, data)=>{
                        Toast.show( message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    });
            }else{
                api.productAgentAllSave(params,
                    (status, resultCode, message, data)=>{
                        Toast.show( "开启一键代理，"+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                        DeviceEventEmitter.emit("GroupForAgency");

                    },(status, resultCode, message, data)=>{
                        Toast.show( message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    });
            }
        }

    }

    cancelAgent = () => {
        //操作埋点
        //AnalyticsUtil.eventCount('business_vip_agent_cancel');

        if (Platform.OS === 'ios'){
            AlertIOS.alert('提示', '是否取消该代理的所有权', [
                {
                    text: '取消',
                    textColor:'#d1d1d1',
                },
                {
                    text: '确认',
                    textColor:'#ff0000',
                    onPress:this.del
                },
            ])
        }else{
            Alert.alert('提示','是否取消该代理的所有权',
                [
                    {
                        text:"取消",
                        textColor:'#d1d1d1',
                    },
                    {
                        text:"确认",
                        textColor:'#ff0000',
                        onPress:this.del
                    },
                ]
            );
        }
    }

    exitAgent = () => {
        //操作埋点
        //AnalyticsUtil.eventCount('business_svip_agent_exit');
        this.hideShowMore();

        if (Platform.OS === 'ios'){
            AlertIOS.alert('提示', '是退出该品牌厂商的所有代理', [
                {
                    text: '取消',
                    textColor:'#d1d1d1',
                },
                {
                    text: '确认',
                    textColor:'#ff0000',
                    onPress:this.del
                },
            ])
        }else{
            Alert.alert('提示','是退出该品牌厂商的所有代理',
                [
                    {
                        text:"取消",
                        textColor:'#d1d1d1',
                    },
                    {
                        text:"确认",
                        textColor:'#ff0000',
                        onPress:this.del
                    },
                ]
            );
        }
    }

    del = () => {
        if (this.props.state === 'Agent') {
            if (this.props.data && api.d.user) {
                var params = {};
                params.agentCode = this.props.data.agentCode;
                if(this.props.merchantData && this.props.merchantData.code){
                    params.storeCode = this.props.merchantData.code;
                }else{
                    params.storeCode = api.d.user.merchantCode;
                }

                params.cancelAll = 1;
                api.productAgentRejectAll(params, this.productAgentCancelSuccess, this.productAgentCancelError);
            }
        }else {
            if (api.d.user && this.props.data.storeCode) {
                api.productAgentCancelAll({agentCode:api.d.user.merchantCode, storeCode:this.props.data.storeCode}, this.productAgentCancelSuccess, this.productAgentCancelError);
            }
        }

    }

    productAgentCancelSuccess = (status, resultCode, message, data) => {
        if (this.props.state === 'Agent'){
            Toast.show('取消代理权成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {
            Toast.show('退出代理权成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
        DeviceEventEmitter.emit("GroupForAgencyApply");
        DeviceEventEmitter.emit("GroupForAgency");
    }

    productAgentCancelError = (status, resultCode, message, data) => {
        if (this.props.state === 'Agent'){
            Toast.show('取消代理权失败' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {
            Toast.show('退出代理权失败' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    openDetails = () => {
        if (api.d.user && this.props.data) {
            if (this.props.state === 'Agent') {
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: 'GuideRealEstate',
                    options: {userId:api.d.user.id, code:this.props.data.agentCode, tagCode:this.props.data.agent.tagCode}
                });
                //util.touchRouterWechat(this.props.data.agentCode,'home', {userId:api.d.user.id, code:this.props.data.agentCode, tagCode:this.props.data.agent.tagCode});
            }else {
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: 'GuideRealEstate',
                    options: {userId:api.d.user.id, code:this.props.data.storeCode, tagCode:this.props.data.product.store.tagCode}
                });
                //util.touchRouterWechat(this.props.data.storeCode,'home',  {userId:api.d.user.id, code:this.props.data.storeCode, tagCode:this.props.data.product.store.tagCode});

            }
        }
    }

     btnAgentApply = () => {
        console.log(this.props.state)
        if (this.props.state == 'Agent'){
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantsChannelProxyRecord', options:{data:this.props.data}});
        } else {
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GroupApplicationForAgencyApply', options:{data:this.props.data}});
        }

    }
    hideShowMore = () => {
        this.setState({bShowMore:false});
    }

    render() {

        if (this.props.data == '' || this.props.data == undefined || this.props.data == null){
            return null;
        }

        let typedata = this.props.data;
        let data = this.props.state === 'Agent' && typedata.agent  != null ? typedata.agent : typedata.store;

        let rank = data ? "本地排名" + data.hotRankLocal: "本地排名";
        let rankTag = data ?"本地行业排名" + data.tagRankLocal:"本地行业排名";
        let hot = data ? util.numChangeAuto(data.hot):"";
        let dis = data && data.lng ? util.distance(data.lng,data.lat,api.d.lng,api.d.lat):"";
        let headimg = data && data.headimg ? api.toSource(data.headimg):"";
        let agentAll = typedata && typedata.agentAll ? 1:0;

        let companyName = '';
        if (data.name != null && data.name != undefined){
            companyName = data.name;
        }
        let tagName = '';
        if (data.tagName != null && data.tagName != undefined){
            tagName = data.tagName;
        }
        let addr = '';
        if (data.addr != null && data.addr != undefined){
            addr = data.addr;
        }

        var statusStr = "";
        // status:0(不是渠道商) status:1(通过) status:2(审核中) status:3(过期) status:4(被拒) status:-1(注销)
        if (data.status == 3) {
            var str = this.props.state === 'Agent' ? "代理商" : "品牌厂商";
            statusStr = str + "（已过期）";
        }else if (data.status == -1) {
            var str = this.props.state === 'Agent' ? "代理商" : "品牌厂商";
            statusStr = str + "（已注销）";
        }

        let tags = data && data.tagName ?  data.tagName :'';

        return(
            <TouchableOpacity onPress={press.onPress(this.openDetails)} activeOpacity={1}>
                <View style={[{width:Display.w1(347), backgroundColor:'#ffffff',marginTop:16,marginLeft:Display.w1(16),borderRadius:6}]}>
                    <View style={[styles.margin10]}>
                        <View style={[styles.line]}>
                            <ImageCache resizeMode={"cover"} quality={100} width={Display.w1(72)} height={Display.w1(72)} source ={headimg} borderRadius={4}></ImageCache>
                            <View style={[{marginLeft:Display.w1(8)}]}>
                                <View style={[styles.line,styles.middle,{width:Display.w1(330), flexWrap:'wrap'}]}>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle16, {width:statusStr ? Display.w1(160): Display.w1(200),marginRight:Display.w1(10)}]}>{companyName}</TextView>
                                    <TextView style={[{marginTop:6,marginRight:6,fontSize:10, color:'#f60b15'}]}>{statusStr}</TextView>
                                    {/*<Image style={{width:Display.w1(18), height:Display.w1(18),marginLeft:10, resizeMode:'stretch'}} source={require('../img/icon/rectangle.png')}/>*/}
                                    {/*<View style={styles.flex}></View>*/}
                                </View>
                                <View style={{flex:1}}></View>
                                <View style={[styles.line,styles.paddingBottom4]}>
                                    <View style={[styles.line,styles.middle]}>
                                        <Image style={{tintColor:"#a0a0a0",width:Display.w1(11),height:Display.w1(11)}} source={require("../img/fire.png")}></Image>
                                        <View style={{width:4}}></View>
                                        <TextView style={[styles.fontNomal12]}>{hot}</TextView>
                                    </View>
                                    <View style={{width:Display.w1(10)}}></View>
                                    <View style={[styles.line,styles.middle]}>
                                        <Image style={{tintColor:"#a0a0a0",width:Display.w1(11),height:Display.w1(11)}} source={require("../img/home/locationIcon.png")}></Image>
                                        <View style={{width:4}}></View>
                                        <TextView style={[styles.fontNomal12]}>{dis}</TextView>
                                    </View>
                                </View>
                                <View style={[styles.line,styles.middle,{flex:1,marginTop:Display.w1(4)}]}>
                                    <TextView style={[styles.fontNomal12]}>{rank}</TextView>
                                    <TextView style={[styles.fontNomal12,{marginLeft:5}]}>{rankTag}</TextView>
                                    {
                                        this.props.state === 'Agent' ? <TextView style={[styles.fontNomal12,{marginLeft:10}]}>订单量 {typedata.orderNum}</TextView> :
                                            <TextView style={[styles.fontNomal12,{marginLeft:10}]}>在售货源 {typedata.onshelfProductNum}</TextView>
                                    }
                                    <View style={{flex:1}}></View>
                                </View>
                            </View>
                        </View>
                        <View style={{marginTop:Display.w1(10), height:1, backgroundColor:"#eeeeee"}}/>
                        {
                            this.props.state === 'Agent' ?
                                <View style={[styles.line,{marginTop:16}]}>
                                    <View style={{width:Display.w1(30)}}></View>
                                    <View style={styles.flex}></View>
                                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:20,borderWidth:1,borderColor:'#a0a0a0',marginRight:Display.w1(20)}]}
                                                      onPress={press.onPress(this.messagePage,{userId:data.userId})}
                                    >
                                        <TextView style={[styles.fontTitle12,{color:'#a0a0a0'}]}>发信息</TextView>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:20,borderWidth:1,borderColor:'#a0a0a0',marginRight:Display.w1(20)}]}
                                                      onPress={this.btnAgentApply}
                                    >
                                        <TextView style={[styles.fontTitle12,{color:'#a0a0a0'}]}>代理记录</TextView>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:20,borderWidth:1,borderColor:'#a0a0a0'}]}
                                                      onPress={press.onPress(this.cancelAgent)}
                                    >
                                        <TextView style={[styles.fontTitle12,{color:'#a0a0a0'}]}>取消代理权</TextView>
                                    </TouchableOpacity>
                                </View>
                                :
                                <View style={[styles.line,styles.middle,{marginTop:16}]}>
                                    <View style={styles.flex}>
                                        <TextView style={{fontSize:12, color: agentAll ? global_mainColor.mainColor:'#808080'}}>{agentAll ? "一键代理":"常规代理"}</TextView>
                                    </View>
                                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:20,borderWidth:1,borderColor:'#a0a0a0',marginRight:Display.w1(20)}]}
                                                      onPress={press.onPress(this.messagePage,{userId:data.userId})}
                                    >
                                        <TextView style={[styles.fontTitle12,{color:'#a0a0a0'}]}>发消息</TextView>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:20,borderWidth:1,borderColor:'#a0a0a0',marginRight:Display.w1(20)}]}
                                                      onPress={this.btnAgentApply}
                                    >
                                        <TextView style={[styles.fontTitle12,{color:'#a0a0a0'}]}>代理记录</TextView>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(40),height:Display.w1(30)}]}
                                                      onPress={()=>{
                                                          this.setState({bShowMore:!this.state.bShowMore});
                                                          if(this.props.onPressShowMore){
                                                              this.props.onPressShowMore();
                                                          }
                                                      }}
                                    >
                                        <TextView style={[styles.fontDeep12]}>更多</TextView>
                                    </TouchableOpacity>
                                </View>
                        }

                        {
                            this.state.bShowMore && this.props.state != 'Agent' ?
                                <View style={[styles.absolute, {right:Display.w1(10), bottom:Display.w1(20), padding:5}]}>
                                    <View style={[{width:Display.w1(130), backgroundColor:'#fff', borderRadius:8, borderColor: "#eeeeee",
                                        shadowColor: "rgba(128, 128, 128, 0.5)",
                                        shadowOffset: { width: 2, height: 2},
                                        shadowOpacity: 1,
                                        shadowRadius: 3,
                                        elevation: 2,
                                    }]}>
                                        <TouchableOpacity style={[styles.centerView, {height:Display.w1(40)}]}
                                                          onPress={this.btnAgentAll}
                                        >
                                            <TextView style={{fontSize:14, color:agentAll ? '#37424D':global_mainColor.mainColor}}>{agentAll ? "取消一键代理":"开启一键代理"}</TextView>
                                        </TouchableOpacity>
                                        <View style={{height:1, backgroundColor:'#eeeeee', marginLeft:Display.w1(12), marginRight:Display.w1(12)}}/>
                                        <TouchableOpacity style={[styles.centerView, {height:Display.w1(40)}]}
                                                          onPress={press.onPress(this.exitAgent)}
                                        >
                                            <TextView style={{fontSize:14, color:'#37424D'}}>退出代理</TextView>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                                :null
                        }

                    </View>
                    <View style={[styles.absolute,{top:0,right:6}]}>
                        {
                            tags && tags.length > 0 && tags.length< 5 ?
                                <View style={[styles.centerView,{backgroundColor:global_mainColor.mainColor,borderBottomRightRadius:6,borderBottomLeftRadius:6,width:Display.w1(56),height:Display.w1(17)}]}>
                                    <TextView style={[styles.fontWhite10]}>{tags}</TextView>
                                </View>:
                                <View style={[styles.centerView,{backgroundColor:global_mainColor.mainColor,borderBottomRightRadius:6,borderBottomLeftRadius:6,paddingLeft:6,paddingRight:6,height:Display.w1(17)}]}>
                                    <TextView style={[styles.fontWhite10]}>{tags}</TextView>
                                </View>
                        }
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

}

export default AgentApplyListItem;
