import React, { Component } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native'
import ScrollableTabView from 'react-native-scrollable-tab-view'
// 1.components
import NavView from '../../core/NavView'
import TitleBar from '../../component/TitleBar'
import { TapMenus, styles } from '../../group/businessManage/components/SellList'
import RelateGoodItem from "../businessManage/components/relateGoodItem"
import OrderItem from '../businessManage/components/orderGoodItem'
import MultiView from "../../component/multiview"
import Toast from "react-native-root-toast"
import Display from "../../core/Display"
import NewFlatList from '../../component/new-FlatList'


import PageClientFlatList from '../components/PageClientFlatList'
import { getGoodsByPartner, getOrdersByPartner } from "../../core/api/TeamManage/index"
import api from "../../core/api"
import TextView from "../../component/TextView";


export default class SellListByCopartner extends NavView {
    constructor(props) {
        super(props)
        const { userCode, companyCode } = props.navigation.state.params.copartnerInfo
        // const { currentIndex } = props.navigation.state.params.currentIndex
        this.state = {
            companyCode, userCode,

            currentIndex: props.navigation.state.params.currentIndex,
            goodListData: [],
            orderListData: [],
            isRefreshing: false,
            isSuccessAllData: false,
            isOrderRefreshing: false,
            isOrderSuccessAllData: false,
            GetGoodsData: {
                storeCode: companyCode ? companyCode: api.d.user ? api.d.user.merchantCode : "",
                userCode: userCode,
                pageIndex: 1,
                pageLimit: 10
            },
            GetOrdersData: {
                storeCode: companyCode ? companyCode : api.d.user ? api.d.user.merchantCode : "",
                userCode: userCode,
                beginDate: null,
                endDate: null,
                isFinish: '1',
                pageIndex: 1,
                pageLimit: 10
            },
            currentStatusIndex: 1,
            loadingGoodsStatus: 'loading',
            loadingOrdersStatus: 'loading',

            refreshing: false,
            pageIndex: 1,
            pageLimit: 10
        }
    }
    componentWillMount() {
        console.log(this.props.navigation.state.params)
        this.apiGetGoodsByPartner()
        this.apiGetOrdersByPartner()
    }
    render() {
        return (
            <View style={[comStyles.flexContainer, comStyles.bgColor]}>
                <TitleBar leftView={this.getBackView()} titleView={'销售列表'} />
                {/* {this.renderView()} */}
                {this.contentView()}
            </View>
        )
    }
    contentView = () => {
        const { currentIndex } = this.state
        return (
            <ScrollableTabView
                locked={false}
                initialPage={currentIndex}
                prerenderingSiblingsNumber={1}
                tabBarPosition={'top'}
            >
                <View tabLabel="关联商品" style={[comStyles.flexContainer]}>
                    {this.relateGoodsView()}
                </View>
                <View tabLabel="销售订单" style={[comStyles.flexContainer]}>
                    {this.ordersView()}
                </View>
            </ScrollableTabView>
        )
    }

    renderView = () => {
        return (
            <View style={[comStyles.flexContainer, comStyles.bgColor]}>
                <TapMenus index={this.state.currentIndex} getSwitchTap={this.getSwitchTap}></TapMenus>

                {/* {
                    this.state.currentIndex === 0 ?  this.relateGoodsView() : this.ordersView()
                } */}
                {
                    this.state.currentIndex === 0 ?
                        <MultiView status={this.state.loadingGoodsStatus} renderContentView={this.relateGoodsView} /> :
                        <MultiView status={this.state.loadingOrdersStatus} renderContentView={this.ordersView} />
                }
            </View>
        )
    }
    relateGoodsView = () => {
        const { goodListData, refreshing } = this.state
        return (
            <View style={[comStyles.flexContainer, { backgroundColor: '#F6F6F6' }]}>
                <NewFlatList
                    FlatRef={scrollView => this.refClerk = scrollView}
                    data={goodListData}
                    numColumns={3}
                    removeClippedSubviews={true}
                    renderItem={this.goodItemView}
                    pageSize={10}
                    refreshing={refreshing}
                    onRefresh={this.clientOnRefresh}
                    onEndReached={this._onEndReached}
                />
            </View>
        )
    }
    goodItemView = (data) => {
        return <View style={comStyles.goodItemBox}>
            <RelateGoodItem data={data.item} isBackground={true} key={data.index}></RelateGoodItem>
        </View>
    }

