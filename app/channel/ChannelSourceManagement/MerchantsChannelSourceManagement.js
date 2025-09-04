"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    FlatList,
    Dimensions,
    RefreshControl, ImageBackground, Text,
} from 'react-native';

import LinearGradient from 'react-native-linear-gradient';
import Toast from "react-native-root-toast";
import SearchBar from '../../group/components/ComponentSearchBar';

import styles from "../../core/styles";
import api from "../../core/api";
import Display from "../../core/Display";
import press from "../../core/press";
import NavView from "../../core/NavView";
import util from "../../core/util";
import UserView from "../../core/UserView";

import constant from "../../core/constant";
import TitleBar from "../../component/TitleBar";
import TextView from "../../component/TextView";
import MultiView from "../../component/multiview";
import ButtonText from "../../component/ButtonText";
import ChannelSalesSourceItem from "./ChannelSalesSourceItem";
import PopupTips from "../../component/PopupTips";
import PopupWindow from "../../component/PopupWindow";
import MerchantPastDuePopupTips from "../../merchantCheckin/MerchantPastDuePopupTips";
import HeadRefreshItem from "../../noticemessege/HeadRefreshItem";
import { pageStyles } from '../../pages/goodsManage/styles/agentGoodStyles'
import { comStyles } from "../../pages/goodsManage/styles/comStyles";
import RedBadge from "../../component/RedBadge";
import MainMineMessageMgr from "../../noticemessege/MainMineMessageMgr";
import MessagePushServiceReceive from "../../noticemessege/MessagePushServiceReceive";
import ZSList from '../../component/ZSList';
import DefaultSkeleton from '../../component/ZSList/skeletons';

const screenW = Dimensions.get('window').width;

class MerchantsChannelSourceManagement extends NavView {

    constructor(props) {
        super(props);

        let merchantData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantData) {
            merchantData = this.props.navigation.state.params.merchantData;
        }
        // 发布到商品的类型
        this.sendSourGoodType = '代理'
        if (this.props.navigation.state.params && this.props.navigation.state.params.sendSourGoodType) {
            this.sendSourGoodType = this.props.navigation.state.params.sendSourGoodType
        }
        //权限
        this.permissionCode = null;
        var params = this.props.navigation.state.params;
        if (params && params.permissionCode) {
            this.permissionCode = params.permissionCode;
        }

        this.storeCode = null;
        if (api.d.user && api.d.user.merchantCode) {
            this.storeCode = api.d.user.merchantCode;
        }
        if (this.permissionCode) {
            this.storeCode = this.permissionCode;
        }

        let isShowProductStatusMenus = true
        // let statuses = [1]
        if (this.props.navigation.state.params && this.props.navigation.state.params.isShowProductStatusMenus !== null) {
            isShowProductStatusMenus = this.props.navigation.state.params.isShowProductStatusMenus
            // statuses = isShowProductStatusMenus !== null && isShowProductStatusMenus === false ? [1, 2, 4] : [1]
        }

        this.state = {
            status: 'content',
            list: [],
            typeList: [],
            merchantData: merchantData,
            pastDueChannel: false,//品牌厂家是否过期
            categoryCode: null,      //活动分组选择 null:全部，0:未分类
            showPopup: false,
            bShowTypeCodeSelect: false,
            currentGoodStatusIndex: 0, // 已发布、已下架、未发布
            isShowProductStatusMenus: isShowProductStatusMenus, // 是否显示已发布、已下架、未发布
            currentGoodStatus: '已发布',
            statuses: [1],
            draft: null,
            publishedCount: MainMineMessageMgr.getProdcutPublishedCount(),
            offShelfCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.offShelfProductCount : 0,
            unPublishedCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.unpublishedProductCount : 0,
            hidden: null,
            keyword: null
        }
        this.pageIndex = 0
        this.pageLimit = 10
        this.more = false
        this.isLoadMore = false
        this.isRefreshing = false

