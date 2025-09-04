/**
 *
 */
import React from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    Platform,
    DeviceEventEmitter,
    Linking,
    Clipboard,
    NativeModules, ImageBackground
} from "react-native";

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

import LivePlayEnterAminate from "../liveplay/LivePlayEnterAminate";
import IndustryConstant from "../industry/IndustryConstant";
import constant from "../core/constant";
import * as OpenNativeModule
    from "../OpenNativeModule";
import {getBatchId} from '../core/api/commonality/index'
import {MARCHANTURLS, MINIMERCHANT} from '../component/shareModule/assets/contants'

const WeChat = require('react-native-wechat-lib');
const MessageModules = NativeModules.CalendarManager;
import ShareModule from "../component/shareModule/index"


import { getStylesByMerchantType } from '../pages/mainClerk/assets/util'
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";
import imUtil
    from "../message/util/imUtil";

/**
 * 名片列表中-自己企业名片item
 */
let userId = api.d.user ? api.d.user.id : ''
let batchShare = util.getBatchShare({userId: userId})
this.batchShare = batchShare

class IMMerchantTopClerkView extends NavView<{}> {

    constructor(props) {
        super(props);
        this.state = {
            groupdata: [],
            image: null,
            name: null,
            user: null,
            imageArr: [],
            isNew: true,
            isShare: false,
        };
        this.groupInfoData = []
        this.clerkImgUrl = ""
        this.groudData = null
        this.isEnterprise = false
        this.content = "这是我的名片，请您惠存！"
        this.url = ""
        this.wxType = "PYQ"
        this.messageHistory = []
        this.merchantBg = null
        if (this.props.data && this.props.data.merchantBgUrls && this.props.data.merchantBgUrls.length > 0) {
            this.merchantBg = util.resizeImg(this.props.data.merchantBgUrls[0], 500, 400, 'fill')
        }
    }