    ordersView = () => {
        return (
            <View style={[comStyles.flexContainer]}>
                <View style={[styles.statusBox]}>
                    <TouchableOpacity onPress={() => this.handleStatusSwitch(0)}>
                        <View style={[styles.statusTag]}>
                            <TextView style={[styles.statusTagFont, this.state.currentStatusIndex === 0 ? styles.statusTagFont_ing : styles.statusTagFont_ed]}>进行中</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.handleStatusSwitch(1)}>
                        <View style={[styles.statusTag]}>
                            <TextView style={[styles.statusTagFont, this.state.currentStatusIndex === 1 ? styles.statusTagFont_ing : styles.statusTagFont_ed]}>已完成</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
                <View style={[comStyles.flexContainer]}>
                    <View style={[styles.orderTitle]}>
                        <TextView style={[styles.orderName, styles.orderNameFont, { textAlign: 'left' }]}>商品名称</TextView>
                        <TextView style={[styles.orderPrice, styles.orderNameFont]}>价格</TextView>
                        <TextView style={[styles.orderNumber, styles.orderNameFont]}>数量</TextView>
                        <TextView style={[styles.orderPercent, styles.orderNameFont]}>提成</TextView>
                    </View>
                    <PageClientFlatList
                        data={this.state.orderListData}
                        isRefreshing={this.state.isOrderRefreshing}
                        isSuccessGetMore={this.state.isOrderSuccessAllData}
                        itemView={this.orderItemView}
                        clientOnRefresh={this.clientOnOrderRefresh}
                        getMoreClientList={this.getMoreOrderClientList}
                    />
                </View>
            </View>

        )
    }
    orderItemView = (item, index) => {
        return (
            <View>
                <OrderItem data={item} key={index}></OrderItem>
            </View>
        )
    }
    navSellListMore = () => { }
    // apis
    // ------获取商品订单--------
    apiGetGoodsByPartner = () => {
        const {  companyCode, userCode, pageIndex, pageLimit } = this.state
        let params = {
            storeCode: companyCode ? companyCode: api.d.user ? api.d.user.merchantCode : "",
            userCode,
            pageIndex,
            pageLimit
        }
        getGoodsByPartner(params, this.GetGoodsSuccess, this.GetGoodsError)
    }
    GetGoodsSuccess = (status, resultCode, message, data) => {
        if (!data) {
            Toast.show('请稍后再试!', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM, backgroundColor: 'red' })
            return
        }
        const currentCardList = this.state.refreshing !== 1 ? data.list : [...this.state.goodListData, ...data.list]
        this.setState({
            goodListData: currentCardList,
            refreshing: 0,
        })
    }
    GetGoodsError = (status, resultCode, message, data) => {
        this.setState({
            refreshing: 0,
        })
    }
    // ----------获取订单列表------------
    apiGetOrdersByPartner = () => {
        console.log('订单的参数列表:', this.state.GetOrdersData)
        getOrdersByPartner(this.state.GetOrdersData, this.GeOrdersSuccess, this.GetOrdersError)
    }
    GeOrdersSuccess = (status, resultCode, message, data) => {
        console.log('订单列表', data)
        if (!data) {
            Toast.show('请稍后再试!', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM, backgroundColor: 'red' })
            return
        }
        this.setState({
            isOrderRefreshing: false,
            loadingOrdersStatus: 'content'
        })
        if (data.list.length > 0) {
            let tempData = [...this.state.orderListData, ...data.list]
            this.setState({
                orderListData: tempData,
                
            })
        } else {
            if (this.state.GetOrdersData.pageIndex > 1) {
                this.setState({
                    isOrderSuccessAllData: true
                })
            } else {
                this.setState({
                    loadingOrdersStatus: false
                })
            }
        }
    }
    GetOrdersError = (status, resultCode, message, data) => {
        Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM, backgroundColor: 'red' })
    }
    // data active
    getSwitchTap = (e) => {
        this.setState({
            currentIndex: e
        })
    }
    // 商品
    clientOnRefresh = () => {

        this.setState({
            pageIndex: 0,
            refreshing: false,
        }, () => {
            this.apiGetGoodsByPartner()
        })
        

        // let TempData = Object.assign({}, this.state.GetGoodsData, {
        //     pageIndex: 1,
        //     pageLimit: 10,
        // })
        // this.setState({
        //     GetGoodsData: TempData,
        //     goodListData: [],
        // }, () => {
        //     this.apiGetGoodsByPartner()
        // })
    }

    _onEndReached = () => {
        console.log('instance -> FlatList: onEndReached')
        const { pageIndex } = this.state

        this.setState({
            pageIndex: pageIndex + 1,
            refreshing: 1
        }, () => {
            this.apiGetGoodsByPartner()
        })
    }
    // getMoreClientList = () => {
    //     let tempIndex = this.state.GetGoodsData.pageIndex * 1 + 1
    //     let tempData = Object.assign({}, this.state.GetGoodsData, {
    //         pageIndex: tempIndex
    //     })
    //     this.setState({
    //         GetGoodsData: tempData
    //     }, () => {
    //         this.apiGetGoodsByPartner()
    //     })
    // }
    // 订单
    clientOnOrderRefresh = () => {
        let TempData = Object.assign({}, this.state.GetOrdersData, {
            pageIndex: 1,
            pageLimit: 10,
        })
        this.setState({
            GetOrdersData: TempData,
            orderListData: [],
        }, () => {
            this.apiGetOrdersByPartner()
        })
    }
    getMoreOrderClientList = () => {
        let tempIndex = this.state.GetOrdersData.pageIndex * 1 + 1
        let tempData = Object.assign({}, this.state.GetOrdersData, {
            pageIndex: tempIndex
        })
        this.setState({
            GetOrdersData: tempData
        }, () => {
            this.apiGetOrdersByPartner()
        })
    }
    handleStatusSwitch = (e) => {
        let tempData = Object.assign({}, this.state.GetOrdersData, {
            isFinish: e === 0 ? '0' : '1',
            pageIndex: 1,
            pageLimit: 10,
            isOrderRefreshing: true
        })
        this.setState({
            GetOrdersData: tempData,
            orderListData: [],
            currentStatusIndex: e
        }, () => {
            this.apiGetOrdersByPartner()
        })
    }
}

const comStyles = StyleSheet.create({
    flexContainer: {
        flex: 1
    },
    bgColor: {
        backgroundColor: 'white'
    },
    realGoodsItem: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        flex: 1
    },
    relateGoodsViewBox: {
        justifyContent: 'center',
        alignItems: 'center'
    },
    goodItemBox: {
        marginLeft: Display.w1(8),
        marginRight: Display.w1(8)
    }
})
