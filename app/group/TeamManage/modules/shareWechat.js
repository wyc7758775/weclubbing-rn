/**
 *
 Sample React Native App
 *

 https://github.com/facebook/react-native
 *
 @flow
 */

import React, { Component } from 'react';
import PropTypes from 'prop-types';

import {
    AppRegistry,
    StyleSheet,
    Text,
    View,
    TouchableHighlight,
    Image,
    NativeModules,
    TouchableOpacity, DeviceEventEmitter, Alert
} from 'react-native';
import Toast from "react-native-root-toast";
import api from "../../../core/api"
import press from "../../../core/press";
import styles from "../../../core/styles";
import Display from "../../../core/Display";

import TextView from "../../../component/TextView";
var WeChat = require('react-native-wechat-lib');
import util from "../../../core/util";
import Divider from "../../../component/Divider";
import TeamRecruitNormalPoster from "../../../group/TeamRecruitNormalPoster";
import IndustryConstant from "../../../industry/IndustryConstant";

import { releatJosStyles, headerStyles, coparnersStyles } from '../styles/TeamMangeIndex'
import comStyles from "../../../core/styles";
import { getBatchIdPromise } from '../../../core/api/commonality'


import MessagePushServiceReceive from "../../../noticemessege/MessagePushServiceReceive";



export default class ShareInvitationStaff extends Component {
    constructor(props) {
        super(props);
        this.state = {
            title: "",
            description: "",
            webpageUrl: "",
            imageUrl: "",
            isImage: false,
            thumbImage: "",
        }
        this.shareType = "";
    }

    static defaultProps = {
        type: null,
        id: null,
        userId: null,
        titleString: "这是我的企业，请您加入！",
        descriptionString: "这是我的企业，诚邀您加入！",
        imgUrl: "",
        onPressShareSuccess: null,
        onPress: null,
        extendId: null,
        headImg: "",
        cover: 0,
        role: 3,
    };

    props: {
        type: PropTypes.string,
        id: PropTypes.number,
        userId: PropTypes.number,
        titleString: PropTypes.string,
        descriptionString: PropTypes.string,
        imgUrl: PropTypes.string,
        onPressShareSuccess: PropTypes.func,
        onPress: PropTypes.func,
        extendId: PropTypes.number,
        headImg: PropTypes.string,
        cover: PropTypes.string,
        role: PropTypes.number,
    };

    componentDidMount() {
        WeChat.addListener(
            'SendMessageToWX.Resp',
            (response) => {
                if (parseInt(response.errCode) === 0) {
                    // ('分享成功');
                    if (this.props.onPressShareSuccess) {
                        this.props.onPressShareSuccess();
                    }
                } else {
                }
                this.Cencel();
            }
        );
    }

    componentWillUnmount() {
        WeChat.removeAllListeners();
        this.timer && clearTimeout(this.timer);
    }

