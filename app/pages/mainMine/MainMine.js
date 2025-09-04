import React from 'react';
import {
     DeviceEventEmitter, StatusBar
} from 'react-native'
import { connect } from 'react-redux'

import NavView from "../../core/NavView"
import Container from './Container'
import api from "../../core/api"
import Toast from "react-native-root-toast";
import {
    getStatistics,
    getSettlementSum,
    getMerchantConfig,
    getAuthInUser,
    getOverview, getManagementSas,
    getMainStoreSas,
} from './assets/apis'
import MerchantTypePermission from "../../core/util/MerchantTypePermission";
import MainMineMessageMgr from "../../noticemessege/MainMineMessageMgr"
import MessagePushServiceReceive from "../../noticemessege/MessagePushServiceReceive"
import { BUSINESS_ROUTERS } from './assets/contants'
import NavRouters from './container/PackRoutes/navRouter'
import MerchantTypeConstant from "../../core/util/MerchantTypeConstant"
import util from '../../core/util'
import { cartCountAction } from "../../login/redux/action/UserInfoAction";
import configureStore from "../../core/redux/store/Store";
const store = configureStore();

class MainMine extends NavView {
    constructor(props) {
        super(props)
        this.state = {
            refresh: false,
            // merchant info
            merchantData: {},
            merchants: [],
            currentMerchants: [],
            currentMerchantsType: '高级管理',
            currentMerchantName: '',
            currentMerchantCode: null,
            currentMerchant: {}, // 当前切换的企业
            currentMerchantClerkId: '',
            radarData: {},
            managementSas: {},
            mainStoreData: {},
            merchantsType: null,

            userAuth: {},
            // user info
            headimg: '',
            nickName: '-.-',
            phone: '-.-',
            isMerchantCheckIn: false,
            // topButton
            browRecordCount: 0,
            cartCount: 0,
            favoritesCount: 0,
            vipCardCount: 0,
            isRefreshing: true,
            // income
            bankCards: 0,
            pending: 0,
            waiting: 0,
            // order read
            orderNum: {
                orderUserUnPayCount: api.d.personalMsgTipsData.orderUserUnPayCount || 0,
                orderUserUnUsedCount: api.d.personalMsgTipsData.orderUserUnUsedCount || 0,
                orderUserUnExpressCount: api.d.personalMsgTipsData.orderUserUnExpressCount || 0,
                orderUserUnTakeCount: api.d.personalMsgTipsData.orderUserUnTakeCount || 0,
                orderUserAfterSaleCount: api.d.personalMsgTipsData.orderUserAfterSaleCount || 0
            },
            // 其他红点的集合
            otherReaPoint: {
                '红点-我的收益': MainMineMessageMgr.getOrderRevenueBillCount(api.d.personalMsgTipsData),
                '红点-推广收益': MainMineMessageMgr.getPromotionRevenueBillCount(api.d.personalMsgTipsData),
                '红点-订单管理': api.d["msgCenter_orderBusinessAllCount"] || 0,
                '红点-商品管理': api.d["msgCenter_eventMgrAllCount"] || 0,
                '红点-货源管理': api.d["msgCenter_productMgrAllCount"] || 0,
                '红点-业务团队': 0,
                '红点-企业续费': api.d.personalMsgTipsData.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE,
                '红点-企业信息': api.d.personalMsgTipsData.dataStatus == 0 && this.isMerchantCheckIn()
            },
            isShowDrop: false,
            currentLogisticeInfo: {},
            merchantTemplate: 'shop',
        }
    }

