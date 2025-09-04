import React, { Component } from 'react'
import {
    View, Text, StyleSheet, TouchableOpacity, Alert, SafeAreaView,
    ScrollView
} from 'react-native'
// 1.components
import { TapMenus, styles } from '../../../group/workBenchBusinessManage/components/SellList'
import RelateGoodItem from "../../workBenchBusinessManage/components/relateGoodItem"
import MultiView from "../../../component/multiview"
import Toast from "react-native-root-toast"
import Display from "../../../core/Display"

import Divider from "../../../component/Divider";
import NomalEmpty from "../../../empty/NomalEmpty"

import OrderItem from './orderGoodItem'


import PageClientFlatList from '../../components/PageClientFlatList'
import { getGoodsByPartner, getOrdersByPartner } from "../../../core/api/TeamManage/index"
import api from "../../../core/api"


export default class SellListByCopartner extends Component {
    constructor(props) {
        super(props)
        const { userCode, storeCode } = props
        this.state = {
            currentIndex: 0,
            goodListData: [],
            orderListData: [],
            isRefreshing: false,
            isSuccessAllData: false,
            isOrderRefreshing: false,
            isOrderSuccessAllData: false,
            GetGoodsData: {
                storeCode: storeCode,
                userCode: userCode,
                pageIndex: 1,
                pageLimit: 10
            },
            GetOrdersData: {
                storeCode: storeCode,
                beginDate: null,
                endDate: null,
                userCode: userCode,
                isFinish: '1',
                pageIndex: 1,
                pageLimit: 4
            },
            currentStatusIndex: 0,
            loadingGoodsStatus: 'loading',
            loadingOrdersStatus: 'loading'
        }
    }
    componentWillMount() {
        this.apiGetGoodsByPartner()
        this.apiGetOrdersByPartner()
    }
    render() {
        return (
            <View style={[comStyles.flexContainer, comStyles.container]}>
                {this.renderView()}
            </View>
        )
    }
    renderView = () => {
        return (
            <View style={[comStyles.flexContainer, comStyles.bgColor]}>
                <TapMenus index={this.state.currentIndex} getSwitchTap={this.getSwitchTap}></TapMenus>
                {
                    this.state.currentIndex === 0 ?
                        <MultiView status={this.state.loadingGoodsStatus} renderContentView={this.relateGoodsView} /> :
                        <MultiView status={this.state.loadingOrdersStatus} renderContentView={this.ordersView} />
                }
            </View>
        )
    }
    relateGoodsView = () => {
        return (
            <View>
                <SafeAreaView style={[{ height: 400, backgroundColor: '#F6F6F6' }]}>
                    <ScrollView>
                        <View style={[comStyles.flexRow, comStyles.flexWrap]}>
                            {
                                this.state.goodListData.map((item, index) => {
                                    return this.goodItemView(item, index)
                                })
                            }
                        </View>
                        {
                            this.state.goodListData.length === 0 ? <NomalEmpty noticeString={'努力加载完成，但列表空空如也'} /> : null
                        }
                        <Divider />
                    </ScrollView>
                </SafeAreaView>
                {
                    this.state.goodListData.length > 3 ?
                        <TouchableOpacity style={[comStyles.flexCenter, comStyles.moreFontBox]} onPress={() => this.props.navMore(0)}>
                            <Text style={[comStyles.moreFont]}>
                                查看更多
                            </Text>
                        </TouchableOpacity> : null
                }
            </View>

        )
    }
    goodItemView = (item, index) => {
        return (
            <View style={comStyles.goodItemBox}>
                <RelateGoodItem data={item} isBackground={true} key={index}></RelateGoodItem>
            </View>
        )
    }
    ordersView = () => {
        return (
            <View style={[comStyles.flexContainer]}>
                {/* <View style={[styles.statusBox]}>
                    <TouchableOpacity onPress={() => this.handleStatusSwitch(0)}>
                        <View style={[styles.statusTag]}>
                            <Text style={[styles.statusTagFont, this.state.currentStatusIndex === 0 ? styles.statusTagFont_ing : styles.statusTagFont_ed]}>进行中</Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.handleStatusSwitch(1)}>
                        <View style={[styles.statusTag]}>
                            <Text style={[styles.statusTagFont, this.state.currentStatusIndex === 1 ? styles.statusTagFont_ing : styles.statusTagFont_ed]}>已完成</Text>
                        </View>
                    </TouchableOpacity>
                </View> */}
                <View style={[comStyles.flexContainer]}>
                    <View style={[styles.orderTitle]}>
                        <Text style={[styles.orderName, styles.orderNameFont, { textAlign: 'left' }]}>商品名称</Text>
                        <Text style={[styles.orderPrice, styles.orderNameFont]}>价格</Text>
                        <Text style={[styles.orderNumber, styles.orderNameFont]}>数量</Text>
                        <Text style={[styles.orderPercent, styles.orderNameFont]}>提成</Text>
                    </View>
                    <View style={[styles.orderContent]}>
                        {
                            this.state.orderListData.map((item, index) => {
                                return (
                                    <OrderItem data={item} key={index}></OrderItem>
                                )
                            })
                        }
                    </View>
                    {
                        this.state.orderListData.length === 0 ?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'} /> : null
                    }
                    {
                        this.state.orderListData.length > 3 ?
                            <TouchableOpacity style={[comStyles.flexCenter, comStyles.moreFontBox]} onPress={() => this.props.navMore(1)}>
                                <Text style={[comStyles.moreFont]}>
                                    查看更多
                                </Text>
                            </TouchableOpacity> : null
                    }
                </View>
            </View>

        )
    }