        // 控制只有一个更多按钮弹框
        this.refMap = {}
        this.refShowMore = null
    }

    componentDidMount() {
        if (!this.state.merchantData) {
            this.info();
        }
        // this.setState({status:'loading'})
        this.loadProductTypeList()
        // this.load()
        this.listener = DeviceEventEmitter.addListener('ProductSourceNew', this.reload)
        this.listenerProductUpdateAgent = DeviceEventEmitter.addListener('productUpdateAgent', this.reload)
        this.listenerProductCountChange = DeviceEventEmitter.addListener('msgCenter_productCountChange',
            () => {
                this.setState({
                    publishedCount: MainMineMessageMgr.getProdcutPublishedCount(),
                    offShelfCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.offShelfProductCount : 0,
                    unPublishedCount: api.d.personalMsgTipsData ? api.d.personalMsgTipsData.unpublishedProductCount : 0,
                });
            })
        // 检测公域流量
        util.promptForPublicTraffic('product')
    }

    componentWillUnmount() {
        this.listener.remove()
        this.listenerProductUpdateAgent.remove()
        this.listenerProductCountChange.remove()
    }

    reload = () => {
        this.loadProductTypeList()
        this.zsListRef && this.zsListRef.initRequestNetworkData()
    }

    btnNewDragon = () => {
        if (this.state.pastDueChannel) {
            Toast.show('您的品牌厂家入驻时间已到期，暂时无法使用此功能', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        } else {
            this.setState({ showPopup: true, bShowTypeCodeSelect: true })
            // this.setState({bShowTypeCodeSelect: true})
            // this.openView('ProductSourceNew', {sourceTypes:'agent',merchantData:this.state.merchantData,permissionCode:this.permissionCode});
        }
    }

    info = () => {
        if (api.d.user) {
            //api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
            api.merchantInfo(this.storeCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
    }


    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            //企业过期
            var bShowChannel = false;

            var statusData = util.getMerchantStatus(data);
            if (statusData) {
                if (statusData.isChannel && statusData.status == 3) {
                    bShowChannel = true;
                }
            }

            this.setState({ merchantData: data, pastDueChannel: bShowChannel });
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
        Toast.show('获取企业信息失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    loadProductTypeListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ typeList: data.typeList });
        }
    }

    loadProductTypeListError = (status, resultCode, message, data) => {
        Toast.show('获取分类失败' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }

    // 分类列表
    showMore = (index) => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore()
        }
        this.refShowMore = this.refMap[index]
    }

    showNewProductPopup = () => {
        if (!this.state.showPopup) {
            //操作埋点
            //AnalyticsUtil.eventCount('productSMgr_send');
        } else {
            this.setState({ bShowTypeCodeSelect: false });
        }

        this.setState({ showPopup: !this.state.showPopup });
    }

    hideAllShowMore = () => {
        if (this.refShowMore && this.refShowMore.state && this.refShowMore.state.bShowMore) {
            this.refShowMore.hideShowMore();
        }
        // for(var key in this.refMap) {
        //     if (this.refMap[key] && this.refMap[key].state && this.refMap[key].state.bShowMore) {
        //         this.refMap[key].hideShowMore();
        //     }
        // }
    }

    productAgentToSelfOnPress = (product) => {
        if (product) {
            this.tip.show("提示",
                "结束货源，代理货源的商品将会受到影响，请谨慎操作。",
                "取消",
                "确定",
                () => {
                    this.updateProductAgentToSelf(product.code);
                },
                () => {
                    this.tip.close();
                });
        }
    }

    updateProductAgentToSelf = (productCode) => {
        this.setState({ status: 'loading' })
        api.updateProductAgentToSelf(productCode,
            (status, resultCode, message, data) => {
                this.setState({ status: 'content' })
                Toast.show('成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                this.zsListRef && this.zsListRef.initRequestNetworkData()
            },
            (status, resultCode, message, data) => {
                Toast.show('失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                this.setState({ status: 'content' })
            },
        )
    }

    productSetStatusOnPress = (productCode, productStatus, agentNum) => {
        if (productStatus == 1) {
            this.setProductStatus(productCode, productStatus);
        } else if (this.tip && productStatus == 2) {
            this.tip.show("下架货源提示",
                `下架货源，代理货源的商品将会受到影响，请谨慎操作。现在已经有${agentNum}人代理了该商品`,
                "取消",
                "确定",
                () => {
                    this.setProductStatus(productCode, productStatus);
                },
                () => {
                    this.tip.close();
                });
        }
    }

    setProductStatus = (productCode, productStatus) => {
        this.setState({ status: 'loading' });
        var params = {
            productCode: productCode,
            status: productStatus,
        };
        api.setProductStatus(params,
            (status, resultCode, message, data) => {
                this.setProductStatusSuccess(status, resultCode, message, data, productStatus);
            },
            (status, resultCode, message, data) => {
                this.setProductStatusError(status, resultCode, message, data, productStatus);
            },
        );
    }

    setProductStatusSuccess = (status, resultCode, message, data, productStatus) => {
        if (productStatus == 2) {
            Toast.show('下架成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        } else {
            Toast.show('上架成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
        this.setState({ status: 'content' });
        this.zsListRef && this.zsListRef.initRequestNetworkData()
    };

    setProductStatusError = (status, resultCode, message, data, productStatus) => {
        if (productStatus == 2) {
            Toast.show('下架失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        } else {
            Toast.show('上架失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
        this.setState({ status: 'content' });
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
        this.setState({
            keyword: e
        }, () => {
            this.zsListRef && this.zsListRef.initRequestNetworkData()
        })
    }
    delProductOnPress = (productCode) => {
        if (this.tip) {
            this.tip.show("删除货源提示",
                "代理货源的商品将会受到影响，请谨慎操作。",
                "取消",
                "确定",
                () => {
                    this.delProduct(productCode);
                },
                () => {
                    this.tip.close();
                });
        }
    }

    delProduct = (productCode) => {
        this.setState({ status: 'loading' });
        api.productCancel(productCode, this.delProductSuccess, this.delProductError);
    }

    delProductSuccess = (status, resultCode, message, data) => {
        Toast.show('删除货源成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({ status: 'content' });
        this.zsListRef && this.zsListRef.initRequestNetworkData()
    }

    delProductError = (status, resultCode, message, data) => {
        this.setState({ status: 'content' });
        Toast.show('删除货源失败 ' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }


    openAllTypes = () => {
        if (api.d.user) {
            var params = {};
            params.storeCode = api.d.user.merchantCode;
            params.countProduct = 1;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1, 2, 4]);
            params.typeCodes = JSON.stringify(['logistics', 'service', 'deposit', 'virtual']);
            params.agency = 1;
            this.openView('MerchantCardCategorySelectPage', {
                merchantCode: api.d.user.merchantCode,
                onPressItemFunc: this.changeProductType,
                productTypeParams: params,
                bShowAllCategory: true,
                bShowNoneCategory: true,
            })
        }
    }

    // 编辑
    productEditOnPress = (data) => {
        if (this.tip) {
            this.tip.show("修改货源提示",
                "修改出厂价，代理货源的商品将会受到影响，请谨慎操作。",
                "取消修改",
                "确定",
                () => {
                    this.productEdit(data);
                },
                () => {
                    this.tip.close();
                })
        }
    }

    productEdit = (data) => {
        if (data) {
            if (util.getTypeCodeType(data.typeCode) == 'EntityProduct') {
                this.openView('ProductEdit', { productData: data, sourceType: 'agent' });
            } else if (util.getTypeCodeType(data.typeCode) == 'VirtualProduct') {
                this.openView('ProductEditVirtual', { productData: data, sourceType: 'agent' });
            }
        }
    }

    render() {
        return (
            <UserView view={this.renderView} />
        )
    }

    _keyExtractor = (item, index) => {
        if (item.id && item.modifiedTime) {
            return "id" + item.id + "time" + item.modifiedTime;
        } else {
            return "index" + index;
        }
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

    skeletons = () => {
        return <DefaultSkeleton type={'商品管理'}/>
    }

    renderContentView = () => {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ?
            <View style={[styles.center, styles.middle, { marginTop: Display.w1(42) }]}><ButtonText
                onPress={this.loadMore} label={str} /></View> :
            <View style={{ height: Display.w1(72) }} />;

        return (
            <View style={{ flex: 1, backgroundColor: '#f4f4f4' }}>
                <TitleBar leftView={this.getBackView()} titleView={'货源管理'} />
                {
                    this.renderHeadrView()
                }
                <ZSList
                    ref={ref => this.zsListRef = ref}
                    renderIndexPath={this.flatListItem}
                    isShowOffset={true}
                    isShowNormalEmptyView={false}
                    requestNetworkData={this.getGoodsList}
                    skeletons={[this.skeletons]}
                />
                {

                    this.state.isShowProductStatusMenus ? this.navSupplyMarketView() : null
                }
                {/*企业过期提示*/}
                <MerchantPastDuePopupTips merchantData={this.state.merchantData} />
                {
                    this.state.showPopup ?
                        <PopupWindow visible={this.state.showPopup} mOpacity={1}
                            backgroundColor="#40404030" onClose={this.showNewProductPopup}>
                            {
                                this.state.bShowTypeCodeSelect ?
                                    <View style={[styles.absolute, {
                                        width: '90%',
                                        left: '5%',
                                        bottom: Display.w1(20),
                                        backgroundColor: "#ffffff",
                                        borderRadius: Display.w1(12),
                                        paddingTop: Display.w1(10)
                                    }]}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingHorizontal: Display.w1(10) }}>
                                            <TextView style={{ fontSize: 14, color: '#37424D' }}>货源类型</TextView>
                                        </View>
                                        <View style={[styles.line, { paddingTop: Display.w1(10), paddingBottom: Display.w1(10) }]}>
                                            <View style={[styles.flex, styles.centerView]}>
                                                <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {
                                                    this.btnNewProductEntity();
                                                    this.showNewProductPopup();
                                                })}>
                                                    <Image style={{ width: Display.w1(44), height: Display.w1(44) }}
                                                        source={require('../../img/merchant/group/productNewE.png')} />
                                                    <TextView style={{
                                                        fontSize: 12,
                                                        color: '#323232',
                                                        marginTop: Display.w1(10)
                                                    }}>实体货源</TextView>
                                                </TouchableOpacity>
                                            </View>
                                            <View style={[styles.flex, styles.centerView]}>
                                                <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {
                                                    this.btnNewProductVirtual();
                                                    this.showNewProductPopup();
                                                })}>
                                                    <Image style={{ width: Display.w1(44), height: Display.w1(44) }}
                                                        source={require('../../img/merchant/group/productNewV.png')} />
                                                    <TextView style={{
                                                        fontSize: 12,
                                                        color: '#323232',
                                                        marginTop: Display.w1(10)
                                                    }}>虚拟货源</TextView>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                        <TouchableOpacity
                                            onPress={() => this.showNewProductPopup()}
                                            style={[styles.flex, styles.centerView, {
                                                height: Display.w1(50),
                                                marginTop: Display.w1(10), marginBottom: Display.w1(10),
                                                borderTopWidth: Display.w1(5), borderColor: '#F6F6F6', borderStyle: 'solid'
                                            }]}>
                                            <TextView style={{
                                                color: '#A0A0A0',
                                                fontSize: 16,
                                                height: Display.w1(24),
                                                lineHeight: Display.w1(24)
                                            }}>取消</TextView>
                                        </TouchableOpacity>
                                    </View>
                                    :
                                    <View style={[styles.absolute, styles.line, {
                                        width: constant.WINDOW.width,
                                        height: Display.w1(150),
                                        bottom: 0,
                                        backgroundColor: "#f4f4f4",
                                        borderTopLeftRadius: 3,
                                        borderTopRightRadius: 3
                                    }]}>
                                        <TouchableOpacity style={[styles.flex, styles.centerView]}
                                            onPress={press.onPress(this.btnNewDragon)}>
                                            <Image style={{ width: Display.w1(30), height: Display.w1(30) }}
                                                source={require("../../img/merchant/group/SourceGoodsNew.png")} />
                                            <TextView style={{
                                                fontSize: 12,
                                                marginTop: Display.w1(10),
                                                color: "#323232"
                                            }}>新增货源</TextView>
                                        </TouchableOpacity>
                                        {
                                            !this.permissionCode ?
                                                <TouchableOpacity style={[styles.flex, styles.centerView]}
                                                    onPress={press.onPress(() => {
                                                        this.openView('ProductSourceUpdateAgentList');
                                                        this.showNewProductPopup()
                                                    })}>
                                                    <Image style={{ width: Display.w1(30), height: Display.w1(30) }}
                                                        source={require("../../img/merchant/group/SourceGoodsList.png")} />
                                                    <TextView style={{
                                                        fontSize: 12,
                                                        marginTop: Display.w1(10),
                                                        color: "#323232"
                                                    }}>从仓储选择</TextView>
                                                </TouchableOpacity> : null
                                        }
                                    </View>
                            }

                        </PopupWindow>
                        : null
                }
                {/*货源修改提示*/}
                <PopupTips ref={(ref) => {
                    this.tip = ref;
                }} />
            </View>
        );
    }
    renderHeadrView = () => {
        var headMessageCount1 = 0;
        if (api.d.msgCenter_unread_agentProductCount) {
            headMessageCount1 = api.d.msgCenter_unread_agentProductCount;
        }
        var headMessageCount2 = 0;
        if (api.d.msgCenter_unread_agentCount) {
            headMessageCount2 = api.d.msgCenter_unread_agentCount;
        }

        var headContent = '';
        if (headMessageCount1 > 0 && headMessageCount2 > 0) {
            headContent = '您有' + headMessageCount1 + '条货源' + headMessageCount2 + '个商家申请代理';
        }
        return (
            <View>
                {
                    this.state.isShowProductStatusMenus ?
                        <HeadRefreshItem count={headMessageCount1} content={headContent}></HeadRefreshItem> : null
                }
                <View style={{
                    paddingLeft: Display.w1(16),
                    paddingRight: Display.w1(16),
                    paddingTop: Display.w1(13),
                    paddingBottom: Display.w1(12), backgroundColor: global_mainColor.backgroundColor
                }}>
                    <SearchBar isShowButton={true} searchKey={this.state.keyword} placeholderString={'请输入商品标题'} onChangedContent={this.onChangedContent} search={this.getSearch} autoFocus={false}></SearchBar>
                    {this.state.isShowProductStatusMenus ? this.headerTypeView() : <View style={{height:Display.w1(12)}}/>}

                    <View style={{ flexDirection: 'row', alignItems: 'center', }}>
                        {
                            this.renderProductTypeScrollView()
                        }
                        {
                            this.state.typeList.length > 2 ? this.allEventTypeView() : null
                        }
                    </View>
                </View>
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
                        source={require('../../img/icon/allType.png')} />
                </LinearGradient>
            </TouchableOpacity>
        )
    }
    headerTypeView = () => {
        const arrData = [
            {
                name: '已发布',
                redNum: this.state.publishedCount,
            }, {
                name: '已下架',
                redNum: this.state.offShelfCount,
            }, {
                name: '未发布',
                redNum: this.state.unPublishedCount,
            },
            {
                name: '公开',
                redNum: 0,
            },
            {
                name: '私密',
                redNum: 0,
            },
        ]

        return (
            <View style={[comStyles.flexRow, comStyles.typeContainer]}>
                {
                    arrData.map((item, index) => {
                        return <TouchableOpacity
                            style={[comStyles.typeBox]}
                            onPress={press.onPress(this.switchGoodStatusIndex, {
                                item: item.name,
                                index: index
                            })} key={item + index}>
                            <TextView
                                style={this.state.currentGoodStatusIndex === index ? comStyles.typeNameActiveFont : comStyles.typeNameDefaultFont}>
                                {item.name}
                            </TextView>
                            <RedBadge type={'numberByBorder'} count={item.redNum} propsStyles={{
                                top: Display.w1(0),
                                left: this.state.currentGoodStatusIndex === index ? Display.w1(46) : Display.w1(40),
                            }} />
                        </TouchableOpacity>
                    })
                }
            </View>
        )
    }
    renderProductTypeScrollView = () => {
        var arr = [];
        arr.push({ name: '全部商品', code: null });

        for (var i = 0; i < this.state.typeList.length; i++) {
            let item = this.state.typeList[i];
            arr.push(item)
        }

        arr.push({ name: '其他', code: 0 });

        return (
            <FlatList horizontal={true} showsHorizontalScrollIndicator={false}
                renderItem={this.flatListCategoryItem}
                keyExtractor={(item, index) => {
                    return "index" + index + 'code' + item.code;
                }}
                data={arr}
                ref={(ref) => {
                    if (ref) {
                        this.categoryScrollView = ref
                    }
                }}
            />
        )
    }
    flatListCategoryItem = (data) => {
        var item = data.item;

        let bSelect = this.state.categoryCode === item.code;
        return (
            <TouchableOpacity
                style={[styles.centerView, {
                    height: Display.w1(28),
                    maxWidth: Display.w1(150),
                    minWidth: Display.w1(72),
                    marginRight: Display.w1(12),
                    paddingLeft: Display.w1(10),
                    paddingRight: Display.w1(10),
                    borderRadius: 14,
                    backgroundColor: bSelect ? global_mainColor.mainColorOpacityBg : "#ffffff",
                }]} onPress={press.onPress(this.changeProductType, item.code)}>
                <TextView style={{ fontSize: 12, color: bSelect ? global_mainColor.mainColor : "#37424D" }}
                    numberOfLines={1}>{item.name}</TextView>
            </TouchableOpacity>
        );
    }
    flatListItem = (data) => {
        if (data) {
            var item = data.item;
            let index = data.index;
            return (
                <View style={[styles.centerView]}>
                    <ChannelSalesSourceItem
                        sendSourGoodType={this.sendSourGoodType}
                        isShowProductStatusMenus={this.state.isShowProductStatusMenus}
                        currentGoodStatus={this.state.currentGoodStatus}
                        permissionCode={this.permissionCode}
                        merchantData={this.state.merchantData}
                        data={item}
                        onPressDel={this.delProductOnPress}
                        onPressStatus={this.productSetStatusOnPress}
                        onPressEdit={this.productEditOnPress}
                        onPressAgentToSelf={this.productAgentToSelfOnPress}
                        ref={(ref) => {
                            this.refMap[index] = ref;
                        }}
                        onPressShowMore={() => {
                            this.showMore(index);
                        }}
                    />
                </View>
            );
        }
    }
    /* // showNewProductPopup*/
    navSupplyMarketView = () => {
        return (
            <View style={[styles.absolute, pageStyles.navButtonBox]}>
                <ImageBackground style={[styles.middle, styles.right, { height: Display.w1(88), width: screenW }]}
                    source={require('../../img/merchant/group/LinearGradient.png')}>
                    <TouchableOpacity style={[styles.centerView, pageStyles.navButton]} activeOpacity={0.8}
                        onPress={press.onPress(this.btnNewDragon)}>
                        <TextView style={{ color: '#ffffff', fontSize: 16 }}>新建货源</TextView>
                    </TouchableOpacity>
                </ImageBackground>
            </View>
        )
    }
    // apis
    loadProductTypeList = () => {
        if (api.d.user) {
            let params = {}
            params.storeCode = api.d.user.merchantCode
            params.countProduct = 0
            params.excludeEmpty = 1
            params.statuses = JSON.stringify(this.state.statuses)
            params.typeCodes = JSON.stringify(['logistics', 'service', 'deposit', 'virtual'])
            params.agency = 1
            api.eventType_productTypeListget(params, this.loadProductTypeListSuccess, this.loadProductTypeListError)
        }
    }

    getGoodsList = async (pageIndex) => {
        try {
            let params = {
                pageIndex: pageIndex,
                pageLimit: 20,
                statuses: JSON.stringify(this.state.statuses),
                storeCode: this.storeCode,
                sourceTypes: JSON.stringify(['agent']),
                draft: this.state.draft,
                hidden: this.state.hidden,
                keyword: this.state.keyword
            };
            if (this.state.categoryCode !== null) {
                params.categoryCode = this.state.categoryCode;
            }
            const _result = await api.productStorePagePormise(params)
            let tempData = _result.list
            tempData.forEach(item => {
                item.height = Display.w1(296)
            })

            return new Promise(resolve => {
                resolve(tempData)
            })
        } catch (e) {
            console.warn(e)
        } finally {
            this.hideAllShowMore();
            MessagePushServiceReceive.messageReq();
            this.setState({
                status: 'content'
            })
        }
    }
    load = () => {
        if (this.isRefreshing || !api.d.user) {
            return;
        }
        this.isRefreshing = true;

        this.pageIndex = 1;

        let params = {
            pageIndex: this.pageIndex,
            pageLimit: this.pageLimit,
            statuses: JSON.stringify(this.state.statuses),
            storeCode: this.storeCode,
            sourceTypes: JSON.stringify(['agent']),
            draft: this.state.draft,
            hidden: this.state.hidden
        };
        if (this.state.categoryCode !== null) {
            params.categoryCode = this.state.categoryCode;
        }
        api.productStorePage(params, this.loadSuccess, this.loadError);
        this.hideAllShowMore();

        //更新红点
        MessagePushServiceReceive.messageReq();
    }

    loadMore = () => {
        if (!this.more || this.isLoadMore || !api.d.user) {
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        var params = {
            pageIndex: this.pageIndex,
            pageLimit: this.pageLimit,
            statuses: JSON.stringify(this.state.statuses),
            storeCode: this.storeCode,
            sourceTypes: JSON.stringify(['agent']),
            draft: this.state.draft
        };
        if (this.state.categoryCode !== null) {
            params.categoryCode = this.state.categoryCode;
        }
        api.productStorePage(params, this.loadSuccess, this.loadError);
    }

    loadSuccess = (status, resultCode, message, data) => {
        console.log('货源列表信息：', data)
        if (data) {
            var list = this.state.list;
            if (data && data.list) {
                if (data.index <= 1) {
                    list = data.list;
                } else if (data.list.length) {
                    list = list.concat(data.list);
                }
            }

            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({ list: list, status: 'content' });
        } else {
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({ status: 'content' });
        }
    }

    loadError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({ status: 'content' });
        Toast.show('获取列表失败' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }
    // data active
    switchGoodStatusIndex = ({ item, index }) => {
        let statuses = [1]
        let draft = null
        let hidden = null
        switch (item) {
            case '已发布':
                statuses = [1]
                draft = null
                hidden = null
                break
            case '已下架':
                statuses = [2, 4]
                draft = 0
                hidden = null
                break
            case '未发布':
                statuses = [2]
                draft = 1
                hidden = null
                break
            case '公开':
                statuses = [1, 2, 4]
                draft = null
                hidden = 0
                break
            case '私密':
                statuses = [1, 2, 4]
                draft = null
                hidden = 1
                break
            default:
                break
        }
        this.setState({
            draft,
            statuses,
            hidden,
            currentGoodStatusIndex: index,
            currentGoodStatus: item
        }, () => {
            this.zsListRef && this.zsListRef.initRequestNetworkData()
        })
    }
    changeProductType = (code) => {
        this.setState({ categoryCode: code }, () => {
            // try {
            // } catch (e) {console.warn('3333') }
            if (code === 0) {
                if (this.categoryScrollView) {
                    this.categoryScrollView.scrollToEnd()
                }
            } else {
                for (var i = 0; i < this.state.typeList.length; i++) {
                    if (code == this.state.typeList[i].code) {
                        index = i + 1;
                        break
                    }
                }
                if (this.categoryScrollView && code !== null) {
                    var params = {}
                    params.animated = true
                    params.index = index
                    params.viewPosition = 0
                    this.categoryScrollView.scrollToIndex(params)
                }
            }

            this.zsListRef && this.zsListRef.initRequestNetworkData()
            var index = 0
        })
    }
    // routers
    btnNewProductEntity = () => {
        this.openView('ProductSourceNew', {
            sourceTypes: 'agent',
            merchantData: this.state.merchantData,
            permissionCode: this.permissionCode
        });
    }

    btnNewProductVirtual = () => {
        this.openView('ProductSourceNewVirtual', {
            sourceTypes: 'agent',
            merchantData: this.state.merchantData,
            permissionCode: this.permissionCode
        });
    }
}

export default MerchantsChannelSourceManagement;