    componentDidMount() {
        this.listenner()

        this.getStorage()
        this.filterUserData()
        this.initApi()
        this.loadStorageData()
    }
    listenner = () => {
        this.jumpMainHome = DeviceEventEmitter.addListener('TabJump', this.jumpMainHomeFuc)
        this.listenGetUserWorkSuccess = DeviceEventEmitter.addListener('getUserWorkSuccess', this.initLoadFilterAndAuth)
        this.listennerLoginSuccess = DeviceEventEmitter.addListener('onLoginSuccess', this._onRefresh)
        this.bankCardListenner = DeviceEventEmitter.addListener('bankCardReload', this.apiGetSettlementSum)
        this.userInfolistenner = DeviceEventEmitter.addListener('mainMineUserInfo', this._onRefreshUserInfo)
        this.listenerWalletBillCount = DeviceEventEmitter.addListener('msgCenter_unread_walletBillCount', (count) => {
            //重新获取用户金额
            this.apiGetSettlementSum();
            let otherReaPoint = this.state.otherReaPoint;
            otherReaPoint['红点-我的收益'] = count;
            this.setState({
                otherReaPoint: otherReaPoint
            })
        })
        this.listenerPromoterWalletBillCount = DeviceEventEmitter.addListener('msgCenter_unread_promotionWalletBillCount', (count) => {
            let otherReaPoint = this.state.otherReaPoint;
            otherReaPoint['红点-推广收益'] = count;
            this.setState({
                otherReaPoint: otherReaPoint
            })
        })
        this.listenerBusinessOrderCount = DeviceEventEmitter.addListener('msgCenter_orderBusinessAllCount', (count) => {
            let otherReaPoint = this.state.otherReaPoint;
            otherReaPoint['红点-订单管理'] = count;
            this.setState({
                otherReaPoint: otherReaPoint
            })
        })
        this.listenerEventMgrCount = DeviceEventEmitter.addListener("msgCenter_eventMgrAllCount", (count) => {
            let otherReaPoint = this.state.otherReaPoint;
            otherReaPoint['红点-商品管理'] = count;
            this.setState({
                otherReaPoint: otherReaPoint
            })
        });
        this.listenerProductMgrCount = DeviceEventEmitter.addListener("msgCenter_productMgrAllCount", (count) => {
            let otherReaPoint = this.state.otherReaPoint;
            otherReaPoint['红点-货源管理'] = count;
            this.setState({
                otherReaPoint: otherReaPoint
            })
        });
        this.listenerProductMgrCount = DeviceEventEmitter.addListener("msgCenter_merchantInfoChange", () => {
            let otherReaPoint = this.state.otherReaPoint;
            otherReaPoint['红点-企业续费'] = api.d.personalMsgTipsData.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE;
            otherReaPoint['红点-企业信息'] = api.d.personalMsgTipsData.dataStatus == 0 && this.isMerchantCheckIn();
            this.setState({
                otherReaPoint: otherReaPoint
            })
        });
        this.listenerUserOrderCount = DeviceEventEmitter.addListener('msgCenter_orderUserCountChange', () => {
            let orderNum = {
                orderUserUnPayCount: api.d.personalMsgTipsData.orderUserUnPayCount || 0,
                orderUserUnUsedCount: api.d.personalMsgTipsData.orderUserUnUsedCount || 0,
                orderUserUnExpressCount: api.d.personalMsgTipsData.orderUserUnExpressCount || 0,
                orderUserUnTakeCount: api.d.personalMsgTipsData.orderUserUnTakeCount || 0,
                orderUserAfterSaleCount: api.d.personalMsgTipsData.orderUserAfterSaleCount || 0
            }
            this.setState({
                orderNum: orderNum
            })
        })
    }
    componentWillUnmount() {
        this.listenGetUserWorkSuccess && this.listenGetUserWorkSuccess.remove()
        this.listennerLoginSuccess && this.listennerLoginSuccess.remove()
        this.readlistener && this.readlistener.remove()
        this.listenerWalletBillCount && this.listenerWalletBillCount.remove()
        this.listenerPromoterWalletBillCount && this.listenerPromoterWalletBillCount.remove()
        this.userInfolistenner && this.userInfolistenner.remove()
        this.bankCardListenner && this.bankCardListenner.remove()
        this.listenerUserOrderCount && this.listenerUserOrderCount.remove()
        this.listenerBusinessOrderCount && this.listenerBusinessOrderCount.remove()
        this.jumpMainHome && this.jumpMainHome.remove()
        this.listenerEventMgrCount && this.listenerEventMgrCount.remove()
        this.listenerProductMgrCount && this.listenerProductMgrCount.remove()

        this.timer && clearTimeout(this.timer)
    }

