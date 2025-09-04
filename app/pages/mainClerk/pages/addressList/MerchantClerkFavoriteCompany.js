import React from 'react';
import {
    View,
    DeviceEventEmitter,
    FlatList,
    TouchableOpacity,
    Image,
    StyleSheet,
} from 'react-native';

import Toast from "react-native-root-toast";
import NavView from '../../../../core/NavView';

import styles from "../../../../core/styles";
import press from "../../../../core/press";
import util from "../../../../core/util";
import * as Display from "../../../../core/Display";
import TextView from "../../../../component/TextView";
import FlatMainTabsListItem from "../../../../huanxinim/components/FlatMainTabsListItem"
import MainClerkMessageMgr from "../../../../noticemessege/MainClerkMessageMgr";
import Server from '../../api/addressList'
import clerkListControl from '../../control/clerkListControl'
import ZSList from '../../../../component/ZSList'
import AddressListController from './addressList_Controler'
import AddressListItem from './addressListItem'
import DefaultSkeleton from '../../../../component/ZSList/skeletons';


const TOAST_MSG = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }


class MerchantClerkFavoriteCompany extends NavView {

    constructor(props) {
        super(props)
        this.isLoadMore = false
        this.state = {
            currentIndex: 0,
            selectSortIndex: 0,
            exchangeClerkApplyCount: MainClerkMessageMgr.getExchangeClerkApplyCount(),
            list: [],
            codeList: [],
            bIsEmpty: false,
            orderByTypeToName: 'desc', // desc - asc
            orderByTypeToTime: 'desc',
            orderByType: 'time',
            orderBy: 'desc',
            pageIndex: 1,
        }
        this.orderByArray = {
            '名称排序': {
                active: 'desc', // 顺序asc,倒叙desc
            },
            '收藏时间': {
                active: 'desc'
            }
        }
        this.tagCode = null;
        this.ableScrollToTop = false
    }

    componentDidMount() {
        this.reloadEventl = DeviceEventEmitter.addListener('cardCollectionSuccess', this.getMenueOfClerkList)
        this.clerkApplyListener = DeviceEventEmitter.addListener('msgCenter_exchangeClerkApplyCount', (e) => {
            this.setState({ exchangeClerkApplyCount: e })
        })
        this.getStoreData()
        this.getMenueOfClerkList()
    }

    componentWillUnmount() {
        // 移除监听
        this.reloadEventl.remove();
        this.clerkApplyListener.remove();
    }

    getStoreData = async () => {
        const typeData = await IndexedDB.get({ key: '通讯录类别', pageIndex: 0 })
        const listData = await IndexedDB.get({ key: '通讯目录通过类别获取', pageIndex: 0 })
        this.setState({
            codeList: typeData,
            list: listData
        })
    }
    getMenueOfClerkList = async () => {
        this.setState({ bIsEmpty: false })
        try {
            const typeData = await Server.getTagCodeByUserId()
            if (!typeData) {
                throw '数据获取异常'
            }
            this.setState({
                codeList: typeData
            })
            IndexedDB.set('通讯录类别', typeData)
            this.tagCode = typeData[0].code
        } catch (erro) {
            Toast.show(erro, TOAST_MSG)
        }
    }

    getClerkList = async (pageIndex) => {
        const { orderByType, orderBy } = this.state

        const params = {
            orderBy: orderBy,
            orderValue: orderByType,
            tagCode: this.tagCode,
            index: pageIndex,
            limit: 20
        }
        const _result = await AddressListController.getAddressList(params)
        this.ableScrollToTop =  !!_result.length
        return new Promise(resolve => {
            resolve(_result)
        })

    }

    // 跳转名片详情
    navclerkDetail = async (data) => {
        const _result = await clerkListControl.navRouterClerkDetail(data.clerkId)
        if (data) {
            const { userId, headimg, clerkId, merchantCode, } = data
            util.touchRouterWechat(merchantCode, 'clerk', {
                ..._result,
                ...data, ...{
                    id: clerkId,
                    isMind: false,
                    isSecondPage: this.props.isSecondPage
                },
            });
        }

    }

    btnSortMainTag = (index) => {
        this.setState({ currentIndex: index })

        var item = this.state.codeList[index]
        if (item && item.code) {
            this.tagCode = item.code;
            this.ZSListRef && this.ZSListRef.initRequestNetworkData()
        }
    }

    flatMainTabsListItem = (data) => {
        return (
            <FlatMainTabsListItem data={data} btnSortMainTag={this.btnSortMainTag} />
        )
    }

    _keyExtractorMainTag = (item, index) => {
        return "main" + item.id + "index" + index;
    }

    btnSortType = (e) => { // 名称排序 收藏时间
        const tempData = {
            '名称排序': 'name',
            '收藏时间': 'time'
        }
        let index = this.orderByArray[e].active === 'desc' ? 'asc' : 'desc'
        this.orderByArray[e].active = index
        this.setState({
            orderByType: tempData[e],
            orderBy: index
        }, () => {
           this.ableScrollToTop && this.ZSListRef && this.ZSListRef.scrollToTop()
            this.ZSListRef && this.ZSListRef.initRequestNetworkData()
        })
    }