    componentDidMount() {
        WeChat.addListener(
            'SendMessageToWX.Resp',
            (response) => {
                if (parseInt(response.errCode) === 0) {
                    // ('分享成功');
                    Toast.show('分享成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    api.clerk_update_share(this.props.data.id, null, null);
                } else {
                    Toast.show('分享失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
                this.onisShare();
                this.Cencel();
            }
        );
    }

    componentWillUnmount() {
        WeChat.removeAllListeners();
        this.timer && clearTimeout(this.timer);

    }


    static defaultProps = {
        data: null,
        index: null,
        onPress: null,
        width: null,
        imageArr: [],
        cardOnPress: null,
        moreTouch: null,
        staffCount: null,
        clerkApplyCount: 0,
        cardStatistics_hidden: 1,
        hashMap: null,
        onisShare: null,
    };

    props: {
        data: any,
        index: any,
        staffCount: any,
        width: any,
        imageArr: any,
        cardOnPress: PropTypes.func,
        onPress: PropTypes.func,
        moreTouch: PropTypes.func,
        clerkApplyCount: PropTypes.number,
        hashMap: any,
        onisShare: PropTypes.func,
        cardStatistics_hidden: PropTypes.number,
    };


    onisShare = () => {
        if (this.props.onisShare) {
            this.props.onisShare(this.props.data );
        }
    }

    more = () => {
        if (this.props.moreTouch) {
            this.props.moreTouch(this.props.data, this.clerkImgUrl);
        }
    }


    onPressDetails = () => {
        this.props.onPress(Object.assign({}, this.props.data, { isLoginUserCompany: true }));
        this.setState({isNew: false});
    }

    openQrcode = () => {
        DeviceEventEmitter.emit('NavView', {
            func: 'navigate',
            name: "MerchantClerkQrcode",
            options: {data: this.props.data}
        });
    }

    ClickEventJump = () => {
        if (api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) && api.d.user.merchantCode == this.props.data.merchantCode) {
            this.openView("IMMerchantClerksManager", {data: this.props.data, showHead: true});
        } else {
            this.openView("IMMerchantClerksManager", {data: this.props.data, showHead: false});
        }
    }

    enterpriseGroup = () => {
        if (api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) && api.d.user.merchantCode == this.props.data.merchantCode) {
            //util.businessCardGroup(0, this.props.data, this.props.imageArr, this.setSelectDoctor, this.messageHistory);
            imUtil.pushGroupCard(0, this.props.data);
        } else {
            //util.businessCardGroup(1, this.props.data, this.props.imageArr, this.setSelectDoctor, this.messageHistory);
            imUtil.pushGroupCard(1, this.props.data);
        }
        ;
    }

    setSelectDoctor = () => {
        this.getMessageHistory();
    }

    NotApproved = () => {
        Toast.show('您还未通过审核，无法进入', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    //短信分享
    shareMessege = () => {
        let userId = api.d.user ? api.d.user.id : ''
        let batchShare = util.getBatchShare({userId: userId})
        this.batchShare = batchShare
        var params = {
            batchShare: batchShare
        }
        params.shareCtx = IndustryConstant.APP_NAME;
        params.sharePath = "cardsIndex";
        params.cardId = this.props.data.id;
        params.higherLevelCode = api.d.user && api.d.user.code ? api.d.user.code : "";
        params.shearId = 0;
        params.installApp = true;
        params.clerkCode = this.props.data.userCode

        api.getShareProductPyqH5Url(params, this.messegeSuccess, this.UrlFail);
    }
    messegeSuccess = (status, resultCode, message, data) => {
        console.log('短信url', data)
        this.tempUrl = data
        api.aliyun_short_url_captcha(data, this.openMessege, this.UrlFail)
    }
    UrlFail = (status, resultCode, message, data) => {
        Toast.show("分享失败,请稍后再试！", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }


    openMessege = (status, resultCode, message, data) => {
        if (data) {
            if (Platform.OS === "ios") {
                Linking.canOpenURL("sms:" + "").then(supported => {
                    if (supported) {
                        if (this.content != "") {
                            return Linking.openURL("sms:" + "&body=" + this.content + "，查看名片详情可点击" + data);
                        } else {
                            return Linking.openURL("sms:" + "&body=" + this.content + "查看名片详情可点击" + data);
                        }

                    }
                }).catch((err) => {
                });
            } else {
                Linking.canOpenURL("sms:" + "").then(supported => {
                    if (supported) {
                        if (this.content != "") {
                            return Linking.openURL("sms:" + "?body=" + this.content + "，查看名片详情可点击" + data);
                        } else {
                            return Linking.openURL("sms:" + "?body=" + this.content + "查看名片详情可点击" + data);
                        }

                    }
                }).catch((err) => {
                });
            }
        }
    }
    //名片商城分享
    shareToFriend = () => {
        var title = '企业';
        if (this.props.data && this.props.data.merchantName) {
            title = this.props.data.merchantName;
        }
        var merchantBg = null;
        if (this.props.data && this.props.data.merchantBgUrls && this.props.data.merchantBgUrls.length > 0) {
            merchantBg = util.resizeImg(this.props.data.merchantBgUrls[0], 500, 400, 'fill');
        }

        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled) => {
                if (isInstalled) {
                    var weixinMiniProgramShareInfo = {
                        type: 'miniProgram',
                        title: title,
                        hdImageData: merchantBg,
                        thumbImage: merchantBg,
                        description: title,
                        webpageUrl: this.url,
                        userName: IndustryConstant.wxMinId,
                        path: this.url,
                        miniprogramType: __DEV__ ? 2 : 0
                    };
                    WeChat.shareToSession(weixinMiniProgramShareInfo)
                        .catch((error) => {
                            console.log(error.message)
                        });
                } else {
                    Toast.show("没有安装微信，请您安装微信后重试！", {
                        duration: Toast.durations.SHORT,
                        position: Toast.positions.CENTER
                    });
                }
            });
        this.Cencel();
    };

    //微信朋友圈分享
    getShareUrlInfoPYQ = () => {
        this.wxType = "PYQ"

        var params = {
            batchShare: batchShare
        }
        params.shareCtx = IndustryConstant.APP_NAME
        params.sharePath = "cardsIndex"
        params.cardId = this.props.data.id
        params.higherLevelCode = api.d.user && api.d.user.code ? api.d.user.code : ""
        params.shearId = 0
        params.installApp = true
        params.clerkCode = this.props.data.userCode

        api.getShareProductPyqH5Url(params, (status, resultCode, message, data) => {
            console.log(data)
            this.tempUrl = data
            getBatchId(params, this.UrlSuccess, this.UrlFail)
        }, this.UrlFail);
    }

    shareUrlToFriend = () => {
        var title = '企业';
        if (this.props.data && this.props.data.merchantName) {
            title = this.props.data.merchantName;
        }
        var merchantBg = null;
        if (this.props.data && this.props.data.merchantBgUrls && this.props.data.merchantBgUrls.length > 0) {
            merchantBg = util.resizeImg(this.props.data.merchantBgUrls[0], 150, 150, 'fill');
        }

        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled) => {
                if (isInstalled) {
                    WeChat.shareToSession({
                        type: "news",
                        title: title,
                        description: this.content,
                        thumbImage: merchantBg,
                        wxMinId: IndustryConstant.wxMinId,
                        webpageUrl: this.url,
                    })
                        .catch((error) => {
                            console.log("ssssss:" + error.message)
                        })
                } else {
                    Toast.show("没有安装微信，请您安装微信后重试！", {
                        duration: Toast.durations.SHORT,
                        position: Toast.positions.CENTER
                    })
                }
            })
        this.Cencel()
    }

