'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, TouchableOpacity, Dimensions, DeviceEventEmitter, PixelRatio, RefreshControl} from 'react-native';

import Toast from "react-native-root-toast";
import QRCode from 'react-native-qrcode-svg';

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import ScrollView from "../component/scrollview/index";
import press from "../core/press";
import Display from "../core/Display";
import TextInput from "../component/textinput/index";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import ArrowLeft from "../component/ArrowLeft";
import MultiView from "../component/multiview/index";
import ActionAdd from "../component/ActionAdd";
import constant from "../core/constant";
import MerchantClerkOccasionDetail from "./MerchantClerkOccasionDetail";
import IndustryConstant from "../industry/IndustryConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//场合二维码
class MerchantClerkOccasionQrcode extends NavView {

    constructor(props) {
        super(props);

        this.id = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.id){
            this.id = this.props.navigation.state.params.id;
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        this.goBackView = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.goBackView){
            this.goBackView = this.props.navigation.state.params.goBackView;
        }

        var personNum = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.personNum){
            personNum = this.props.navigation.state.params.personNum;
        }

        var occasionName = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.occasionName){
            occasionName = this.props.navigation.state.params.occasionName;
        }

        this.state = {
            status:'content',
            isRefreshing:false,
            occasion:null,
            groupName:occasionName,
            personNum:personNum,
            clerk:{
                merchantCode:"temporary", //临时名片
                name:'',
                merchantName:null,
                merchantAddr:null,
                position:null,
                phone:'',
                company:null,
                addr:null,
                headimg:null,
                image:null,
            },
        };

        this.reloadListAllCount = 0;
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }
    }

    inviteQrcodeSuccess = (status, resultCode, message, data) => {
        this.setState({
            image:data,
        });
    };

    inviteQrcodeError = (status, resultCode, message, data) => {
    };

    load = () => {
        if (this.id !== null && this.id !== undefined) {
            api.getOccasionInfo(this.id, this.loadSuccess, this.loadError);
            this.setState({status:'loading', isRefreshing:true});
            this.loadListALL();

            if(api.d.user){
                var user = api.d.user;
                var occationId = this.id;
                var size = 450;
                var scene = user.code + "$" + occationId;
                var page = 'pages/tabBar_user_center/business_card_manage/business_card_scene/join_scene/join_scene';
                this.setState({status:"loading"});
                var time = (new Date()).getTime();
                var uniId = occationId +"" + time;
                api.wxmlQrcodeMap(uniId,null,size,scene,page,this.inviteQrcodeSuccess,this.inviteQrcodeError);
            }
        }
    }

    loadListALL = () => {
        this.timer && clearTimeout(this.timer);
        if (this.id !== null && this.id !== undefined) {
            api.clerk_situation_page_list(api.d.user.id, this.id, 0, 10, api.d.lng, api.d.lat, "distance", null, null, this.loadClerkSuccess, this.loadClerkError);
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            if(data && data.situation){
                this.setState({occasion:data,clerk:data.situation.clerk, groupName:data.situation.groupName});
            }
            this.setState({personNum:data.count});
        }
        this.setState({status:'content', isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content', isRefreshing:false});
    };

    loadClerkSuccess = (status, resultCode, message, data) => {
        if(data){
            if (data.length > 0) {
                var headImgArrr = [];
                for (var i = 0; i < data.length; i++) {
                    if (data[i].clerk) {
                        headImgArrr.push(data[i].clerk.headimg)
                    }
                }

                if (this.id !== null && this.id !== undefined) {
                    if (!api.d.OccasionListUserDataMap) {
                        api.d.OccasionListUserDataMap = {};
                    }
                    api.d.OccasionListUserDataMap[this.id] = headImgArrr;
                    api.save('OccasionListUserDataMap', api.d.OccasionListUserDataMap);
                    DeviceEventEmitter.emit("OccasionListHeadReLoad");
                }
            }
        }
    };

    loadClerkError = (status, resultCode, message, data) => {
        if (this.reloadListAllCount <= 2) {
            this.reloadListAllCount++;
            this.timer && clearTimeout(this.timer);
            this.timer = setTimeout(() => {this.loadListALL();}, 1000);
        }
    };

    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.load();
    }

    openOccasion = () =>{
        if(this.id != null && this.id != undefined){
            if(this.goBackView){
                this.exitView();
            }else{
                this.changeView("MerchantClerkOccasionDetail",{groupId:this.id});
            }
        }
    }



    renderContentView = () => {
        var clerk = this.state.clerk;
        var isTempClerk = clerk && clerk.merchantCode !== "temporary" ? false : true;

        var value = IndustryConstant.minCode_sceneJoin+"?"+"user="+api.d.user.code+"&id="+this.id;

        var source = require("../img/logo.png");
        if(clerk){
            source = api.toSource(clerk.headimg);
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()}  rightView={this.getPressView("前往场合",this.openOccasion)} titleView={'邀请他人加入场合'}/>
                <ScrollView style={styles.container}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                >
                    <View style={{backgroundColor:'#fff', borderRadius:6, margin:Display.w1(15),
                        paddingLeft:Display.w1(15), paddingRight:Display.w1(15), paddingTop:Display.w1(15),
                        shadowColor: "rgba(0, 0, 0, 0.16)",
                        shadowOffset: {
                            width: 0,
                            height: 2
                        },
                        shadowRadius: 6,
                        shadowOpacity: 1,
                        elevation:5,
                    }}>
                        {
                            clerk ?
                                <View style={[styles.line]}>
                                    {
                                        clerk.headimg ?
                                            <Image style={{width:Display.w1(60), height:Display.w1(60), borderRadius:Display.w1(30)}} source={api.toSource(clerk.headimg)}/>
                                            :
                                            <View style={{width:Display.w1(60), height:Display.w1(60), borderRadius:Display.w1(30), backgroundColor:"#a0a0a0"}}/>
                                    }
                                    <View style={{marginLeft:Display.w1(15), flex:1}}>
                                        <View style={[styles.line, styles.middle]}>
                                            <TextView style={{width:Display.w1(150), fontSize:18, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={1}>{clerk.name}</TextView>
                                            <View style={styles.flex}/>
                                            <TextView style={{fontSize:14, color:'#323232'}}>{this.state.clerk.phone}</TextView>
                                        </View>
                                        <TextView style={{width:Display.w1(230), marginTop:Display.w1(5), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{clerk.position}</TextView>
                                        <TextView style={{width:Display.w1(230), marginTop:Display.w1(5), fontSize:12, color:'#a0a0a0'}} ellipsizeMode={"tail"} numberOfLines={1}>{isTempClerk ? clerk.company : clerk.merchantName}</TextView>
                                    </View>
                                </View>
                                :
                                null
                        }
                        <View style={{width:Display.w1(44), height:1, backgroundColor:'#eeeeee', marginTop:Display.w1(10)}}/>
                        <TextView style={{fontSize:14, color:'#a0a0a0', marginTop:Display.w1(10)}}>邀请你加入</TextView>
                        <TextView style={{fontSize:18, color:'#323232', width:Display.w1(306), marginTop:Display.w1(15)}}>{this.state.groupName}</TextView>
                        <TextView style={{fontSize:14, color:'#a0a0a0', marginTop:Display.w1(15)}}>{'场合人数: '+this.state.personNum}</TextView>
                        <View style={[styles.centerView, styles.flex, {marginTop:Display.w1(30), marginBottom:Display.w1(60)}]}>
                            {/*<View ref={(ref) => { this.qrView = ref; }} style={[styles.center, styles.middle,{backgroundColor:'#ffffff',borderRadius:8,}]}>*/}
                                {/*<Image style={{width:constant.WINDOW.width*0.6,height:constant.WINDOW.width*0.6}} source={api.toSource(this.state.image)}></Image>*/}
                                {/*<View style={[styles.middle,styles.center,styles.padding10]}>*/}
                                    {/*<TextView style={[styles.fontTitle16]}>微信扫一扫二维码进入场合</TextView>*/}
                                {/*</View>*/}
                            {/*</View>*/}
                            <View  ref={(ref) => { this.qrView = ref; }}  style={[styles.centerView, {marginTop:Display.w1(15),borderRadius:4}]}>
                                <QRCode
                                    // value={this.id ? JSON.stringify({type:'occasion', code:this.id}):"00"}
                                    value={value}
                                    size={Display.w1(225)}
                                    color="#000000"
                                    ecl='H'
                                    backgroundColor="#ffffff"
                                >
                                </QRCode>
                                <Image style={[styles.absolute,{top:Display.w1(90),width:Display.w1(46), height:Display.w1(46),borderRadius:Display.w1(23)}]} source={source} />
                                <View style={[styles.middle,styles.center,styles.padding10]}>
                                    <TextView style={[styles.fontTitle16]}>微信或{IndustryConstant.APP_NAME_STRING}App扫一扫加入场合</TextView>
                                </View>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

}

export default MerchantClerkOccasionQrcode;