    tipChangeClerk = () => {
        const mainFontColor = { color: '#27292B', fontSize: 15, marginLeft: Display.w1(12) }
        const addressTopBottoms = [
            {
                name: '交换名片申请',
                icon: require('../../images/listIndex/jiaohuangmingpian.png'),
                num: this.state.exchangeClerkApplyCount,
                handle: () => {
                    this.openView('ExchangeClerkRecord')
                }
            }, {
                name: '临时名片',
                icon: require('../../images/listIndex/Temporary_card.png'),
                num: 0,
                handle: () => {
                    this.openView('TemporaryClerkList')
                }
            }
        ]
        return (
            <View style={[styles.line]}>
                {
                    addressTopBottoms.map((item, index) => {
                        return <TouchableOpacity
                            key={index}
                            onPress={item.handle}
                            style={[styles.line, styles.middle, styles.flex,
                            {
                                backgroundColor: '#fff',
                                paddingHorizontal: Display.w1(16),
                                paddingVertical: Display.w1(12),
                                borderBottomWidth: StyleSheet.hairlineWidth,
                                borderBottomColor: '#eee',
                                marginTop: Display.w1(3)
                            }]}>
                            <View style={[styles.line, styles.middle]}>
                                <Image
                                    resizeMode={'stretch'}
                                    source={item.icon}
                                    style={{ width: Display.w1(32), height: Display.w1(32) }} />
                                <TextView style={[mainFontColor]}>
                                    {item.name}
                                </TextView>
                            </View>
                            {
                                !item.num ? null :
                                    <View style={[styles.line, styles.centerView, {
                                        backgroundColor: '#FA4646',
                                        minWidth: Display.w1(16),
                                        height: Display.w1(16),
                                        borderRadius: Display.w1(8),
                                    }]}>
                                        <TextView style={{ fontSize: 11, color: '#fff' }}>
                                            {item.num}
                                        </TextView>
                                    </View>
                            }

                        </TouchableOpacity>
                    })
                }
            </View>

        )
    }
    topView = () => {
        return (
            <View style={[styles.middle, styles.line, styles.centerView, {
                height: Display.w1(40),
                backgroundColor: 'white',
                justifyContent: 'space-around'
            }]}>
                <TouchableOpacity style={{
                    marginLeft: Display.w1(15),
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                }} onPress={press.onPress(this.btnSortType, '名称排序')}>
                    <TextView style={{
                        fontSize: 14,
                        color: this.state.orderByType === 'name' ? '#37424D' : '#a0a0a0'
                    }}>名称排序</TextView>
                    {
                        this.state.orderByType === 'name' ? this.isActiveView('名称排序') : this.noAcitveIconView()
                    }
                </TouchableOpacity>
                <TouchableOpacity style={{
                    marginLeft: Display.w1(25), flexDirection: 'row',
                    alignContent: 'center',
                    alignItems: 'center',
                    justifyContent: 'center',
                }} onPress={press.onPress(this.btnSortType, '收藏时间')}>
                    <TextView style={{
                        fontSize: 14,
                        color: this.state.orderByType === 'time' ? '#37424D' : '#a0a0a0'
                    }}>收藏时间</TextView>
                    {
                        this.state.orderByType === 'time' ? this.isActiveView('收藏时间') : this.noAcitveIconView()
                    }
                </TouchableOpacity>
            </View>
        )
    }
    // 未激活
    noAcitveIconView = () => {
        return (
            <View>
                <Image style={{
                    width: Display.w1(12),
                    height: Display.w1(12),
                }} source={require('../../../../img/ground/orderdefaul.png')}></Image>
            </View>
        )
    }

    isActiveView = (e) => {
        if (this.orderByArray[e].active === 'desc') {
            return (
                <View>
                    <Image style={{
                        width: Display.w1(12),
                        height: Display.w1(12),
                    }} source={require('../../../../img/ground/orderUp.png')}></Image>
                </View>
            )
        } else {
            return (
                <View>
                    <Image style={{
                        width: Display.w1(12),
                        height: Display.w1(12)
                    }} source={require('../../../../img/ground/orderBottom.png')}></Image>
                </View>
            )
        }
    }

    clerkItem = ({ item, index }) => {
        return <View key={item.code + index}>
            <AddressListItem data={item} handle={() => AddressListController.navClerkDetail(item, this.props.isSecondPage)} />
        </View>
    }
    topViewHeader = () => {
        return (
            <View style={{ backgroundColor: '#f8f8f8', height: Display.w1(12), width: Display.w1(75) }}></View>
        )
    }
    renderList = () => {
        var list = [];
        if (this.state.codeList) {
            for (var i = 0; i < this.state.codeList.length; i++) {
                var item = this.state.codeList[i];
                if (this.state.currentIndex == i) {
                    item.selcted = true;
                } else {
                    item.selcted = false;
                }
                list.push(item);
            }
        }

        return (
            <View style={[styles.line, styles.flex]}>
                <View style={[styles.line, styles.flex]}>
                    <View style={{ width: Display.w1(84) }}>
                        <FlatList
                            ListHeaderComponent={this.topViewHeader}
                            renderItem={this.flatMainTabsListItem}
                            data={list}
                            keyExtractor={this._keyExtractorMainTag}
                            ListFooterComponent={this.footView}
                            scrollEventThrottle={50}
                            showsVerticalScrollIndicator={false}
                        />
                    </View>

                    <ZSList
                        ref={ref => this.ZSListRef = ref}
                        renderIndexPath={this.clerkItem}
                        requestNetworkData={this.getClerkList}
                        isShowOffset={true}
                        skeletons={[this.skeletons]}
                    />
                </View>
            </View>
        )
    }
    skeletons = () => {
        return <DefaultSkeleton type={'通讯录'} />
    }
    renderContentView = () => {
        return (
            <View style={[styles.container, { backgroundColor: global_mainColor.backgroundColor }]}>
                {this.tipChangeClerk()}
                {this.topView()}
                {this.renderList()}
            </View>
        );
    }

    footView = () => {
        return (
            <View style={{ height: Display.w1(90) }}></View>
        )
    }

    render() {
        return this.renderContentView()
    }
}

export default MerchantClerkFavoriteCompany;
