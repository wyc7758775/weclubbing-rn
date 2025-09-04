import React, { Component } from 'react'
import { View, Text, Image, TouchableOpacity, StyleSheet, Platform } from 'react-native'
import { captureRef } from "react-native-view-shot"
import ShareMerchantClerk from "../../../ShareMerchantClerk"
import TextView from "../../../component/TextView";

import Display from "../../../core/Display"
import comStyles from "../../../core/styles"
import constant from '../../../core/constant'
import util from "../../../core/util"
import api from "../../../core/api"

export default class CopartnerListByMore extends Component {
    constructor(props) {
        super(props)

        this.state = {
            merchantInfo: null,
            isCopartner: false,
            shareCustomerShow: false,
            isShowShotClerkCardView: false
        }
    }
    componentWillMount() {
        this.loadInfo()
    }
    render() {
        const { merchantInfo } = this.state
        return (
            <View style={styles.container}>
                {this.emptyImgView()}
                {
                    merchantInfo ? this.noCopartnerView() : this.isCopartnerView()
                }
                {
                    merchantInfo ? this.handleShareClerkView() : null
                }
                {
                    api.d.user && api.d.user.merchantCode && this.state.isShowShotClerkCardView ?
                        this.shotClerkCardView() : null
                }
                {
                    this.state.shareCustomerShow ? this.shareCustomerShowView() : null
                }
            </View>
        )
    }
    emptyImgView = () => {
        return (
            <View style={[styles.container, styles.flexRow, styles.flexEnd]}>
                <Image
                    resizeMode='cover'
                    style={styles.imgBox}
                    source={require('../../../img/ground/empty.png')}
                ></Image>
            </View>
        )
    }
    handleShareClerkView = () => {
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
    isCopartnerView = () => {
        return (
            <View style={[styles.container, styles.flexRow, { justifyContent: 'center', alignItems: 'flex-start' }]}>
                <TouchableOpacity style={[styles.flexRow, styles.addContainer]} onPress={() => this.navMerchantClerkSearch()}>
                    <View style={[styles.flexRow, styles.addBox, styles.flexCenter]}>
                        <Text style={[styles.addBoxFont]}>
                            +
                        </Text>
                    </View>
                    <View style={styles.hitsBox}>
                        <Text style={[styles.hintsFont, styles.marginBottomFont]}>
                            你暂时没有客户哦
                    </Text>
                        <Text style={styles.hintsFont}>
                            点击申请共享合伙人
                    </Text>
                    </View>
                </TouchableOpacity>
            </View>

        )
    }
    noCopartnerView = () => {
        return (
            <View style={[styles.container, styles.flexRow, { justifyContent: 'center', alignItems: 'flex-start', marginTop: Display.w1(20) }]}>
                <Text style={styles.hintsFont}>
                    你暂时还没有客户哦
               </Text>
            </View>
        )
    }
    shotClerkCardView = () => {
        if (!api.d.user && !api.d.user.merchantCode) {
            Alert.alert('吹啊')
            return null;
        }
        let data = api.d.user
        let mName = data.nickname ? data.nickname : "我的名字"
        let role = data.merchantPermissions ? data.merchantPermissions : "职位"
        let company = this.state.merchantInfo.name ? this.state.merchantInfo.name : ''
        if (mName && company) {
            this.clerkTitleString = company + " " + mName
        }

        let merchantBg = "";
        if (this.state.merchantInfo && this.state.merchantInfo.bgUrls && this.state.merchantInfo.bgUrls.length > 0) {
            merchantBg = api.toSource(util.resizeImg(this.state.merchantInfo.bgUrls[0], 300, 300));
        }
        let img = null;
        if (data.userHeadimg) {
            img = api.toSource(data.userHeadimg);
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
                            this.clerkInfo && this.clerkInfo.merchantCode != "temporary" ?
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
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ fontSize: 12, color: '#a0a0a0', marginLeft: Display.w1(12), width: Display.w1(120) }}>
                                        {role === 1 ? '事业合伙人' : '共享合伙人'}
                                    </TextView>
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
        const { merchantCode, code, id, headimg, name, merchantPermissions, nickname } = api.d.user
        this.wHeight = constant.WINDOW.height
        this.clerkInfo = {
            merchantCode: merchantCode,
            userCode: code,
            clerkId: this.state.merchantInfo.id,
            userId: id,
            headimg: headimg,
            name: name,
            role: merchantPermissions,
            merchantName: nickname,
            merchantBgUrls: this.state.merchantInfo.bgUrls && this.state.merchantInfo.bgUrls[0] ? this.state.merchantInfo.bgUrls[0] : "",
        }
        if (Platform.isPad){
            TabHeight = 50;
        }else {
            TabHeight = 66;
        }
        return (
            <TouchableOpacity
                style={[comStyles.absolute, { height: this.wHeight, width: constant.WINDOW.width, backgroundColor: "#40404070", top: 0, left: 0 }]}
                mOpacity={1}
                onPress={() => { this.setState({ shareCustomerShow: false }) }}>
                <View style={[comStyles.absolute, { width: constant.WINDOW.width, bottom: TabHeight }]}>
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
    // apis
    loadInfo = () => {
        if (api.d.user && api.d.user.merchantCode) {
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }

    }
    merchantInfoSuccess = (status, resultCode, message, data) => {
        console.log('自己的企业的信息:', data)
        if (data) {
            this.setState({
                merchantInfo: data,
                isShowShotClerkCardView: true
            })
        }
    }
    // data active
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
                    console.log(error)
                    this.setState({ shareCustomerShow: true });
                }
            );
        }

    }
    navMerchantClerkSearch = () => {
        this.props.navMerchantClerkSearch()
    }
}

const mainColor = global_mainColor.mainColor
const mainFontSize = 16
const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    flexRow: {
        flexDirection: 'row',
    },
    flexCenter: {
        alignItems: 'center',
        justifyContent: 'center'
    },
    flexColumn: {
        flexDirection: 'column',
    },
    flexEnd: {
        justifyContent: 'center',
        alignItems: 'flex-end'
    },
    imgBox: {
        width: Display.w1(195),
        height: Display.w1(170)
    },
    addBox: {
        width: Display.w1(48),
        height: Display.w1(48),
        borderRadius: Display.w1(8),
        borderWidth: Display.w1(2),
        borderColor: mainColor,
        borderStyle: 'solid'
    },
    addBoxFont: {
        fontSize: util.displayFontSizeLock(40),
        color: mainColor
    },
    hitsBox: {
        marginLeft: Display.w1(8)
    },
    hintsFont: {
        fontSize: util.displayFontSizeLock(mainFontSize),
        color: mainColor
    },
    addContainer: {
        marginTop: Display.w1(20),
        justifyContent: 'center',
        alignItems: 'center'
    },
    marginBottomFont: {
        marginBottom: Display.w1(8)
    },
    // 邀请客户按钮
    shareFriendsCard: {
        right: Display.w1(12),
        bottom: Display.w1(100)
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
        fontSize:util.displayFontSizeLock(11)
    },
})