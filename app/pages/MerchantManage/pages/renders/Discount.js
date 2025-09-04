import React, {Component} from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image
} from 'react-native'
import NavView from "../../../../core/NavView";
import styles from "../../../../core/styles";
import Display from "../../../../core/Display";
import TextView from "../../../../component/TextView";
import MySwtich from "../../../../component/MySwtich";
import TextInput from "../../../../component/textinput";
import CSwitch from "../../components/CSwitch";

export default class Discount extends NavView {
    constructor(props) {
        super(props)
    }

    render() {
        const {switchDiscounts, onSwitchDiscounts, discountPrice, getDiscountPrice} = this.props
        return (
            <View>
                <View>
                    <CSwitch name={'是否有分享优惠'} value={switchDiscounts} onCheckChangeListener={onSwitchDiscounts}/>
                    <View style={{marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee"}}/>
                </View>
                {
                    switchDiscounts === 1 ?
                        <View style={[styles.center, {
                            marginTop: Display.w1(10),
                            paddingLeft: Display.w1(15),
                            paddingRight: Display.w1(15)
                        }]}>
                            <TextView style={{fontSize: 16, color: '#323232'}}>优惠金额</TextView>
                            <View style={[styles.line, styles.middle, {height: Display.w1(40)}]}>
                                <TextView style={{fontSize: 14, color: '#a0a0a0'}}>用户分享商品后购买获得的优惠</TextView>
                                <View style={styles.flex}/>
                                <TextView style={{fontSize: 14, color: '#323232'}}>¥</TextView>
                                <TextInput
                                    placeholder="优惠金额" placeholderTextColor={"#a0a0a0"}
                                    keyboardType="numeric"
                                    underlineBottom={0}
                                    value={discountPrice}
                                    onChangeText={(text) => getDiscountPrice(text)}
                                    style={[{flex: 1, textAlign: 'center', fontSize: 14, color: '#323232'}]}
                                />
                            </View>
                        </View>
                        : null
                }
            </View>
        )
    }
}
