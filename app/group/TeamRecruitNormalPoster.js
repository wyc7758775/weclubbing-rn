"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import { View, Image, TouchableOpacity, ScrollView, Dimensions, CameraRoll, Platform, Text, Alert, StyleSheet } from 'react-native';

import Swiper from 'react-native-swiper';
import QRCode from "react-native-qrcode-svg";
import { captureRef } from "react-native-view-shot";
import Toast from "react-native-root-toast";

import comStyles from "../core/styles";
import Display from "../core/Display";
import NavView from "../core/NavView";
import util from "../core/util";
import api from "../core/api";
import {getBatchId} from "../core/api/commonality";

import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

import IndustryConstant from "../industry/IndustryConstant";

// var WeChat = require('react-native-wechat-lib');
var WeChat = require('react-native-wechat-lib');

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

const PosterImgWidth = screenW;
const PosterImgHeight = screenW * 1.77;

export default class TeamRecruitNormalPoster extends NavView {

    constructor(props) {
        super(props);
        this.role = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.role) {
            this.role = this.props.navigation.state.params.role;
        }
        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode) {
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }

        this.state = {
            status: 'content', // 为了刷新界面用的字段
            // title:this.listData[this.curDynamicIndex].typeName,
            list: [],
            qrCode: "",
            showShare: false,
            scale: 1,
            isShowRolesStatus: props.navigation.state.params.isShowRolesStatus,
            QrDataStr0:'',
            QrDataStr1:'',
            merchantData:null,
            posterIndex:0,
            shareStatus:false,      //分享状态
        }

        this.refMap = {};
    }

    componentDidMount() {
        let QrDataStr0, QrDataStr1
        if (this.merchantCode) {
            api.merchantInfo(this.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
        if (api.d.user && api.d.user.code && this.merchantCode) {
            this.setState({status:'loading'});
            let params0 = {};
            params0.higherLevelCode = api.d.user.code;
            params0.merchantCode = this.merchantCode;
            params0.invite = true;
            params0.role = 0;
            let batchShare = util.getBatchShare({userId:api.d.user.id});
            params0.batchShare = batchShare;
            params0.key = 'applyPartner';
            getBatchId(params0,(status, resultCode, message, data)=>{
                if(data){
                    QrDataStr0 = IndustryConstant.minCode_clerkApply + "?batchId=" + data;
                }else{
                    QrDataStr0 = IndustryConstant.minCode_clerkApply + "?" + "user=" + api.d.user.code + "&id=" + this.merchantCode + "&invite=true" + "&role=" + 0 + "&batchShare="+batchShare;
                }
                this.setState({status:'content',QrDataStr0:QrDataStr0});

            },(status, resultCode, message, data)=>{
                this.setState({status:'content'});
                //QrDataStr0 = IndustryConstant.minCode_clerkApply + "?" + "user=" + api.d.user.code + "&id=" + this.merchantCode + "&invite=true" + "&role=" + 0 + "&batchShare="+batchShare;
                //this.setState({status:'content',QrDataStr0:QrDataStr0});
            });


            let params1 = {};
            params1.higherLevelCode = api.d.user.code;
            params1.merchantCode = this.merchantCode;
            params1.invite = true;
            params1.role = 1;
            // params1.user = api.d.user.code;
            // params1.id = this.merchantCode;
            // params1.role = 1;
            params1.batchShare = util.getBatchShare({userId:api.d.user.id});
            params1.key = 'applyPartner';
            getBatchId(params1,(status, resultCode, message, data)=>{
                if(data){
                    QrDataStr1 = IndustryConstant.minCode_clerkApply + "?batchId=" + data;
                }else{
                    QrDataStr1 = IndustryConstant.minCode_clerkApply + "?" + "user=" + api.d.user.code + "&id=" + this.merchantCode + "&invite=true" + "&role=" + 1 + "&batchShare="+batchShare;
                }
                this.setState({status:'content',QrDataStr1:QrDataStr1});

            },(status, resultCode, message, data)=>{
                this.setState({status:'content'});
                //QrDataStr1 = IndustryConstant.minCode_clerkApply + "?" + "user=" + api.d.user.code + "&id=" + this.merchantCode + "&invite=true" + "&role=" + 1 + "&batchShare="+batchShare;
                //this.setState({status:'content',QrDataStr1:QrDataStr1});
            });
        }
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantData:data});
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    saveImage = () =>{
        util.testStoragePermissions(this.saveImageCheck);
    }

    saveImageCheck = (e) => {
        this.setState({ showShare: false });
        let qrView = this.refMap[this.state.posterIndex];
        if (qrView) {
            captureRef(qrView, {
                format: "jpg",
                quality: 0.8,
                result: "tmpfile",
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    this.qrCodePath = uri;
                    var promise = CameraRoll.saveToCameraRoll(uri);
                    promise.then(function (result) {
                        Toast.show('成功保存至相册', { duration: Toast.durations.LONG, position: Toast.positions.BOTTOM });
                    }).catch(function (error) {
                        Toast.show('保存失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    });
                }
            ).catch(
                (error) => {
                    Toast.show('保存失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                }
            );
        }

    }

    shareQRcoreToFriend = (e) => {
        this.setState({ showShare: false });
        let qrView = this.refMap[this.state.posterIndex];
        if (qrView) {
            captureRef(qrView, {
                format: "jpg",
                quality: 0.8,
                result: "tmpfile",
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    this.qrCodePath = uri;
                    if (Platform.OS === 'ios' && !uri.startsWith("file://")) {
                        this.qrCodePath = "file://" + uri;
                    }
                    this.shareToFriend();
                }
            ).catch(
                (error) => {
                    Toast.show('分享失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                }
            );
        }

    }
    shareQRcoreToPYQ = (e) => {
        this.setState({ showShare: false })
        let qrView = this.refMap[this.state.posterIndex];
        if (qrView) {
            captureRef(qrView, {
                format: "jpg",
                quality: 0.8,
                result: "tmpfile",
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    console.log('要发生的图片地址', uri)
                    this.qrCodePath = uri;
                    if (Platform.OS === 'ios' && !uri.startsWith("file://")) {
                        this.qrCodePath = "file://" + uri;
                    }
                    this.shareToPYQ();
                }
            ).catch(
                (error) => {
                    Toast.show('分享失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                }
            );
        }

    }

    shareToFriend = () => {
        //应用注册
        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled) => {
                if (isInstalled) {
                    WeChat.shareToSession({
                        type: "imageUrl",
                        title: "",
                        description: "",
                        imageUrl: this.qrCodePath,
                    })
                        .catch((error) => {
                            console.log(error.message)
                        });
                } else {
                    if (Platform.OS === 'android') {
                        Toast.show("没有安装微信，请您安装微信后重试！", {
                            duration: Toast.durations.SHORT,
                            position: Toast.positions.CENTER
                        });
                    }
                }
            });
    }

    shareToPYQ = () => {
        //应用注册
        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled) => {
                if (isInstalled) {
                    WeChat.shareToTimeline({
                        type: "imageUrl",
                        title: "",
                        description: "",
                        imageUrl: this.qrCodePath,
                    })
                        .catch((error) => {
                            console.log(error.message)
                        });
                } else {
                    if (Platform.OS === 'android') {
                        Toast.show("没有安装微信，请您安装微信后重试！", {
                            duration: Toast.durations.SHORT,
                            position: Toast.positions.CENTER
                        });
                    }
                }
            });
    }

    qrCodeSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ qrCode: data });
        }
    }
    qrCodeError = (status, resultCode, message, data) => {
        Toast.show('获取二维码失败！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    onLayoutCopartnerView = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;

        let scale = 1
        if (!this.state.shareStatus) {
            scale = height / PosterImgHeight
            if (scale > 1) {
                scale = 1;
            }
            //保留距离底部最小间距
            if (scale * PosterImgHeight > height - Display.w1(9)) {
                scale = (height - Display.w1(9)) / PosterImgHeight
            }
        }else {
            let margin =  Display.w1(16);
            scale = (height - margin * 2) / PosterImgHeight
        }
        if (scale > 1) {
            scale = 1;
        }
        this.setState({scale});
    }

    onSwiperIndexChanged =(index)=>{
        this.setState({posterIndex:index});
    }

    render(){
        return(
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        )
    }

    renderContentView = () => {
        var sourceSalesman1 = require("../img/merchant/group/salesmanPosterBlue.png");
        var sourceSalesman2 = require("../img/merchant/group/salesmanPosterPurple.png");
        var sourceManager1 = require("../img/merchant/group/managerPosterYellow.png");
        var sourceManager2 = require("../img/merchant/group/managerPosterPink.png");

        let QrDataStr0,QrDataStr1
        if (api.d.user && api.d.user.code && this.merchantCode) {
            QrDataStr0 = IndustryConstant.minCode_clerkApply + "?" + "user=" + api.d.user.code + "&id=" + this.merchantCode + "&invite=true" + "&role=" + 0
            QrDataStr1 = IndustryConstant.minCode_clerkApply + "?" + "user=" + api.d.user.code + "&id=" + this.merchantCode + "&invite=true" + "&role=" + 1
        }
        if(this.state.QrDataStr0){
            QrDataStr0 = this.state.QrDataStr0;
        }
        if(this.state.QrDataStr1){
            QrDataStr1 = this.state.QrDataStr1;
        }

        return (
            <View style={[comStyles.container,{height:screenH, backgroundColor: "#eeeeee"}]}>
                <TitleBar leftView={this.getBackView()} titleView={"邀请海报"}/>
                {
                    this.state.isShowRolesStatus === 3 ?   // 3: 两者都有 2: 只有事业 1：只有共享
                        <Swiper
                            loop={false}
                            showsButtons={true}
                            showsPagination={false}
                            index={0}
                            onIndexChanged={this.onSwiperIndexChanged}
                            nextButton={<Image style={{width:Display.w1(36), height:Display.w1(54)}} source={require('../img/poster_right.png')}/>}
                            prevButton={<Image style={{width:Display.w1(36), height:Display.w1(54)}} source={require('../img/poster_left.png')}/>}
                        >
                            {this.renderPosterView(QrDataStr1, sourceManager1, '#F9A62D', 0, '事业合伙人')}
                            {this.renderPosterView(QrDataStr1, sourceManager2, '#FF59A1', 1, '事业合伙人')}
                            {this.renderPosterView(QrDataStr0, sourceSalesman1, global_mainColor.mainColor, 2, '共享合伙人')}
                            {this.renderPosterView(QrDataStr0, sourceSalesman2, '#6030D1', 3, '共享合伙人')}
                        </Swiper>
                        :
                        this.state.isShowRolesStatus === 1 ?
                            <Swiper
                                loop={false}
								showsButtons={true}
                                showsPagination={false}
                                index={0}
                                onIndexChanged={this.onSwiperIndexChanged}
                                nextButton={<Image style={{width:Display.w1(36), height:Display.w1(54)}} source={require('../img/poster_right.png')}/>}
                                prevButton={<Image style={{width:Display.w1(36), height:Display.w1(54)}} source={require('../img/poster_left.png')}/>}
                            >
                                {this.renderPosterView(QrDataStr0, sourceSalesman1, global_mainColor.mainColor, 0, '共享合伙人')}
                                {this.renderPosterView(QrDataStr0, sourceSalesman2, '#6030D1', 1, '共享合伙人')}
                            </Swiper> :
                            <Swiper
                                loop={false}
								showsButtons={true}
                                showsPagination={false}
                                index={0}
                                onIndexChanged={this.onSwiperIndexChanged}
                                nextButton={<Image style={{width:Display.w1(36), height:Display.w1(54)}} source={require('../img/poster_right.png')}/>}
                                prevButton={<Image style={{width:Display.w1(36), height:Display.w1(54)}} source={require('../img/poster_left.png')}/>}
                            >
                                {this.renderPosterView(QrDataStr1, sourceManager1, '#F9A62D', 0, '事业合伙人')}
                                {this.renderPosterView(QrDataStr1, sourceManager2, '#FF59A1', 1, '事业合伙人')}
                            </Swiper>
                }
                {
                    this.optionView(this.state.posterIndex)
                }
            </View>
        )
    }

    renderTextView = (str) => {
        return (
            <View style={[comStyles.absolute, comStyles.centerView, {bottom:0, width:'100%', height:Display.w1(44)}]}>
                <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#808080'}}>长按识别二维码 成为{str}</TextView>
            </View>
        );
    }

    merchantInfoView = (qrData, tagViewColor) => {
        let headImg = null;
        let name = '';
        let tagView = null;
        if (this.state.merchantData) {
            headImg = <ImageCache source={util.getMerchantInfoHeadimg(this.state.merchantData)} borderRadius={8} width={Display.w1(64)} height={Display.w1(64)} quality={50}></ImageCache>;
            name = this.state.merchantData.name;
            tagView = <View style={{marginBottom:2}}>
                {/*<View style={[comStyles.absolute, {bottom:0, width:'100%', height:Display.w1(4), backgroundColor:tagViewColor + '20'}]}/>*/}
                <TextView style={{fontSize:util.displayFontSizeLock(12), color:tagViewColor}}>{this.state.merchantData.tagName}</TextView>
            </View>;
        }
        return (
            <View style={[comStyles.editLine, comStyles.absolute, {width:'100%', bottom: Display.w1(64), paddingHorizontal: Display.w1(24)}]}>
                {headImg}
                <View style={{marginLeft:Display.w1(8), justifyContent: 'space-between', height:Display.w1(64)}}>
                    <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#37424D', fontWeight:'500', width:Display.w1(160)}} numberOfLines={2}>{name}</TextView>
                    {tagView}
                </View>
                <View style={{flex:1}}/>
                <QRCode
                    value={qrData}
                    size={ Display.w1(76) }
                    color='#000000'
                    ecl='H'
                    backgroundColor='#ffffff' />
            </View>
        )
    }

    renderPosterView = (qrData, imageSource, tagViewColor, index, text) => {
        let margin = this.state.shareStatus ? Display.w1(16) : 0;

        let imgCenterHeight = PosterImgHeight / 2;  //图片中心点
        let imgScaleMarginTop = imgCenterHeight - this.state.scale * PosterImgHeight / 2; //图片缩放后距离顶部的距离
        let imageViewMarginTop = imgScaleMarginTop - margin;                    //图片缩放后需要上移的距离
        if (imageViewMarginTop <= 0) {
            imageViewMarginTop = 0;
        }

        return (
            <View style={[{ flex: 1, backgroundColor: "#f6f6f6"}]} onLayout={this.onLayoutCopartnerView}>
                <View style={{ width: PosterImgWidth , height: PosterImgHeight , marginTop:-imageViewMarginTop,
                          transform:([{scale: this.state.scale}])
                      }} ref={(ref) => { this.refMap[index] = ref; }}>
                    <Image source={imageSource}
                           style={{ resizeMode: "stretch", width: '100%', height: '100%', backgroundColor: 'rgba(240, 240, 240, 0.8)'}}/>
                    {this.merchantInfoView(qrData, tagViewColor)}
                    {this.renderTextView(text)}
                </View>
            </View>
        )
    }

    optionView = (role) => {
        if (!this.state.shareStatus) {
            return (
                <TouchableOpacity style={[styles.optionCardShare]} activeOpacity={activeOpacityValue} onPress={() => { this.setState({shareStatus:true}); }}>
                    <TextView style={styles.titleFontShare}>分享</TextView>
                </TouchableOpacity>
            )
        }

        const activeOpacityValue = 0.2
        return (
            <View style={[styles.optionCard]}>
                <View style={[comStyles.centerView, {width:'100%', height:Display.w1(36)}]}>
                    <TextView style={styles.titleFont}>分享</TextView>
                </View>
                <View style={[comStyles.line, comStyles.middle, styles.optionBox]}>
                    <TouchableOpacity onPress={() => { this.shareQRcoreToFriend(role) }} activeOpacity={activeOpacityValue} style={[comStyles.center, comStyles.middle, { flex: 1 }]}>
                        <View style={[comStyles.centerView]}>
                            <Image style={styles.iconImg} source={require('../img/wfriend.png')} />
                            <TextView style={styles.iconFont}>微信</TextView>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => { this.shareQRcoreToPYQ(role) }} activeOpacity={activeOpacityValue} style={[comStyles.center, comStyles.middle, { flex: 1 }]}>
                        <View style={[comStyles.centerView]} >
                            <Image style={styles.iconImg} source={require('../img/pengyouquan.png')} />
                            <TextView style={styles.iconFont}>朋友圈</TextView>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => { this.saveImage(role) }} activeOpacity={activeOpacityValue} style={[comStyles.center, comStyles.middle, { flex: 1 }]}>
                        <View style={[comStyles.centerView]} >
                            <Image style={styles.iconImg} source={require('../img/icon_up.png')} />
                            <TextView style={styles.iconFont}>下载</TextView>
                        </View>
                    </TouchableOpacity>

                </View>
                <View style={{height:Display.w1(8), backgroundColor:"#f6f6f6"}}/>
                <TouchableOpacity onPress={() => {
                    this.exitView()
                }} underlayColor={'#c7c7c7'}>
                    <View style={[comStyles.centerView, styles.cancelBox]}>
                        <TextView style={[comStyles.fontNomal16]}>
                            取消
                        </TextView>
                    </View>
                </TouchableOpacity>
            </View>
        )
    }

}

const styles = StyleSheet.create({
    titleFontShare: {
        fontSize:util.displayFontSizeLock(16), color:global_mainColor.mainColor
    },
    titleFont: {
        fontSize:util.displayFontSizeLock(14), color:global_mainColor.mainColor
    },
    iconImg: {
        width: Display.w1(32), height: Display.w1(32)
    },
    iconFont: {
        fontSize: util.displayFontSizeLock(12), color: '#808080', marginTop: Display.w1(8)
    },
    cancelBox: {
        height: Display.w1(48), backgroundColor: "#ffffff"
    },
    optionBox: {
        width: '100%', flex:1, backgroundColor: "#ffffff",

    },
    optionCard: {
        width: '100%', height: Display.w1(188),
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        overflow: 'hidden',
        backgroundColor: "#ffffff",
    },
    optionCardShare: {
        width: '100%', height: Display.w1(48),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "#ffffff",
    },
    qrBox: {
        backgroundColor: "#ffffff", width: Display.w1(95), height: Display.w1(95)
    },
    qrFont: {
        fontSize: util.displayFontSizeLock(12), color: "#fefefe"
    },
    positionAbsolution: {
        // position: 'absolute'
    },
})
