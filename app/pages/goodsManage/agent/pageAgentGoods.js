import React from 'react';
import {
    View,
    DeviceEventEmitter,
    Dimensions,
    Image,
    ImageBackground,
    TouchableOpacity,
    Text
} from "react-native";

import Toast from "react-native-root-toast";
import LinearGradient from 'react-native-linear-gradient';
import SearchBar from '../../../group/components/ComponentSearchBar'

import Display from "../../../core/Display";
import util from "../../../core/util";
import NavView from "../../../core/NavView";
import styles from "../../../core/styles";
import api from "../../../core/api";
import press from "../../../core/press";

import TextView from "../../../component/TextView";
import MultiView from "../../../component/multiview";
import TitleBar from "../../../component/TitleBar";

import AgentGoodsPageItem from "./AgentgoodsPageItem";
import HeadRefreshItem from "../../../noticemessege/HeadRefreshItem";
import { pageStyles } from '../styles/agentGoodStyles'
import { comStyles } from '../styles/comStyles'

const screenW = Dimensions.get('window').width
import PageCategoryFlatList from "../../../group/components/PageCategoryFlatList"
import RedBadge from "../../../component/RedBadge";
import ZSList from '../../../component/ZSList';
import DefaultSkeleton from '../../../component/ZSList/skeletons';

// 代理商品
export default class PageAgentGoods extends NavView {

    constructor(props) {
        super(props)
        // 权限判断
        this.permissionCode = null;
        var params = this.props.navigation && this.props.navigation.state && this.props.navigation.state.params;
        if (params && params.permissionCode) {
            this.permissionCode = params.permissionCode;
        }
        this.permissionData = null;

        if (params && params.permissionData) {
            this.permissionData = params.permissionData;
        }
        this.storeCode = null;
        if (api.d.user && api.d.user.merchantCode) {
            this.storeCode = api.d.user.merchantCode;
        }
        this.showTitle = null;
        if (params && params.showTitle) {
            this.showTitle = params.showTitle;
        }
        if (this.permissionCode) {
            this.storeCode = this.permissionCode;
        }

        this.state = {
            status: "content",
            list: [],
            merchantData: null,
            pastDueChannel: false, // 品牌厂家是否过期
            typeList: [], // 分类list
            categoryCode: null, // 活动分组选择
            currentGoodStatusIndex: 0, // 已发布、已下架、未发布
            statuses: [1],
            currentGoodStatus: '售卖中', // 当前列表展示的商品的状态
            // 待发布-待审核
            tagCodes: null,
            agentCode: this.storeCode, // 代理人商铺
            awaitStatuses: [1], // 1:待审核 2:通过
            pageIndex: 1,
            pageLimit: 10,
            keyword: null,
            isSwitchHandle: true, // 是否在切换
            requestUrl: this.apiGetAgentGoodList,

            waitPublishedEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.waitingReleaseEventCount : 0, // 待发布红点
            publishedEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.onShelfEventCount : 0,
            offShelfByAgentEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.offShelfByAgentEventCount : 0,
            auditEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.waitingEventCount : 0,
        }
        this.isNoMore = false // 是否已经加载更多
        this.pageIndex = 1;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.isLoading = false
        //控制只有一个更多按钮弹框
        this.refMap = {};
        this.refShowMore = null;
    }

    componentDidMount() {
        // 收到监听
        this.pastDuePayListener = DeviceEventEmitter.addListener('pastDuePay', this.loadMerchantInfo)
        this.ActivityEditListener = DeviceEventEmitter.addListener('ActivityEditSuccess', this.reload)
        this.ActivityNewListener = DeviceEventEmitter.addListener('ActivityNewSuccess', this.reload)

        // 第二期监听
        this.agentGoodEditeListenner = DeviceEventEmitter.addListener('agentGoodEditeSuccess', this.reloadWaitRelate)
        this.agentGoodExitListenner = DeviceEventEmitter.addListener('exitAgentGoodSuccess', this.reloadWaitRelate)
        this.agentEventCountListenner = DeviceEventEmitter.addListener('msgCenter_agentEventCountChange', () => {
            this.setState({
                waitPublishedEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.waitingReleaseEventCount : 0, // 待发布红点
                publishedEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.onShelfEventCount : 0,
                offShelfByAgentEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.offShelfByAgentEventCount : 0,
                auditEventCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.waitingEventCount : 0,
            })
        })
        //this.setState({status:'loading'});
        this.apiGetEventTypeList();
        this.loadMerchantInfo();
    }

