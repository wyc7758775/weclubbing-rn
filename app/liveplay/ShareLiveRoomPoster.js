/**
 *
 Sample React Native App
 *

 https://github.com/facebook/react-native
 *
 @flow
 */

import React,{ Component} from 'react';
import {
    View, Dimensions, StyleSheet,
    Image, FlatList, TouchableOpacity, TouchableHighlight, CameraRoll, Platform, ImageBackground,
} from 'react-native';

import QRCode from "react-native-qrcode-svg";
import {captureRef} from 'react-native-view-shot';
import Toast from "react-native-root-toast";
import Swiper from 'react-native-swiper';

import api from "../core/api"
import comStyles from "../core/styles";
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
import * as Display from "../core/Display";
import constant from "../core/constant";
import NavView from "../core/NavView";
import util from "../core/util";

import IndustryConstant from "../industry/IndustryConstant";
import {getBatchId, getMerchantWxMinCode} from "../core/api/commonality";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

var WeChat=require('react-native-wechat-lib');

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

const PosterImgWidth = screenW;
const PosterImgHeight = screenW * 1.77;

class ShareLiveRoomPoster extends NavView
{
    constructor(props) {
        super(props);

        this.clerk_code = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.clerk_code){
            this.clerk_code = this.props.navigation.state.params.clerk_code;
        }
        this.merchantCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode){
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }
        this.channelCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.channelCode){
            this.channelCode = this.props.navigation.state.params.channelCode;
        }
        this.roomId = null
        if (this.props.navigation.state.params && this.props.navigation.state.params.roomId){
            this.roomId = this.props.navigation.state.params.roomId;
        }

        this.state = {
            scale: 1,
            status:'content',
            qrCodeString:'https://www.vicpalm.com/codeRules/live_life/d',
            merchantData:null,
            posterIndex:0,
            shareStatus:false,      //分享状态
            qrCode:'',
        }

        this.refMap = {};
        this.qrView = null;
    }

    componentDidMount() {
        this.setState({loading:true});
        let qrCodeString = ''

        if(this.merchantCode){
            this.setState({status:'loading'});
            let wxParams = {};
            wxParams.key = "merchantCode";
            wxParams.value = this.merchantCode;
            wxParams.type = 'wxml';
            getMerchantWxMinCode(wxParams,(status, resultCode, message, data)=>{
                if(data && data.appId){
                    //如果没有配置直播路径就算了
                    let sameSubjectPaths = JSON.parse(data.json);
                    if(sameSubjectPaths && sameSubjectPaths.live){
                        let id = data.appId;
                        let path = sameSubjectPaths.live;
                        this.getQrCode(id, path);
                    }else{
                        this.getQrCode(IndustryConstant.wxMinAppIdZCRS);
                    }
                }else{
                    this.getQrCode(IndustryConstant.wxMinAppIdZCRS);
                }
            },(status, resultCode, message, data)=>{
                this.getQrCode(IndustryConstant.wxMinAppIdZCRS);
            });
        }else{
            this.getQrCode(IndustryConstant.wxMinAppIdZCRS);
        }

        if (this.merchantCode) {
            api.merchantInfo(this.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
    }

    componentWillUnmount() {
    }

    getQrCode =(id, path)=>{
        if(api.d.user && api.d.user.code && this.merchantCode && this.channelCode && this.clerk_code){
            let params  = {};
            params.user = api.d.user.code;
            params.higherLevelCode = api.d.user.code;
            params.channelCode = this.channelCode;
            params.roomId = this.roomId;
            params.merchantCode = this.merchantCode;
            params.clerk_code = this.clerk_code;
            params.clerkCode = this.clerk_code;
            let batchShare = util.getBatchShare({userId:api.d.user.id});
            params.batchShare = batchShare;
            //添加一个路由key
            params.key = "liveRoom"

            getBatchId(params,(status, resultCode, message, data)=>{
                console.log('batId'+data);
                console.log('id:'+id);
                if(data){
                    //qrCodeString = "https://www.vicpalm.com/codeRules/live_life/d?batchId="+data;
                    api.wxmlQrcodeMapWithId(api.d.user.id,this.merchantCode,500,
                        'batchId='+data, path ? path : 'pages/transfer/index',id,this.qrCodeSuccess,this.qrCodeError)
                }else{
                    this.setState({status:'content'});
                }
            },(status, resultCode, message, data)=>{
                //qrCodeString = "https://www.vicpalm.com/codeRules/live_life/d?user="+api.d.user.code+"&channelCode="+this.channelCode+"&id="+this.merchantCode+"&clerk="+this.clerk_code + '&roomId=' + this.roomId + "&batchShare="+batchShare;
                this.setState({status:'content'});
            });
        }else{
            this.setState({status:'content'});
        }

    }

    qrCodeSuccess =(status, resultCode, message, data)=>{
        console.log(data);
        if(data){
            this.setState({qrCode:data,status:'content'});
        }
    }
    qrCodeError =(status, resultCode, message, data)=>{
        console.log(data);
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantData:data});
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    saveQrCodeImage = () =>{
        util.testStoragePermissions(this.saveImageCheck);
    }

    saveImageCheck = () =>{
        if (this.qrView) {
            captureRef(this.qrView,{
                format: "jpg",
                quality: 1,
                result: "tmpfile",
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    this.qrCodePath = uri;
                    var promise = CameraRoll.saveToCameraRoll(uri);
                    promise.then(function(result) {
                        Toast.show('成功保存至相册', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                    }).catch(function(error) {
                        Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    });
                }
            ).catch(
                (error) => {
                    Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            );
        }
    }

    saveImage = () =>{
        util.testStoragePermissions(this.saveImage1);
    }

    saveImage1 = () =>{
        let qrView = this.refMap[this.state.posterIndex];
        if(qrView) {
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
                        Toast.show('成功保存至相册', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                    }).catch(function (error) {
                        Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    });
                }
            ).catch(
                (error) => {
                    Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            );
        }
    }

    shareQRcoreToFriend =()=>{
        let qrView = this.refMap[this.state.posterIndex];
        if(qrView){
            captureRef(qrView,{
                format: "jpg",
                quality: 0.8,
                result: "tmpfile",
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    this.qrCodePath = uri;
                    if(Platform.OS === 'ios' && !uri.startsWith("file://")){
                        this.qrCodePath = "file://" + uri;
                    }
                    this.shareToFriend();
                }
            ).catch(
                (error) => {
                    Toast.show('分享失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            );
        }

    }

    shareQRcoreToPYQ=()=>{
        let qrView = this.refMap[this.state.posterIndex];
        if(qrView){
            captureRef(qrView,{
                format: "jpg",
                quality: 0.8,
                result: "tmpfile",
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    this.qrCodePath = uri;
                    if(Platform.OS === 'ios' && !uri.startsWith("file://")){
                        this.qrCodePath = "file://" + uri;
                    }
                    this.shareToPYQ();
                }
            ).catch(
                (error) => {
                    Toast.show('分享失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            );
        }

    }

    shareToFriend = () => {
        //应用注册
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    WeChat.shareToSession({
                        type:"imageUrl",
                        title:"",
                        description:"",
                        imageUrl:this.qrCodePath ,
                    })
                        .catch((error)=>{
                            console.log(error.message)
                        });
                }else{
                    if(Platform.OS === 'android') {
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
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    WeChat.shareToTimeline({
                        type:"imageUrl",
                        title:"",
                        description:"",
                        imageUrl: this.qrCodePath ,
                    })
                        .catch((error)=>{
                            console.log(error.message)
                        });
                }else{
                    if(Platform.OS === 'android') {
                        Toast.show("没有安装微信，请您安装微信后重试！", {
                            duration: Toast.durations.SHORT,
                            position: Toast.positions.CENTER
                        });
                    }
                }
            });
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

    qrCodeView = () => {
        return (
            <View style={[comStyles.absolute, {bottom: Display.w1(16), right:Display.w1(24)}]}>
                <View style={{backgroundColor:'#ffffff'}} ref={(ref) => { this.qrView = ref; }}>
                    {/*<QRCode*/}
                    {/*    value={this.state.qrCodeString}*/}
                    {/*    size={ Display.w1(76) }*/}
                    {/*    color='#000000'*/}
                    {/*    ecl='H'*/}
                    {/*    backgroundColor='#ffffff' />*/}
                    <Image style={{width:Display.w1(76),height:Display.w1(76)}} source={api.toSource(this.state.qrCode)}>
                    </Image>
                </View>
                <TextView style={{fontSize:util.displayFontSizeLock(12), color:'#808080', marginTop:Display.w1(4)}}>【扫码看直播】</TextView>
            </View>
        )
    }

    merchantInfoView = (tagViewColor) => {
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
            <View style={[comStyles.absolute, {width:'100%', bottom: Display.w1(38)}]}>
                <View style={[comStyles.editLine, {paddingHorizontal: Display.w1(24)}]}>
                    {headImg}
                    <View style={{marginLeft:Display.w1(8), justifyContent: 'space-between', height:Display.w1(64)}}>
                        <TextView style={{fontSize:util.displayFontSizeLock(14), color:'#37424D', fontWeight:'500', width:Display.w1(160)}} numberOfLines={2}>{util.filter365Name(name)}</TextView>
                        {tagView}
                    </View>
                </View>
            </View>
        )
    }

    renderPosterView = (imageSource, tagViewColor, index) => {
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
                    {this.merchantInfoView(tagViewColor)}
                    {this.qrCodeView()}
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
                            <TextView style={styles.iconFont}>保存海报</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => { this.saveQrCodeImage(role) }} activeOpacity={activeOpacityValue} style={[comStyles.center, comStyles.middle, { flex: 1 }]}>
                        <View style={[comStyles.centerView]} >
                            <Image style={styles.iconImg} source={require('../img/icon_up.png')} />
                            <TextView style={styles.iconFont}>保存二维码</TextView>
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

    renderContentView = () => {
        var sourcePoster1 = require("./image/live_poster_bg_blue.png");
        var sourcePoster2 = require("./image/live_poster_bg_purple.png");

        return (
            <View style={[comStyles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"邀请海报"}/>
                <Swiper
                    loop={false}
                    showsButtons={true}
                    showsPagination={false}
                    index={0}
                    onIndexChanged={this.onSwiperIndexChanged}
                    nextButton={<Image style={{width:Display.w1(36), height:Display.w1(54)}} source={require('../img/poster_right.png')}/>}
                    prevButton={<Image style={{width:Display.w1(36), height:Display.w1(54)}} source={require('../img/poster_left.png')}/>}
                >
                    {this.renderPosterView(sourcePoster1, global_mainColor.mainColor, 0)}
                    {this.renderPosterView(sourcePoster2, '#6030D1', 1)}
                </Swiper>
                {
                    this.optionView(this.state.posterIndex)
                }
            </View>
        )
    }

    render(){
        return(
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        )
    }
}
export default ShareLiveRoomPoster;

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
