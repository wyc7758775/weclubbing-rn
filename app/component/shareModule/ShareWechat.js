import React, { Component } from 'react'
import PropTypes from 'prop-types'
import {
    Clipboard,
    Platform, Linking, View
} from 'react-native'
import Toast from "react-native-root-toast"
import IndustryConstant from "../../industry/IndustryConstant";
import api from "../../core/api";
import { getMerchantWxMinCode } from "../../core/api/commonality";

const TOADMSG = { duration: Toast.durations.SHORT, position: Toast.positions.CENTER }
let WeChat = require('react-native-wechat-lib')

export default class ShareWechat extends Component {
    filterEmoji = (data) => {
        const ranges = [
            '\ud83c[\udf00-\udfff]',
            '\ud83d[\udc00-\ude4f]',
            '\ud83d[\ude80-\udeff]'
        ]
        let emojireg = data.replace(new RegExp(ranges.join('|'), 'g'), '') // �

        let strArr = emojireg.split("�")
        for (var i = 0; i < strArr.length; i++) {
            const reg = /^[?]/g
            if (reg.test(strArr[i])) {
                strArr[i] = strArr[i].charAt(1).toUpperCase() + strArr[i].slice(2);
            }
        }
        strArr = strArr.join(" ").split('?').join('')

        // emojireg = emojireg.replace(/�/g, '')
        console.log(strArr)
        return strArr
    }

    shareContentToWx = (state) => {
        let { shareType, webpageUrl } = state
        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association')
        WeChat.isWXAppInstalled()
            .then((isInstalled) => {
                if (!isInstalled) {
                    // 检测到该手机没有安装微信就弹出提示
                    this.wechatParamsError()
                    return
                }
                switch (shareType) {
                    case "Friend":
                    case 'clerkShop':
                        this.ToFriend(state)
                        break
                    case "PYQ":
                        this.ToPYQ(state)
                        break
                    case "Url":
                        Clipboard.setString(webpageUrl);
                        Toast.show('已复制分享链接', { duration: Toast.durations.SHORT, position: Toast.positions.CENTER })
                        this.UrlToFriend(state)
                        break
                    case 'message':
                        this.ToMessege(state)
                        break
                    case 'FriendImage':
                        this.ToFriendOfImage(state)
                        break;
                    case 'PYGImage':
                        this.ToPYQOfImage(state)
                        break
                    default:
                        break
                }
                // this.eventAttend(state) // 参与活动? 不需要分享成功之后才运行么
            })
        this.Cencel(state)
    }

    Cencel = (state) => {
        const { cancle } = state
        if (cancle) {
            this.timer && clearTimeout(this.timer);
            this.timer = setTimeout(cancle, 1)
        }
    }
    wechatParamsError = () => {
        Toast.show("没有安装微信，请您安装微信后重试！", TOADMSG)
    }
    ToFriend = (state) => {
        const { title, description, thumbImage, webpageUrl, wxMinId, standWxMinId } = state

        const weiXinMiniProgramShareInfo = {
            type: 'miniProgram',
            title: title,
            hdImageData: thumbImage,
            thumbImage: thumbImage,
            description: 'description',
            webpageUrl: webpageUrl,
            userName: standWxMinId ? standWxMinId : wxMinId, // 有独立小程序就分享到独立小程序
            path: webpageUrl,
            miniprogramType: __DEV__ ? 2 : 0
        }
        WeChat.shareToSession(weiXinMiniProgramShareInfo)
            .catch((error) => {
                console.log(error.message)
            })
    }
    ToPYQ = (state) => {
        let { title, description, thumbImage, webpageUrl, type } = state
        // 特殊处理一下动态发到朋友圈用描述做标题
        if (type && type == 'dynamic' && description) {
            title = description;
        }
        WeChat.shareToTimeline({
            type: "news",
            title: title,
            description: description,
            webpageUrl: webpageUrl,
            thumbImage: thumbImage,
        })
    }
    UrlToFriend = (state) => {
        let { title, description, thumbImage, webpageUrl } = state
        WeChat.shareToSession({
            type: "news",
            title: title,
            description: description,
            webpageUrl: webpageUrl,
            thumbImage: thumbImage,
        })
    }
    ToMessege = (state) => {
        let { webpageUrl, title } = state
        api.aliyun_short_url_captcha(webpageUrl, (status, resultCode, message, data) => {
            if (data) {
                Linking.canOpenURL('sms:' + '').then(supported => {
                    if (!supported) return
                    let bodyTitleString = title !== '' ? (title + ',') : title
                    if (Platform.OS === "ios") {
                        return Linking.openURL(`sms:&body=${bodyTitleString}查看企业详情可点击${data}`)
                    } else {
                        return Linking.openURL(`sms:?body=${bodyTitleString}查看企业详情可点击${data}`)
                    }
                })
            }
        }, () => {
            Toast.show("分享失败,请稍后再试！", TOADMSG)
        })
    }
    //获取企业小程序编码
    getWxMinCode = (state, callback) => {
        const { merchantCode, wxMinId } = state
        if (merchantCode) {
            let params = {};
            params.key = "merchantCode";
            params.value = merchantCode;
            params.type = 'wxml';
            getMerchantWxMinCode(params, (status, resultCode, message, data) => {
                if (data && data.mpId) {
                    if (callback) {
                        let id = data.mpId
                        callback(id);
                    }
                } else {
                    if (callback) {
                        callback(wxMinId);
                    }
                }
            }, () => {
                if (callback) {
                    callback(wxMinId);
                }
            })
        } else {
            if (callback) {
                callback(wxMinId);
            }
        }
    }

    // 分享图片到好友
    ToFriendOfImage = (state) => {
        const itemImagesUrl = 'https://img0.baidu.com/it/u=782188031,65853718&fm=253&fmt=auto&app=120&f=JPEG?w=500&h=999'

        const weiXinMiniProgramShareInfo = {
            type: 'imageUrl',
            title: 'web image',
            description: 'share web image to time line',
            mediaTagName: 'email signature',
            thumbImage: state.sourceImage || itemImagesUrl,
            imageUrl: state.sourceImage || itemImagesUrl,
            miniprogramType: __DEV__ ? 2 : 0
        }
        WeChat.shareToSession(weiXinMiniProgramShareInfo)
            .catch((error) => {
                console.log(error.message)
            })
    }
    // 分享图片到朋友
    ToPYQOfImage = (state) => {
        const itemImagesUrl = 'https://img0.baidu.com/it/u=782188031,65853718&fm=253&fmt=auto&app=120&f=JPEG?w=500&h=999'
        WeChat.shareToTimeline({
            type: 'imageUrl',
            title: 'web image',
            description: 'share web image to time line',
            mediaTagName: 'email signature',
            imageUrl: state.sourceImage || itemImagesUrl,
            thumbImage: state.sourceImage || itemImagesUrl,
            miniprogramType: __DEV__ ? 2 : 0
        });
    }

    render() {
        return (<View />);
    }
}
