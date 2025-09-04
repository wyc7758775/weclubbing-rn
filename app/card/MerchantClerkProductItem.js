import React, { Component } from 'react';

import { View, DeviceEventEmitter, TouchableOpacity, FlatList, RefreshControl, Image, StyleSheet } from 'react-native';

import PropTypes from 'prop-types';
import LinearGradient from "react-native-linear-gradient";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import util from "../core/util";
import Display from "../core/Display";
import { hasBonus } from '../pages/mainClerk/pages/detail/assets/utils'
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";

class MerchantClerkProductItem extends Component<{}> {

    constructor(props) {
        super(props);

    }

    static defaultProps = {
        data: null,
        onPress: null,
        onPressShare: null,
        isMineClerk: false,
        role: 0,
        parentUserId: null,
        isParent: false,
        isMerchant: false,
        clerk_node: null,
        clerkData: {}
    }

    static props = {
        data: PropTypes.any,
        onPress: PropTypes.func,
        onPressShare: PropTypes.func,
        isMineClerk: PropTypes.bool,
        role: PropTypes.number,
        parentUserId: PropTypes.any,
        isParent: PropTypes.bool,
        isMerchant: PropTypes.bool,
        clerk_node: PropTypes.string,
        clerkData: PropTypes.object
    };

    openDetail = () => {
        if (this.props.data) {
            const { code, typeCode, product } = this.props.data
            const clerkId = this.props.clerkId || ''
            const merchantCode = this.props.merchantCode || ''

            let externData = product.typeCode === 'estate' ? {
                eventCode: code,
                typeCode: typeCode
            } : {}
            let DefalutOptions = {
                data: this.props.data, clerk_node: this.props.clerk_node, parentUserId: this.props.parentUserId, isMineClerk: this.props.isMineClerk, isMerchant: this.props.isMerchant, clerkId, merchantCode
            }


            let options = Object.assign(DefalutOptions, externData)

            util.touchRouterWechat(merchantCode,"event",options);
            //DeviceEventEmitter.emit('NavView', { func: 'navigate', name: util.judgeIsEstate(this.props.data.product.typeCode), options: options })
        }
    }

    btnShare = () => {
        if (this.props.onPressShare) {
            this.props.onPressShare(this.props.data);
        }
    }

