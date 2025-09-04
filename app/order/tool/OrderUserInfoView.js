import React, { Component } from 'react';
import NavView from "../../core/NavView";
import { Dimensions, Image, TouchableOpacity, View, Clipboard, Linking } from "react-native";

import Toast from "react-native-root-toast";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import util from "../../core/util";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

// 订单详情-用户信息
class OrderUserInfoView extends NavView {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        data: null,
    };

    props: {
        data: any,
    };

    copyStr = (str) => {
        if (str) {
            Clipboard.setString(str);
            Toast.show('已复制', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
    }

    callPhone = (phone) => {
        Linking.canOpenURL("tel:" + phone).then(supported => {
            if (supported) {
                return Linking.openURL("tel:" + phone);
            }
        }).catch((err) => {
        });
    }
    render() {
        if (this.props.data == null || this.props.data == undefined) {
            return <View />;
        }
        let phone = ""
        let linkman = ""
        let strInfo = "";
        try {
            const currentProduct = this.props.data.items[0]
            //取用户信息
            if (util.getTypeCodeType(currentProduct.productTypeCode) == 'VirtualProduct') {
                phone = this.props.data.phone;
                linkman = this.props.data.linkman;
            } else if (util.getTypeCodeType(currentProduct.productTypeCode) == 'EntityProduct') {
                phone = this.props.data.user.phone;
                linkman = this.props.data.user.nickname;
            }
            if (currentProduct.typeCode === 'estate') {
                phone = this.props.data.onshelfStore.userPhone
                linkman = this.props.data.onshelfStore.userNickname
            }
            if (!phone || !linkman) {
                return <View />;
            }
            strInfo = linkman + " " + phone;
        } catch (e) {
        }
        return (
            <View style={{ width: Display.w1(343), borderRadius: 12, backgroundColor: "#ffffff", paddingHorizontal: Display.w1(16), paddingTop: Display.w1(16) }}>
                <TextView style={{ fontSize: 14, color: '#323232', fontWeight: '500' }}>{'订单用户'}</TextView>
                <View style={[styles.line, styles.middle, { marginTop: Display.w1(8), flexWrap: 'wrap' }]}>
                    <TextView style={{ fontSize: 14, color: '#37424D' }}>{strInfo}</TextView>
                </View>
                <View style={{ height: 1, marginTop: Display.w1(16), backgroundColor: '#EEEEEE' }} />
                <View style={styles.editLine}>
                    <TouchableOpacity onPress={press.onPress(this.callPhone, phone)} style={[styles.line, styles.centerView, { flex: 1, height: Display.w1(40) }]}>
                        <Image style={{ width: Display.w1(18), height: Display.w1(18), tintColor: global_mainColor.mainColor }} source={require('../../img/order/phone.png')} />
                        <TextView style={{ fontSize: 14, color: global_mainColor.mainColor, marginLeft: Display.w1(8) }}>电话联系</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={press.onPress(this.copyStr, strInfo)} style={[styles.line, styles.centerView, { flex: 1, height: Display.w1(40) }]}>
                        <Image style={{ width: Display.w1(18), height: Display.w1(18), tintColor: global_mainColor.mainColor }} source={require('../../img/order/copy.png')} />
                        <TextView style={{ fontSize: 14, color: global_mainColor.mainColor, marginLeft: Display.w1(8) }}>一键复制</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }

}

export default OrderUserInfoView;