    initApi = () => {
        if (api.d.user) {
            this.apiGetStatistics()
            this.apiGetSettlementSum()
            this.apiGetAuth()
            // 每次下来刷新都需要刷新用户数据
            api.profile()
        }
    }
    initLoadFilterAndAuth = () => {
        this.filterUserData()
        this.apiGetAuth()
    }
    filterUserData = () => {
        try {
            const user = api.d.user
            if (!user) return
            const nickName = user.nickname || '--'
            const phone = user.phone || '--'
            const headimg = user.headimg ? api.toSource(user.headimg) : ''
            const promoter = user.promoter == 1 // 是否是推广员
            const permissions = user.merchantPermissions && user.merchantPermissions > 0 // 权限管理
            const channel = user.channel // 入驻的状态
            const merchantPermissions = user.merchantPermissions

            const isMerchantCheckIn = this.isMerchantCheckIn()
            // let template = data.merchant.template ? data.merchant.template.templateCode: "shop"
            const merchantTemplate = this.props.MerchantInfoReducer && this.props.MerchantInfoReducer.template && this.props.MerchantInfoReducer.template.templateCode

            this.setState({
                headimg,
                nickName,
                phone,
                promoter,
                permissions,
                channel,
                merchantPermissions,
                isMerchantCheckIn,
                merchantTemplate
            })
        } catch (e) {
            console.log(e)
        }
    }

    loadStorageData = () => {
        api.load('bHaveShowMineWalletPop', () => {
            if (api.d.bHaveShowMineWalletPop !== 1) {
                api.d.bHaveShowMineWalletPop = 0;
            }
        });
    }
    jumpMainHomeFuc = (e) => {
        if (e && e.tabName && this.props.navigation) {
            this.props.navigation.navigate(e.tabName)
        }

    }
    _onRefreshUserInfo = () => {
        api.profile(this._onRefresh)
    }

    _onRefresh = () => {
        this.initApi()
        this.filterUserData()
        if (api.d.user) {
            MessagePushServiceReceive.messageReq()
        }
        this.businessRoutersRef && this.businessRoutersRef.apiGetMerchantInfoConfig()
    }
    // api
    getStorage = async () => {
        try {
            const merchantData = await IndexedDB.get({ key: '工作台', callBackType: 'obj' })
            const { defaultMerchant, currentMerchants } = this.getMineMerchant(merchantData.merchants)

            this.setState({
                currentMerchants: currentMerchants,
                merchantData: merchantData,
                merchants: merchantData.merchants,
                currentMerchantName: defaultMerchant.name,
                currentMerchantCode: defaultMerchant.code,
                merchantsType: merchantData.merchantType,
            })
        } catch (error) {
            console.warn(error)
        } finally {
            this.setState({
                isRefreshing: false
            })
        }
    }
    // 0. 获取权限
    apiGetAuth = async () => {
        try {
            const merchantData = await getMerchantConfig({ userId: api.d.user.id })
            IndexedDB.set('工作台', merchantData)

            if (!merchantData.merchants.length) {
                this.setState({
                    merchantData: merchantData,
                })
                throw '还没有入驻'
            }

            const { defaultMerchant, currentMerchants } = this.getMineMerchant(merchantData.merchants)

            const mainStoreData = await getMainStoreSas({
                merchantCode: api.d.user.merchantCode || defaultMerchant.code,
                startTime: util.getTimeByCurrentDay()
            })
            this.setState({
                currentMerchants: currentMerchants,
                currentMerchant: defaultMerchant,
                merchantData: merchantData,
                merchants: merchantData.merchants,
                currentMerchantName: defaultMerchant.name,
                currentMerchantCode: defaultMerchant.code,
                merchantsType: merchantData.merchantType,
                mainStoreData: mainStoreData
            })


            const userAuth = await getAuthInUser({ userId: api.d.user.id, merchantCode: defaultMerchant.code })
            this.setState({
                userAuth: userAuth
            })
            this.apiGetRadar({ currentMerchantCode: defaultMerchant.code, currentMerchant: defaultMerchant })
        } catch (erro) {
            this.getStorage()
        } finally {
            this.setState({
                isRefreshing: false
            })
        }
    }
    getMineMerchant = (data) => {
        // 如果没有的话，还是返回第一个企业的数据
        let defaultMerchant = null
        let currentMerchants = {
            '高级管理': [],
            '普通管理': []
        }

        data.map(item => {
            if (!MerchantTypePermission.isCurrentMerchantType(item.merchantType)) {
                item.merchantType = 'other'
            }

            if (item.official) {
                item.merchantType = 'official'
            }

            if (item.role === 'merchant_owner' || item.role === 'clerk_owner') {
                defaultMerchant = item
                currentMerchants['高级管理'].unshift(item)
            } else if (item.permission) {
                currentMerchants['高级管理'].push(item)
            } else {
                currentMerchants['普通管理'].push(item)
            }
        })

        if (!defaultMerchant) {
            defaultMerchant = data[0]
        }

        return {
            defaultMerchant,
            currentMerchants
        }

    }