    wechatParamsError = (status, resultCode, message, data) => {
        Toast.show("获取微信分享信息失败，请稍后再试！", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
    };


    shareToFriend = () => {
        WeChat.registerApp(IndustryConstant.wxAppId,"https://www.vicpalm.com/.well-known/apple-app-site-association");
        WeChat.isWXAppInstalled()
            .then((isInstalled) => {
                if (isInstalled) {
                    var weixinMiniProgramShareInfo = {
                        type: 'miniProgram',
                        title: this.state.title,
                        hdImageData: this.state.thumbImage,
                        thumbImage: this.state.thumbImage,
                        description: this.state.description,
                        webpageUrl: this.state.webpageUrl,
                        userName: this.state.wxMinId,
                        path: this.state.webpageUrl,
                        miniprogramType: __DEV__ ? 2 : 0   // 正式版:0，测试版:1，体验版:2
                    };
                    WeChat.shareToSession(weixinMiniProgramShareInfo)
                        .catch((error) => {
                            console.log(error.message)
                        });
                } else {
                    Toast.show("没有安装微信，请您安装微信后重试！", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
                }
            });
    };
    merchantStatus = () => {
        if (!api.d &&  !api.d.merchantInfo) return
        const TOASTMES = {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM}
        const storeState = api.d.user.status
        const isHidden = api.d.user.hidden // 该企业是否被客户下架
        const errorStatusArr = [2, 3, 4, -1]
        
        if (storeState === null) {
            Toast.show('企业数据获取中！', TOASTMES)
            return false
        } else if (storeState === undefined) {
            Toast.show('企业数据获取失败！', TOASTMES)
            return false
        }

        if (errorStatusArr.indexOf(storeState) !== -1) {
            let statusString = util.getMerchantStatusString( api.d.user)
            console.warn('333')
            Toast.show(statusString, TOASTMES)
            return false
        }
        if (isHidden) {
            Toast.show('企业已被客户下架，不能够进行分享', TOASTMES)
            return false
        }

        return true
    }
    getShareUrlInfoFriend = async (role) => {
        try {
            let merchatStatus =  this.merchantStatus()
            if (!merchatStatus) return
            this.shareType = "Friend";
            if (this.props.id && this.props.imgUrl) {
                let startTimestamp = new Date().getTime() // 时间戳
                let randomNum = Math.floor(Math.random() * 100000000) // 随机数
                let currentUserId = api.d.user? api.d.user.id: ''
                let batchShare = `app_${currentUserId}_${startTimestamp}_${randomNum}`
                let params = {
                    higherLevelCode: api.d.user.code,
                    merchantCode: this.props.id,
                    clerkCode: api.d.user.code,
                    invite: true,
                    fromApp: true,
                    wxAppId: IndustryConstant.wxAppId,
                    role: role,
                    batchShare: batchShare,
                    key: 'applyPartner'
                }
                this.setState({
                    title: this.props.titleString,
                    description: this.props.descriptionString,
                    thumbImage: this.props.imgUrl,
                    wxMinId: IndustryConstant.wxMinId,
                });
                let url = ''
                const _result = await getBatchIdPromise(params)

                if (!_result) {
                    url = "pages/tabBar_user_center/business_card_manage/business_card_apply/business_card_apply" + "?batchId=" + _result
                } else {
                    url = "pages/tabBar_user_center/business_card_manage/business_card_apply/business_card_apply" + "?higherLevelCode=" + api.d.user.code + "&merchantCode=" + this.props.id + "&invite=true" + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId + "&role=" + role + '&batchShare=' + batchShare
                }
                this.setState({
                    webpageUrl: url
                }, () => {
                    this.shareToFriend();
                })
            } else {
                Toast.show("没有可分享内容！", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
            }
        } catch (e) {
            url = "pages/tabBar_user_center/business_card_manage/business_card_apply/business_card_apply" + "?higherLevelCode=" + api.d.user.code + "&merchantCode=" + this.props.id + "&invite=true" + "&fromApp=true&wxAppId=" + IndustryConstant.wxAppId + "&role=" + role + '&batchShare=' + batchShare
            this.setState({
                webpageUrl: url
            }, () => {
                this.shareToFriend();
            })
        }
        
    }

    Cencel = () => {
        if (this.props.onPress) {
            this.timer && clearTimeout(this.timer);
            this.timer = setTimeout(() => { this.props.onPress(); }, 1);
        }
    }
    btnInviteTeamMember = () => {
        // if (this.state.merchantInfo) {
        //     if (this.state.merchantInfo.status == 1 || this.state.merchantInfo.status == 3) {
        //         this.setState({shareShow:true});
        //     }
        // }
    }
    invitedPoster = () => {
        let merchatStatus =  this.merchantStatus()
        if (!merchatStatus) return
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:"TeamRecruitNormalPoster", options:{ role:1, merchantCode: api.d.user.merchantCode, isShowRolesStatus: 3}})
    }
    render() {
        return (
            <View style={[comStyles.absolute, headerStyles.optionBox, headerStyles.cardShaodw, headerStyles.flexBox]}>
                <TouchableOpacity onPress={() => { this.getShareUrlInfoFriend(1) }}>
                    <View style={headerStyles.optionItem}>
                        <Image style={headerStyles.optionImg} tintColor={global_mainColor.mainColor} source={require("../../../img/ground/icon_client_20_blue.png")}></Image>
                        <View style={[headerStyles.optionFont, comStyles.centerView]}>
                            <TextView style={[headerStyles.fontMainColor]}>
                                事业合伙人
                            </TextView>
                        </View>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { this.getShareUrlInfoFriend(0) }}>
                    <View style={headerStyles.optionItem}>
                        <Image style={headerStyles.optionImg} tintColor={global_mainColor.mainColor} source={require("../../../img/ground/icon_manager.png")}></Image>
                        <View style={[headerStyles.optionFont]}>
                            <TextView style={[headerStyles.fontMainColor]}>
                                共享合伙人
                            </TextView>
                        </View>
                    </View>

                </TouchableOpacity>
                <TouchableOpacity onPress={() => {this.invitedPoster()}}>
                    <View style={headerStyles.optionItem}>
                        <Image style={headerStyles.optionImg} tintColor={global_mainColor.mainColor} source={require("../../../img/ground/icon_picture.png")}></Image>
                        <View style={[headerStyles.optionFont]}>
                            <TextView style={[headerStyles.fontMainColor]}>
                                邀请海报
                            </TextView>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        )
    }
}