    getShareUrl = () => {
        this.wxType = "Url";
        let userId = api.d.user ? api.d.user.id : ''
        let batchShare = util.getBatchShare({userId: userId})
        this.batchShare = batchShare
        var params = {
            batchShare: batchShare
        }
        params.shareCtx = IndustryConstant.APP_NAME;
        params.sharePath = "cardsIndex";
        params.cardId = this.props.data.id;
        params.higherLevelCode = api.d.user && api.d.user.code ? api.d.user.code : "";
        params.shearId = 0;
        params.installApp = true;
        params.clerkCode = this.props.data.userCode;
        api.getShareProductPyqH5Url(params, (status, resultCode, message, data) => {
            if (data) {
                Clipboard.setString(data);
                Toast.show('已复制分享链接', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                this.tempUrl = data
                getBatchId(params, this.UrlSuccess, this.UrlFail)
            }
        }, this.UrlFail);
    }

    //分享
    shareToPYQ = () => {
        var title = '企业';
        if (this.props.data && this.props.data.merchantName) {
            title = this.props.data.merchantName;
        }
        var merchantBg = null;
        if (this.props.data && this.props.data.merchantBgUrls && this.props.data.merchantBgUrls.length > 0) {
            merchantBg = util.resizeImg(this.props.data.merchantBgUrls[0], 150, 150, 'fill');
        }

        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
        WeChat.isWXAppInstalled()
            .then((isInstalled) => {
                if (isInstalled) {
                    WeChat.shareToTimeline({
                        type: "news",
                        title: title,
                        description: this.content,
                        thumbImage: merchantBg,
                        wxMinId: IndustryConstant.wxMinId,
                        webpageUrl: this.url,
                    })
                        .catch((error) => {
                            console.log("ssssss:" + error.message)
                        });

                } else {
                    Toast.show("没有安装微信，请您安装微信后重试！", {
                        duration: Toast.durations.SHORT,
                        position: Toast.positions.CENTER
                    });
                }
            });

        this.Cencel();
    }
    //名片商城分享
    getShareProductList = () => {
        batchShare
        let params = {
            higherLevelCode: api.d.user.code,
            clerk_code: this.props.data.userCode,
            workerId: this.props.data.id,
            merchantCode: this.props.data.merchantCode,
            type: 'clerk',
            appUrl: 'merchant',
            fromApp: true,
            wxAppId: IndustryConstant.wxAppId,
            batchShare: batchShare
        }


        getBatchId(params, (status, resultCode, message, data) => {
            if (data) {
                this.url = MINIMERCHANT['clerkShop'] + '?batchId=' + data
            } else {
                this.url = MINIMERCHANT['clerkShop'] + "?higherLevelCode=" + api.d.user.code + "&clerk_code=" + this.props.data.userCode + "&workerId=" + this.props.data.id + "&merchantCode="
                    + this.props.data.merchantCode + "&type=clerk" + "&appUrl=merchant" + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId + '&batchShare=' + batchShare
            }
            console.log(this.url)
            this.shareToFriend();
        }, () => {
            this.url = MINIMERCHANT['clerkShop'] + "?higherLevelCode=" + api.d.user.code + "&clerk_code=" + this.props.data.userCode + "&workerId=" + this.props.data.id + "&merchantCode="
                + this.props.data.merchantCode + "&type=clerk" + "&appUrl=merchant" + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId + '&batchShare=' + batchShare
            this.shareToFriend();
        })


    }
    //微信分享
    getShareUrlInfoFriend = () => {
        var merchantBg = null;
        if (this.props.data && this.props.data.merchantBgUrls && this.props.data.merchantBgUrls.length > 0) {
            merchantBg = util.resizeImg(this.props.data.merchantBgUrls[0], 500, 400, 'fill');
        }
        var title = '企业';
        if (this.props.data && this.props.data.merchantName) {
            title = this.props.data.merchantName;
        }
        //微信小程序
        let userId = api.d.user ? api.d.user.id : ''
        let batchShare = util.getBatchShare({userId: userId})
        this.batchShare = batchShare
        var params = {
            batchShare: batchShare
        }
        params.workerId = this.props.data.id
        params.shareId = this.props.data.id;
        params.appUrl = 'merchant';
        params.userId = this.props.data.merchantUserId;
        params.image = merchantBg;
        params.title = title;
        params.content = this.content;
        params.extendId = 0;
        params.shareType = "merchant_clerk_shop";
        params.higherLevelCode = api.d.user && api.d.user.code ? api.d.user.code : "";
        params.clerk_code = this.props.data.userCode;

        this.wxType = "Friend";
        //微信小程序
        console.log('要分享的参数', params)
        api.wxmlShareCodeV2(params, (status, resultCode, message, data) => {
            console.log(data)
            this.tempUrl = data.path
            getBatchId(params, this.UrlSuccess, this.UrlFail)
        }, this.UrlFail);
    }
    UrlSuccess = (status, resultCode, message, data) => {
        if (this.wxType == "Friend") {
            if (data) {
                this.url = MINIMERCHANT['clerk'] + '?batchId=' + data
            } else {
                this.url = this.tempUrl.path + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId + '&batchShare=' + this.batchShare
            }
            this.shareToFriend()

        } else if (this.wxType == "PYQ") {
            if (data) {
                this.url = MARCHANTURLS['clerk'] + '?batchId=' + data
            } else {
                this.url = this.tempUrl + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId + '&batchShare=' + this.batchShare
            }
            this.shareToPYQ()
        } else if (this.wxType === "Url") {
            if (data) {
                this.url = MARCHANTURLS['clerk'] + '?batchId=' + data
            } else {
                this.url = this.tempUrl + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId + '&batchShare=' + this.batchShare
            }
            this.shareUrlToFriend();
        }
        api.clerk_update_share(this.props.data.id, null, null);
    }

    Cencel = () => {
        this.timer && clearTimeout(this.timer);
    }

    //直播
    openLive = () => {
        // 打开直播间
        let paramsData = {
            userId: this.props.data.merchantUserId || '',
            code: this.props.data.merchantCode || ''
        }
        if (this.props.data && this.props.data.merchantUserId && this.props.data.merchantCode) {
            util.QueryEnterpriseLiveBroadcastList(paramsData, 1);
        }
        // if (this.props.data && this.props.data.merchantUserId && this.props.data.merchantCode) {
        //     util.QueryEnterpriseLiveBroadcastList(this.props.data, 1);
        // }
    }

    getMessageHistory = () => {
        const {data} = this.props
        if (data && data.groupId && data.groupId != null && data.groupId != undefined) {
            if (Platform.OS === "ios") {
                MessageModules.getsTheMessageHistory(data.groupId, null, '1', 15)
                    .then(events => {
                        if (events) {
                            this.messageHistory = [];
                            for (let i = 0; i < events.length; i++) {
                                let data = events[i];
                                this.messageHistory.push(data);
                            }
                        }
                    }).catch(error => {
                    if (error.code == '201') {
                    }
                })
            } else {
                OpenNativeModule.imGetChatHistory(data.groupId, '', 15, succMsg => {
                    if (succMsg !== 'error') {
                        let arr = succMsg;
                        this.messageHistory = [];
                        for (let i = 0; i < arr.length; i++) {
                            let data = arr[i];
                            this.messageHistory.unshift(data);
                        }
                    }
                }, err => {
                })
            }
        }
    }
    /**
     * 跳转到数据统计
     * @modifiedBy 韦斌
     * @modifyTime 2020/7/31 11:02
     */
    gotoStatistics = () => {
        if (this.props.data && this.props.data.id) {
            this.openView('Statistics', {clerkId: this.props.data.id});
        }
    }
    navCopartnerDetail = () => {
        try {
            const {merchantBgUrls, clerkId, name, merchantCode, merchantName, merchantHeadimg, phone, role, tagCode, tagName, userCode, userId} = this.props.data
            let params = {
                bg: merchantBgUrls,
                clerkId: clerkId,
                clerkName: name,
                companyCode: merchantCode,
                companyName: merchantName,
                headimg: merchantHeadimg,
                phone: phone,
                role: role,
                tagCode: tagCode,
                tagName: tagName,
                userCode: userCode,
                userId: userId
            }
            let routerData = Object.assign({}, params, {userCode: api.d.user ? api.d.user.code : ""})
            this.openView("CopartnerDetail", routerData)
        } catch (e) {
        }
    }

    render() {
        if (this.props.data == null || this.props.data == undefined) {
            return;
        }
        let mName = "我的名字";
        if (this.props.data && this.props.data.name) {
            mName = this.props.data.name;
        }
        //是否在直播
        var live = 0;
        if (this.props.data && this.props.data.live) {
            live = this.props.data.live;
        }
        var position = "职位";
        if (this.props.data && this.props.data.position) {
            position = this.props.data.position;
        }
        var company = "";
        if (this.props.data && this.props.data.merchantName) {
            company = this.props.data.merchantName;
        }
        if (company == null || company == undefined || company == "") {
            if (this.props.data && this.props.data.company) {
                company = this.props.data.company;
            }
        }

        var addr = "";
        if (this.props.data && this.props.data.addr) {
            addr = this.props.data.addr;
        }

        if (this.props.data && this.props.data.merchantAddr) {
            if (addr == "") {
                addr = this.props.data.merchantAddr;
            }
        }

        var headimg = require("../img/home/user.png");
        if (this.props.data && this.props.data.merchantBgUrls && this.props.data.merchantBgUrls[0]) {
            headimg = api.toSource(this.props.data.merchantBgUrls[0]);
        }

        var phone = "号码";
        if (this.props.data && this.props.data.phone) {
            phone = this.props.data.phone;
        }

        var merchantCode = "";
        if (this.props.data && this.props.data.merchantCode) {
            merchantCode = this.props.data.merchantCode;
        }

        this.getMessageHistory();

        let rightText = '企业同事'
        var isMineClerk = false
        if (api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) && api.d.user.merchantCode == this.props.data.merchantCode) {
            rightText = '旗下精英'
            isMineClerk = true
        }
        let typeImg = require("../img/card/label_normal.png");
        if (this.props.data.styleType == "business") {
            typeImg = require("../img/card/label_businss.png");
        } else if (this.props.data.styleType == "video") {
            typeImg = require("../img/card/label_video.png");
        } else if (this.props.data.styleType == "festival") {
            typeImg = require("../img/card/label_greeting_card.png");
        }
        let hashMap = this.props.hashMap;
        let isShare = false;
        if (this.props.hashMap && this.props.hashMap.length > 0) {
            for (let i = 0; i < this.props.hashMap.length; i++) {
                if (this.props.hashMap[i].id == this.props.data.id) {
                    isShare = this.props.hashMap[i].isShare;
                }

            }
        }

        /**
         @description: 调整ITEM的列表内容
         @author: 吴雨村
         @time: 2020-09-21 14:28:49
         **/
        let {
            fontColor,  partnerBox, partnerFont,
            buttonFontColor,
            ultimate,
            isAbleDelect,
            ImageBackgroundSource,
            moreIcon,
            buttonIconStatic,
            buttonIconTeam,
            buttonIconWechat,
            buttonIconPartner,
            qrIcon,
            liveIcon,
            companyRoleIcon, buttonIconEmployees
        } = getStylesByMerchantType({ data: this.props.data })
        return (
            <ImageBackground
                style={{
                    width: this.props.width, height: Display.w1(140),
                    marginTop: api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) ? 0 : 10,
                    marginLeft: Display.w1(16),
                    marginBottom: Display.w1(10),
                    position: 'relative'
                }}
                imageStyle={{borderRadius: Display.w1(10)}}
                source={ImageBackgroundSource}>
                <TouchableOpacity
                    ref={(ref) => {
                        this.clerkView = ref;
                    }}
                    onPress={press.onPress(this.onPressDetails)} activeOpacity={0.9} style={[{
                    borderRadius: Display.w1(10),
                    borderColor: "#eeeeee",
                    paddingLeft: Display.w1(15),
                    paddingRight: Display.w1(15),
                    width: this.props.width,
                    height: Display.w1(140),
                }]}>
                    <View style={[styles.line, styles.middle, {width: this.props.width - 30, height: Display.w1(94)}]}>
                        <View style={{
                            borderWidth: Display.w1(3),
                            borderStyle: 'solid',
                            borderColor: 'white',
                            borderRadius: Display.w1(10),
                            position: 'relative'
                        }}>
                            {
                                this.props.data.headimg ?
                                    <ImageCache thumbnailRatio={1.2} width={Display.w1(64)} height={Display.w1(64)}
                                                borderRadius={Display.w1(10)} source={headimg}/>
                                    : <Image style={{
                                        tintColor: "#A0A0A0",
                                        width: Display.w1(64),
                                        height: Display.w1(64),
                                        borderRadius: Display.w1(10)
                                    }} source={headimg}/>
                            }
                            {/*斜角背景*/}
                            <Image style={[styles.absolute, {width: 28, height: 28}]} source={typeImg}/>
                            {
                                // 是否正在直播(點擊區域過小，而且和企業封面圖相衝突)
                                live == 1 ?
                                    <TouchableOpacity
                                        style={[styles.line, styles.middle, styles.bottom, styles.absolute,
                                        { width: Display.w1(64), bottom: 0, left: 0, height: Display.w1(64) }]}
                                        onPress={press.onLogin(this.openLive)}>
                                        <View style={{
                                            backgroundColor: 'rgba(74, 79, 82, 0.9)',
                                            borderBottomLeftRadius: Display.w1(10),
                                            borderBottomRightRadius: Display.w1(10),
                                            width: Display.w1(64),
                                            height: Display.w1(15)
                                        }}>
                                            <TextView style={{
                                                fontSize: Display.w1(10),
                                                color: "#E9CE93",
                                                textAlign: 'center',
                                                width: Display.w1(64)
                                            }}>直播中...</TextView>
                                        </View>
                                    </TouchableOpacity>
                                    :
                                    null
                            }
                        </View>
                        <View style={[styles.flex, styles.justifyAround, {
                            height: Display.w1(94),
                            paddingLeft: Display.w1(10),
                            paddingTop: Display.w1(15),
                            paddingBottom: Display.w1(15)
                        }]}>
                            <View style={styles.line}>
                                <View style={[styles.line, styles.middle]}>
                                    {
                                        companyRoleIcon && <Image style={{
                                            width: Display.w1(32),
                                            height: Display.w1(16),
                                            marginRight: Display.w1(8)
                                        }} source={companyRoleIcon}/>
                                    }
                                    <TextView
                                        style={[styles.fontTitle14, {maxWidth: Display.w1(150), color: fontColor}]}
                                        ellipsizeMode={"tail"} numberOfLines={1}>{company}</TextView>
                                </View>
                                <View style={styles.flex}/>
                                <TouchableOpacity
                                    style={[styles.line, styles.middle, {marginTop: -10, marginRight: -10}]}
                                    onPress={press.onPress(this.onisShare)}>
                                    <View style={[styles.centerView, {width: Display.w1(40), height: Display.w1(36)}]}>
                                        <Image style={{width: Display.w1(16), height: Display.w1(16)}}
                                               source={moreIcon}/>
                                    </View>
                                </TouchableOpacity>
                            </View>
                            <View style={[styles.line, styles.middle]}>
                                <TextView
                                    style={{maxWidth: this.props.width, fontSize: Display.w1(11), color: fontColor}}
                                    ellipsizeMode={"tail"} numberOfLines={1}>{mName}</TextView>
                                {/* {
                                    this.props.data && this.props.data.role == 1 ?
                                        <View style={[styles.line, styles.middle]}>
                                            <TextView style={{fontSize: 10, color: fontColor}}>·事业合伙人</TextView>
                                        </View> : null
                                } */}
                            </View>
                            <View style={[styles.line, styles.middle]}>
                                <TextView style={{
                                    maxWidth: Display.w1(120),
                                    marginRight: Display.w1(8),
                                    fontSize: Display.w1(11),
                                    color: fontColor
                                }} ellipsizeMode={"tail"} numberOfLines={1}>{position}</TextView>
                                <View
                                        style={[styles.line, styles.middle, styles.center, partnerBox,
                                        { paddingHorizontal: Display.w1(8), paddingVertical: Display.w1(4), borderRadius: Display.w1(14) }]}>
                                        <Image
                                            source={require('../card/list/images/icon_flag.png')}
                                            style={{
                                                width: Display.w1(12),
                                                height: Display.w1(12),
                                            }}/>
                                        <Image
                                            source={require('../card/list/images/icon_flag2.png')}
                                            style={{
                                                width: Display.w1(39),
                                                height: Display.w1(10),
                                                marginLeft: Display.w1(2),
                                                marginRight: Display.w1(2)
                                            }}/>
                                        <TextView style={[partnerFont, { fontSize: 10, fontWeight: '600'}]}>
                                        { this.props.data.memberCount }人
                                        </TextView>
                                    </View>
                                {/*二维码和直播图标入口*/}
                                <View style={[styles.flex]}>
                                    {
                                        merchantCode != "temporary" ?
                                            <View>
                                                {
                                                    this.props.data.status == 2 ?
                                                        <TextView
                                                            style={[styles.fontRed14, {marginRight: Display.w1(20)}]}>审核中</TextView> :
                                                        <View style={[styles.line, styles.middle]}>
                                                            <View style={styles.flex}/>
                                                            <TouchableOpacity onPress={this.openQrcode}>
                                                                <Image source={qrIcon} style={{
                                                                    width: Display.w1(16),
                                                                    height: Display.w1(16)
                                                                }}></Image>
                                                            </TouchableOpacity>
                                                        </View>
                                                }
                                            </View> : null
                                    }
                                </View>
                            </View>
                        </View>
                    </View>

                    <View style={{height: Display.w1(46)}}>
                        <View style={[styles.line, styles.middle, styles.justifyAround]}>
                            {
                                this.props.cardStatistics_hidden == 0 && ultimate === '1' ?
                                    <TouchableOpacity onPress={() => {
                                        this.props.data.status == 2 ? this.NotApproved() : this.gotoStatistics()
                                    }} style={[styles.line, styles.middle, styles.center, {
                                        height: Display.w1(40),
                                    }]}>
                                        <Image style={{width: Display.w1(15), height: Display.w1(15)}}
                                               source={buttonIconStatic}></Image>
                                        <View style={{width: Display.w1(6)}}></View>
                                        <TextView style={{fontSize: 11, color: buttonFontColor}}>数据统计</TextView>
                                    </TouchableOpacity> : null
                            }

                            <TouchableOpacity onPress={() => {
                                this.props.data.status == 2 ? this.NotApproved() : this.ClickEventJump()
                            }} style={[styles.line, styles.middle, styles.center, {
                                height: Display.w1(40), paddingRight: 4
                            }]}>
                                <Image style={{width: Display.w1(15), height: Display.w1(15)}}
                                       source={buttonIconEmployees}></Image>
                                <View style={{width: Display.w1(6)}}></View>
                                <TextView style={{fontSize: 11, color: buttonFontColor}}>{rightText}</TextView>
                                {
                                    isMineClerk && this.props.clerkApplyCount > 0 ?
                                        <View style={[styles.absolute, {
                                            top: 9,
                                            right: 0,
                                            width: 8,
                                            height: 8,
                                            borderRadius: 4,
                                            backgroundColor: '#FF0000',
                                            marginLeft: 0
                                        }]}/>
                                        : null
                                }
                            </TouchableOpacity>
                            <TouchableOpacity onPress={press.onPress(() => {
                                this.props.data.status == 2 ? this.NotApproved() : this.navCopartnerDetail()
                            })} style={[styles.line, styles.middle, styles.center, {height: Display.w1(40)}]}>
                                <Image style={{width: Display.w1(15), height: Display.w1(15)}}
                                       source={buttonIconTeam}></Image>
                                <View style={{width: Display.w1(6)}}></View>
                                <TextView style={{fontSize: 11, color: buttonFontColor}}>团队管理</TextView>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={press.onPress(() => {
                                this.props.data.status == 2 ? this.NotApproved() : this.enterpriseGroup()
                            })} style={[styles.line, styles.middle, styles.center, { height: Display.w1(40)}]}>
                                <Image style={{width: Display.w1(12), height: Display.w1(12)}}
                                       source={buttonIconWechat}></Image>
                                <View style={{width: Display.w1(6)}}></View>
                                <TextView style={{fontSize: 11, color: buttonFontColor}}>企业群聊</TextView>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableOpacity>
                {
                    isShare ?
                        <ShareModule
                            ref={(ref) => this.shareModuleHandle = ref}
                            titleString={this.props.data.merchantName || '企业'}
                            descriptionString={this.content}
                            imgUrl={this.merchantBg}
                            isShow={false}
                            userId={this.props.data.userId}
                            data={this.props.data}
                            type={'clerk'}
                            isAlone={true}
                            goBackKey={'MerchantClerk'}
                            headImg={this.props.data.headimg}
                            merchantCode={this.props.data.merchantCode}
                            extraData={{
                                id: this.props.data.id,
                                extendId: 0,
                                userCode: this.props.data.userCode,
                                codeString: this.props.data.merchantCode
                            }} /> : null
                }
                {
                    isShare ?
                        <View activeOpacity={0.2} style={[styles.line, styles.middle, styles.absolute, {
                            width: this.props.width, height: Display.w1(140), backgroundColor: "rgba(1, 1, 1, 0.6)",
                            borderRadius: Display.w1(12),
                            borderColor: "#eeeeee",
                            // marginBottom: Display.w1(10),
                            paddingLeft: Display.w1(15),
                            paddingRight: Display.w1(15),
                            top: 0, left: 0
                        }]}>
                            <TouchableOpacity activeOpacity={0.2}
                                onPress={press.onPress(this.getShareModuleHandle, 'clerkShop')}
                                style={[styles.center, styles.middle, { flex: 1 }]}>
                                <View style={[styles.centerView]}>
                                    <Image
                                        style={{ resizeMode: 'contain', width: Display.w1(26), height: Display.w1(26) }}
                                        source={require('../img/card/share_shop.png')} />
                                    <TextView style={{ fontSize: 12, color: '#ffffff', marginTop: 5 }}>名片商城</TextView>
                                </View>

                            </TouchableOpacity>
                            <TouchableOpacity activeOpacity={0.2}
                                onPress={press.onPress(this.getShareModuleHandle, 'Friend')}
                                style={[styles.center, styles.middle, { flex: 1 }]}>
                                <View style={[styles.centerView]}>
                                    <Image
                                        style={{ resizeMode: 'contain', width: Display.w1(28), height: Display.w1(28) }}
                                        source={require('../img/card/share_chat.png')} />
                                    <TextView style={{ fontSize: 12, color: '#ffffff', marginTop: 5 }}>微信</TextView>
                                </View>
                            </TouchableOpacity>
                            <TouchableOpacity activeOpacity={0.2}
                                onPress={press.onPress(this.getShareModuleHandle, 'PYQ')}
                                style={[styles.center, styles.middle, { flex: 1 }]}>
                                <View style={[styles.centerView]}>
                                    <Image
                                        style={{ resizeMode: 'contain', width: Display.w1(28), height: Display.w1(28) }}
                                        source={require('../img/card/share_pengyouquan.png')} />
                                    <TextView style={{ fontSize: 12, color: '#ffffff', marginTop: 5 }}>朋友圈</TextView>
                                </View>

                            </TouchableOpacity>
                            <TouchableOpacity activeOpacity={0.2}
                                onPress={press.onPress(this.getShareModuleHandle, 'Url')}
                                style={[styles.center, styles.middle, { flex: 1 }]}>
                                <View style={[styles.centerView]}>
                                    <Image
                                        style={{ resizeMode: 'contain', width: Display.w1(28), height: Display.w1(28) }}
                                        source={require('../img/merchant/share_link.png')} />
                                    <TextView style={{ fontSize: 12, color: '#ffffff', marginTop: 5 }}>链接</TextView>
                                </View>

                            </TouchableOpacity>
                            {/*<TouchableOpacity activeOpacity={0.2} onPress={press.onPress(this.shareMessege)} style={[styles.center, styles.middle, {flex: 1}]}>*/}
                            {/*    <View style={[styles.centerView]}>*/}
                            {/*        <Image style={{resizeMode:'contain',width: Display.w1(28), height: Display.w1(28)}}*/}
                            {/*               source={require('../img/card/share_message.png')}/>*/}
                            {/*        <TextView style={{fontSize: 12, color: '#ffffff', marginTop: 5}}>短信</TextView>*/}
                            {/*    </View>*/}
                            {/*</TouchableOpacity>*/}
                            <View style={[styles.absolute, {top: Display.w1(10), right: Display.w1(10)}]}>
                                <TouchableOpacity onPress={press.onPress(this.onisShare)} style={[styles.centerView, {
                                    width: Display.w1(30),
                                    height: Display.w1(30),
                                    borderRadius: Display.w1(15),
                                    backgroundColor: 'rgba(26,26,26,0.44)'
                                }]}>
                                    <View style={[styles.line, styles.centerView]}>
                                        <Image source={require("../img/huanxinIM/home-close.png")}
                                               style={{width: Display.w1(16), height: Display.w1(16)}}/>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </View> : null
                }
                {this.popDelectView(isAbleDelect)}
            </ImageBackground>
        );
    }
    // 微信朋友圈分享
    getShareModuleHandle = (type) => {
        this.shareModuleHandle.mainHandle(type)
    }
    popDelectView = (isAbleDelect) => {
        if (isAbleDelect) {
            return (
                <View style={[styles.centerView, styles.absolute, {
                    width: this.props.width, height: Display.w1(140), backgroundColor: "rgba(33,33,33,0.44)",
                    borderRadius: Display.w1(12),
                    borderColor: "#eeeeee",
                    // marginTop: api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) ? 0 : 10,
                    // marginBottom: Display.w1(10),
                    paddingLeft: Display.w1(15),
                    paddingRight: Display.w1(15),
                    top: 0, left: 0
                }]}>
                    <TextView style={{ fontSize: 18, color: 'white', marginBottom: Display.w1(20) }}>
                        名片已失效
                    </TextView>
                    <TouchableOpacity onPress={this.deleteClerk} style={{
                        width: Display.w1(72),
                        height: Display.w1(28),
                        backgroundColor: 'white',
                        borderRadius: Display.w1(14)
                    }}>
                        <TextView style={{
                            fontSize: 12,
                            color: '#37424D',
                            textAlign: 'center',
                            lineHeight: Display.w1(28)
                        }}>删除</TextView>
                    </TouchableOpacity>
                </View>
            )
        }
    }
    deleteClerk = () => {
        console.log(this.props.data)
        util.AlertDialog("提示", "是否要删除该名片", this.comfirmDel);
    }
    comfirmDel = () => {
        if (this.props.data) {
            this.setState({ status: "loading" });
            if (this.props.data.merchantCode === "temporary") {
                // 删除临时名片
                if (api.d.user && this.props.data.userId == api.d.user.id) {
                    api.clerk_temporary_delete(this.props.data.id, api.d.user.id, this.props.data.merchantCode, this.delSuccess, this.delError)
                }
            } else {
                api.clerk_apply_merchant_del(this.props.data.id, this.props.data.merchantCode, this.delSuccess)
            }
        }
    }
    delSuccess = (status, resultCode, message, data) => {
        Toast.show("删除成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        if (this.props.data.groupId && this.props.data.groupId != "") {
            try {
                util.leaveGroupManager(this.props.data.groupId)
            } catch (e) {
                console.log(e)
            }
        }
        DeviceEventEmitter.emit("MerchantClerkDel")
    }
}

export default IMMerchantTopClerkView;
