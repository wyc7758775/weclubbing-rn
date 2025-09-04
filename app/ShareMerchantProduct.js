/**
 *
 Sample React Native App
 *

 https://github.com/facebook/react-native
 *
 @flow
 */

import React, {Component} from 'react';
import PropTypes from 'prop-types';

import {
    AppRegistry,
    StyleSheet,
    Text,
    View,
    TouchableHighlight,
    Image,
    NativeModules,
    TouchableOpacity, Platform, Linking, DeviceEventEmitter, Clipboard,
} from 'react-native';
import Toast from "react-native-root-toast";
import api from "./core/api"
import press from "./core/press";
import styles from "./core/styles";
import TextView from "./component/TextView";
import * as Display from "./core/Display";
import * as util from "./core/util";
import ImageCache from "./component/ImageCache";
import Divider from "./component/Divider";
import constant from "./core/constant";
import {captureRef} from "react-native-view-shot";
import MerchantProductTimer from "./MerchantProductTimer";
import SharePoster from "./SharePoster";
import IndustryConstant from "./industry/IndustryConstant";

var WeChat = require('react-native-wechat-lib')
//import fs from 'react-native-fs';

export default class ShareMerchantProduct extends Component {
    constructor(props) {
        super(props)
        this.state = {
            title: "",
            description: "",
            webpageUrl: "",
            imageUrl: "",
            isImage: false,
            thumbImage: "",
            isStaff: 0
        }
        this.shareType = ""
        this.productImgUrl = null
        this.userCode = null  // 分享code -- 分享内部龙(inreward) 如果分享人是该店成员，userCode为自己的code，反之为被分享的userId 的userCode
        this.getUserCodeOnPress = null
    }

    static defaultProps = {
        id: null,
        userId: null, // 被分享的userId
        userCode: null, // 被分享人的userCode
        merchantCode: null,
        titleString: "",
        codeString: null,
        descriptionString: "",
        eventCode: null,
        activityType: null,
        imgUrl: "",
        productCode: null,
        onPress: null,
        onPressShareSuccess: null,
        data: null,
        onProcess: null,
        isStaff: -1,
        clerk: null,
        parentUserId: null,
        isMineClerk: true,
        isParent: false,
        isMerchant: false,
        shareProductType: 'product',
        layoutData: {}
    };

    props: {
        id: PropTypes.number,
        userId:PropTypes.number,
        codeString:PropTypes.string,
        productCode:PropTypes.number,
        merchantCode:PropTypes.number,
        titleString:PropTypes.strinSendMessageToWXg,
        descriptionString:PropTypes.string,
        imgUrl:PropTypes.string,
        activityType:PropTypes.string,
        eventCode:any,
        onPress:PropTypes.func,
        onPressShareSuccess:PropTypes.func,
        data:any,
        onProcess:PropTypes.func,
        isStaff:PropTypes.number,
        clerk:any,
        parentUserId:PropTypes.string,
        isMineClerk:PropTypes.bool,
        isParent:PropTypes.bool,
        isMerchant:PropTypes.bool,
        // wyc 2020/7/29
        shareProductType: PropTypes.string,
        layoutData: PropTypes.object
    }

    componentDidMount() {
        this.loadOK = false;
        WeChat.addListener(
            'SendMessageToWX.Resp',
            (response) => {
                if (parseInt(response.errCode) === 0) {

                    if (this.props.onPressShareSuccess) {
                        this.props.onPressShareSuccess();
                    }

                } else {

                }
                this.Cencel();
            }
        );
        this.getUserCodeOnPress = null
        this.getUserCode()
    }

    componentWillUnmount() {
        WeChat.removeAllListeners();
        this.timer && clearTimeout(this.timer);
        if (this.timer1) {
            clearTimeout(this.timer1);
        }
    }