    // 获取雷达相关数据
    apiGetRadar = async ({ currentMerchantCode, currentMerchant }) => {
        try {
            let params = {
                merchantCode: currentMerchantCode
            }
            if (currentMerchant.role === 'clerk_manager' || currentMerchant.role === 'clerk_normal') {
                params.userId = api.d.user.id
            }
            const overviewData = await getOverview(params)

            const managementSas = await getManagementSas({
                userId: api.d.user.id,
                merchantCode: currentMerchantCode,
                type: ['merchant_owner', 'clerk_owner'].includes(currentMerchant.role) ? 'merchant' : 'manage'
            })

            managementSas.sum_customerCount = overviewData.sum_customerCount

            this.setState({
                radarData: overviewData,
                managementSas: managementSas,
            })
        } catch (e) {
            console.log(e)
        }
    }

    apiGetMineAuth = async () => {
        const userAuth = await getAuthInUser({ userId: api.d.user.id, merchantCode: this.state.currentMerchantCode })
        this.setState({
            userAuth: userAuth
        })
    }

    // 1. 获取用户信息出列表的总数
    apiGetStatistics = () => {
        getStatistics({}, (status, resultCode, message, data) => {
            const { browRecordCount, cartCount, favoritesCount, vipCardCount } = data
            store.dispatch(cartCountAction(cartCount || 0));
            this.setState({
                browRecordCount: browRecordCount || 0,
                cartCount: cartCount || 0,
                favoritesCount: favoritesCount || 0,
                vipCardCount: vipCardCount || 0,
            })
        })
    }
    // 3. 获取收益情况
    apiGetSettlementSum = () => {
        getSettlementSum((status, resultCode, message, data) => {
            this.setState({ refresh: true })
        }, (status, resultCode, message, data) => {
            Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        })
    }
    // 4. 判断当前用户是否是牛逼的金主大佬
    isMerchantCheckIn = () => {
        return MerchantTypePermission.isMerchantCheckIn()
    }

