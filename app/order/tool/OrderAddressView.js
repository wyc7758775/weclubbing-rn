import React, { Component } from 'react';
import NavView from "../../core/NavView";
import { Clipboard, Dimensions, Image, TouchableOpacity, Linking, View } from "react-native";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import util from "../../core/util";
import TextView from "../../component/TextView";
import Toast from "react-native-root-toast";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

// 订单详情-订单地址信息
class OrderAddressView extends NavView {
    constructor(props) {
        super(props);
        this.state = {
        }
    }

    static defaultProps = {
        title: null,
        data: null,
        onPress: null,
        orderRoleType: '', // 用户订单'customer' 还是商家订单'merchant'
    };

    props: {
        title: any,
        data: any,
        onPress: any,
        orderRoleType: any,
    };

    callPhone = (phone) => {
        Linking.canOpenURL("tel:" + phone).then(supported => {
            if (supported) {
                return Linking.openURL("tel:" + phone);
            }
        }).catch((err) => {
        })
    }
    showMap = (parmas) => {
        if (parmas && parmas.addr && parmas.lng && parmas.lat) {
            this.openView('LocationFullScreen', { location: { lng: parmas.lng, lat: parmas.lat, addr: parmas.addr, name: this.props.title ? this.props.title : "到店导航" } });
        }
    }
    copyStr = (str) => {
        if (str) {
            Clipboard.setString(str);
            Toast.show('已复制', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }

    isToShop = () => {
        return this.props.orderRoleType === 'customer' && this.props.data.toShop
    }

    isLogisticsEvent = () => {
        const { data } = this.props
        const orderData = data
        const goodItemData = data.items[0]
        const isNull = orderData && goodItemData.typeCode && orderData.addressType
        if (!isNull) return false

        if (this.isToShop()) return false

        return goodItemData.typeCode == "logistics" && orderData.addressType == 'user'
    }

    entityProductView = () => {
        const { data } = this.props
        const orderData = data
        const goodItemData = data.items[0]
        if (util.getTypeCodeType(goodItemData.typeCode) === 'EntityProduct') {
            const name = orderData.linkman || ""
            const phone = orderData.phone || ""
            const addr = orderData.address || ""
            const lng = orderData.lng || 0
            const lat = orderData.lat || 0

            const isOnline = this.isLogisticsEvent() // true 显示活动地址 false: 导航地址
           
            return (
                <View style={{ width: Display.w1(343), borderRadius: 12, backgroundColor: "#ffffff", paddingHorizontal: Display.w1(16), paddingTop: Display.w1(16) }}>
                    {
                        isOnline ?
                            <React.Fragment>
                                <View style={[styles.line, styles.middle]}>
                                    <Image source={require("../../img/icon/icon_address.png")} style={{ width: Display.w1(16), height: Display.w1(19), tintColor: global_mainColor.mainColor }}></Image>
                                    <View style={[{ marginLeft: Display.w1(15), flex: 1 }]}>
                                        <View style={{ flex: 1 }}>
                                            <View style={[styles.editLine]}>
                                                <TextView style={{ maxWidth: Display.w1(140), fontSize: 14, color: "#323232", fontWeight: '500' }} ellipsizeMode={"tail"} numberOfLines={1}>{name}</TextView>
                                                <TextView style={{ maxWidth: Display.w1(120), fontSize: 14, color: "#323232", marginLeft: 5, fontWeight: '500' }} ellipsizeMode={"tail"} numberOfLines={1}>{phone}</TextView>
                                            </View>
                                            <View style={[styles.line, styles.top, { marginTop: Display.w1(8) }]}>
                                                <TextView style={{ fontSize: 12, color: "#323232", maxWidth: Display.w1(260) }} ellipsizeMode={"tail"} numberOfLines={2}>{addr}</TextView>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                                <View style={{ height: 1, marginTop: Display.w1(16), backgroundColor: '#EEEEEE' }} />
                                <View style={styles.editLine}>
                                    {
                                        this.props.orderRoleType == 'merchant' ?
                                            <TouchableOpacity onPress={press.onPress(this.callPhone, phone)} activeOpacity={1} style={[styles.line, styles.centerView, { flex: 1, height: Display.w1(40) }]}>
                                                <Image style={{ width: Display.w1(18), height: Display.w1(18), tintColor: global_mainColor.mainColor }} source={require('../../img/order/phone.png')} />
                                                <TextView style={{ fontSize: 14, color: global_mainColor.mainColor, marginLeft: Display.w1(8) }}>电话联系</TextView>
                                            </TouchableOpacity>
                                            : null
                                    }
                                    <TouchableOpacity onPress={press.onPress(this.copyStr, name + ' ' + phone + ' ' + addr)} activeOpacity={1} style={[styles.line, styles.centerView, { flex: 1, height: Display.w1(40) }]}>
                                        <Image style={{ width: Display.w1(18), height: Display.w1(18), tintColor: global_mainColor.mainColor }} source={require('../../img/order/copy.png')} />
                                        <TextView style={{ fontSize: 14, color: global_mainColor.mainColor, marginLeft: Display.w1(8) }}>一键复制</TextView>
                                    </TouchableOpacity>
                                </View>
                            </React.Fragment>
                            :
                            <View style={[styles.line, styles.middle, { paddingBottom: Display.w1(16) }]}>
                                <Image source={require("../../img/merchant/mHomeIcon.png")} style={{ width: Display.w1(19), height: Display.w1(19), tintColor: global_mainColor.mainColor }}></Image>
                                <View style={{ width: Display.w1(16) }}></View>
                                <TouchableOpacity style={styles.flex} onPress={press.onPress(this.showMap, { addr: addr, lng: lng, lat: lat })}>
                                    <TextView style={{ fontSize: 14, color: "#37424d", fontWeight: '500' }}>{'核销地址'}</TextView>
                                    <View style={[styles.line, { marginTop: Display.w1(8) }]}>
                                        <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{ fontSize: 12, color: "#37424d", width: Display.w1(211) }}>{addr}</TextView>
                                        <View style={{ flex: 1 }} />
                                        <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>导航</TextView>
                                    </View>
                                </TouchableOpacity>
                            </View>
                    }
                </View>
            )
        }
    }

    virtualProductView = () => {
        const { data } = this.props
        const orderData = data
        const goodItemData = data.items[0]
        if (util.getTypeCodeType(goodItemData.typeCode) === 'VirtualProduct') {
            let maddr =  (orderData.store && orderData.store.storeAddr) || orderData.eventAddress
            let mlng = (orderData.store && orderData.store.storeLng) ||  orderData.eventLng 
            let mlat = (orderData.store && orderData.store.storeLat) || orderData.eventLat
            
            if (goodItemData.typeCode === 'estate') {
                maddr = orderData.items[0].eventAddress
                mlng = parseFloat(orderData.items[0].eventLng)
                mlat = parseFloat(orderData.items[0].eventLat)
            }

            return (
                <TouchableOpacity style={[styles.line, styles.middle, { width: Display.w1(343), borderRadius: 12, backgroundColor: "#ffffff", paddingTop: Display.w1(14), paddingBottom: Display.w1(16), paddingLeft: Display.w1(16), paddingRight: Display.w1(20) }]}
                    onPress={press.onPress(this.showMap, { addr: maddr, lng: mlng, lat: mlat })}
                >
                    <View>
                        <TextView style={{ fontSize: 14, color: "#37424d", fontWeight: '500' }}>{'活动地址'}</TextView>
                        <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{ fontSize: 12, color: "#37424d", width: Display.w1(211), marginTop: Display.w1(10) }}>{maddr}</TextView>
                    </View>
                    <View style={{ flex: 1 }} />
                    <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>导航</TextView>
                </TouchableOpacity>
            )
        }
    }

    contentView = () => {
        if (this.props.data == null || this.props.data == undefined) return null

        return (
            <React.Fragment>
                {this.entityProductView()}
                {this.virtualProductView()}
                <View />
            </React.Fragment>
        )
    }

    render() {  
        return this.contentView()
    }
}

export default OrderAddressView;
