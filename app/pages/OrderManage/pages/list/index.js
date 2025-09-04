import React, { Component } from 'react'
import { View, DeviceEventEmitter, TouchableOpacity, StyleSheet } from "react-native"
import TextView from "../../../../component/TextView"
import MultiView from "../../../../component/multiview/index"
import styles from "../../../../core/styles"
import Toast from "react-native-root-toast"
import Display from "../../../../core/Display"
import util from "../../../../core/util"
import CustomerOrderItem from "../../../../order/CustomerOrderItem"
import ListView from "../../../../order/ListView"
import { QRCodeView } from './renders/QRCode'
const EMPTY_IMG = require("../../../../img/empty/orderEmpty.png")
import { getOrderCount, customer_order_cancel, customer_order_hide } from '../../../mainMine/assets/apis'
import { customer_order_my_page, customer_order_finish } from '../../apis'
import api from "../../../../core/api"
const TOAST_TEXT = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }
import { getMemberOrders, cancelBatchOrder } from '../../apis'
import MessagePushServiceReceive from '../../../../noticemessege/MessagePushServiceReceive'

let openView = function (name, options) {
    DeviceEventEmitter.emit('NavView', { func: 'navigate', name: name, options: options });
}

export default class List extends Component {
    constructor(props) {
        super(props)
        const key = this.props.navigation && this.props.navigation.state.key || 'AllTab' // 没有传值进来就默认是获取全部的商品
        this.state = {
            status: 'content',
            pageKey: key,
            showQrCode: false,
            unUsedData: null,
            placeholderData: [
                {
                    name: 'AllTab',
                    params: {
                        statuses: JSON.stringify([1, 2, 3, 4, 5]),
                    }
                }, {
                    name: 'orderUserUnPayCount', // 待支付
                    params: {
                        statuses: JSON.stringify([1])
                    }
                }, {
                    name: 'orderManagerUnUsedTab', // 待核销
                    params: {
                        status: '2',
                        statusCode: 'waiting',
                    }
                }, {
                    name: 'orderManagerPayTab', // 待发货
                    params: {
                        status: '2',
                        statusCode: 'tracking',

                    }
                }, {
                    name: 'orderManagerUnTakeTab', // 待收货
                    params: {
                        status: '2',
                        statusCode: 'receiving',
                    }
                },
            ],
            waitPayList: [],
            currentOrderData: null,
            keyword: ''
        }
    }
    componentDidMount() {
        this.taskReload = DeviceEventEmitter.addListener('logistics', this.reLoad)
        this.listenWaitPayPastDue = DeviceEventEmitter.addListener('waitPayPastDue', this.waitPayPastDue)
    }

    componentWillUnmount() {
        this.taskReload.remove()
        this.listenWaitPayPastDue.remove()
    }