    // routers, 有些路由的跳转是需要判断企业的状态和对应的权限
    getNavRouterRef = (ref) => {
        this.businessRoutersRef = ref
    }
    // PromoterCoupons
    // 路由跳转
    navRouter = ({ key, options, data }) => {
        if (data && data.forbid) return
        if (data && data.isGrey) {
            Toast.show('请升级您的企业', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            return
        }
        if (this.businessAutoRouter(key)) return

        let params = options || {}

        StatusBar.setBarStyle("dark-content")
        this.openView(key, params)
    }
    // 在实体变量中进行配置之后需要处理权限的路由
    businessAutoRouter = (key) => {
        const isAuto = BUSINESS_ROUTERS.includes(key)
        if (!isAuto) {
            return false
        }

        StatusBar.setBarStyle("dark-content")
        this.businessRoutersRef && this.businessRoutersRef[`nav${key}`]()
        return true
    }

    eventCount = (ref) => {
        const me = this;
        me.comRef = ref;
    }
    handleDrop = () => {
        this.comRef.goIndex(this.testHandle)
        this.timer && clearTimeout(this.timer)
        this.timer = setTimeout(() => {
            this.setState({
                isShowDrop: !this.state.isShowDrop
            })
            this.timer && clearTimeout(this.timer)
        }, 10)
    }
    handleDropShow = () => {
        this.setState({
            isShowDrop: false
        })
    }
    handleDropItem = (currentMerchant) => {
        const { code, name } = currentMerchant
        this.setState({
            isShowDrop: false,
            currentMerchantName: name,
            currentMerchantCode: code,
            currentMerchant: currentMerchant
        }, () => {
            this.apiGetRadar({
                currentMerchantCode: code, currentMerchant
            })
            this.apiGetMineAuth()
        })
    }
    handleExchange = (e) => {
        this.setState({
            currentMerchantsType: e
        })
    }

    render() {
        return (
            <React.Fragment>
                <Container
                    getRef={this.eventCount}
                    isRefreshing={this.state.isRefreshing}
                    onRefresh={this._onRefresh}
                    headimg={this.state.headimg}
                    nickName={this.state.nickName}
                    phone={this.state.phone}
                    promoter={this.state.promoter}
                    isMerchantCheckIn={this.state.isMerchantCheckIn}
                    // record count
                    browRecordCount={this.state.browRecordCount}
                    cartCount={this.state.cartCount}
                    vipCardCount={this.state.vipCardCount}
                    favoritesCount={this.state.favoritesCount}
                    // income
                    // Permission
                    merchantPermissions={this.state.merchantPermissions}
                    permissions={this.state.permissions}
                    navRouter={this.navRouter}
                    // study
                    bShowPromoterTeamReward={api.d.merchant_waiting}
                    // order read
                    orderNum={this.state.orderNum}
                    currentLogisticeInfo={this.state.currentLogisticeInfo}
                    otherReaPoint={this.state.otherReaPoint}
                    // drop
                    handleDrop={this.handleDrop}
                    handleDropShow={this.handleDropShow}
                    isShowDrop={this.state.isShowDrop}
                    handleDropItem={this.handleDropItem}
                    handleExchange={this.handleExchange}
                    currentMerchantsType={this.state.currentMerchantsType}
                    currentMerchant={this.state.currentMerchant}

                    state={this.state}
                    merchantData={this.state.merchantData}
                    currentMerchantName={this.state.currentMerchantName}
                    radarData={this.state.radarData}
                    managementSas={this.state.managementSas}
                    mainStoreData={this.state.mainStoreData}
                    merchantsType={this.state.merchantsType}
                    userAuth={this.state.userAuth}
                    currentMerchantCode={this.state.currentMerchantCode}
                    settlementSum={this.props.SettlementSumReducer}

                    merchantTemplate={this.state.merchantTemplate}

                />
                <NavRouters getRef={this.getNavRouterRef} />
            </React.Fragment>
        )
    }
}

const mapStateToProps = (state) => {
    const { SwitchModeReducer, MerchantInfoReducer, SettlementSumReducer } = state
    return {
        SwitchModeReducer,
        MerchantInfoReducer,
        SettlementSumReducer,
    }
}
export default connect(mapStateToProps)(MainMine)