    eventAttend = () => {
        // 要分活动拿优惠券
        if (this.props.data && this.props.data.code) {
            if (this.props.data.typeCode == "universalRebate") {
                api.rebateEvent_attend(this.props.data.code, null, null);
            } else if (this.props.data.typeCode == "original") {
                api.originalEvent_attend(this.props.data.code, null, null);
            } else if (this.props.data.typeCode == "inreward") {
                api.inRewardEvent_attend(this.props.data.code, null, null);
            }
        }
    }

    shareToFriend = () => {
        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    let weixinMiniProgramShareInfo={
                        type: 'miniProgram',
                        title: this.state.title,
                        hdImageData:this.state.thumbImage,
                        thumbImage: this.state.thumbImage,
                        description: this.state.description,
                        webpageUrl: this.state.webpageUrl,
                        userName:this.state.wxMinId,
                        path:this.state.webpageUrl,
                        miniprogramType:__DEV__ ? 2 : 0
                    }
                    console.log(weixinMiniProgramShareInfo)
                    WeChat.shareToSession(weixinMiniProgramShareInfo)
                        .catch((error)=>{
                            console.log(error.message)
                        });

                    if (this.props.onPressShareSuccess) {
                        // setTimeout(this.props.onPressShareSuccess,2000);
                        this.props.onPressShareSuccess();
                    }
                }else{
                    Toast.show("没有安装微信，请您安装微信后重试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }
            });
        this.Cencel();

    };

    shareToPYQ = () => {
        console.log(this.state.webpageUrl)
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    WeChat.shareToTimeline({
                        type:'news',
                        title:this.state.title,
                        description:this.state.description,
                        webpageUrl:this.state.webpageUrl,
                        thumbImage:this.state.thumbImage,
                    })
                        .catch((error)=>{
                            console.log(error.message)
                        });
                    if (this.props.onPressShareSuccess) {
                        //setTimeout(this.props.onPressShareSuccess,2000);
                        this.props.onPressShareSuccess();
                    }
                }else{
                    Toast.show("没有安装微信，请您安装微信后重试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }
            });

        this.Cencel();
    }

    shareUrlToFriend = () => {
        WeChat.registerApp(IndustryConstant.wxAppId,'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled)=>{
                if(isInstalled){
                    if(this.state.isImage) {
                        WeChat.shareToSession({
                            type:"imageUrl",
                            title:this.state.title,
                            description:this.state.description,
                            imageUrl:this.state.imageUrl,
                        })
                            .catch((error)=>{
                                console.log("ssssss:"+error.message)
                            });
                    }else{
                        WeChat.shareToSession({
                            type:"news",
                            title:this.state.title,
                            description:this.state.description,
                            webpageUrl:this.state.webpageUrl,
                            thumbImage:this.state.thumbImage,
                        })
                            .catch((error)=>{
                                console.log(error.message)
                            });
                    }
                }else{
                    Toast.show("没有安装微信，请您安装微信后重试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                }
            });

        this.Cencel();
    }


    // 短信
    shareMessege = () => {
        this.shareType = "PYQ"
        var params = {}
        params.type = 'merchantProduct'
        params.id = this.props.productCode
        params.userId = this.props.userId
        params.inviteCode = this.props.codeString
        api.getShareProductPyqUrl(params, this.messegeSuccess, this.UrlFail)
    }
    messegeSuccess = (status, resultCode, message, data) => {
        if (data) {
            api.aliyun_short_url_captcha(data, this.openMessege, this.UrlFail)
        }
    }

    openMessege = (status, resultCode, message, data) => {
        if (data) {
            if (Platform.OS === "ios") {
                Linking.canOpenURL("sms:" + "").then(supported => {
                    if (supported) {
                        if (this.props.onPressShareSuccess) {
                            // setTimeout(this.props.onPressShareSuccess,2000);
                            this.props.onPressShareSuccess();
                        }
                        if (this.props.titleString != "") {
                            return Linking.openURL("sms:" + "&body=" + this.props.titleString + "，查看产品活动详情可点击" + data);
                        } else {
                            return Linking.openURL("sms:" + "&body=" + this.props.titleString + "查看产品活动详情可点击" + data);
                        }

                    }
                }).catch((err) => {
                });
            } else {
                Linking.canOpenURL("sms:" + "").then(supported => {
                    if (supported) {
                        if (this.props.onPressShareSuccess) {
                            // setTimeout(this.props.onPressShareSuccess,2000);
                            this.props.onPressShareSuccess();
                        }
                        if (this.props.titleString != "") {
                            return Linking.openURL("sms:" + "?body=" + this.props.titleString + "，查看产品活动详情可点击" + data);
                        } else {
                            return Linking.openURL("sms:" + "?body=" + this.props.titleString + "查看产品活动详情可点击" + data);
                        }

                    }
                }).catch((err) => {
                });
            }
        }
    }

    filtterShareUrlInfo = (shareType) => {
        this.shareType = shareType
        const { imgUrl, productCode = null, activityType = null, sharePath = 'commodityShare', onProcess = nul } = this.props
        if (imgUrl.length === 0) {
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER})
            return
        }
        this.getUserCodeOnPress = () => {
            let params = {
                shareCtx: IndustryConstant.APP_NAME,
                sharePath : sharePath,
                higherLevelCode : api.d.user ? api.d.user.code : ""
            }
            if (sharePath === 'commodityShare') {
                params.eventCode = productCode

                params.activityType = activityType
                if (activityType == 'inreward') {
                    params.clerk_code = this.userCode
                }
                params.installApp = true
            } else  {
                params.productCode = productCode
            }
            if (constant.SERVER_NAME_H5 == "test") {

                let url = `http://h5.vicpalm.com/testprojectonline/${sharePath}`
                if (!productCode) return
                if (sharePath === 'commodityShare') {
                    url = url + "?" + "&eventCode=" + productCode
                    if (activityType) {
                        url = url + "&activityType=" + activityType
                    }
                } else if (sharePath === 'supplyDetails') {
                    url = url + "?" + "&productCode=" + productCode
                }

                if (this.userCode) {
                    url = url + "&higherLevelCode=" + this.userCode
                }

                if (shareType === 'Url') {
                    Clipboard.setString(url)
                    Toast.show('已复制分享链接', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER})
                }

                this.UrlSuccess(null, null, null, url)
                console.log(url)
            } else {
                if (shareType === 'Url') {
                    if (onProcess) {
                        onProcess("loading");
                    }
                    api.getShareProductPyqH5Url(params, (status, resultCode, message, data) => {
                        if (data) {
                            Clipboard.setString(data);
                            Toast.show('已复制分享链接', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                        }
                        if (onProcess) {
                            onProcess("content");
                        }
                        this.UrlSuccess(status, resultCode, message, data);
                    }, this.UrlFail)
                } else if (shareType === 'PYQ') {
                    api.getShareProductPyqH5Url(params, this.UrlSuccess, this.UrlFail)
                    if (this.props.onProcess) {
                        this.props.onProcess("loading")
                    }
                }
            }
        }

    }
    getShareUrlInfoPYQ = () => {
        this.shareType = 'PYQ'
        this.filtterShareUrlInfo('PYQ')
        this.getUserCode();
        // 参与活动
        this.eventAttend();
    }

    getShareUrl = () => {
        this.shareType = 'Url'
        const { imgUrl, productCode = null, activityType = null, sharePath = 'commodityShare', onProcess = nul } = this.props
        if (imgUrl.length === 0) {
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        this.filtterShareUrlInfo('Url')

        this.getUserCode();
        // 参与活动
        this.eventAttend();
    }

    getShareUrlInfoFriend = () => {
        this.shareType = "Friend";
        if (this.props.imgUrl.length === 0) {
            Toast.show("没有可分享内容", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        this.getUserCodeOnPress = () => {
            api.getEventWxShareParams(this.props.eventCode, this.props.activityType, this.UrlSuccess, this.UrlFail);
            if (this.props.onProcess) {
                this.props.onProcess("loading");
            }
        }

        this.getUserCode()
        //参与活动
        this.eventAttend()
    }
    UrlSuccess = (status, resultCode, message, data) => {
        console.log('分享路径:', data)
        if (this.props.activityType && this.props.activityType == 'inreward' && !this.userCode) {
            Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }

        let url = "";
        if (this.shareType === "Friend") {
            url = data.path + '&fromApp=true&wxAppId=' + IndustryConstant.wxAppId;
            if (this.props.activityType && this.props.activityType == 'inreward') {
                url += "&clerk_code=" + this.userCode;
            }
            // ⬇️ 手写 - 房地产户型
            if (this.props.layoutData && this.props.shareProductType === 'layout') {
                let id = this.props.layoutData.id
                let higherLevelCode = api.d.user ? api.d.user.code : ""
                url = `estatePackage/pages/houseLayout/houseLayout?id=${id}&higherLevelCode=${higherLevelCode}&wxAppId=${IndustryConstant.wxAppId}`
            }
            // ⬆️ 手写
        } else if (this.shareType === 'PYQ' || this.shareType === 'Url') {
            url = data;
            // ⬇️ 手写 - 房地产户型
            if (this.props.layoutData && this.props.shareProductType === 'layout') {
                let id = this.props.layoutData.id
                let higherLevelCode = api.d.user ? api.d.user.code : ""
                url = `http://h5.vicpalm.com/testprojectonline/estateType?&id=${id}&higherLevelCode=${higherLevelCode}`
            }
            // ⬆️ 手写
        }

        var image = this.props.imgUrl;

        if (this.shareType === "PYQ" || this.shareType === 'Url') {
            image = util.resizeImg(this.props.imgUrl, 150, 150, "fill");
        } else {
            if (this.merchantImgUrl == null) {
                image = util.resizeImg(this.props.imgUrl, 500, 400, "fill");
            }
        }
        console.log('小程序实际路径', url)

        this.setState({
            title: this.props.titleString,
            description: this.props.descriptionString,
            thumbImage: this.productImgUrl ? this.productImgUrl : image,
            wxMinId: IndustryConstant.wxMinId,
            webpageUrl: url,
        }, () => {
            if (this.shareType === "Friend") {
                this.shareToFriend()
            } else if (this.shareType === "PYQ") {
                this.shareToPYQ()
            } else if (this.shareType === "Url") {
                this.shareUrlToFriend()
            }
            this.shareType = ""
        })
    }

    UrlFail = (status, resultCode, message, data) => {
        if (this.props.onProcess) {
            this.props.onProcess("content");
        }
        this.shareType = "";
        Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }

    Cencel = () => {
        if (this.props.onPress) {
            this.timer && clearTimeout(this.timer);
            this.timer = setTimeout(() => {
                this.props.onPress();
            }, 1);
        }
    }

    shareProductView = () => {
        if (this.loadOK) {
            if (this.clerkView) {
                captureRef(this.clerkView, {
                    format: "png",
                    quality: 0.8,
                    result: "tmpfile",
                    width: 200,
                    height: 160,
                    snapshotContentContainer: false,
                }).then(
                    (uri) => {
                        if (Platform.OS === 'ios') {
                            this.productImgUrl = 'file:///' + uri;
                        } else {
                            this.productImgUrl = uri
                        }
                        this.getShareUrlInfoFriend()

                    }
                ).catch(
                    (error) => {
                        this.getShareUrlInfoFriend()
                    }
                );
            } else {
                this.getShareUrlInfoFriend();
            }
        } else {
            this.getShareUrlInfoFriend();
        }
    }

    uploadFile = () => {
        if (this.productImgUrl) {
            api.uploadFile(this.productImgUrl, "user/share/product", this.uploadSuccess, () => {
                this.getShareUrlInfoFriend()
            })
        } else {
            this.getShareUrlInfoFriend();
        }
    }
    uploadSuccess = (status, resultCode, message, data) => {
        if (data && data.url) {
            this.productImgUrl = data.url;
        }
        this.getShareUrlInfoFriend();
    }

    // uploadError =(status, resultCode, message, data)=>{
    //     this.getShareUrlInfoFriend();
    // }

    loadFinish = () => {
        this.loadOK = true
    }

    render() {
        if (!this.props.data) return
        const {data, isMineClerk, isStaff = 0, originalEventProducts} = this.props
        const {typeCode = null, rebateEventProducts = null, inRewardEventProduct = null} = data
        let bonus = 0
        let discount = 0
        let isReward = false
        let isInReward = false
        switch (typeCode) {
            case 'universalRebate':
                isReward = true
                if (rebateEventProducts) {
                    for (let i = 0; i < rebateEventProducts.length; i++) {
                        let item = rebateEventProducts[i];
                        discount = item.discountPrice ? util.fen2yuan(item.discountPrice) : 0;
                        if (item.bonus) {
                            bonus = util.fen2yuan(item.bonus);
                        }
                        break
                    }
                }
                break
            case 'inreward':
                isInReward = true
                if (inRewardEventProduct) {
                    for (let i = 0; i < inRewardEventProduct.length; i++) {
                        let item = inRewardEventProduct[i]
                        if (isMineClerk) {
                            if (item.bonus) {
                                var bb = item.bonus
                                var mb = item.managerBonus
                                if (isStaff === 0) {
                                    bonus = util.fen2yuan(bb)
                                } else if (isStaff === 1) {
                                    if (bb && mb) {
                                        bonus = util.fen2yuan(bb) + " + " + util.fen2yuan(mb)
                                    } else {
                                        bonus = util.fen2yuan(bb)
                                    }
                                }
                            }
                        }
                        break
                    }
                }
                break
            case 'original':
                if (originalEventProducts) {
                    for (let i = 0; i < originalEventProducts.length; i++) {
                        let item = originalEventProducts[i]
                        discount = item.discountPrice ? util.fen2yuan(item.discountPrice) : 0
                        break
                    }
                }
                break
        }
        discount = parseInt(discount)

        // ios为了过审，不能包含佣金字样
        let event_hiddenStr = '分享成交赚佣'
        if (Platform.OS === "ios") {
            if (api.d.event_hidden == 1) {
                event_hiddenStr = '分享成交补贴'
            } else {
                event_hiddenStr = '分享成交赚佣'
            }
        } else {
            event_hiddenStr = '分享成交赚佣'
        }

        return (
            <TouchableOpacity activeOpacity={1}
                              style={{backgroundColor: "#fff", width: Display.w1(343), borderRadius: 12}}>
                {
                    data ?
                        <View style={[styles.absolute, styles.center, {bottom: -600, backgroundColor: '#ffffff'}]}>
                            {this.renderProduct()}
                        </View> : null
                }
                <View style={[styles.middle, styles.center, styles.line, {width: '100%', marginTop: Display.w1(8)}]}>
                    <TextView style={{fontSize: 14, color: '#37424D'}}>分享商品</TextView>
                </View>
                <View style={[styles.line, styles.middle, styles.center]}>
                    {
                        isReward && bonus ?
                            <View style={[styles.line, styles.middle, styles.center, {margin: Display.w1(5)}]}>
                                <TextView style={[styles.fontRed12]}>{event_hiddenStr}</TextView>
                                <TextView style={[styles.fontRed12]}>{bonus}</TextView>
                                <TextView style={[styles.fontRed12]}>元</TextView>
                            </View> : null

                    }

                    {
                        isInReward && bonus ?
                            <View style={[styles.line, styles.middle, styles.center, {margin: Display.w1(5)}]}>
                                <TextView style={[styles.fontRed12]}>分享成交提成</TextView>
                                <TextView style={[styles.fontRed12]}>{bonus}</TextView>
                                <TextView style={[styles.fontRed12]}>元</TextView>
                            </View> : null

                    }

                    {
                        discount != 0 ?
                            <View style={[styles.line, styles.middle, styles.center, {margin: Display.w1(5)}]}>
                                <TextView style={[styles.fontRed12]}>分享优惠</TextView>
                                <TextView style={[styles.fontRed12]}>{discount}</TextView>
                                <TextView style={[styles.fontRed12]}>元</TextView>
                            </View> : null

                    }
                </View>
                {/*四大分享按钮*/}
                {this.handleView()}
            </TouchableOpacity>
        )
    }

    // 1. 海报界面
    renderProduct = () => {
        if (!this.props.data) return
        const {data} = this.props
        const {merchant, product, fileJson, onshelf} = data
        let fileUrls = fileJson ? JSON.parse(fileJson) : null
        let fileImg = ""
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0]
        }

        // 价格区间
        let minprice = "0"
        let maxprice = "0"
        if (onshelf && onshelf.onshelfSkus && onshelf.onshelfSkus.length > 0) {
            for (let i = 0; i < onshelf.onshelfSkus.length; i++) {
                var sku = onshelf.onshelfSkus[i]
                if (i > 0 && sku.price < minprice) {
                    minprice = sku.price
                } else {
                    minprice = sku.price
                }

                if (i > 0 && sku.price > maxprice) {
                    maxprice = sku.price
                } else {
                    maxprice = sku.price
                }
            }
            minprice = util.fen2yuan(minprice)
            maxprice = util.fen2yuan(maxprice)
        }

        if(data && data.minPriceYuan){
            minprice = data.minPriceYuan;
        }

        if(data && data.maxPriceYuan){
            maxprice = data.maxPriceYuan;
        }

        let price = minprice
        if (minprice != maxprice && maxprice != "0") {
            price = minprice + "-" + maxprice
        }
        // ⬇️ 房地产 - 户型
        if (this.props.shareProductType === 'layout') {
            price = this.props.layoutData?  this.props.layoutData.price: 0
            fileImg = this.props.imgUrl
        }
        // ⬆️ 房地产 - 户型


        let typeCode = product ? product.typeCode : null
        let strProductType = ''
        let distance = null
        if (typeCode == 'virtual') {
            strProductType = '虚拟商品';
        } else if (typeCode == 'logistics') {
            if (data.addressType == 'user') {
                strProductType = '物流商品';
            } else if (data.addressType == 'merchant') {
                strProductType = '到店商品';
            }
        } else if (typeCode == 'service') {
            strProductType = '到店商品';
        }

        var endTime = (new Date()).getTime();
        if (this.props.data && this.props.data.endTime) {
            endTime = this.props.data.endTime;
        }
        return (
            <View ref={(ref) => {
                this.clerkView = ref;
            }} style={[{backgroundColor: "#ffffff", width: Display.w1(250), height: Display.w1(200)}]}>
                <View style={{height: Display.w1(26)}}>
                    <View style={[styles.line, styles.middle, {height: Display.w1(20)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <View>
                                <View style={{flex: 1}}></View>
                                <TextView style={{
                                    fontSize: 12,
                                    color: "#ff0011",
                                    marginBottom: 1,
                                    marginRight: Display.w1(6)
                                }}>¥</TextView>
                            </View>
                            <TextView style={{fontSize: 18, fontWeight: '500', color: "#ff0011"}}>{price}</TextView>
                        </View>
                        <View style={{marginLeft: Display.w1(10)}}>
                            <View style={{flex: 1}}></View>
                            <TextView style={[styles.fontDeep10, {marginBottom: 2}]}>{strProductType}</TextView>
                        </View>
                    </View>
                </View>
                <View style={[styles.absolute, styles.middle, styles.center, {bottom: 0}]}>
                    <ImageCache onFinish={this.loadFinish} quality={100} thumbnailRatio={1} width={Display.w1(250)}
                                height={Display.w1(174)} style={{borderRadius: 3, resizeMode: 'cover'}}
                                source={api.toSource(fileImg)}/>
                </View>
            </View>
        );
    }
    handleView = () => {
        if (!this.props.data) return
        // @shareType: 要分享的方式 0 海报 1.好友 2. 朋友圈 3. 链接
        const {onPressShareSuccess, data, shareType = [0, 1, 2, 3]} = this.props
        const IconStyle = {resizeMode: 'contain', width: Display.w1(28), height: Display.w1(28)}
        const ButtonArr = [
            {
                name: '海报',
                icon: <Image style={IconStyle}
                             source={require('./img/poster.png')}/>,
                handleFun: this.navPosters,
                params: {onPressShareSuccess: onPressShareSuccess, data: data}
            }, {
                name: '微信',
                icon: <Image style={IconStyle}
                             source={require('./img/merchant/wechat.png')}/>,
                handleFun: this.shareProductView,
            }, {
                name: '朋友圈',
                icon: <Image style={IconStyle}
                             source={require('./img/merchant/pengyouquan.png')}/>,
                handleFun: this.getShareUrlInfoPYQ,
            }, {
                name: '链接',
                icon: <Image style={IconStyle}
                             source={require('./img/merchant/share_link.png')}/>,
                handleFun: this.getShareUrl,
            }
        ]
        let handleButtonArr = []
        shareType.map((item) => {
            handleButtonArr.push(ButtonArr[item])
        })
        return (
            <View>
                <View style={[styles.line, styles.middle, styles.center, {height: 100, backgroundColor: '#ffffff'}]}>
                    {
                        handleButtonArr.map((item, index) => {
                            return <TouchableOpacity
                                key={index}
                                activeOpacity={0.2}
                                onPress={press.onPress(item.handleFun, item.params)}
                                style={[styles.center, styles.middle, {flex: 1}]}>
                                <View style={[styles.centerView]}>
                                    {item.icon}
                                    <TextView
                                        style={{fontSize: 12, color: '#323232', marginTop: 5}}>{item.name}</TextView>
                                </View>
                            </TouchableOpacity>
                        })
                    }
                </View>
                <View style={{height: Display.w1(10), backgroundColor: "#f6f6f6"}}/>
                <TouchableOpacity onPress={this.Cencel}>
                    <View style={[styles.middle, styles.center, {height: Display.w1(48)}]}>
                        <TextView style={[styles.fontNomal16]}>取消</TextView>
                    </View>
                </TouchableOpacity>
            </View>
        )
    }
    wechatParamsError = (status, resultCode, message, data) => {
        Toast.show("获取微信分享信息失败，请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }

    // data active
    getUserCode = () => {
        if (this.props.activityType && this.props.activityType == 'inreward') {
            // 是否是老板 (分享朋友圈同样)
            if (this.props.isStaff == 0 || this.props.isStaff == 1) {
                this.userCode = api.d.user ? api.d.user.code : "";
                if (this.getUserCodeOnPress) {
                    this.getUserCodeOnPress()
                }
            } else {
                console.warn(this.props.userId);
                api.personalInfo(this.props.userId,
                    (status, resultCode, message, data) => {
                        this.userCode = data.code;
                        if (this.getUserCodeOnPress) {
                            this.getUserCodeOnPress()
                        }
                    }, (status, resultCode, message, data) => {
                        Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER})
                    });
            }
        } else {
            if (this.shareType == "PYQ" || this.shareType == "Url") {
                this.userCode = api.d.user.code;
                if (this.getUserCodeOnPress) {
                    this.getUserCodeOnPress();
                }
            } else if (this.shareType == "Friend") {
                this.userCode = api.d.user.code;
                if (this.getUserCodeOnPress) {
                    this.getUserCodeOnPress()
                }
            }
        }
    }
    navPosters = ({onPressShareSuccess, data}) => {
        if (onPressShareSuccess) {
            onPressShareSuccess()
        }
        this.Cencel()
        DeviceEventEmitter.emit('NavView', {
            func: 'navigate',
            name: "SharePoster",
            options: {productData: data, clerk_code: this.userCode}
        });

    }
}