    componentWillUnmount() {
        this.pastDuePayListener.remove();
        this.ActivityEditListener.remove();
        this.ActivityNewListener.remove();
        this.agentGoodEditeListenner.remove()
        this.agentGoodExitListenner.remove()
        this.agentEventCountListenner.remove()
    }

    getDraftEventContNum = (data) => {
        this.setState({
            agentUnreaded: data
        })
    }

    render() {
        return (
            <React.Fragment>
                {
                    this.showTitle ?
                        <TitleBar leftView={this.getBackView()} titleView={"代理商品"} /> : null
                }
                <MultiView
                    status={this.state.status}
                    emptyImgSource={require("../../../img/empty/orderEmpty.png")}
                    emptyBtnText={"刷新"}
                    onEmptyPress={this.reLoad}
                    renderContentView={this.renderContentView} />
            </React.Fragment>
        );
    }

    skeletons = () => {
        return <DefaultSkeleton type={'商品管理'} />
    }

    renderContentView = () => {
        const { requestUrl } = this.state
        return (
            <View style={[styles.flex]}>
                {this.renderHeaderView()}
                <ZSList
                    ref={ref => this.zsListRef = ref}
                    renderIndexPath={this.flatListItem}
                    isShowOffset={true}
                    requestNetworkData={requestUrl}
                    skeletons={[this.skeletons]}
                />
                {
                    this.navSupplyMarketView()
                }
            </View>
        )
    }
    navSupplyMarketView = () => {
        return (
            <View style={[styles.absolute, pageStyles.navButtonBox]}>
                <ImageBackground style={[styles.middle, styles.right, { height: Display.w1(88), width: screenW }]}
                    source={require('../../../img/merchant/group/LinearGradient.png')}>
                    <TouchableOpacity style={[styles.centerView, pageStyles.navButton]} activeOpacity={1}
                        onPress={press.onPress(this.navSupplyMarket)}>
                        <TextView style={{ color: '#ffffff', fontSize: 16 }}>前往企业货源广场</TextView>
                    </TouchableOpacity>
                </ImageBackground>
            </View>
        )
    }
    renderHeaderView = () => {
        var headMessageCount = 0;
        if (api.d.msgCenter_unread_agentSellPriceChangeCount) {
            headMessageCount = api.d.msgCenter_unread_agentSellPriceChangeCount;
        }

        return (
            <View style={{ backgroundColor: global_mainColor.backgroundColor }}>
                <HeadRefreshItem ref={(ref) => {
                    this.headRefreshRef = ref;
                }} count={headMessageCount}></HeadRefreshItem>
                <View style={{
                    marginLeft: Display.w1(16),
                    marginRight: Display.w1(16),
                    marginTop: Display.w1(13),
                    marginBottom: Display.w1(12)
                }}>
                    <SearchBar
                        placeholderString={'请输入商品标题'}
                        onChangedContent={this.onChangedContent}
                        search={this.getSearch}
                        searchKey={this.state.keyword}
                        isShowButton={true}
                        autoFocus={false}>

                    </SearchBar>
                    {this.headerTypeView()}
                    <View style={{ flexDirection: 'row', alignItems: 'center', }}>
                        {
                            this.renderEventTypeScrollView()
                        }
                        {
                            this.state.typeList.length > 2 ? this.allEventTypeView() : null
                        }

                    </View>
                </View>
            </View>

        )
    }
    headerTypeView = () => {
        const arrData = [
            {
                name: '售卖中',
                redNum: this.state.publishedEventCount
            }, {
                name: '待发布',
                redNum: this.state.waitPublishedEventCount,
            }, {
                name: '待审核',
                redNum: this.state.auditEventCount
            }, {
                name: '已下架',
                redNum: this.state.offShelfByAgentEventCount
            },
        ]
        const { agentUnreaded } = this.state
        return (
            <View style={[comStyles.flexRow, comStyles.typeContainer]}>
                {
                    arrData.map((item, index) => {
                        return <TouchableOpacity style={[comStyles.typeBox, comStyles.positionRelate]}
                            onPress={press.onPress(this.switchGoodStatusIndex, {
                                item: item.name,
                                index: index
                            })} key={item + index}>
                            <TextView
                                style={this.state.currentGoodStatusIndex === index ? comStyles.typeNameActiveFont : comStyles.typeNameDefaultFont}>
                                {item.name}
                            </TextView>
                            {
                                item === '待发布' && agentUnreaded > 0 ?
                                    <View style={[comStyles.awaitRelateNumBox, comStyles.positionAb]}>
                                        <Text style={comStyles.awaitRelateNumFont}>{agentUnreaded}</Text>
                                    </View> : null
                            }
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
    renderEventTypeScrollView = () => {
        let arr = []
        arr.push({ name: '全部商品', code: null })
        for (var i = 0; i < this.state.typeList.length; i++) {
            let item = this.state.typeList[i]
            arr.push(item)
        }
        if (this.state.currentGoodStatus === '售卖中' || this.state.currentGoodStatus === '已下架') {
            arr.push({ name: '其他', code: 0 })
        }

        return (
            <View>
                <PageCategoryFlatList
                    onRef={this.onRef}
                    changeEventType={this.changeEventType}
                    data={arr}
                    categoryCode={this.state.categoryCode}
                ></PageCategoryFlatList>
            </View>
        )
    }
    allEventTypeView = () => {
        return (
            <TouchableOpacity activeOpacity={1}
                onPress={press.onPress(this.openAllTypes)}>
                <LinearGradient colors={["rgba(255, 255, 255, 0)", "rgba(246, 247, 248, 1)"]} start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.bottom, styles.center, { height: Display.w1(28), width: Display.w1(36) }]}>
                    <Image style={{ width: Display.w1(20), height: Display.w1(20) }}
                        source={require('../../../img/icon/allType.png')} />
                </LinearGradient>
            </TouchableOpacity>
        )
    }
    onRef = (ref) => {
        this.child = ref
    }
    flatListItem = ({ item, index }) => {
        return (
            <View style={{ paddingTop: index == 0 ? Display.w1(12) : 0 }}>
                <AgentGoodsPageItem
                    currentGoodStatus={this.state.currentGoodStatus}
                    merchantData={this.permissionData}
                    permissionData={this.permissionData}
                    permissionCode={this.permissionCode}
                    data={item}
                    bHaveHead={false}
                    bHaveFoot={true}
                    onPress={() => {
                        this.zsListRef && this.zsListRef.setData([])
                        this.zsListRef && this.zsListRef.initRequestNetworkData()
                    }}
                    ref={(ref) => {
                        this.refMap[index] = ref;
                    }}
                    onPressShowMore={() => {
                        this.showMore(index);
                    }}
                    onPressLoading={() => {
                        this.setState({
                            status: 'loading'
                        })
                    }}
                    onPressContent={() => {
                        this.setState({
                            status: 'content'
                        })
                    }}
                    onPrressContent={() => {
                        this.zsListRef && this.zsListRef.initRequestNetworkData()
                    }}
                />
            </View>
        )
    }
    loadMerchantInfo = () => {
        if (api.d.user) {
            api.merchantInfo(this.storeCode, this.merchantInfoSuccess, this.merchantInfoError)
        }
    }
    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            //企业过期
            var bShowChannel = false

            var statusData = util.getMerchantStatus(data)
            if (statusData) {
                if (statusData.isChannel && statusData.status == 3) {
                    bShowChannel = true
                }
            }
            this.setState({ pastDueChannel: bShowChannel, merchantData: data });
        }
    }
    merchantInfoError = (status, resultCode, message, data) => {
        if (this.errorCount < 3) {
            this.errorCount++;
            this.loadMerchantInfo()
        } else {
            Toast.show('获取企业信息失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        }
    }
    // data active
    reload = () => {
        this.apiGetEventTypeList();
    }
    awaitReload = () => {
        this.setState({}, () => {

        })
    }
    reloadWaitRelate = () => {
        this.isRefreshing = true
        this.setState({
            pageIndex: 1,
            isSwitchHandle: true,
            requestUrl: this.apiProductAgentMyPage
        }, () => {
            this.apiGetAgentTypeList()
            this.zsListRef && this.zsListRef.initRequestNetworkData()
        })
    }
    // A1. 下架/上架 分类列表
    apiGetEventTypeList = () => {
        if (this.storeCode) {
            let params = {
                storeCode: this.storeCode,
                countEvent: 1,
                excludeEmpty: 1,
                statuses: JSON.stringify(this.state.statuses),
                sourceType: 'agent',
            }
            api.eventType_eventTypeListget(params, this.loadEventTypeListSuccess, this.loadEventTypeListError);
        }
    }
    loadEventTypeListSuccess = (status, resultCode, message, data) => {
        if (data && data.typeList) {
            var categoryCode = null;
            if (data.typeList.length > 0) {
                if (this.state.categoryCode !== null) {
                    for (var i = 0; i < data.typeList.length; i++) {
                        if (this.state.categoryCode == data.typeList[i].code) {
                            categoryCode = data.typeList[i].code
                            break
                        }
                    }
                }
            }
            this.setState({ typeList: data.typeList, categoryCode: categoryCode })
        }
    }
    loadEventTypeListError = (status, resultCode, message, data) => {

    }
    // A2. 待发布/待审核 分类列表
    apiGetAgentTypeList = () => {
        let params = {
            agentCode: this.state.agentCode ? this.state.agentCode : null,
            statuses: this.state.awaitStatuses ? JSON.stringify(this.state.awaitStatuses) : null,
            productStatuses: JSON.stringify([1, 2, 4]),
            self: 0
        }
        api.eventType_agentTagListget(params, this.getAgentTagListSuccess, this.getAgentTagListError)
    }
    getAgentTagListSuccess = (status, resultCode, message, data) => {
        if (data) {
            var categoryCode = null;
            if (data.length > 0) {
                if (this.state.categoryCode !== null) {
                    for (var i = 0; i < data.length; i++) {
                        if (this.state.categoryCode == data[i].code) {
                            categoryCode = data[i].code
                            break
                        }
                    }
                }
            }
            this.setState({ typeList: data, categoryCode: categoryCode })
        }
    }
    getAgentTagListError = (status, resultCode, message, data) => {
        // console.log(message)
    }
    // B 代理商品列表By分类列表
    apiGetAgentGoodList = async (pageIndex) => {
        this.hideAllShowMore()
        try {
            let params = {
                pageIndex,
                pageLimit: 20,
                statuses: JSON.stringify(this.state.statuses),
                userId: this.permissionData ? this.permissionData.userId : api.d.user.id,
                storeCode: this.storeCode,
                sortType: 'store',
                sourceType: 'agent',
                productStoreCodeExc: this.storeCode,
                categoryCode: this.state.categoryCode ? this.state.categoryCode : null,
                keyword: this.state.keyword
            }
            const _reulst = await api.eventStorePagePromise(params)
            let tempData = _reulst.list
            tempData.forEach((element, index) => {
                const otherHeight = element.status == 5 ? Display.w1(15) : 0
                if (index === 0) {
                    element.height = Display.w1(216) + otherHeight
                } else {
                    element.height = Display.w1(204) + otherHeight
                }
            });
            return new Promise(resole => {
                resole(tempData)
            })
        } catch (e) { }
        finally {
            this.setState({
                status: 'content'
            })
            this.switchGoodsStatusIng = false
        }

    }
    awaitGoodMore = () => {
        this.isLoadMore = true
        let tempIndex = this.state.pageIndex * 1 + 1
        this.setState({
            pageIndex: tempIndex,
            isGetMoreIng: true,
            isSwitchHandle: false
        }, () => {
            this.apiProductAgentMyPage()
        })
    }

    // C 待发布-待审核 商品列表
    apiProductAgentMyPage = async (pageIndex) => {
        let { agentCode = '', awaitStatuses = [1, 2, 4], tagCodes = null } = this.state
        try {
            let params = {
                pageIndex,
                pageLimit: 20,
                agentCode: agentCode, // 自己代理的商品
                // storeCode: storeCode, // 要代理的目标商品 - 整店代理相关
                self: 0,
                tagCodes: tagCodes,
                productStatuses: JSON.stringify([1, 2, 4]),
                statuses: JSON.stringify(awaitStatuses),
                keyword: this.state.keyword
            }
            const _resulte = await api.productAgentMyPageAsync(params)
            let tempData = _resulte.list
            tempData.forEach((element, index) => {
                const otherHeight = element.status == 5 ? Display.w1(15) : 0
                const baseHeight = Display.w1(234) + otherHeight
                if (index === 0) {
                    element.height = baseHeight + Display.w1(10)
                } else {
                    element.height = baseHeight
                }
            })
            return new Promise(resole => {
                resole(tempData)
            })
        } catch (e) {
        } finally {
            this.setState({
                status: 'content'
            })
            this.switchGoodsStatusIng = false
        }

    }

    apiUpdateIsDraftReaded = () => {
        let params = {
            storeCode: this.state.merchantData ? this.state.merchantData.code : ''
        }
        api.updateIsDraftReaded(params, (status, resultCode, message, data) => {
            this.setState({
                agentUnreaded: 0
            })
        }, (status, resultCode, message, data) => {
            console.log(message)
        })
    }

    _onScroll = (event) => {
        this.hideAllShowMore()
    }

    showMore = (index) => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore();
        }
        this.refShowMore = this.refMap[index];
    }

    hideAllShowMore = () => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore();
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
        this.zsListRef && this.zsListRef.setData([])
        this.setState({
            keyword: e,
            status: 'loading'
        }, () => {
            this.zsListRef && this.zsListRef.initRequestNetworkData()
        })
    }

