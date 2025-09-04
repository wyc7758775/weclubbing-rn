import React, { Component } from 'react'
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert, Platform } from 'react-native'
import { captureRef } from "react-native-view-shot"

import ShareMerchantClerk from "../../../ShareMerchantClerk"
import TextView from "../../../component/TextView";



import comStyles from "../../../core/styles"
import Display from "../../../core/Display"
import constant from "../../../core/constant"
import api from "../../../core/api"
import util from "../../../core/util";




export default class ComponentShareFriend extends Component {
    constructor(props) {
        super(props)
        this.clerkInfo = { ...props }
        this.state = {
            shareCustomerShow: true
        }
        this.wHeight = constant.WINDOW.height
    }

    componentWillMount() {
        console.log('共享的组件内容:', this.clerkInfo)
        // this.loadInfo()
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.wHeight = height;
    }

    render() {
        return (
            <View onLayout={this._onLayout} style={[comStyles.container, styles.positionAbsolute]}>
                {
                    this.clerkInfo && api.d.user && this.clerkInfo.userId === api.d.user.id ?
                        this.shotClerkCardView() : null
                }
                { this.buttonView() }
                {
                    this.state.shareCustomerShow ? this.shareCustomerShowView() : null
                }
            </View>
        )
    }
    buttonView = () => {
        return (
            <View style={[comStyles.absolute, styles.shareFriendsCard]}>
                <TouchableOpacity style={[comStyles.centerView]} onPress={() => this.handleShareClerk()}>
                    <Image
                        style={styles.shearImgBox}
                        source={require("../../../img/merchant/group/share_agent_plus.png")} />
                    <View style={styles.shearFontBox}>
                        <Text style={styles.shearFont}>
                            邀请客户
                        </Text>
                    </View>
                </TouchableOpacity>
            </View>
        )
    }
    // apis
    loadInfo = () => {
        if (this.clerkInfo && this.clerkInfo.merchantCode) {
            api.merchantInfo(this.clerkInfo.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }

    }
    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ merchantInfo: data });
        }
    }
    merchantInfoError = (status, resultCode, message, data) => {
        this.setState({ status: 'content' })
    }
    shotClerkCardView = () => {
        if (!this.clerkInfo) {
            return null;
        }
        let data = this.clerkInfo;
        let mName = "我的名字";
        if (data.name) {
            mName = data.name;
        }
        let role = "职位";
        if (data.role) {
            role = data.role;
        }

        let company = "";
        if (data.merchantName) {
            company = data.merchantName;
        }
        if (mName && company) {
            this.clerkTitleString = company + " " + mName
        }

        let merchantBg = "";
        if (data.merchantBgUrls && data.merchantBgUrls.length > 0) {
            merchantBg = api.toSource(util.resizeImg(data.merchantBgUrls[0], 300, 300));
        } else {
            if (this.state.merchantInfo && this.state.merchantInfo.bgUrls && this.state.merchantInfo.bgUrls.length > 0) {
                merchantBg = api.toSource(util.resizeImg(this.state.merchantInfo.bgUrls[0], 300, 300));
            }
        }
        let img = null;
        if (data.headimg) {
            img = api.toSource(data.headimg);
        }
        return (
            <View style={[comStyles.absolute, { top: -Display.w1(500) }]}>
                <View style={[comStyles.centerView, { width: Display.w1(375), height: Display.w1(306), backgroundColor: "#ffffff" }]} ref={(ref) => { this.clerkView = ref; }}>
                    <View style={{
                        paddingBottom: Display.w1(15),
                        width: Display.w1(345),
                        borderWidth: 1,
                        borderRadius: 8,
                        borderColor: "#eeeeee",
                        backgroundColor: '#fff',
                        shadowColor: "rgba(0, 0, 0, 0.16)",
                        shadowOffset: {
                            width: 0,
                            height: 1
                        },
                        shadowRadius: 2,
                        shadowOpacity: 1,
                        elevation: 5,
                    }}>
                        {
                            this.data && this.data.merchantCode && this.data.merchantCode != "temporary" ?
                                <TouchableOpacity onPress={this.openMerchant} style={{ overflow: 'hidden' }}>
                                    <Image style={{ borderTopLeftRadius: 6, borderTopRightRadius: 6, width: Display.w1(345), height: Display.w1(200) }} source={merchantBg}></Image>
                                </TouchableOpacity>
                                :
                                <View>
                                    <Image style={{ borderTopLeftRadius: 6, borderTopRightRadius: 6, width: Display.w1(345), height: Display.w1(200) }} source={merchantBg}></Image>
                                </View>
                        }
                        <View style={[comStyles.line, comStyles.middle, { marginLeft: Display.w1(15), marginTop: Display.w1(18) }]}>
                            {
                                img ?
                                    <Image style={{ borderRadius: 4, width: Display.w1(56), height: Display.w1(56) }} source={img} />
                                    :
                                    null
                            }
                            <View style={{ marginLeft: Display.w1(15), width: Display.w1(190) }}>
                                <View style={[comStyles.line, comStyles.bottom]}>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ fontSize: 16, color: '#323232', width: Display.w1(120) }}>{mName}</TextView>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ fontSize: 12, color: '#a0a0a0', marginLeft: Display.w1(12), width: Display.w1(120) }}>{role}</TextView>
                                </View>
                                <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{ marginTop: Display.w1(10), width: Display.w1(170) }}>{company}</TextView>
                            </View>
                            <View style={{ width: 1, height: Display.w1(50), backgroundColor: '#eee' }} />
                            <TouchableOpacity style={{ marginLeft: Display.w1(20) }}>
                                <Image source={require("../../../img/clerk/phone.png")} style={{ width: Display.w1(18), height: Display.w1(18) }}></Image>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>

        )
    }
    shareCustomerShowView = () => {
        return (
            <TouchableOpacity
                style={[comStyles.absolute, { height: this.wHeight, width: constant.WINDOW.width, backgroundColor: "#40404070", top: 0, left: 0 }]}
                mOpacity={1}
                onPress={() => { this.setState({ shareCustomerShow: false }) }}>
                <View style={[comStyles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                    <ShareMerchantClerk
                        data={this.clerkInfo}
                        userCode={this.clerkInfo.userCode}
                        headImg={this.clerkInfo.headimg}
                        codeString={this.clerkInfo.merchantCode}
                        id={this.clerkInfo.clerkId}
                        userId={this.clerkInfo.userId}
                        content={this.clerkTitleString}
                        titleString={this.clerkTitleString}
                        isMine={true}
                        onPress={() => { this.setState({ shareCustomerShow: false }) }}
                        imgUrl={this.clerkImgUrl}
                        type="merchant_clerk"
                    />
                </View>
            </TouchableOpacity>
        )
    }
    // active data
    handleShareClerk = () => {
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
                        this.clerkImgUrl = 'file:///' + uri;
                    } else {
                        this.clerkImgUrl = uri;
                    }
                    this.setState({ shareCustomerShow: true });
                }
            ).catch(
                (error) => {
                    Alert.alert('嫌你这样的学徒')
                    this.setState({ shareCustomerShow: true });
                }
            );
        }

    }
}




const styles = StyleSheet.create({
    positionAbsolute: {
        // position: 'absolute',
        // top: 0,
        // left: 0,
        // width: constant.WINDOW.width,
        // height: this.wHeight
    },
    shearImgBox: {
        width: Display.w1(50),
        height: Display.w1(50),
        resizeMode: "contain",
    },
    shearFontBox: {
        backgroundColor: 'white',
        padding: Display.w1(4),
        borderRadius: Display.w1(10),
        overflow: 'hidden',
        marginTop: Display.w1(-16),
        elevation: 20,
        shadowOffset: { width: 0, height: 0 },
        shadowColor: 'black',
        shadowOpacity: 1,
        shadowRadius: 5
    },
    shearFont: {
        color: global_mainColor.mainColor,
        fontSize: util.displayFontSizeLock(11)
    },
    shareFriendsCard: {
        right: Display.w1(12),
        bottom: Display.w1(100)
    }
})
