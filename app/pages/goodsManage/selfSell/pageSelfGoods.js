import React from 'react'
import {
    View,
    DeviceEventEmitter,
    Image,
    TouchableOpacity,
} from "react-native"
import Toast from "react-native-root-toast"

import LinearGradient from 'react-native-linear-gradient'
import SearchBar from '../../../group/components/ComponentSearchBar'

import styles from "../../../core/styles"
import press from "../../../core/press"
import api from "../../../core/api"
import Display from "../../../core/Display"
import NavView from "../../../core/NavView"
import TextView from "../../../component/TextView"
import TitleBar from "../../../component/TitleBar"
import MultiView from "../../../component/multiview"
import PopupWindow from "../../../component/PopupWindow"
import SelfSellingGoodsItem from "./SelfSellingGoodsItem"

import PageCategoryFlatList from "../../../group/components/PageCategoryFlatList"
import { pageStyles } from '../styles/selfGoodStyles'
import { comStyles } from '../styles/comStyles'
import service from '../assets/api'
import RedBadge from "../../../component/RedBadge";
import MessagePushServiceReceive from "../../../noticemessege/MessagePushServiceReceive";
import ZSList from '../../../component/ZSList'
import DefaultSkeleton from '../../../component/ZSList/skeletons'

export default class PageSelfGoods extends NavView {

    constructor(props) {
        super(props)
        this.permissionCode = null  // 权限判断
        const params = props.navigation && props.navigation.state && props.navigation.state.params
        if (params && params.permissionCode) {
            this.permissionCode = params.permissionCode
        }

        this.permissionData = null
        if (params && params.permissionData) {
            this.permissionData = params.permissionData
        }
        this.showTitle = null
        if (params && params.showTitle) {
            this.showTitle = params.showTitle
        }
        this.storeCode = null
        if (api.d.user && api.d.user.merchantCode) {
            this.storeCode = api.d.user.merchantCode
        }
        if (this.permissionCode) {
            this.storeCode = this.permissionCode
        }
        const channel = (api.d && api.d.merchantInfo && api.d.merchantInfo.channel) ? api.d.merchantInfo.channel : 0

        this.state = {
            channel: channel, // 1 才是品牌 0 不是
            status: "content",
            list: [],
            showPopup: false,
            merchantData: null,
            pastDue: false, // 企业是否过期
            typeList: [], // 分类list
            categoryCode: null, // 活动分组选择
            currentGoodStatusIndex: 0, // 已发布、已下架、未发布
            statuses: [1], //
            draft: 0,
            isRefreshing: true,
            isSuccessAllData: false,
            isShowEmpty: false,
            isHandleRefresh: false,
            keyword: null,
            offShelfEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.offShelfEventCount : 0,
            publishedEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.publishedEventCount : 0,
            unpublishedEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.unpublishedEventCount : 0,
            selfSellingWaitingEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.selfSellingWaitingEventCount : 0,
        }
        // 控制只有一个更多按钮弹框
        this.refMap = {}
        this.refShowMore = null
        this.selfPrimision = true
    }
    componentDidMount() {
        this.initData()
        this.pastDuePayListener = DeviceEventEmitter.addListener('pastDuePay', this.loadMerchantInfo)
        this.ActivityEditListener = DeviceEventEmitter.addListener('ActivityEditSuccess', this._onRefresh)
        this.ActivityNewListener = DeviceEventEmitter.addListener('ActivityNewSuccess', this._onRefresh)
        this.AgentGoodEditeSuccessListener = DeviceEventEmitter.addListener('agentGoodEditeSuccess', this._onRefresh)
        this.listenerUserOrderCount = DeviceEventEmitter.addListener('msgCenter_onSelfEventCountChange', () => {
            this.setState({
                offShelfEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.offShelfEventCount : 0,
                publishedEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.publishedEventCount : 0,
                unpublishedEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.unpublishedEventCount : 0,
                selfSellingWaitingEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.selfSellingWaitingEventCount : 0,
            })
        })

    }
    componentWillUnmount() {
        this.pastDuePayListener.remove()
        this.ActivityEditListener.remove()
        this.ActivityNewListener.remove()
        this.AgentGoodEditeSuccessListener.remove()
    }

    initData = async () => {
        this.loadEventTypeList()
        await this.loadMerchantInfo()
        this.apiGetMerchantInfoConfig()
    }