    render() {
        const { pageKey, status } = this.state
        return (
            <View style={[styles.container, { backgroundColor: '#f4f4f4' }]}>
                <MultiView
                    status={status}
                    emptyImgSource={EMPTY_IMG}
                    emptyBtnText={"刷新"}
                    onErrorPress={this.reLoad}
                    onEmptyPress={this.reLoad}
                    renderContentView={this.renderContentView}
                />
                { this.popupWindowViewByPageKey()}
                { this.batchPayView()}
            </View>
        )

    }
    renderContentView = () => {
        return (
            <View style={[styles.container, { backgroundColor: '#f4f4f4' }]}>
                <ListView _onRefresh={this._onRefresh} renderItem={this.flatListItemView} loadApiFunc={this.loadApi} ref={ref => this.ListViewRef = ref} keyExtractor={this._keyExtractor} />
            </View>
        )
    }
    flatListItemView = (data) => {
        const { pageKey } = this.state
        const item = data.item
        let propsHandle = this.propsHandleByPageKey()
        return (
            <View style={{ paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }} key={'da' + item.id}>
                <CustomerOrderItem
                    key={'da' + item.id}
                    data={item}
                    checkNew={true}
                    isEnd={true}
                    showUnRead={false}
                    waitPayCheck={this.waitPayCheck}
                    buyFunc={this.singlePay}
                    canCel={this.cancelOrder}
                    submitExpress={this.takeComfirmExpress}
                    showCode={this.showCode}
                    hideFunc={this.deleteOrder}
                    pageKey={pageKey}
                    {...propsHandle}
                />
            </View>
        )

    }
    propsHandleByPageKey = () => {
        const { pageKey } = this.state
        let propsHandle = {}
        switch (pageKey) {
            case 'orderManagerUnUsedTab':
                propsHandle = {
                    AnalyticsTypeIMStr: 'order_tobeused_im',
                }
                break
            case 'orderManagerPayTab':
                propsHandle = {
                    AnalyticsTypeIMStr: 'order_tobeshipped_im',
                }
                break
            case 'orderManagerUnTakeTab':
                propsHandle = {
                    AnalyticsTypeIMStr: 'order_toberec_im',
                    // ref: (ref)=>{this.refItemArr[index] = ref},
                    // onPress: ()=>{this.select(item, index)}, // TODO: 啥操作啊，啥玩意儿。是否是已读未读的处理，那我这里应该删除该操作了
                }
                break
        }
        return propsHandle
    }
    popupWindowViewByPageKey = () => {
        const { pageKey, unUsedData, showQrCode, currentOrderData } = this.state
        if (currentOrderData) {
            let orders = this.packageParams(currentOrderData)
            return pageKey === 'orderManagerUnUsedTab' || pageKey === 'AllTab' ?
                <QRCodeView showQrCode={showQrCode} orders={orders} dataOrders={currentOrderData.code} onClose={this.closeQrCode} /> : (<View></View>)
        }

    }
    batchPayView = () => {
        const { pageKey, waitPayList } = this.state
        const currentTotalPrice = this.getBatchOrdersPrice()
        if (pageKey === 'orderUserUnPayCount' && waitPayList.length) {
            return (
                <View style={[styles.middle, styles.right, styles.line, curStyles.batchBox]}>
                    <TextView style={curStyles.payLabelFont}>合计:¥{currentTotalPrice}</TextView>
                    <TouchableOpacity style={[styles.centerView, curStyles.payBottomBox]} onPress={this.batchPay}>
                        <TextView style={curStyles.payBottomFont}>
                            立即支付
                        </TextView>
                    </TouchableOpacity>
                </View>
            )
        } else {
            return (
                <View></View>
            )
        }
    }
    getBatchOrdersPrice = () => {
        const { waitPayList } = this.state
        let price = 0
        waitPayList.map(item => {
            price += item.totalPrice
        })
        return util.fen2yuan(price)
    }
    // apis
    reLoad = (e) => {
        if (this.ListViewRef) {
            this.ListViewRef.reLoad()
            this.ListViewRef.comBackTop()
        }
    }
    _onRefresh = () => {
        this.initWaitPayCheck()
    }
    setKeyWord = (e) => {
        this.setState({ keyword: e }, () => {
            this.reLoad({ pageIndex: 1, pageLimit: 8 })
        })
    }
    loadApi = (data) => {
        const { pageKey, placeholderData, keyword } = this.state
        if (data) {
            const comParams = {
                pageIndex: data.pageIndex,
                pageLimit: data.pageLimit,
                keyword: keyword,
                typeCodes: JSON.stringify(['logistics', 'service', 'virtual', 'deposit', 'estate']),
            }
            const diffParams = placeholderData.find(item => item.name === pageKey).params
            pageKey === 'AllTab' && console.log('兄弟，上天不？', { ...diffParams, ...comParams })
            getMemberOrders({ ...diffParams, ...comParams }, data.loadSuccess, data.loadError)
        }
        // this.apiGetOrderCount()
    }
    // get order count
    apiGetOrderCount = () => {
        getOrderCount((status, resultCode, message, data) => {
            if (data) {
                console.warn(data)
                // api.save('isMineOrderUserUnPayCount', data.pay)
                // api.save('isMineOrderUserUnUsedCount', data.cancel)
                // api.save('isMineOrderUserUnExpressCount', data.deliver)
                // api.save('isMineOrderUserUnTakeCount', data.receive)
                // DeviceEventEmitter.emit('newestOrderNumber', data)
            }
        })
    }
    // data active
    _keyExtractor = (item, index) => {
        return "index" + item.id
    }
    showCode = (data) => {
        this.setState({ currentOrderData: data, showQrCode: true })
    }
    closeQrCode = () => {
        this.setState({ showQrCode: false })
    }
    // 确认收货
    takeComfirmExpress = (data) => {
        if (!data && !data.code) return
        this.setState({ currentOrderData: data })
        util.AlertDialog("提示", "确认收货后将会自动完成订单。", this.takeComfirmExpressM);
    }
    takeComfirmExpressM = () => {
        const { currentOrderData } = this.state
        let orderCodes = this.packageParams(currentOrderData)
        if (currentOrderData) {
            this.setState({ status: "loading" })
            customer_order_finish({ orderCodes: orderCodes }, (status, resultCode, message, data) => {
                this.setState({ status: "content" })
                Toast.show('确认收货成功', TOAST_TEXT)
                this.reLoad()
            }, (status, resultCode, message, data) => {
                this.setState({ status: "content" })
                Toast.show(`确认收货失败,${message}`, TOAST_TEXT)
            })
        }
    }
    packageParams = (data) => {
        let tempData = []
        data.items.length && data.items.map((item, index) => {
            tempData.push(item.code)
        })
        return tempData.join(',')
    }
    initWaitPayCheck = () => {
        let tempList = Array.from(this.ListViewRef.getData())
        tempList.forEach((item, index) => {
            item.isCheckBox = false
        })
        this.setState({
            waitPayList: []
        })
        this.ListViewRef && this.ListViewRef.setListData(tempList)
    }
    waitPayCheck = (data, hasCheckType) => {
        // console.warn('1234')
        let tempList = Array.from(this.ListViewRef.getData())
        let checkType = hasCheckType || 'handleChange'
        tempList.forEach((item, index) => {
            if (item.id === data.id) {
                item.isCheckBox = !item.isCheckBox
            }
            item.checkType = checkType
        })
        this.packWaitPayList(data, checkType)
        this.ListViewRef && this.ListViewRef.setListData(tempList)
    }
    packWaitPayList = () => {
        let tempList = Array.from(this.ListViewRef.getData())
        let realWaitPayArray = tempList.filter(item => item.isCheckBox)
        this.setState({
            waitPayList: realWaitPayArray
        })
    }

