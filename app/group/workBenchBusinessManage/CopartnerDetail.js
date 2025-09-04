import React, { Component } from 'react'
import {
    View, Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    SafeAreaView,
    ScrollView, Alert, AlertIOS, Dimensions, DeviceEventEmitter,
    Platform
} from 'react-native'
// tools
import Display from "../../core/Display"
import comstyles from "../../core/styles"
import constant from "../../core/constant"
import util from "../../core/util"
// components
import NavView from "../../core/NavView"
import TitleBar from '../../component/TitleBar'
import press from "../../core/press"
import TeamManagerDtInvite from '../TeamManagerDtInvite'
import ShareInvitationStaff from "../../ShareInvitationStaff"
import ShareMerchantClerk from "../../ShareMerchantClerk"
import styles from './styles/CopartnerStyle'
import comStyles from "../../core/styles"

import OptionItem from '../components/OptionItem'
import MultiView from "../../component/multiview"
import Toast from "react-native-root-toast"
import BottomPop from '../TeamManage/components/bottomPop'
import TextView from "../../component/TextView";


import ComponentOrderList from './components/ComponentOrderList'

import { captureRef } from "react-native-view-shot"


// api
import { getPartnerInfo, UpdateUpClerkRole } from "../../core/api/TeamManage/index"

import { getCountInfo, delectClerk, getOrdersByclerk } from "../../core/api/BusinessManage"

import api from "../../core/api"

function isEmptyObject(obj) {
    for (var key in obj) {
        return false
    }
    return true
}