    loadMerchantInfo = () => {
        return new Promise((resolve, reject) => {
            if (api.d.user) {
                api.merchantInfo(this.storeCode, (status, resultCode, message, data) => {
                    this.setState({ merchantData: data })
                    resolve()
                }, this.merchantInfoError)
            } else {
                reject('请登录!')
            }
        })
    }

    merchantInfoError = (status, resultCode, message, data) => {
        if (this.errorCount < 3) {
            this.errorCount++
            this.loadMerchantInfo()
        } else {
            Toast.show('获取企业信息失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        }
    }
    // 分类列表
    loadEventTypeList = () => {
        if (this.storeCode) {
            let params = {
                storeCode: this.storeCode,
                countEvent: 1,
                excludeEmpty: 1,
                statuses: JSON.stringify(this.state.statuses),
                sourceType: 'self_sell',
                draft: this.state.draft
            }
            api.eventType_eventTypeListget(params, this.loadEventTypeListSuccess)
        }
    }

    loadEventTypeListSuccess = (status, resultCode, message, data) => {
        if (data && data.typeList) {
            let categoryCode = null
            if (data.typeList.length > 0) {
                if (this.state.categoryCode !== null) {
                    for (var i = 0; i < data.typeList.length; i++) {
                        if (this.state.categoryCode == data.typeList[i].code) {
                            categoryCode = data.typeList[i].code;
                            break
                        }
                    }
                }
            }
            this.setState({ typeList: data.typeList, categoryCode: categoryCode });
        }
    }

    isReasonName = (element) => {
        return element.status == 4 && element.currentAuditEventSub && element.currentAuditEventSub.reasonName
    }

    apiGetSelfGoodList = async (pageIndex) => {
        const { draft, categoryCode, statuses, keyword } = this.state
        try {
            if (api.d.user) {
                let params = {
                    pageIndex,
                    pageLimit: 20,
                    statuses: JSON.stringify(statuses),
                    storeCode: this.storeCode, // 权限共用
                    productStoreCode: this.storeCode, // 显示自己的代理产品（有这个就不传sourceType：self_sell）
                    draft: draft,
                    keyword
                }
                if (categoryCode !== null) {
                    params.categoryCode = categoryCode
                }
                const _reulst = await api.eventStorePagePromise(params)
                let tempData = _reulst.list
                tempData.forEach((element, index) => {
                    if (index === 0) {
                        element.height = Display.w1(216)
                        if (this.isReasonName(element)) {
                            element.height = Display.w1(248)
                        }
                    } else if(this.isReasonName(element)) {
                        element.height = Display.w1(236)
                    } else {
                        element.height = Display.w1(204)
                    }
                });
                return new Promise(resole => {
                    resole(tempData)
                })
            }
            this.hideAllShowMore()
        } catch (e) {
        } finally {
            this.setState({
                status: 'content'
            })
        }
    }

    // 搜索
    onChangedContent = (e) => {
        this.setState({
            keyword: e
        })
        if (!e) {
            this.setState({
                keyword: null
            }, () => {
                this.zsListRef && this.zsListRef.initRequestNetworkData()
            })
        }
    }

    // 点击搜索
    getSearch = (e) => {
        console.warn(e)
        this.setState({
            keyword: e
        }, () => {
            this.zsListRef && this.zsListRef.initRequestNetworkData()
        })
    }

    // 刷新
    _onRefresh = () => {
        this.setState({
            isHandleRefresh: true,
            isShowEmpty: false,
            isSuccessAllData: false,
            isRefreshing: true,
            typeList: []
        }, () => {
            MessagePushServiceReceive.messageReq();
            this.loadEventTypeList()
            this.apiGetMerchantInfoConfig()
            this.zsListRef && this.zsListRef.initRequestNetworkData()
        })
    }
    apiGetMerchantInfoConfig = async () => {
        if (this.state.merchantData.merchantType === 'branchStore') {
            try {
                const data = await service.allBrachStoreList({ merchantCode: api.d.user.merchantCode })
                if (data) {
                    global_isHasAuthNewGood = data.value
                }
            }
            catch (erro) {
            }
        }
    }

    // 检查365商家是都有发布权限
    apiCheck365AllowPushEvent = async () => {
        return await service.check365AllowPushEvent({ storeCode: api.d.user.merchantCode })
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    showMore = (index) => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore();
        }
        this.refShowMore = this.refMap[index];
    }
    hideAllShowMore = () => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore()
        }
    }
    showNewSellPopup = () => {
        this.setState({ showPopup: !this.state.showPopup })
    }
    沙雕弹窗 = () => {
        Toast.show('总店已控制旗下子店不允许自卖，请联系总店开放权限。', {
            duration: Toast.durations.SHORT,
            position: Toast.positions.BOTTOM
        })
    }
    getIsHasAuthNewGood = async (comeBackFun) => {
        if (api.d.user && api.d.user.merchantType !== 'branchStore') {
            comeBackFun()
            return
        }
        const data = await service.allBrachStoreList({ merchantCode: api.d.user.merchantCode })
        if (!data) return
        if (data.value == '0') {
            global_isHasAuthNewGood = data.value
            this.沙雕弹窗()
            return false
        } else {
            comeBackFun()
            return true
        }
    }
    // 1. 新建商品
    btnNewSell = async () => {
        const callBackfun = () => {
            if (!this.state.merchantData) {
                Toast.show('企业数据获取中', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return;
            }

            if (!!!Number(this.selfPrimision)) {
                Toast.show('分店没有发布自卖的权限', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return;
            }

            if (this.state.merchantData && this.state.merchantData.status === 3) {
                Toast.show('您的企业入驻时间已到期，暂时不能使用该功能', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else {
                this.showNewSellPopup();
            }
        }

        this.getIsHasAuthNewGood(callBackfun)
    }

    changeEventType = (code) => {
        this.setState({
            categoryCode: code,
            isHandleRefresh: true,
            isSuccessAllData: false,
            isRefreshing: true
        }, () => {
            this.zsListRef && this.zsListRef.initRequestNetworkData()
        })
    }

    openAllTypes = () => {
        if (this.storeCode) {
            let params = {}
            params.storeCode = this.storeCode
            params.countEvent = 1
            params.excludeEmpty = 1
            params.statuses = JSON.stringify(this.state.statuses)
            params.sourceType = 'self_sell'
            this.openView('MerchantCardCategorySelectPage',
                {
                    merchantCode: this.storeCode,
                    onPressItemFunc: this.child.changeEventType,
                    eventTypeParams: params,
                    bShowAllCategory: true,
                    bShowNoneCategory: true,
                })
        }
    }

    _keyExtractor = (item, index) => {
        if (item && item.id && item.startTime) {
            return "id" + item.id + "time" + item.startTime;
        } else {
            return "index" + index;
        }
    }
    // data active
    switchGoodStatusIndex = ({ item, index }) => {
        // 0已发布 1已下架 2未发布 3待审核
        let tempStatus = []
        tempStatus[0] = index + 1
        let newState = {}
        if (index === 0) {
            newState.statuses = tempStatus
            newState.draft = 0
        }
        if (index === 1) {
            newState.statuses = [2, 4]
            newState.draft = 0
        }
        if (index === 2) {
            newState.statuses = [2, 4]
            newState.draft = 1
        }
        if (index === 3) {
            newState.statuses = [5]
            newState.draft = 0
        }
        this.setState({
            currentGoodStatusIndex: index,
            categoryCode: null,
            statuses: newState.statuses,
            draft: newState.draft,
            isHandleRefresh: true,
            isSuccessAllData: false,
            isRefreshing: true,
        }, () => {
            this.loadEventTypeList()
            // this.zsListRef && this.zsListRef.scrollToTop()
            this.zsListRef && this.zsListRef.initRequestNetworkData()
        })
    }

    // routers
    navSelectType = (e) => {
        //AnalyticsUtil.eventCount('self_selling_newstorage')
        // this.openView('ActivityTypeAndProductTypeSelect', {onPress: this.activityTypeSelect, type: e})
        this.openView('EventType', { onPress: this.activityTypeSelect, type: e })
        this.showNewSellPopup()
    }
    activityTypeSelect = (type, productType, goBackKey) => {
        if (productType === 'VirtualProduct') {
            this.openView('ActivityAndProductNewVirtual', {
                activityType: type,
                merchantData: this.state.merchantData,
                go_back_key: goBackKey
            })
        } else if (productType === 'EntityProduct') {
            this.openView('ActivityAndProductNew', {
                activityType: type,
                merchantData: this.state.merchantData,
                go_back_key: goBackKey
            })
            return
            this.openView('AddGood', {
                activityType: type,
                merchantData: this.state.merchantData,
                go_back_key: goBackKey
            })
        }
    }
    navProductSourceList = () => {
        if (!this.getIsHasAuthNewGood()) return
        if (!api.d.merchantInfo) return
        const storeState = api.d.merchantInfo.status
        //AnalyticsUtil.eventCount('self_selling_selectstorage')
        if (storeState === 1 || storeState === 3) {
            DeviceEventEmitter.emit('currentAuthority', false)
            api.save('ableEditeEndTime', false)
            this.openView('MerchantsChannelSourceManagement', { isShowProductStatusMenus: false, handleArr: ['选择发布', '查看详情'], sendSourGoodType: '自卖' })
        } else {
            if (storeState === null) {
                Toast.show('企业数据获取中！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else if (storeState === undefined) {
                Toast.show('企业数据获取失败！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            } else if (storeState === 2) {
                Toast.show('企业审核中！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            }
        }
        this.setState({ showPopup: false })
    }

    render() {
        return (
            <View style={[styles.container]}>
                {
                    this.showTitle ?
                        <TitleBar leftView={this.getBackView()} titleView={"自卖商品"} /> : null
                }
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        )
    }
    skeletons = () => {
        return <DefaultSkeleton type={'商品管理'} />
    }
    renderContentView = () => {
        const { showPopup } = this.state

        return <View style={[styles.flex]}>
            {this.renderHeaderView()}
            <ZSList
                ref={ref => this.zsListRef = ref}
                renderIndexPath={this.goodsItem}
                isShowOffset={true}
                // isShowNormalEmptyView={false}
                requestNetworkData={this.apiGetSelfGoodList}
                skeletons={[this.skeletons]}
            />
            {this.bottomButtonView()}
            {showPopup && this.newSellSwitchView()}
        </View>
    }
    bottomButtonView = () => {
        return (
            <View style={[pageStyles.flexSpaceCenter, pageStyles.flexRow, pageStyles.buttonContainer]}>
                <TouchableOpacity style={[styles.centerView, pageStyles.buttonBox, { flex: 1 }]}
                    onPress={press.onPress(this.btnNewSell)}>
                    <TextView style={pageStyles.buttonFont}>新建商品</TextView>
                </TouchableOpacity>
                <View style={{ width: Display.w1(16) }} />
                {
                    this.state.channel === 1 && api.d.user &&  api.d.user.merchantType !== '365' ?
                        <TouchableOpacity style={[styles.centerView, pageStyles.buttonBox, pageStyles.bgColorBlue, { flex: 1 }]}
                            onPress={press.onPress(this.navProductSourceList)}>
                            <TextView style={pageStyles.buttonFont}>从已有货源新建</TextView>
                        </TouchableOpacity> : null
                }
            </View>
        )
    }
    goodsItem = ({ item, index }) => {
        return (
            <View style={[styles.centerView]}>
                <SelfSellingGoodsItem
                    currentGoodStatusIndex={this.state.currentGoodStatusIndex}
                    permissionData={this.permissionData} data={item}
                    onPress={this._onRefresh}
                    ref={(ref) => {
                        this.refMap[index] = ref
                    }}
                    onPressShowMore={() => {
                        this.showMore(index)
                    }}
                    onPressLoading={() => {
                        this.setState({
                            status: 'loading',

                        })
                    }}
                    onPrressContent={() => {
                        this._onRefresh()
                    }}
                />
            </View>
        )
    }
    // 1. 头部商品状态菜单
    renderHeaderView = () => {
        return (
            <View style={{
                paddingVertical: Display.w1(12),
                paddingHorizontal: Display.w1(16),
                backgroundColor: global_mainColor.backgroundColor
            }}>
                <SearchBar
                    isShowButton={true}
                    placeholderString={'请输入商品标题'}
                    onChangedContent={this.onChangedContent}
                    search={this.getSearch}
                    searchKey={this.state.keyword}
                    autoFocus={false}>
                </SearchBar>
                {
                    this.headerTypeView()
                }
                <View style={{ flexDirection: 'row', alignItems: 'center', }}>
                    {
                        this.renderEventTypeScrollView()
                    }
                    {
                        this.state.typeList.length > 2 ?
                            <TouchableOpacity activeOpacity={1}
                                onPress={press.onPress(this.openAllTypes)}>
                                <LinearGradient colors={["rgba(255, 255, 255, 0)", "rgba(246, 247, 248, 1)"]}
                                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                    style={[styles.bottom, styles.center, {
                                        height: Display.w1(28),
                                        width: Display.w1(36)
                                    }]}>
                                    <Image style={{ width: Display.w1(20), height: Display.w1(20) }}
                                        source={require('../../../img/icon/allType.png')} />
                                </LinearGradient>
                            </TouchableOpacity> : null
                    }
                </View>
            </View>
        )
    }
    // 2.  已发布 - 已下架 - 未发布 - 待审核
    headerTypeView = () => {
        const arrData = [
            {
                name: '已发布',
                redNum: this.state.publishedEventCount
            }, {
                name: '已下架',
                redNum: this.state.offShelfEventCount
            }, {
                name: '未发布',
                redNum: this.state.unpublishedEventCount
            }, {
                name: '待审核',
                redNum: this.state.selfSellingWaitingEventCount
            },
        ]

        return (
            <View style={[comStyles.flexRow, comStyles.typeContainer]}>
                {
                    arrData.map((item, index) => {
                        return <TouchableOpacity
                            key={item.name + index} style={comStyles.typeBox}
                            onPress={press.onPress(this.switchGoodStatusIndex, {
                                item: item.name,
                                index: index
                            })}>
                            <TextView
                                style={this.state.currentGoodStatusIndex === index ? comStyles.typeNameActiveFont : comStyles.typeNameDefaultFont}>
                                {item.name}
                            </TextView>
                            <RedBadge
                                type={'numberByBorder'} count={item.redNum} propsStyles={{
                                    top: Display.w1(0),
                                    left: this.state.currentGoodStatusIndex === index ? Display.w1(45) : Display.w1(40),
                                }}
                            />
                        </TouchableOpacity>
                    })
                }
            </View>
        )
    }
    // 3. 商品种类
    renderEventTypeScrollView = () => {
        let arr = [];
        arr.push({ name: '全部商品', code: null });

        for (let i = 0; i < this.state.typeList.length; i++) {
            let item = this.state.typeList[i];
            arr.push(item)
        }

        arr.push({ name: '其他', code: 0 });

        return (
            <View>
                <PageCategoryFlatList
                    onRef={this.onRef}
                    changeEventType={this.changeEventType}
                    data={arr}
                    categoryCode={this.state.categoryCode}
                ></PageCategoryFlatList>
            </View>
        );
    }
    onRef = (ref) => {
        this.child = ref
    }

    // 新建商品弹窗
    newSellSwitchView = () => {
        return (
            <PopupWindow visible={this.state.showPopup} mOpacity={1} backgroundColor="#40404030"
                onClose={this.showNewSellPopup}>
                <View style={[styles.absolute, pageStyles.switchBox]}>
                    <View style={[pageStyles.flexRow, pageStyles.flexCenter, styles.centerView]}>
                        <TextView style={[pageStyles.titleFont, pageStyles.flexCenter, styles.centerView]}>
                            发布自卖类型
                        </TextView>
                    </View>
                    <View style={[pageStyles.flexRow, pageStyles.flexSpaceCenter, pageStyles.goodTypeBox]}>
                        <TouchableOpacity style={pageStyles.flexCenter}
                            onPress={press.onPress(this.navSelectType, 'entityGood')}>
                            <View style={pageStyles.imgBox}>
                                <Image style={pageStyles.imgBox}
                                    source={require("../../../img/merchant/group/productNewE.png")} />
                            </View>
                            <TextView style={pageStyles.goodFont}>
                                实体商品
                            </TextView>
                        </TouchableOpacity>
                        <TouchableOpacity style={pageStyles.flexCenter}
                            onPress={press.onPress(this.navSelectType, 'virtualGood')}>
                            <View style={pageStyles.imgBox}>
                                <Image style={pageStyles.imgBox}
                                    source={require("../../../img/merchant/group/productNewV.png")} />
                            </View>
                            <TextView style={pageStyles.goodFont}>
                                虚拟商品
                            </TextView>
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity style={[pageStyles.flexRow, pageStyles.flexCenter, pageStyles.cancleBox, styles.centerView]}
                        onPress={press.onPress(this.showNewSellPopup)}>
                        <TextView style={[pageStyles.cancleFont, styles.centerView]}>
                            取消
                        </TextView>
                    </TouchableOpacity>
                </View>
            </PopupWindow>
        )
    }
}