    // 切花分类
    changeEventType = (code) => {
        if (this.state.currentGoodStatus === '待发布' || this.state.currentGoodStatus === '待审核') {
            this.isRefreshing = true
            let tempCode = []
            tempCode.push(code)
            let tagCodes = JSON.stringify(tempCode)
            if (!code) {
                tagCodes = null
            }
            this.setState({
                pageIndex: 1,
                tagCodes: tagCodes,
                categoryCode: code,
                isSwitchHandle: true,
                requestUrl: this.apiProductAgentMyPage
            }, () => {
                // this.zsListRef && this.zsListRef.scrollToTop()
                this.zsListRef && this.zsListRef.initRequestNetworkData()
            })
            return
        }
        this.setState({
            categoryCode: code,
            requestUrl: this.apiGetAgentGoodList
        }, () => {
            // this.zsListRef && this.zsListRef.scrollToTop()
            this.zsListRef && this.zsListRef.initRequestNetworkData()
        })
    }
    // data active
    switchGoodStatusIndex = ({ item, index }) => {
        if (this.switchGoodsStatusIng) return
        this.switchGoodsStatusIng = true
        this.setState({
            currentGoodStatusIndex: index,
            currentGoodStatus: item
        })
        this.zsListRef && this.zsListRef.setData([])
        switch (item) {
            case '售卖中':
                this.setState({
                    statuses: [1],
                    isSwitchHandle: true,
                    tagCodes: null,
                    categoryCode: null,
                    requestUrl: this.apiGetAgentGoodList,
                }, () => {
                    this.apiGetEventTypeList();
                    // this.zsListRef && this.zsListRef.scrollToTop()
                    this.zsListRef && this.zsListRef.initRequestNetworkData(true)
                })
                break
            case '待发布':
                this.isRefreshing = true
                this.setState({
                    awaitStatuses: [2],
                    isSwitchHandle: true,
                    tagCodes: null,
                    requestUrl: this.apiProductAgentMyPage,
                }, () => {
                    this.apiGetAgentTypeList()
                    this.apiUpdateIsDraftReaded()
                    // this.zsListRef && this.zsListRef.scrollToTop()
                    this.zsListRef && this.zsListRef.initRequestNetworkData(true)
                })
                break
            case '待审核':
                this.isRefreshing = true
                this.setState({
                    isSwitchHandle: true,
                    awaitStatuses: [1],
                    tagCodes: null,
                    requestUrl: this.apiProductAgentMyPage,
                }, () => {
                    this.apiGetAgentTypeList()
                    // this.zsListRef && this.zsListRef.scrollToTop()
                    this.zsListRef && this.zsListRef.initRequestNetworkData(true)
                })
                break
            case '已下架':
                this.setState({
                    statuses: [2, 4, 5],
                    isSwitchHandle: true,
                    tagCodes: null,
                    categoryCode: null,
                    requestUrl: this.apiGetAgentGoodList,
                }, () => {
                    this.apiGetEventTypeList();
                    // this.zsListRef && this.zsListRef.scrollToTop()
                    this.zsListRef && this.zsListRef.initRequestNetworkData(true)
                })
                break
            default:
                break
        }

    }
    // routers
    navSupplyMarket = () => {
        // 操作埋点
        //AnalyticsUtil.eventCount('agent_plaza');
        if (!this.state.merchantData) {
            Toast.show('企业数据获取中', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }

        if (this.state.merchantData && this.state.merchantData.status === 3) {
            Toast.show('您的企业入驻时间已到期，暂时不能使用该功能', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        } else {
            this.openView('GroupCommanderSourcePlaza', { permissionCode: this.permissionCode });
        }
    }
    openAllTypes = () => {
        if (this.storeCode) {
            let params = {
                storeCode: this.storeCode,
                countEvent: 1,
                excludeEmpty: 1,
                statuses: JSON.stringify(this.state.statuses),
                sourceType: 'agent',
                // 记录的那两条
                agentCode: this.state.agentCode,
                awaitStatuses: JSON.stringify(this.state.awaitStatuses),
            }
            this.openView('MerchantCardCategorySelectPage',
                {
                    merchantCode: this.storeCode,
                    onPressItemFunc: this.changeEventType,
                    eventTypeParams: params,
                    bShowAllCategory: true,
                    bShowNoneCategory: true,
                })
        }
    }
}