    waitPayPastDue = (data) => {
        // todo: 商品支付时间刚好过期要清除刚刚批量选择的商品
        this.waitPayCheck(data, 'pastDue')
    }
    batchPay = () => {
        const { waitPayList } = this.state
        let tempList = Array.from(this.ListViewRef.getData())
        let realWaitPayArray = tempList.filter(item => item.isCheckBox)
        openView("WalletPaymentOfOrders", { oderData: waitPayList, go_back_key: this.goBackKey })
    }
    // 立即支付单个订单
    singlePay = (data) => {
        let tempData = []
        tempData.push(data)
        openView("WalletPaymentOfOrders", { oderData: tempData, go_back_key: this.goBackKey })
    }
    // 取消订单
    cancelOrder = (data) => {
        const params = {
            orderCodes: this.packageParams(data)
        }
        if (data) {
            util.AlertDialog('提示', '是否取消该订单？', () => {
                this.initWaitPayCheck() // todo：于星巴克忙写代码，没有运行项目，不确定是否真的能成功
                this.setState({ status: 'loading', currentOrderData: data }, () => {
                    cancelBatchOrder(params, this.payCancelOrderSuccess, this.payCancelOrderError)
                    // customer_order_cancel(data.code, this.payCancelOrderSuccess, this.payCancelOrderError)
                })
            })
        }
    }
    payCancelOrderSuccess = (status, res, message, data) => {
        Toast.show('取消成功！', TOAST_TEXT)
        this.setState({ status: "content" })
        const { currentOrderData } = this.state
        let tempArr = this.ListViewRef && Array.from(this.ListViewRef.getData()) || []
        tempArr.forEach((item, index) => {
            (item.code === this.state.currentOrderData.code) && tempArr.splice(index, 1)
        })
        this.ListViewRef && this.ListViewRef.setListData(tempArr)
        if (!tempArr.length) {
            this.ListViewRef && this.ListViewRef.hiddenFooter() // 如果取消的是最后一单，就隐藏Footer的展示
        }
        MessagePushServiceReceive.messageReq()
        this.apiGetOrderCount()
        this.initWaitPayCheck()
    }
    payCancelOrderError = (status, res, message, data) => {
        this.setState({ status: "content" })
        if (res == 'status_error') {
            this.reLoad()
            Toast.show('取消失败，订单状态已改变', TOAST_TEXT)
        } else {
            // Toast.show('取消失败！', TOAST_TEXT)
        }
    }
    // 删除订单
    deleteOrder = (data) => {
        this.setState({
            currentOrderData: data
        }, () => {
            util.AlertDialog('提示', '是否确认删除订单', this.deleteTask)
        })
    }
    deleteTask = () => {
        const { currentOrderData } = this.state
        if (!currentOrderData) return
        MessagePushServiceReceive.messageReq()
        customer_order_hide(currentOrderData, this.hideOrderSuccess, this.hideOrderError);
    }
    hideOrderSuccess = (status, resultCode, message, data) => {
        Toast.show('删除成功！', TOAST_TEXT)
        this.reLoad()
    }
    hideOrderError = (status, resultCode, message, data) => {
        Toast.show('删除失败！', TOAST_TEXT)
    }

}
const curStyles = StyleSheet.create({
    batchBox: {
        backgroundColor: '#ffffff',
        height: Display.w1(48),
        width: '100%',
        borderTopWidth: StyleSheet.hairlineWidth,
        borderStyle: 'solid',
        borderColor: '#eeeeee',
        bottom: 0,
        left: 0,
        paddingHorizontal: Display.w1(16)
    },
    payBottomBox: {
        height: Display.w1(36),
        width: Display.w1(100),
        backgroundColor: global_mainColor.mainColor,
        borderRadius: Display.w1(18)
    },
    payBottomFont: {
        color: '#ffffff',
        fontSize: 12
    },
    payLabelFont: {
        fontSize: 12,
        color: '#37424d',
        marginRight: Display.w1(12)
    }
})
