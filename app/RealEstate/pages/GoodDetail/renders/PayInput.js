import React, { Component } from 'react'
import {
    TouchableOpacity, StyleSheet, View
} from 'react-native'

import {connect} from "react-redux";

import TextView from "../../../../component/TextView"
import {mainColor, mainWidth, MarginTop, defaultFontColor, comStyle} from "../../../styles/comStyle"
import Display from "../../../../core/Display"
import TextInput from '../../../../component/textinput'
import ThirdPartyPayItem from "../../../../thirdpartypay/ThirdPartyPayItem"
import util from "../../../../core/util"
import MemberCoupons from "../../../../product/components/MemberCoupons"
import MermberCouponsSelect from "../../../../product/components/MermberCouponsSelect"

class PayInput extends Component{
    constructor(props) {
        super(props)
        this.props.onRef(this);
    }

    props: {
    }

    componentDidMount() {
        this.loadVipCoupon();
    }

    render () {
        const { navRouter } = this.props
        return (
            <View style={[styles.card]}>
                { this.titleView() }
                { this.subView() }
                { this.renderContent() }
                { this.buttonPayView() }
            </View>
        )
    }

    loadVipCoupon = () => {
        //加载会员劵
        if(this.memberCoupons){
            this.memberCoupons.loadCoupon();
        }
    }

    titleView = () => {
        return (
            <View style={styles.titleBox}>
                <TextView style={styles.titleFont}>
                    填写订单
                </TextView>
            </View>
        )
    }
    subView = () => {
        return (
            <View style={[comStyle.flexRow, styles.subBox]}>
                <TextView style={[styles.subFont]}>
                    不可退款
                </TextView>
                <TextView style={[styles.subFont]}>
                    此商品是定金商品，购买后不支持退款
                </TextView>
            </View>
        )
    }
    renderContent = () => {
        let { data, pressOnRefName, pressOnRefPhone, price, nameValue, phoneValue, pressOnChangeNameText, pressOnChangePhoneText, couponCountReducer, useBalanceReducer } = this.props
        let properties = '';
        if (data && data.product && data.product.skus && data.product.skus[0] && data.product.skus[0].properties) {
            properties = data.product.skus[0].properties;
        }

        if (!data) {
            return null;
        }

        let finalPrice = price;
        let balance = 0;
        if (data && couponCountReducer) {
            let code = data.onshelfCode + properties;
            let couponCountPrice = 0;
            let vipCoupon = couponCountReducer[code];
            if (vipCoupon) {
                if (vipCoupon.couponPrice) {
                    couponCountPrice = vipCoupon.couponPrice;
                }
                finalPrice -= couponCountPrice;
                balance = vipCoupon.allowDeductionBalance;
            }
        }

        let finalPriceNoBalance = finalPrice;
        let bUseBalance = false;
        if(useBalanceReducer && useBalanceReducer[data.code]){
            //是否选择抵扣
            bUseBalance = useBalanceReducer[data.code];
        }
        if (bUseBalance && balance) {
            finalPrice -= balance;
        }

        return (
            <View>
                {/* 姓名 */}
                <View style={[comStyle.flexRow, comStyle.spaceBetween, styles.inputBox]}>
                    <TextView>姓名</TextView>
                    <TextInput
                        onChangeText={(content) => pressOnChangeNameText(content)}
                        ref={(ref) => pressOnRefName(ref)}
                        style={[styles.inputFont]}
                        value={nameValue}
                        placeholder={'请输入'}
                        underlineColor='#32323200'
                        placeholderTextColor={"#a0a0a0"}
                    />
                </View>
                {/* 手机号 */}
                <View style={[comStyle.flexRow, comStyle.spaceBetween, styles.inputBox]}>
                    <TextView>手机号</TextView>
                    <TextInput
                        onChangeText={(content) => pressOnChangePhoneText(content)}
                        ref={(ref) => pressOnRefPhone(ref)}
                        style={[styles.inputFont]}
                        keyboardType="numeric"
                        value={phoneValue}
                        placeholder={'请输入'}
                        underlineColor='#32323200'
                        placeholderTextColor={"#a0a0a0"}
                    />
                </View>
                <MemberCoupons
                    onRef={(ref) => {
                        this.memberCoupons = ref
                    }}
                    data={data} number={1} properties={properties}
                    priceYuan={((price) / 100)}/>

                {/* 支付方式 */}
                { this.ThirdPartyPayItemView() }
                {/* 订单总价 */}
                {
                    this.renderStaticItemView({
                        name: '订单总价',
                        value: util.fen2yuan( finalPrice, true)
                    })
                }
                <MermberCouponsSelect data={data} finalPrice={finalPriceNoBalance} properties={properties} isRealEstate={true}/>
            </View>
        )
    }
    ThirdPartyPayItemView = () => {
        let { thirdPay, checkOrderSuccess, checkOrderError, setLoadStatus } = this.props
        return (
            <View>
                <ThirdPartyPayItem
                    ref={(ref) => thirdPay(ref)} routeName={"MerchantProduct"} showIcon={false}
                    successCallback={checkOrderSuccess}
                    errorCallback={checkOrderError}
                    setLoadStatus={(status) => setLoadStatus(status)}/>
            </View>
        )
    }
    renderStaticItemView = ({name, value}) => {
        return (
            <View style={[comStyle.flexRow, comStyle.spaceBetween, styles.inputBox]}>
                <TextView>{ name }</TextView>
                <TextView>¥{ value }</TextView>
            </View>
        )
    }
    buttonPayView  = () => {
        const { payButton, status } = this.props
        const currentColor = status === 'normal'? mainColor: 'grey'
        return (
             <TouchableOpacity onPress={() => payButton()} style={[styles.buttonBox, {backgroundColor:  currentColor}]}>
                <TextView style={styles.buttonFont}>
                    立即支付
                </TextView>
            </TouchableOpacity>
        )
    }
}

const mapStateToProps = (state) => {
    const { CouponCountReducer, UseBalanceReducer } = state
    return {
        couponCountReducer:CouponCountReducer,
        useBalanceReducer:UseBalanceReducer,
    }
}
export default connect(mapStateToProps)(PayInput);

const styles = StyleSheet.create({
    card: {
        backgroundColor: 'white',
        padding: MarginTop,
        borderRadius: Display.w1(10)
    },
    titleBox: {
        borderBottomWidth: Display.w1(1),
        borderStyle: 'solid',
        borderColor: '#EEEEEE',
    },
    titleFont: {
        fontSize: 16,
        fontWeight: '600',
        color: defaultFontColor,
        paddingBottom: Display.w1(16),
        textAlign: 'center'
    },
    inputFont: {
        fontSize: 14, color: defaultFontColor,  width: Display.w1(200), textAlign: 'right'
    },
    inputBox: {
        marginTop: Display.w1(10),
        marginBottom: Display.w1(10)
    },
    subBox: {
        marginTop: Display.w1(16),
        marginBottom: Display.w1(10)
    },
    subFont: {
        fontSize: 11,
        color: defaultFontColor,
        marginRight: Display.w1(12)
    },
    buttonBox: {
        width: Display.w1(343),
        height: Display.w1(44),
        borderRadius: Display.w1(22),
        
        marginTop: Display.w1(54),
        marginBottom: Display.w1(20)
    },
    buttonFont: {
        fontSize: 16,
        color: 'white',
        lineHeight: Display.w1(44),
        textAlign: 'center'
    }
})
