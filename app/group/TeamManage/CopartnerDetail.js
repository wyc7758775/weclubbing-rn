import React, { Component } from 'react'
import { View, Text, SafeAreaView, ScrollView, Dimensions, Image, TouchableOpacity, Alert, DeviceEventEmitter } from 'react-native'
// 1.components
import NavView from '../../core/NavView'
import TitleBar from '../../component/TitleBar'
import { styles } from './styles/CopartnerDetailStyles'
import {SellList} from '../../group/businessManage/components/SellList'
import OptionItem from '../components/OptionItem' // 客户管理 、 旗下精英 、 商家主页
import BottomPop from './components/bottomPop'
import MultiView from "../../component/multiview"

// 2. tools
import Display from "../../core/Display"
const { height, width } = Dimensions.get('window')
import press from "../../core/press"
import Toast from "react-native-root-toast"

// 3.contacts
import { getPartnerInfo, UpdateUpClerkRole } from "../../core/api/TeamManage/index"
import { delectClerk } from "../../core/api/BusinessManage"

import api from "../../core/api"
import util from "../../core/util"
import TextView from "../../component/TextView";


function isEmptyObject(obj) {
    　　for (var key in obj) {
        　　　　return false
    　　}
    　　return true
}

export default class CopartnerDetail extends NavView {
    constructor(props) {
        super(props)
        const { userCode, role } = props.navigation.state.params.copartnerInfo
        this.state = {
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
            isPop: 'hidden',
            PopArray: [
                '删除合伙人'
            ],
            GetCopartnerData: {
                storeCode: api.d.user ? api.d.user.merchantCode : "",
                userCode: userCode
            },
            deleteClerkData: {
                id: '',
                merchantCode: api.d.user ? api.d.user.merchantCode : "",
            },
            UpdateUpClerkRoleData: {
                merchantCode: api.d.user ? api.d.user.merchantCode : "",
                hisUserId: '',
                clerkId: '',
                role: role === 0 ? 1 : 0
            },
            loadingStatus: 'loading',
            userId: null,
            clerkId: null,
            userCode: userCode,
            screenH: null,
            isShowPop: false
        }
    }
    componentWillMount() {
        this.apiGetPartnerInfo()
    }
    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height
        this.isShowPop = true
        this.setState({
            screenH: height,
            isShowPop: true
        })
    }
    render() {
        return (
            <View style={{ flex: 1 }}  onLayout={this._onLayout}>
                <TitleBar leftView={this.getBackView()} titleView={'合伙人详情'} rightView={this.rightView()} />
                {/* {this.renderView()} */}
                <MultiView status={this.state.loadingStatus} renderContentView={this.renderView} />
                {/*<View style={{position: 'absolute'}}>*/}
                {/*    {*/}
                {/*        this.state.isShowPop ?*/}
                {/*        <BottomPop screenH={this.state.screenH} data={this.state.PopArray} handleOption={this.handleOption} cancle={this.cancelPop} status={this.state.isPop}></BottomPop> : null*/}
                {/*    }*/}
                {/*</View>*/}
                { this.bottomPopView() }

            </View>
        )
    }
    bottomPopView = () => {
        if ( this.isShowPop && this.screenH ) {
            return (
                <BottomPop screenH={this.screenH} data={this.state.PopArray} handleOption={this.handleOption} cancle={this.cancelPop} status={this.state.isPop}></BottomPop>
            )
        }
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
                        <View style={[styles.inMiddle]}>
                            {
                                this.ScoreDataView(this.state.partnerInfoData.selfData, this.state.partnerInfoData.subData)
                            }
                        </View>
                        {
                            this.state.partnerInfoData.role === 0 ? null :
                            <View style={[styles.inMiddle]}>
                                <View style={[styles.PerformanceCard]}>
                                    {this.PerformanceItemView(0, this.state.partnerInfoData.selfData)}
                                    {this.PerformanceItemView(1, this.state.partnerInfoData.subData)}
                                </View>
                            </View>
                        }

                        <View style={[styles.inMiddle, styles.sellListWrap]}>
                            <SellList
                                data={this.props.navigation.state.params.copartnerInfo}
                                status={'show'} navMore={this.navSellListMore}></SellList>
                        </View>
                    </ScrollView>
                </SafeAreaView>
            </View>
        )
    }
    rightView = () => {
        return (
            <View style={[styles.middle, styles.line]}>
                <TouchableOpacity style={[styles.centerView, styles.rightIconBox]} onPress={press.onPress(this.optionHandle)}>
                    <TextView style={styles.Points}>
                        ...
                    </TextView>
                </TouchableOpacity>
            </View>
        )
    }
    profileInfoView = (e) => {
        const {
            name, headImg, subData, selfData, role, subNum
        } = e
        return (
            <View style={styles.proFileInfoCard}>
                <View style={styles.userInfoBox}>
                    <View style={{ marginRight: Display.w1(8)}}>
                        <Image
                            style={[styles.headImgBox]}
                            resizeMode={'cover'}
                            source={api.toSource(headImg)}>
                        </Image>
                        <Image width={Display.w1(45)} height={Display.w1(45)} borderRadius={Display.w1(8)}></Image>
                    </View>
                    <View style={{ justifyContent: 'center' }}>
                        <View style={styles.userIdentityBox}>
                            <View style={styles.nameFontBox}>
                                <TextView style={styles.nameFont}>
                                    {name}
                                </TextView>
                            </View>
                        </View>
                        <View>
                            <TextView style={[styles.companyFont, { width: Display.w1(250) }]} numberOfLines={1}>
                                {role === 0 ? '共享合伙人' : role === 2? '商家': '事业合伙人'}
                            </TextView>
                        </View>
                    </View>
                </View>
                {
                    role === 2? null: <View style={[styles.optionCard, styles.flexSpaceBetween]}>
                        {/*<OptionItem navBottomRouter={this.navBottomRouter} name={'TA的客户关系'} value={'查看我的用户'}></OptionItem>*/}
                        { role === 1 ? <OptionItem  fontColor={'#9fa6ab'} navBottomRouter={this.navBottomRouter} name={'旗下精英'} value={`旗下精英：${subNum}人`}></OptionItem> :
                            <OptionItem navBottomRouter={this.navBottomRouter} name={'升为事业合伙人'} value={'可发展旗下精英'}></OptionItem>
                        }
                    </View>
                }

            </View>
        )
    }
    PerformanceItemView = (status, data) => {
        const {
            brokerage, orderAmount, orderCount
        } = data
        return (
            <View>
                <View style={[styles.performanceNameBox]}>
                    <TextView style={[styles.performanceTitleFont]}>
                        {status === 0 ? 'TA的业绩' : 'TA的合伙人'}
                    </TextView>
                </View>
                <View style={[styles.flexSpaceBetween, status === 0 ? styles.performanceMarginBottom : {}]}>
                    <View style={[styles.performanceContentItem]}>
                        <TextView style={styles.performanceNameFont}>
                            累计销售额（元）
                        </TextView>
                        <TextView style={styles.performanceValueFont}>
                            {util.fen2yuan(orderAmount)}
                        </TextView>
                    </View>
                    <View style={[styles.performanceContentItem, styles.sellSupLine]}>
                        <TextView style={styles.performanceNameFont}>
                            销售订单（单）
                        </TextView>
                        <TextView style={styles.performanceValueFont}>
                            {orderCount}
                        </TextView>
                    </View>
                    <View style={[styles.performanceContentItem]}>
                        <TextView style={styles.performanceNameFont}>
                            提成（元）
                        </TextView>
                        <TextView style={styles.performanceValueFont}>
                            {util.fen2yuan(brokerage)}
                        </TextView>
                    </View>
                </View>
            </View>
        )
    }
    ScoreDataView = (selfData, subData) => {
        const orderAmount =  util.fen2yuan(selfData.orderAmount + subData.orderAmount)
        const brokerage = util.fen2yuan(selfData.brokerage + subData.brokerage)
        const orderCount = selfData.orderCount + subData.orderCount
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
                <TextView style={[styles.scoreFont, styles.scoreFontValue]}>
                    {value}
                </TextView>
                <TextView style={[styles.scoreFont, styles.scoreFontName]}>
                    {name}
                </TextView>
            </View>
        )
    }
    // apis
    apiGetPartnerInfo = () => {
        this.setState({
            loadingStatus: 'loading'
        })
        console.log('要查看的业务员的信息', this.state.GetCopartnerData)
        getPartnerInfo(this.state.GetCopartnerData, this.getInfoSuccess, this.getInfoError)
    }
    getInfoSuccess = (status, resultCode, message, data) => {
        console.log('合伙人销售详情:', data)
        let TempPopArray = data.role === 0 ? ['删除合伙人'] :  ['降级为共享合伙人', '删除合伙人']

        this.setState({
            loadingStatus: 'content'
        })
        if (!isEmptyObject(data)) {
            this.setState({
                partnerInfoData: data,
                PopArray: TempPopArray,
            })
        }
    }
    getInfoError = (status, resultCode, message, data) => {
        console.log(message)
        this.setState({
            loadingStatus: 'content'
        })
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }
    // ---------删除该合伙人-----------
    apiDeleteClerk = () => {
        this.setState({
            loadingStatus: 'loading'
        })
        let tempClerkData =   Object.assign({}, this.state.deleteClerkData, {
            id: this.state.partnerInfoData.clerkId
        })
        this.setState({
            deleteClerkData: tempClerkData
        }, () => {
            delectClerk(this.state.deleteClerkData, this.deleteClerkSuccess, this.deleteClerkError);
        })

    }
    deleteClerkSuccess = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content'
        })
        Toast.show("删除成功", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        DeviceEventEmitter.emit("updateTeamManage");
        this.exitView()
    }
    deleteClerkError = (status, resultCode, message, data) => {
        Toast.show("删除失败", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }
    // ------------更改用户角色属性--------------
    apiUpdateUpClerkRole = () => {
        this.setState({ loadingStatus: 'loading' })
        let tempClerkRoleData = Object.assign({}, this.state.UpdateUpClerkRoleData, {
            hisUserId: this.state.partnerInfoData.userId,
            clerkId: this.state.partnerInfoData.clerkId,
        })
        this.setState({
            UpdateUpClerkRoleData: tempClerkRoleData
        }, () => {
            console.log(this.state.UpdateUpClerkRoleData)
            UpdateUpClerkRole(this.state.UpdateUpClerkRoleData, this.updateClerkRoleSuccess, this.updateClerkRoleError)
        })
    }
    updateClerkRoleSuccess = (status, resultCode, message, data) => {
        let str = this.state.UpdateUpClerkRoleData.role === 1 ? '晋级' : '降级'
        Toast.show(str + '成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        this.setState({ loadingStatus: 'content' })
        DeviceEventEmitter.emit("updateTeamManage");
        this.exitView()
    }
    updateClerkRoleError = (status, resultCode, message, data) => {
        console.log(message)
        let str = this.state.UpdateUpClerkRoleData.role === 1 ? '晋级' : '降级'
        Toast.show(str + '失败，' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        this.setState({ loadingStatus: 'content' })
    }
    // data active
    optionHandle = () => {
        console.log(this.state.partnerInfoData)
        if (this.state.partnerInfoData.role === 2) return
        this.setState({
            isPop: 'show'
        })
    }
    cancelPop = () => {
        this.setState({
            isPop: 'hidden'
        })
    }

    handleOption = (e) => {
        this.setState({
            isPop: 'hidden'
        })
        if (e === '删除合伙人') {
            this.apiDeleteClerk()
        } else {
            this.apiUpdateUpClerkRole()
        }
    }
    // routers
    navBottomRouter = (e) => {
        switch (e) {
            case 'TA的客户关系':
                this.openView('ClientListByCopartner', {
                    code: this.state.userCode ? this.state.userCode : '',
                    isShowButton: true
                })
                break
            case '升为事业合伙人':
                this.apiUpdateUpClerkRole()
                break
            case '旗下精英':
                break
            default:
                this.apiDeleteClerk()
                break
        }
    }
    navSellListMore = (e) => {
        this.openView('SellListByCopartner', {copartnerInfo: this.props.navigation.state.params.copartnerInfo, currentIndex: e})
    }
}