    render() {
        var propsData = this.props.data;
        if (!propsData) return null;
        if (!propsData.product) return null;

        var image = null;
        if (propsData.fileJson) {
            try {
                var file = JSON.parse(propsData.fileJson);
                image = api.toSource(file.illustration[0]);
            } catch (e) {
            }
        }
        var strProductType = "";
        if (propsData.product && propsData.product.typeCode == 'virtual') {
            strProductType = '虚拟';
        } else if (propsData.product && propsData.product.typeCode == 'deposit') {
            strProductType = '定金';
        } else if (propsData.product && propsData.product.typeCode == 'logistics') {
            strProductType = '物流';
            if (propsData.addressType && propsData.addressType == 'merchant') {
                strProductType = '到店';
            }
        } else if (propsData.product && propsData.product.typeCode == 'service') {
            strProductType = '到店';
        } else if (propsData.product && propsData.product.typeCode == 'estate') {
            strProductType = '房产'
        }
        var typeView = null;
        var serviceView = <LinearGradient colors={["#45b9fc", "#5e90fd"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={[styles.centerView, {
                marginRight: 0,
                borderTopLeftRadius: Display.w1(10),
                borderTopRightRadius: 0,
                borderBottomLeftRadius: Display.w1(10),
                borderBottomRightRadius: 0, width: Display.w1(35)
            }]}
        >
            <TextView style={[styles.fontWhite12]}>{strProductType}</TextView>
        </LinearGradient>
        var logisticsView = <LinearGradient colors={["#fb6769", "#ff0011"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={[styles.centerView, {
                marginRight: 0,
                borderTopLeftRadius: Display.w1(10),
                borderTopRightRadius: 0,
                borderBottomLeftRadius: Display.w1(10),
                borderBottomRightRadius: 0, width: Display.w1(35)
            }]}
        >
            <TextView style={[styles.fontWhite12]}>{strProductType}</TextView>
        </LinearGradient>

        if (propsData.product.typeCode == "service") {
            typeView = serviceView
        } else if (propsData.product.typeCode == "logistics") {
            typeView = logisticsView;
            if (propsData.addressType && propsData.addressType == 'merchant') {
                typeView = serviceView;
            }
        } else {
            typeView = logisticsView;
        }
        if (propsData.product.typeCode === 'estate') {
            typeView = serviceView
        }
        //价格区间
        var minPrice = propsData.minPrice ? util.fen2yuan(propsData.minPrice, true) : "0";
        var maxPrice = propsData.maxPrice ? util.fen2yuan(propsData.maxPrice, true) : "0";
        var stringPrice = minPrice;
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + maxPrice;
        }

        const { orgiolManageBonus, orgiolBonus, stringBonus, stringManageBonus } = hasBonus({ goodsData: propsData, role: this.props.role })

        const { role } = this.props

        return (
            <TouchableOpacity onPress={press.onPress(this.openDetail)}
            style={{ borderRadius: Display.w1(8), backgroundColor: 'white', paddingBottom: Display.w1(8), marginTop: this.props.index < 2? Display.w1(12): 0 }}>
                <ImageCache width={Display.w1(165)} height={Display.w1(165)} onErrorDefault={true} source={image} borderRadius={8} />
                <View style={{height: Display.w1(4)}} />
                <TextView
                    numberOfLines={2} ellipsizeMode={'tail'}
                    style={{ height: 32, color: '#323232', fontSize: 12, paddingHorizontal: Display.w1(7), width: Display.w1(165) }}>
                    {propsData.title || '商品名称'}
                </TextView>
                <View style={[styles.line, styles.center, styles.between, { height: Display.w1(18) }]}>
                    <TextView style={{ fontSize: 14, color: '#ff0011', height: Display.w1(16), paddingLeft: Display.w1(7) }}>¥ {stringPrice}</TextView>
                    {typeView}
                </View>
                <View style={{ height: Display.w1(8) }}></View>
                {
                    orgiolManageBonus === 0 && orgiolBonus === 0 && stringBonus === 0 && stringManageBonus === 0 ?
                        null :
                        this.renderIncome({ role, orgiolManageBonus, orgiolBonus, stringBonus, stringManageBonus })
                }
            </TouchableOpacity>
        )
    }

    renderIncome = ({ role, orgiolManageBonus, orgiolBonus, stringBonus, stringManageBonus }) => {
        return (
            <React.Fragment>
                {
                    role === 1 || role === 2 ?
                        <View>
                            {this.renderIncomeItem('事业合伙人：', orgiolManageBonus)}
                            {this.renderIncomeItem('共享合伙人：', orgiolBonus)}
                            {this.renderIncomeItem('我销售可获：', stringBonus)}
                            {
                                role === 1 ?
                                    this.renderIncomeItem('下级销售我可获：', stringManageBonus)
                                    : null
                            }
                        </View>
                        : null
                }
                {
                    role === 0 ? this.renderIncomeItem('共享合伙人', orgiolBonus) : null
                }
            </React.Fragment>
        )
    }
    renderIncomeItem = (name, price) => {
        return (
            <View
                style={[styles.line, styles.bottom, { paddingHorizontal: Display.w1(7), height: Display.w1(14) }]}>
                <TextView style={stylesItem.fontNomal}>
                    {name}
                </TextView>
                <View style={[styles.line, styles.bottom]}>
                    <TextView style={stylesItem.moneyFont}>
                        ¥
                    </TextView>
                    <TextView style={stylesItem.fontPrice}>
                        {price}
                    </TextView>
                </View>

            </View>
        )
    }
}


const stylesItem = StyleSheet.create({
    fontNomal: {
        fontSize: util.displayFontSizeLock(10),
        color: '#A0A0A0',
    },
    fontPrice: {
        fontSize: util.displayFontSizeLock(10),
        color: '#f00',
        // lineHeight: util.displayFontSizeLock(14),
    },
    moneyFont: {
        fontSize: util.displayFontSizeLock(6),
        color: '#f00',
        lineHeight: util.displayFontSizeLock(10),
        paddingRight: Display.w1(1)
    },
})
export default MerchantClerkProductItem