export default class Copartner extends NavView {
    constructor(props) {
        super(props)
        const { userId, clerkId, companyCode, userCode, companyName } = props.navigation.state.params
        this.state = {
            compartnerInfo: props.navigation.state.params, // 用户的基本信息
            compartnerSalesInfo: { },

            loadingStatus: 'loading',
            titleView: props.navigation.state.params.role === 0 ? '共享合伙人' :
                props.navigation.state.params.role === 1 ? '事业合伙人' : '企业管理',
            shareShow: false,
            clerkData: props.navigation.state.params, // 用户数据
            merchantInfo: null, // 公司的数据
            shareCustomerShow: false,

            // 第二期
            isPop: 'hidden',
            PopArray: [
                '删除合伙人'
            ],
            GetCopartnerData: {
                storeCode: companyCode,
                userCode: userCode
            },
            partnerInfoData: {
                selfData: {
                    "brokerage": 0,
                    "orderAmount": 0,
                    "orderCount": 0
                },
                subData: {
                    "brokerage": 0,
                    "orderAmount": 0,
                    "orderCount": 0
                }
            },
            delectClerkData: {
                id: clerkId,
                merchantCode: companyCode,
            },
            storeCode: companyCode,
            userCode: userCode,
            screenH: null,
            isShowPop: false,
            companyName: companyName
        }
    }
    componentWillMount() {
        this.apiGetPartnerInfo()
    }
    _onLayout = (e) =>{
        // console.log('夫节点高度:', e.nativeEvent.layout.height)
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({
            screenH: height,
            isShowPop: true
        })
    }
    // 1. view
    render() {
        let titleString = "诚邀您的加入"
        let imageUrl = null
        if (this.state.clerkData && this.state.clerkData.bg && this.state.clerkData.bg.length > 0) {
            imageUrl = util.resizeImg(this.state.clerkData.bg[0], 500, 400)
        } else {
            if (this.state.merchantInfo && this.state.merchantInfo.bgUrls && this.state.merchantInfo.bgUrls.length > 0) {
                imageUrl = util.resizeImg(this.state.merchantInfo.bgUrls[0], 500, 400);
            }
        }
        return (
            <View style={{ flex: 1 }}  onLayout={this._onLayout}>
                <TitleBar leftView={this.getBackView()} titleView={this.state.titleView} rightView={this.rightView()}></TitleBar>
                <MultiView status={this.state.loadingStatus} renderContentView={this.renderView} />
                {/* <BottomPop data={this.state.PopArray} handleOption={this.handleOption} cancle={this.cancelPop} status={this.state.isPop}></BottomPop> */}
                <View style={{position: 'absolute', zIndex: 9}}>
                    {
                        this.state.isShowPop ?
                        <BottomPop screenH={this.state.screenH} data={this.state.PopArray} handleOption={this.handleOption} cancle={this.cancelPop} status={this.state.isPop}></BottomPop> : null
                    }
                </View>
                {
                    this.state.clerkData && api.d.user && this.state.clerkData.userId.toString() == api.d.user.id ?
                        <View style={[{ position: 'absolute', top: -Display.w1(500) }]}>
                            {this.shotClerkCard()}
                        </View> : null
                }
                {
                    this.state.titleView === '事业合伙人' && api.d.user && this.state.compartnerInfo.userId == api.d.user.id ?
                    this.managerDtInviteView() : this.handleShareClerkView()
                }
                {
                    this.state.shareShow ?
                        <TouchableOpacity style={[comstyles.absolute, { height: constant.WINDOW.height, width: constant.WINDOW.width, backgroundColor: "#40404070" }]} mOpacity={1} onPress={() => { this.setState({ shareShow: false }) }}>
                            <View style={[comstyles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                                <ShareInvitationStaff
                                    odeString={this.state.clerkData ? this.state.clerkData.companyCode : null}
                                    titleString={titleString}
                                    onPress={() => { this.setState({ shareShow: false }) }}
                                    imgUrl={imageUrl}
                                    role={1}
                                    type="merchant_clerk"
                                    id={this.state.clerkData ? this.state.clerkData.companyCode : null}
                                    userId={this.state.clerkData ? this.state.clerkData.userId.toString() : ""} />
                            </View>
                        </TouchableOpacity> : null
                }
                {
                    this.state.shareCustomerShow && this.state.clerkData ?
                        <TouchableOpacity style={
                            [comstyles.absolute, { height: constant.WINDOW.height, width: constant.WINDOW.width, backgroundColor: "#40404070" }]}
                            mOpacity={1}
                            onPress={() => { this.setState({ shareCustomerShow: false }) }}>
                            <View style={[comstyles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                                <ShareMerchantClerk
                                    userCode={this.state.clerkData.userCode}
                                    data={this.state.clerkData}
                                    isMine={true}
                                    headImg={this.state.clerkData.headimg}
                                    codeString={this.state.clerkData.companyCode}
                                    content={this.clerkTitleString}
                                    titleString={this.clerkTitleString}
                                    onPress={() => { this.setState({ shareCustomerShow: false }) }}
                                    imgUrl={this.clerkImgUrl}
                                    type="merchant_clerk"
                                    id={this.state.clerkData.clerkId.toString()}
                                    userId={this.state.clerkData.userId.toString()} />
                            </View>
                        </TouchableOpacity> : null
                }
            </View>
        )
    }
    rightView = () => {
        return (
            <View style={[styles.middle, styles.line]}>
                <TouchableOpacity style={[styles.centerView, styles.rightIconBox]} onPress={press.onPress(this.optionHandle)}>
                    <Text style={styles.Points}>
                        ...
                    </Text>
                </TouchableOpacity>
            </View>
        )
    }
    managerDtInviteView = () => {
        return (
            <View style={[comstyles.absolute, { flexWrap: "wrap", right: 0, bottom: Display.w1(100) }]}>
                <TeamManagerDtInvite ref={(ref) => { this.dtInvite = ref; }} inviteCustomer={() => {
                    this.shareClerkView();
                }} inviteSaver={() => {
                    this.setState({ shareShow: true });
                }}></TeamManagerDtInvite>
            </View>
        )
    }
    handleShareClerkView = () => {
        return (
            <View style={[comStyles.absolute, styles.shareFriendsCard]}>
                <TouchableOpacity style={[comStyles.centerView]} onPress={() => this.shareClerkView()}>
                    <Image
                        style={styles.shearImgBox}
                        source={require("../../img/merchant/group/share_agent_plus.png")} />
                    <View style={styles.shearFontBox}>
                        <Text style={styles.shearFont}>
                            邀请客户
                        </Text>
                    </View>
                </TouchableOpacity>
            </View>
        )
    }
    renderView = () => {
        return (
            <View style={{ flex: 1 }}>
                <SafeAreaView>
                    <ScrollView style={{ paddingBottom: Display.w1(20) }}>
                        <View style={[styles.ProfileInfoBox]}>
                            {
                                this.profileInfoView(this.state.partnerInfoData)
                            }
                        </View>
                        <View style={[styles.inMiddel]}>
                            {
                                this.ScoreDataView(this.state.partnerInfoData.selfData, this.state.partnerInfoData.subData)
                            }
                        </View>
                        {
                            this.state.partnerInfoData.role === 0 ? null :  <View style={[styles.inMiddel]}>
                                <View style={[styles.PerformanceCard]}>
                                    {this.PerformanceItemView(0, this.state.partnerInfoData.selfData)}
                                    {this.PerformanceItemView(1, this.state.partnerInfoData.subData)}
                                </View>
                            </View>
                        }

                        <View style={{ flexDirection: 'row', marginTop: Display.w1(20), marginLeft: Display.w1(16) }}>
                            <Text style={{ fontSize: 16 }}>
                                TA的销售列表
                            </Text>
                        </View>
                        <View style={[styles.inMiddel, styles.sellListWrap]}>
                            <ComponentOrderList userCode={this.state.userCode} storeCode={this.state.storeCode} navMore={this.navSellListMore}></ComponentOrderList>
                        </View>
                    </ScrollView>
                </SafeAreaView>
            </View>
        )
    }
    // 1.1 headimg name company role
    profileInfoView = (e) => {
        const {
            name, headImg, subData, selfData, role, subNum
        } = e
        return (
            <View style={styles.proFileInfoCard}>
                <View style={styles.userInfoBox}>
                    <View style={{ marginRight: Display.w1(8) }}>
                        <Image
                            style={[styles.headImgBox]}
                            resizeMode={'cover'}
                            source={{ uri: headImg }}>
                        </Image>
                        {/* <Image width={Display.w1(45)} height={Display.w1(45)} borderRadius={Display.w1(8)}></Image> */}
                    </View>
                    <View style={{ justifyContent: 'center' }}>
                        <View style={styles.userIdentityBox}>
                            <View style={styles.nameFontBox}>
                                <TextView style={styles.nameFont} numberOfLines={1}>
                                    {name}
                                </TextView>
                            </View>
                            <View style={[styles.bussinessTagFontBox, role === 0 ? styles.isShareClientFontBox : {}]}>
                                <TextView style={[styles.bussinessTagFont, role === 0 ? styles.isShareClientFont : {}]}>
                                    {role === 0 ? '共享合伙人' : role === 1 ? '事业合伙人' : '企业管理'}
                                </TextView>
                            </View>
                        </View>
                        <View>
                            <Text style={styles.companyFont}>
                                { this.state.companyName }
                            </Text>
                        </View>
                    </View>
                </View>
                <View style={[styles.optionCard, styles.flexSpaceBetween]}>
                    <OptionItem navBottomRouter={this.navBottomRouter} name={'客户管理'} value={'查看我的用户'}></OptionItem>
                    {
                        role === 1 ?
                            <OptionItem navBottomRouter={this.navBottomRouter} name={'旗下精英'} value={`旗下精英：${subNum}人`}></OptionItem> : null
                    }
                    <OptionItem navBottomRouter={this.navBottomRouter} name={'商家主页'} value={'前往商家主页'}></OptionItem>

                </View>
            </View>
        )
    }
    // 1.3 sales record
    ScoreDataView = (selfData, subData) => {
        const orderAmount = (selfData.orderAmount + subData.orderAmount) / 100
        const brokerage = (selfData.brokerage + subData.brokerage) / 100
        const orderCount = (selfData.orderCount + subData.orderCount)
        return (
            <View style={styles.scoreDataCard}>
                {
                    this.DistributionView('累计销售额(元)', value = orderAmount)
                }
                <View style={styles.supLine}></View>
                {
                    this.DistributionView('累计销售(单)', value = orderCount)
                }
                <View style={styles.supLine}></View>
                {
                    this.DistributionView('提成(元)', value = brokerage)
                }
            </View>
        )
    }
    DistributionView = (name, value) => {
        return (
            <View style={[{ height: Display.w1(49), marginTop: Display.w1(16) }]}>
                <Text style={[styles.scoreFont, styles.scoreFontValue]}>
                    {value}
                </Text>
                <Text style={[styles.scoreFont, styles.scoreFontName]}>
                    {name}
                </Text>
            </View>
        )
    }
    // 1.4 mine and c
    PerformanceItemView = (status, data) => {
        const {
            brokerage, orderAmount, orderCount
        } = data
        return (
            <View>
                <View style={[styles.performanceNameBox]}>
                    <Text style={[styles.performanceTitleFont]}>
                        {status === 0 ? '我的业绩' : '我的合伙人'}
                    </Text>
                </View>
                <View style={[styles.flexSpaceBetween, status === 0 ? styles.performanceMarginBottom : {}]}>
                    <View style={[styles.performanceContentItem]}>
                        <Text style={styles.performanceNameFont}>
                            累计销售额（元）
                        </Text>
                        <Text style={styles.performanceValueFont}>
                            {orderAmount / 100}
                        </Text>
                    </View>
                    <View style={[styles.performanceContentItem, styles.sellSupLine]}>
                        <Text style={styles.performanceNameFont}>
                            销售订单（单）
                        </Text>
                        <Text style={styles.performanceValueFont}>
                            {orderCount}
                        </Text>
                    </View>
                    <View style={[styles.performanceContentItem]}>
                        <Text style={styles.performanceNameFont}>
                            提成（元）
                        </Text>
                        <Text style={styles.performanceValueFont}>
                            {brokerage / 100}
                        </Text>
                    </View>
                </View>
            </View>
        )
    }
    // 1.6 微信客户分享
    shotClerkCard = () => {
        if (!this.state.clerkData) {
            return null;
        }
        let data = this.state.clerkData
        let mName = data.clerkName ? data.clerkName : "我的名字"
        let role = data.role ? data.role : "职位"
        // let phone = data.phone ? data.phone : "电话"
        let company = data.companyName ? data.companyName : ""
        if (mName && company) {
            this.clerkTitleString = company + " " + mName
        }

        let merchantBg = "";
        if (data.bg && data.bg.length > 0) {
            merchantBg = api.toSource(util.resizeImg(data.bg[0], 300, 300));
        } else {
            if (this.state.merchantInfo && this.state.merchantInfo.bgUrls && this.state.merchantInfo.bgUrls.length > 0) {
                merchantBg = api.toSource(util.resizeImg(this.state.merchantInfo.bgUrls[0], 300, 300));
            }
        }
        let img = null;
        if (data.clerkImg) {
            img = api.toSource(data.clerkImg);
        }
        return (
            <View style={[comstyles.centerView, { width: Display.w1(375), height: Display.w1(306), backgroundColor: "#ffffff" }]} ref={(ref) => { this.clerkView = ref; }}>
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
                    elevation: 5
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
                    <View style={[comstyles.line, comstyles.middle, { marginLeft: Display.w1(15), marginTop: Display.w1(18) }]}>
                        {
                            img ?
                                <Image style={{ borderRadius: 4, width: Display.w1(56), height: Display.w1(56) }} source={img} />
                                :
                                null
                        }
                        <View style={{ marginLeft: Display.w1(15), width: Display.w1(190) }}>
                            <View style={[comstyles.line, comstyles.bottom]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ fontSize: 16, color: '#323232', width: Display.w1(120) }}>
                                    {mName}
                                </TextView>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ fontSize: 12, color: '#a0a0a0', marginLeft: Display.w1(12), width: Display.w1(120) }}>
                                    {role}
                                </TextView>
                            </View>
                            <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{ marginTop: Display.w1(10), width: Display.w1(170) }}>
                                {company}
                            </TextView>
                        </View>
                        <View style={{ width: 1, height: Display.w1(50), backgroundColor: '#eee' }} />
                        <TouchableOpacity style={{ marginLeft: Display.w1(20) }}>
                            <Image source={require("../../img/clerk/phone.png")} style={{ width: Display.w1(18), height: Display.w1(18) }}></Image>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        )
    }
    // 2. apis
    apiGetPartnerInfo = () => {
        this.setState({
            loadingStatus: 'loading'
        })
        getPartnerInfo(this.state.GetCopartnerData, this.getInfoSuccess, this.getInfoError)
    }
    getInfoSuccess = (status, resultCode, message, data) => {
        console.log('用户详细信息：', data)
        this.setState({
            loadingStatus: 'content'
        })
        if (!isEmptyObject(data)) {
            this.setState({
                partnerInfoData: data
            })
        }
    }
    getInfoError = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content'
        })
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }
    // 2.1 获取业务员基础信息
    // 2.2 删除合伙人
    apiDelectClerk = () => {
        this.setState({
            loadingStatus: 'loading'
        })
        delectClerk(this.state.delectClerkData, this.delectClerkSuccess, this.delectClerkError);
    }
    delectClerkSuccess = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content'
        })
        Toast.show("删除成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        DeviceEventEmitter.emit("updateClerkRole");
        this.exitView()
    }
    delectClerkError = (status, resultCode, message, data) => {
        DeviceEventEmitter.emit("updateClerkRole");
        this.exitView()
        Toast.show("删除失败", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }
    // 2.3 获取

    optionHandle = () => {
        this.setState({
            isPop: 'show'
        })
    }
    cancelPop = () => {
        this.setState({
            isPop: 'hidden'
        })
    }
    delecClert = () => {
        util.AlertDialog(
            "删除共享合伙人",
            "删除身份视为名片包括旗下所有合伙人此操作无法撤回，是否要删除？",
            this.comfireDelectClerk
        )
    }
    comfireDelectClerk = () => {
        this.apiDelectClerk()
    }
    // 4. data active
    //分享邀请客户截图布局
    shareClerkView = () => {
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
                this.setState({
                    shareCustomerShow: true
                })
            }
        ).catch(
            (error) => {
                this.setState({
                    shareCustomerShow: true
                })
            }
        );
    }
    handleOption = (e) => {
        this.setState({
            isPop: 'hidden'
        })
        if (e === '删除合伙人') {
            this.delecClert()
        }
    }
    // 3. router
    navBottomRouter = (e) => {
        switch (e) {
            case '客户管理':
                this.openView('ClientListByCopartner', {
                    code: this.state.userCode ? this.state.userCode : '',
                    isShowButton: false
                })
                break
            case '商家主页':
                this.openView('GuideRealEstate', {
                    userId: this.state.compartnerInfo.userId.toString() ? this.state.compartnerInfo.userId.toString() : '',
                    code: this.state.compartnerInfo.companyCode ? this.state.compartnerInfo.companyCode : '',
                    tagCode: ''
                })

                // util.touchRouterWechat(this.state.compartnerInfo.companyCode,'home',  {
                //     userId: this.state.compartnerInfo.userId.toString() ? this.state.compartnerInfo.userId.toString() : '',
                //     code: this.state.compartnerInfo.companyCode ? this.state.compartnerInfo.companyCode : '',
                //     tagCode: ''
                // });
                break
            case '旗下精英':
                this.openView('OwnerClients', {
                    merchantCode: this.state.compartnerInfo.companyCode
                })
                break
        }
    }
    navSellListMore = (e) => {
        // console.log(this.props.navigation.state.params)
        // console.log(e)
        // return
        this.openView('SellListByCopartner', { copartnerInfo: this.props.navigation.state.params, currentIndex: e })
    }
}
