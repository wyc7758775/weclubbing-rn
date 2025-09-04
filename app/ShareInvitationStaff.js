import React, { Component } from 'react';
import PropTypes from 'prop-types';

import {
    View,
    TouchableHighlight,
    Image,
    NativeModules,
    TouchableOpacity, DeviceEventEmitter,
} from 'react-native';
import Toast from "react-native-root-toast";
import api from "./core/api"
import press from "./core/press";
import styles from "./core/styles";
import Display from "./core/Display";

import TextView from "./component/TextView";
var WeChat = require('react-native-wechat-lib');
import util from "./core/util";
import IndustryConstant from "./industry/IndustryConstant";
import ShareModule from './component/shareModule/index'

class ShareInvitationStaff extends Component {
    constructor(props) {
        super(props);
        this.state = {
            title: "",
            description: "",
            webpageUrl: "",
            imageUrl: "",
            isImage: false,
            thumbImage: "",
            isShowShareModule: false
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
        WeChat.registerApp(IndustryConstant.wxAppId, 'https://www.vicpalm.com/.well-known/apple-app-site-association');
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
        //this.Cencel();
    };

    getShareUrlInfoFriend = (role) => {
        this.shareType = "Friend";
        if (this.props.id && this.props.imgUrl) {
            let image = util.resizeImg(this.props.imgUrl, 500, 400, "fill");
            this.setState({
                image: image,
                isShowShareModule: true,
                role: role
            }, () => {
                this.shareModuleHandle.mainHandle()
            })
        } else {
            Toast.show("没有可分享内容！", { duration: Toast.durations.SHORT, position: Toast.positions.CENTER });
        }
    }

    shareInvite = (url, image) => {
        this.setState({
            title: this.props.titleString,
            description: this.props.descriptionString,
            thumbImage: image,
            wxMinId: IndustryConstant.wxMinId,
            webpageUrl: url,
        });
        this.shareToFriend();
    }

    Cencel = () => {
        if (this.props.onPress) {
            this.timer && clearTimeout(this.timer);
            this.timer = setTimeout(() => { this.props.onPress(); }, 1);
        }
    }

    render() {
        let { titleString, descriptionString, id } = this.props
        let { image, isShowShareModule, role } = this.state
        return (
            <TouchableOpacity activeOpacity={1} style={[styles.flex]}>
                <View style={[styles.line, styles.middle, styles.center, { height: Display.w1(150), backgroundColor: '#ffffff', borderTopLeftRadius: 6, borderTopRightRadius: 6 }]}>
                    {
                        this.props.role == 2 || this.props.role == 3 ?
                            <TouchableOpacity style={[styles.center, styles.middle, { flex: 1 }]} activeOpacity={0.2} onPress={
                                () => {
                                    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "TeamRecruitNormalPoster", options: { role: 1, merchantCode: this.props.id, isShowRolesStatus: 2 } });
                                }
                            }>
                                <View style={[styles.centerView]}>
                                    <View style={[styles.centerView, { width: 48, height: 48 }]}>
                                        <Image style={{ width: 40, height: 40 }} source={require("./img/poster.png")} />
                                    </View>

                                    <TextView style={{ fontSize: 12, color: '#323232', marginTop: 5 }}>事业合伙人海报</TextView>
                                </View>
                            </TouchableOpacity>
                            :
                            null
                    }

                    <TouchableOpacity style={[styles.center, styles.middle, { flex: 1 }]} activeOpacity={0.2} onPress={
                        () => {
                            DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "TeamRecruitNormalPoster", options: { role: 0, merchantCode: this.props.id, isShowRolesStatus: 1 } });
                        }
                    }>
                        <View style={[styles.centerView]}>
                            <View style={[styles.centerView, { width: 48, height: 48 }]}>
                                <Image style={{ width: 40, height: 40 }} source={require("./img/poster.png")} />
                            </View>
                            <TextView style={{ fontSize: 12, color: '#323232', marginTop: 5 }}>共享合伙人海报</TextView>
                        </View>
                    </TouchableOpacity>

                    {
                        this.props.role == 2 || this.props.role == 3 ?
                            <TouchableOpacity activeOpacity={0.2} onPress={() => { this.getShareUrlInfoFriend(1); }} style={[styles.center, styles.middle, { flex: 1 }]}>
                                <View style={[styles.centerView]}>
                                    <Image style={{ width: 48, height: 48 }} source={require("./img/huanxinIM/IMBusinessManager.png")} />
                                    <TextView style={{ fontSize: 12, color: '#323232', marginTop: 5 }}>邀请事业合伙人</TextView>
                                </View>
                            </TouchableOpacity>
                            :
                            null
                    }
                    <TouchableOpacity activeOpacity={0.2} onPress={() => { this.getShareUrlInfoFriend(0); }} style={[styles.center, styles.middle, { flex: 1 }]}>
                        <View style={[styles.centerView]}>
                            <Image style={{ width: 48, height: 48 }} source={require("./img/huanxinIM/IMsalesman.png")} />
                            <TextView style={{ fontSize: 12, color: '#323232', marginTop: 5 }}>邀请共享合伙人</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
                {
                    isShowShareModule ?
                        <ShareModule
                            ref={(ref) => {
                                this.shareModuleHandle = ref
                            }}
                            type={'invite'}
                            titleString={titleString}
                            descriptionString={descriptionString}
                            imgUrl={image}
                            extraData={{
                                role: role,
                                merchantCode: id,
                            }}
                            merchantCode={id}
                            isShow={false}
                            userId={api.d.user ? api.d.user.id : null} /> : null
                }

            </TouchableOpacity>
        );
    }
}

export default ShareInvitationStaff;
