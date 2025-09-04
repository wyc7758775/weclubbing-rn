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
    View,
    Image, FlatList, TouchableOpacity, TouchableHighlight, CameraRoll, Platform,
} from 'react-native';
import api from "./core/api"
import styles from "./core/styles";
import TextView from "./component/TextView";
import * as Display from "./core/Display";
import Username from "./Username";
import Swiper from "react-native-swiper";
import constant from "./core/constant";
import NavView from "./core/NavView";
import Divider from "./component/Divider";
var WeChat=require('react-native-wechat-lib');
import util from "./core/util";
import Toast from "react-native-root-toast";
import {captureRef} from 'react-native-view-shot';
import IndustryConstant from "./industry/IndustryConstant";
import MultiView from "./component/multiview";
import {getBatchId, getMerchantWxMinCode} from "./core/api/commonality"
import {MINI_PROGRAMMER_URL} from "./component/shareModule/assets/contants";
class SharePoster extends NavView
{
    constructor(props) {
        super(props);

        this.productData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.productData){
            this.productData = this.props.navigation.state.params.productData;
        }
        this.clerk_code = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.clerk_code){
            this.clerk_code = this.props.navigation.state.params.clerk_code;
        }
        this.state = {
            posterIndex:0,
            imgSelected:0,
            scale:0.8,
            loading:false,
            qrCode:"",
            status:'content',
        }
    }

    static defaultProps = {
        productData:null,
        qrCodeImg:null,
        posterStyle:[
            {
                user:{left:Display.w1(40),top:Display.w1(432)},
                userName:{color:"#323232"},
                priceView:{left:Display.w1(48),top:Display.w1(284)},
                price:{color:"#fe2130",fontSize:18,fontWeight:"500"},
                describe:{left:Display.w1(48),top:Display.w1(308),width:Display.w1(199),color:"#323232",fontSize:16,fontWeight:"500"},
                productImg:{left:Display.w1(49),top:Display.w1(57)},
                qrCode:{left:Display.w1(184),top:Display.w1(383)},
                bgImg:IndustryConstant.productPoster1
            }
            ],

    };

    props : {
        productData:any,
        posterStyle:any,
        qrCodeImg:any,
    };

    componentDidMount() {
        this.setState({loading:true});
        if(this.productData && this.productData.merchant && this.productData.merchant.code){
            let wxParams = {};
            wxParams.key = "merchantCode";
            wxParams.value = this.productData.merchant.code;
            wxParams.type = 'wxml';
            getMerchantWxMinCode(wxParams,(status, resultCode, message, data)=>{
                if(data && data.appId){
                    let id = data.appId;
                    this.getQrCode(id);
                }else{
                    this.getQrCode(IndustryConstant.wxMinAppIdZCRS);
                }
            },(status, resultCode, message, data)=>{
                this.getQrCode(IndustryConstant.wxMinAppIdZCRS);
            });
        }else{
            this.getQrCode(IndustryConstant.wxMinAppIdZCRS);
        }

    }

    getQrCode =(wxMinId)=>{
        let user = api.d.user;
        let minId = wxMinId;
        let code = this.clerk_code;
        if(!code){
            code = user && user.code ? user.code :null;
        }
        //防止不是独立小程序的时候出问题
        if(!minId){
            minId = IndustryConstant.wxMinAppIdZCRS;
        }

        //独立小程序
        let pagePath = MINI_PROGRAMMER_URL.shopProduct;
        if(minId != IndustryConstant.wxMinAppIdZCRS){
            pagePath = MINI_PROGRAMMER_URL.shopProduct;
        }

        if(this.productData && this.productData.storeCode && this.productData.code && this.productData.typeCode &&  user && code){
            this.setState({status:'loading'});
            let params = {};
            params.clerk_code = this.clerk_code;
            params.clerkCode = this.clerk_code;
            params.higherLevelCode = api.d.user.code;
            params.code = this.productData.code;
            params.activityType = this.productData.typeCode;
            params.batchShare = util.getBatchShare({userId:user.id});
            params.key = 'goodsDetail';

            getBatchId(params,(status, resultCode, message, data)=>{
                if(data){
                    console.warn(data);
                    api.wxmlQrcodeMapWithId(api.d.user.id,this.productData.storeCode,500,
                        'batchId='+data,pagePath,minId,this.qrCodeSuccess,this.qrCodeError)
                }
            },(status, resultCode, message, data)=>{
                api.wxmlQrcodeMapWithId(api.d.user.id,this.productData.storeCode,500,
                    code + '$' + this.productData.code,pagePath,minId,this.qrCodeSuccess,this.qrCodeError)
            })

        }else if(this.productData && this.productData.merchant && this.productData.merchant.code && this.productData.code && this.productData.typeCode &&  user && code) {
            this.setState({status:'loading'});
            let params = {};
            params.clerk_code = this.clerk_code;
            params.higherLevelCode = api.d.user.code;
            params.code = this.productData.code;
            params.activityType = this.productData.typeCode;
            params.batchShare = util.getBatchShare({userId:user.id});
            params.key = 'goodsDetail';

            getBatchId(params,(status, resultCode, message, data)=>{
                if(data){
                    api.wxmlQrcodeMapWithId(api.d.user.id, this.productData.merchant.code,500,
                        'batchId='+data,pagePath,minId,this.qrCodeSuccess,this.qrCodeError)
                }
            },(status, resultCode, message, data)=>{
                api.wxmlQrcodeMapWithId(api.d.user.id, this.productData.merchant.code,500,
                    code + '$' + this.productData.code,pagePath,minId,this.qrCodeSuccess,this.qrCodeError)
            })
        }
    }

    componentWillUnmount() {
    }

    eventAttend = () => {
        //要分活动拿优惠券
        if(this.props.data && this.props.data.code) {
            if(this.props.data.typeCode == "universalRebate"){
                api.rebateEvent_attend(this.props.data.code,null,null);
            }else if(this.props.data.typeCode == "original"){
                api.originalEvent_attend(this.props.data.code,null,null);
            }else if(this.props.data.typeCode == "inreward"){
                api.inRewardEvent_attend(this.props.data.code,null,null);
            }
        }

    }

    qrCodeSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({qrCode:data,status:'content'});
        }
    }
    qrCodeError =(status, resultCode, message, data)=>{
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
    }

    saveImage = () =>{
        util.testStoragePermissions(this.saveImageCheck);
    }
    saveImageCheck = () =>{
        try{
            captureRef(this.qrView,{
                format: "png",
                quality: 1,
                result: "tmpfile",
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    this.qrCodePath = uri;
                    console.warn(uri);
                    var promise = CameraRoll.saveToCameraRoll(uri);
                    promise.then(function(result) {
                        Toast.show('成功保存至相册', {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
                    }).catch(function(error) {
                        Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    });
                }
            ).catch(
                (error) => {
                    Toast.show('保存失败'+error, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            );
        }catch (e) {

        }

    }

    shareQRcoreToFriend =()=>{
        console.warn('shareQRcoreToFriend');
        captureRef(this.qrView,{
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
    shareQRcoreToPYQ=()=>{
        captureRef(this.qrView,{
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
        //参与活动
        this.eventAttend();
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
        //参与活动
        this.eventAttend();
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    flatTabsListItem=(data)=>{
        if (data) {
            var item = data.item;
            var source = item.url ? api.toSource(item.url):null;
            let index = data.index;
            if (item.selcted){
                return(
                    <TouchableOpacity style={[styles.middle,styles.center, {marginLeft:Display.w1(10),borderRadius:3,borderWidth:2,borderColor:global_mainColor.mainColor,width:Display.w1(41),height:Display.w1(41)}]} onPress={
                        ()=>{this.setState({imgSelected:index})}
                    }>
                        <Image source={source} style={{borderRadius:3,width:Display.w1(38),height:Display.w1(38)}}></Image>
                    </TouchableOpacity>
                )
            }else{
                return(
                    <TouchableOpacity style={[styles.middle,styles.center, {marginLeft:Display.w1(10),borderRadius:3,width:Display.w1(41), height:Display.w1(41)}]} onPress={
                        ()=>{this.setState({imgSelected:index})}
                    }>
                        <Image source={source} style={{borderRadius:3,width:Display.w1(38),height:Display.w1(38)}}></Image>
                    </TouchableOpacity>
                )

            }
        }
    }

    _onLayout=(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        var scale = height/Display.w1(630);
        if(scale>1){
            scale = 1;
        }
        this.setState({scale:scale})
    }

    onSwiperIndexChanged =(index)=>{
        this.setState({posterIndex:index});
    }

    renderContentView = () =>{
        if(this.productData && this.props.posterStyle && this.props.posterStyle[this.state.posterIndex]){

            var headImg = "";
            if(api.d.user && api.d.user.headimg){
                headImg = api.toSource(api.d.user.headimg);
            }
            var productImg = "";
            var fileUrls = null;
            if(this.productData.fileJson){
                try {
                    fileUrls = JSON.parse(this.productData.fileJson)
                }catch (e) {

                }
            }
            var imageList = [];
            if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0 && fileUrls.illustration[this.state.imgSelected]) {
                if(fileUrls.illustration[this.state.imgSelected]){
                    productImg = api.toSource(fileUrls.illustration[this.state.imgSelected]);
                }else{
                    productImg = api.toSource(fileUrls.illustration[0]);
                }

                for(var i = 0;i<fileUrls.illustration.length;i++){
                    var image = {};
                    let index = i;
                    image.url=fileUrls.illustration[i];
                    if(index == this.state.imgSelected){
                        image.selcted = true;
                    }else{
                        image.selcted = false;
                    }
                    imageList.push(image);
                }
            }


            var userName = Username.name(api.d.user);
            var price = "--";
            var priceMin = "";
            var priceMax = "";
            if(this.productData &&this.productData.onshelf && this.productData.onshelf && this.productData.onshelf.onshelfSkus.length>0){
                for(var i = 0;i<this.productData.onshelf.onshelfSkus.length;i++){
                    var sku = this.productData.onshelf.onshelfSkus[i];
                    if(i == 0){
                        priceMin = sku.price;
                        priceMax = sku.price;
                    }else{
                        if(priceMin>sku.price){
                            priceMin = sku.price;
                        }
                        if(priceMax<sku.price){
                            priceMax = sku.price;
                        }
                    }
                }
                priceMin = util.fen2yuan(priceMin,true);
                priceMax = util.fen2yuan(priceMax,true);
            }else if (this.productData && this.productData.minPriceYuan && this.productData.maxPriceYuan) {
                priceMin = this.productData.minPriceYuan;
                priceMax = this.productData.maxPriceYuan;
            }
            price = priceMin;
            if(priceMin != priceMax){
                price = priceMin +"-"+priceMax;
            }
            var describe = "这是商品描述";
            if(this.productData.title){
                describe = this.productData.title;
            }
            var qrCode = "";
            if(this.state.qrCode){
                qrCode = api.toSource(this.state.qrCode);
            }

            var adImgCache = [];
            var indicateView = [];
            for(var i = 0 ;i < this.props.posterStyle.length;i++){
                var psty = this.props.posterStyle[i];
                let index = i;
                if(psty){
                    adImgCache.push(
                        <View key={"poster"+index} style={{width:Display.w1(295),height:Display.w1(524)}}>
                            <Image source={psty.bgImg} style={[styles.absolute,{width:Display.w1(295),height:Display.w1(524)}]}></Image>
                            <View style={[styles.absolute,psty.user,styles.line]}>
                                <View style={{width:Display.w1(37),height:Display.w1(37)}}>
                                    <Image source={headImg} style={{width:Display.w1(37),height:Display.w1(37)}}></Image>
                                </View>
                                <View style={{marginLeft:Display.w1(6)}}>
                                    <View style={{flex:1}}></View>
                                    <TextView numberOfLines={1} style={[psty.userName,{width:Display.w1(90),fontWeight:"500",fontSize:12}]}>{userName}</TextView>
                                    <TextView style={[psty.userName,{fontSize:8,marginTop:Display.w1(4)}]}>分享了一个推荐商品</TextView>
                                </View>
                            </View>
                            <View style={[styles.absolute,psty.priceView,styles.line,]}>
                                <TextView style={[psty.price]}>¥{price}</TextView>
                                <View style={{marginLeft:Display.w1(6)}}>
                                    <View style={{flex:1}}></View>
                                    <TextView style={[styles.fontNomal10,{marginBottom:3}]}>特惠价</TextView>
                                </View>

                            </View>
                            <TextView numberOfLines={2} style={[styles.absolute,psty.describe]}>{describe}</TextView>
                            <Image source={productImg} style={[styles.absolute,psty.productImg,{width:Display.w1(197),height:Display.w1(197)}]}></Image>
                            <Image source={qrCode} style={[styles.absolute,psty.qrCode,{width:Display.w1(68),height:Display.w1(68)}]}></Image>
                        </View>
                    )

                    indicateView.push(
                        <View style={{marginRight:2,marginLeft:2}} key={"indicate"+index}>
                            <View style={{backgroundColor:this.state.posterIndex == index ? global_mainColor.mainColor:"#a0a0a0",width:Display.w1(16),height:Display.w1(2)}}></View>
                        </View>
                    )
                }
            }

            return(
                <View style={[styles.container,{backgroundColor:"#f6f6f6"}]}>
                    <View onLayout={this._onLayout} style={[styles.centerView,{flex:1,width:constant.WINDOW.width,marginTop:Display.w1(15)}]}>
                        <View ref={(ref) => { this.qrView = ref; }}  style={[{backgroundColor:"#ffffff",width:Display.w1(295),height:Display.w1(524),transform:([{scale: this.state.scale}])}]}>
                            <Swiper autoplay={false}
                                    showsPagination={false}
                                    onIndexChanged={this.onSwiperIndexChanged}
                                    loop={false}>
                                {
                                    adImgCache
                                }
                            </Swiper>
                        </View>
                    </View>
                    <View style={{backgroundColor:"#ffffff",borderRadius:6,marginLeft:Display.w1(16),marginRight:Display.w1(16),marginBottom:Display.w1(12)}}>
                        <View style={[styles.line,styles.centerView,{margin:8}]}>
                            <TextView style={[styles.fontDeep14]}>分享商品海报</TextView>
                        </View>
                        <View style={[styles.line,styles.middle,styles.center,{height:100}]}>
                            <TouchableOpacity onPress={this.shareQRcoreToFriend} activeOpacity={0.2} style={[styles.center,styles.middle,{flex:1}]}>
                                <View style={[styles.centerView]}>
                                    <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('./img/huanxinIM/share_wechat.png') } />
                                    <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                                </View>

                            </TouchableOpacity>

                            <TouchableOpacity  onPress={this.shareQRcoreToPYQ} activeOpacity={0.2}  style={[styles.center,styles.middle,{flex:1}]}>
                                <View style={[styles.centerView]}>
                                    <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('./img/huanxinIM/share_pengyouquan.png') } />
                                    <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                                </View>

                            </TouchableOpacity>

                            <TouchableOpacity onPress={this.saveImage} activeOpacity={0.2} style={[styles.center,styles.middle,{flex:1}]}>
                                <View style={[styles.centerView]}>
                                    <Image style={{resizeMode:'contain',width:Display.w1(32), height:Display.w1(32)}} source={ require('./img/huanxinIM/share_download.png') } />
                                    <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>保存到本地</TextView>
                                </View>
                            </TouchableOpacity>

                        </View>
                        <Divider height={8} backgroundColor={"#f6f6f6"}/>
                        <TouchableOpacity onPress={this.exitView}>
                            <View style={[styles.middle,styles.center,{height:Display.w1(48)}]}>
                                <TextView style={[styles.fontNomal16]}>取消</TextView>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>
            );
        }else{
            return <View></View>
        }
    }


    render(){
        return(
            <MultiView status={this.state.status}
                       renderContentView={this.renderContentView}
            />
        )
    }
}
export default SharePoster;
