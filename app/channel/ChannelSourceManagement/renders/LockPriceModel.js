/**
 * @activeName:
 * @description:
 * @Author: wuyucun
 * @Date: 1/16/21
 */
import React, {Component} from 'react'
import {View, TouchableOpacity, StyleSheet} from 'react-native'

import PropTypes from 'prop-types'
import PopupWindow from "../../../component/PopupWindow"

import styles from '../../../core/styles'
import TextView from "../../../component/TextView"
import Display from "../../../core/Display"

export default class LockPriceModel extends Component {
    constructor(props) {
        super(props)
    }
    static defaultProps = {
        isShow: true
    }
    props: {
        isShow: PropTypes.bool
    }

    shouldComponentUpdate(nextProps, nextState) {
        if (this.props.isShow !== nextProps.isShow) {
            this.setState({
                isShow: nextProps.isShow
            })
        }
        return true
    }

    closePop = () => {
        this.props.close()

    }
    titleView = () => {
        return (
        <TextView style={[curStyles.titleBox]}>
            锁定零售价
        </TextView>
        )
    }
    tipView = () => {
        return (
            <TextView style={[curStyles.tipBox]}>
                一旦锁定后，全部子店的零售价只能以总店设置的价格为准。
            </TextView>
        )
    }
    buttonView = () => {
        return (
            <View style={[styles.line, styles.centerView]}>
                <TouchableOpacity style={[curStyles.buttonBox, styles.centerView]} onPress={this.closePop}>
                    <TextView>取消</TextView>
                </TouchableOpacity>
                <TouchableOpacity style={[curStyles.buttonBox, styles.centerView]} onPress={this.props.confirm}>
                    <TextView>确定</TextView>
                </TouchableOpacity>
            </View>
        )
    }
    containerView = () => {
        return (
            <View style={[curStyles.container]}>
                {this.titleView()}
                {this.tipView()}
                {this.buttonView()}
            </View>
        )
    }
    render() {
        return (
            <PopupWindow visible={this.props.isShow} mOpacity={1} onClose={this.closePop}>
                {this.containerView()}
            </PopupWindow>
        )
    }

}
const mainFontColor =  '#37424D'
const curStyles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        width: Display.w1(280),
        borderRadius: Display.w1(12)
    },
    buttonBox: {
        width: Display.w1(140),
        height: Display.w1(44),
    },
    titleBox: {
        fontSize: 16,
        color: mainFontColor,
        width: Display.w1(280),
        textAlign: 'center',
        paddingVertical: Display.w1(16)
    },
    tipBox: {
        color: mainFontColor,
        paddingHorizontal: Display.w1(16),
        paddingBottom: Display.w1(16)
    }
})