    // apis
    // ------获取商品订单--------
    apiGetGoodsByPartner = () => {
        // console.log('商品订单获取参数', this.state.GetGoodsData)
        getGoodsByPartner(this.state.GetGoodsData, this.GetGoodsSuccess, this.GetGoodsError)
    }
    GetGoodsSuccess = (status, resultCode, message, data) => {
        if (!data) {
            Toast.show('请稍后再试!', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM, backgroundColor: 'red' })
            return
        }
        if (data.list.length > 0) {
            // let tempData = [...this.state.goodListData, ...data.list, ...data.list, ...data.list, ...data.list, ...data.list, ...data.list]
            this.setState({
                goodListData: data.list,
                loadingGoodsStatus: 'content'
            })
        } else {
            if (this.state.GetGoodsData.pageIndex > 1) {
                this.setState({
                    isSuccessAllData: true
                })
            } else {
                this.setState({
                    loadingGoodsStatus: false
                })
            }
        }
    }
    GetGoodsError = (status, resultCode, message, data) => {
        // Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM, backgroundColor: 'red' })
    }
    // ----------获取订单列表------------
    apiGetOrdersByPartner = () => {
        getOrdersByPartner(this.state.GetOrdersData, this.GeOrdersSuccess, this.GetOrdersError)
    }
    GeOrdersSuccess = (status, resultCode, message, data) => {
        console.log('订单列表:', data)
        if (!data) {
            Toast.show('请稍后再试!', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM, backgroundColor: 'red' })
            return
        }
        if (data.list.length > 0) {
            let tempData = [...this.state.orderListData, ...data.list]
            this.setState({
                orderListData: tempData,
                loadingOrdersStatus: 'content'
            })
        } else {
            if (this.state.GetOrdersData.pageIndex > 1) {
                this.setState({
                    isSuccessAllData: true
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
    clientOnRefresh = () => {
        let TempData = Object.assign({}, this.state.GetGoodsData, {
            pageIndex: 1,
            pageLimit: 10,
        })
        this.setState({
            GetGoodsData: TempData,
            goodListData: [],
        }, () => {
            this.apiGetGoodsByPartner()
        })
    }
    getMoreClientList = () => {
        let tempIndex = this.state.GetGoodsData.pageIndex * 1 + 1
        let tempData = Object.assign({}, this.state.GetGoodsData, {
            pageIndex: tempIndex
        })
        this.setState({
            GetGoodsData: tempData
        }, () => {
            this.apiGetGoodsByPartner()
        })
    }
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
    container: {
        borderRadius: Display.w1(10),
        overflow: 'hidden'
    },
    flexContainer: {
        flex: 1
    },
    flexWrap: {
        flexWrap: 'wrap'
    },
    flexRow: {
        flexDirection: 'row'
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
        marginLeft: Display.w1(3),
        marginRight: Display.w1(3)
    },
    flexCenter: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center'
    },
    moreFontBox: {
        height: Display.w1(40)
    }
})
