
import React from 'react';
import { DeviceEventEmitter, Image, KeyboardAvoidingView, ScrollView, TouchableOpacity, View } from "react-native";
import NavView from "../core/NavView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import styles from "../core/styles";
import util from "../core/util";
import api from "../core/api";
import Divider from "../component/Divider";
import TextView from "../component/TextView";
import press from "../core/press";
import Display from "../core/Display";
import Toast from "react-native-root-toast";
import Client from "../client/Client";
import constant from "../core/constant";
import ThirdPartyPayItem from "../thirdpartypay/ThirdPartyPayItem";
import { getUserOrderDetail } from '../pages/OrderManage/apis'
class WalletPaymentOfOrders extends NavView {

    constructor(props) {
        super(props)
        this.oderData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.oderData) {
            this.oderData = this.props.navigation.state.params.oderData;
        }
        console.log('2.要进行的支付的参数：', this.props.navigation.state.params)
        this.state = {
            status: "content",
            title: '',
            description: '',
            data: this.oderData,
            payCodes: api.d.payCodes,
        }
        this.orderNum = null
        this.orderPayEnd = false
        this.goBackKey = null
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key) {
            this.goBackKey = this.props.navigation.state.params.go_back_key
        }
        console.log(JSON.stringify(this.oderData))
    }

    componentDidMount() {
        // this.initData()
    }
    initData = () => {
        this.setState({ status: "loading" })
        const params = {
            orderCodes: this.state.data.code
        }
        console.log('订单详情参数：', params)
        console.log('传过来的数据：', this.state.data)
        getUserOrderDetail(params, this.loadOrderSuccess, this.loadOrderError)
    }
    loadOrderSuccess = (status, resultCode, message, data) => {
        console.log('订单详情：', data)
        if (data) {
            var title = '';
            var description = '';
            if (data.variables) {
                for (var i = 0; i < data.variables.length; i++) {
                    if (data.variables[i].keyName == 'event_title') {
                        title = data.variables[i].value;
                    } else if (data.variables[i].keyName == 'event_description') {
                        description = data.variables[i].value;
                    }
                }
            }
            this.setState({ data: data, status: "content", title: title, description: description });
        } else {
            this.setState({ status: "content" });
        }
    }
    loadOrderError = (status, resultCode, message, data) => {
        console.log(message)
        this.setState({ status: "content" });
    }

    // 支付成功跳转
    checkOrderSuccess = (status, resultCode, message, data) => {
        DeviceEventEmitter.emit("taskMerchantManage");
        if (this.goBackKey) {
            this.openView("EventOrderPaySuccess", { data: this.state.data, go_back_key: this.goBackKey, noDetail:true });
        } else {
            this.openView("EventOrderPaySuccess", { data: this.state.data, go_back_key: this.props.navigation.state.key ,noDetail:true });
        }
    }
    checkOrderError = (status, resultCode, message, data) => {
        //Toast.show('支付失败，'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
    }

    getOrders = () => {
        const { data } = this.state
        let orders = []
        for(let i = 0; i < data.length; i++) {
            for(let j = 0; j < data[i].items.length; j++) {
                orders.push(data[i].items[j].code)
            }
        }
        return orders
    }

    submit = () => {
        if (this.state.data && this.state.data.length && this.getOrders().length) {
            let params = {
                orderCodes: this.getOrders().join(','),
            }
            let priceTotal = this.getTotalPrice()
            if (this.thirdPay) {
                console.log('3.要输出取得钱：', priceTotal)
                this.thirdPay.setPrice(priceTotal)
                // this.thirdPay.paySubmit('product', params)
                this.thirdPay.paySubmit('batchProduct', params)
            } else {
                Toast.show('支付通道暂不能使用！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            }
        } else {
            // 获取不到订单信息
            Toast.show('获取不到订单信息', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        }
    }

    submitError = (status, resultCode, message, data) => {
        this.setState({ status: "content" })
        Toast.show('支付失败，' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
    }

    // 商品信息item
    productView = (item) => {
        let products = item
        let priceTotal = (products && util.fen2yuan(products.totalPrice)) || 0
        let carriage = (products && util.fen2yuan(products.carriage)) || 0

        // todo: 这个优惠折扣的逻辑是啥啊，price是原价么？
        let coupons = null
        if (this.state.data && this.state.data.price && this.state.data.totalPrice && this.state.data.num) {
            coupons = util.fen2yuan(this.state.data.price * this.state.data.num - this.state.data.totalPrice)
        }

        return (
            <View style={{ margin: Display.w1(15) }}>
                {
                    products && products.items.map((item, index) => {
                        return (
                            <View key={index}>
                                {
                                    this.productItemInfoView(item)
                                }
                            </View>
                        )
                    })
                }
                <View style={{ marginTop: Display.w1(10) }}>
                    <View style={[styles.line, styles.middle, { height: Display.w1(24) }]}>
                        <View style={{ flex: 1 }}>
                            <TextView style={[styles.fontNomal14]}>商品总价</TextView>
                        </View>
                        <TextView style={[styles.fontNomal14]}>￥{priceTotal}</TextView>
                    </View>
                    <View style={[styles.line, styles.middle, { height: Display.w1(24) }]}>
                        <View style={{ flex: 1 }}>
                            <TextView style={[styles.fontNomal14]}>运费(快递)</TextView>
                        </View>
                        <TextView style={[styles.fontNomal14]}>￥{carriage}</TextView>
                    </View>
                    {
                        coupons ?
                            <View style={[styles.line, styles.middle, { height: Display.w1(24) }]}>
                                <View style={{ flex: 1 }}>
                                    <TextView style={[styles.fontNomal14]}>优惠券折扣</TextView>
                                </View>
                                <TextView style={[styles.fontNomal14]}>-￥{coupons}</TextView>
                            </View> : null

                    }
                </View>
            </View>
        )
    }
    productItemInfoView = (item) => {
        const title = item.eventTitle || item.productName
        const skuName = item.skuName
        const num = item.num || 1
        const price = util.fen2yuan(item.totalPrice)
        const file = util.jsonParse(item.eventFileUrls)
        const eventImage = file && file.illustration && api.toSource(file.illustration[0])

        return (
            <View style={{ backgroundColor: "#ffffff", height: Display.w1(90) }}>
                <View style={[{ backgroundColor: "#ffffff" }]} >
                    <View style={[styles.line, { height: Display.w1(90) }]}>
                        {
                            eventImage ?
                                <Image style={{ width: Display.w1(90), height: Display.w1(90), borderRadius: 4 }} source={eventImage} />
                                : <View style={{ width: Display.w1(90), height: Display.w1(90), borderRadius: 4, backgroundColor: '#f4f4f4' }} />
                        }
                        <View style={[styles.flex, { marginLeft: Display.w1(12) }]}>
                            <View style={[styles.line]}>
                                <View style={{ flex: 1 }}>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle16]}>{title}</TextView>
                                </View>
                                <TextView style={[styles.fontDeep14]}>￥{price}</TextView>
                            </View>
                            <View style={[styles.line, { marginTop: Display.w1(8) }]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ fontSize: 12, color: "#a0a0a0", width: Display.w1(150) }}>{skuName}</TextView>
                                <View style={{ flex: 1 }}></View>
                                <TextView style={{ fontSize: 10, color: "#808080" }}>x{num}</TextView>
                            </View>
                        </View>
                    </View>
                </View>
            </View>
        )
    }
    getTotalPrice = () => {
        let priceTotal = 0
        this.state.data.map(item => {
            priceTotal += item.totalPrice
        })
        return priceTotal
    }
    totalPriceView = () => {
        let priceTotal = this.getTotalPrice()
        return (
            <View style={[styles.centerView, { height: Display.w1(90) }]}>
            <TextView style={[styles.fontNomal14]}>正在支付</TextView>
            <TextView style={{ fontSize: 28, color: "#323232", fontWeight: '400' }}>￥{util.fen2yuan(priceTotal)}</TextView>
        </View>
        )
    }
    renderContentView = () => {
        return (
            <View style={[styles.container]}>
                <ScrollView style={{ marginBottom: Display.w1(80) }}>
                    { this.totalPriceView() }
                    {
                        this.state.data.map((item, index) => {
                            return (
                                <View key={index}>
                                    {this.productView(item)}
                                </View>
                            )
                        })
                    }
                    <View style={{ marginTop: Display.w1(30) }}>
                        <View style={{ marginLeft: Display.w1(15) }}>
                            <Divider height={0.4} />
                        </View>
                        <View style={{ marginTop: Display.w1(10), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }}>
                            <ThirdPartyPayItem ref={(ref) => { this.thirdPay = ref; }} routeName={"WalletPaymentOfOrders"} showIcon={false}
                                successCallback={this.checkOrderSuccess}
                                errorCallback={this.checkOrderError}
                                setLoadStatus={(status) => { this.setState({ status: status }) }}
                            />
                        </View>
                    </View>
                </ScrollView>
                <TouchableOpacity onPress={this.submit} style={[styles.absolute, styles.center, styles.middle, { borderRadius: Display.w1(22) , marginRight: Display.w1(15), marginLeft: Display.w1(15), bottom: Display.w1(30), height: Display.w1(44), width: Display.w1(345), backgroundColor: global_mainColor.mainColor }]}>
                    <TextView style={[{ fontSize: 18, color: "#ffffff", fontWeight: '600', }]}>确认支付</TextView>
                </TouchableOpacity>
            </View>
        )
    }


    render() {

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"支付订单"} />
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default WalletPaymentOfOrders;
