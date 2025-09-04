import React, { Component } from 'react'
import PropTypes from 'prop-types'
import {
    StyleSheet,
    View,
    TouchableOpacity, PanResponder,
} from 'react-native'
import styles from "../../core/styles"
import * as Display from "../../core/Display"
import constant from "../../core/constant"
import TextView from "../TextView"
import TitleView from "./container/TitleView"
import ButtonMain from "./container/ButtonMain"
const curStyles = StyleSheet.create({
    cancleCard: {
        borderTopWidth: Display.w1(10),
        borderStyle: 'solid',
        borderColor: '#f6f6f6'
    }
})

export default class ShareContainer extends Component {
    static props = {
        mainHandle: PropTypes.func,
        bottomArray: PropTypes.array,
        cancle: PropTypes.func,
        data: PropTypes.any,
    }

    constructor(props) {
        super(props)
    }

    render() {
        return (this.renderMainView())
    }
    renderMainView = () => {
        return (
            <View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                <TouchableOpacity activeOpacity={1} style={[styles.container, { width: Display.w1(343), marginLeft: Display.w1(16), marginBottom: Display.w1(12), borderRadius: 12, backgroundColor: "#ffffff" }]}>
                    {this.titleView()}
                    {this.buttonMainView()}
                    {this.cancleView()}
                </TouchableOpacity>
            </View>
        )
    }
    // 1. C - 标题
    titleView = () => {
        const { data, extraData, type, isMineClerk, isStaff } = this.props
        return (
            <TitleView type={type} data={data} isMineClerk={isMineClerk} isStaff={isStaff} extraData={extraData} />
        )
    }
    // 2. C - 主要功能按钮
    buttonMainView = () => {
        const { bottomArray, mainHandle } = this.props
        return (
            <React.Fragment>
                <ButtonMain bottomArray={bottomArray} tempHiddenGround={this.props.tempHiddenGround} mainHandle={mainHandle} />
            </React.Fragment>
        )
    }
    // 3. C - 取消按钮
    cancleView = () => {
        const { cancle } = this.props

        const panResponder = PanResponder.create({
            // 要求成为响应者：
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderGrant: (evt, gestureState) => {
                //console.warn('onPanResponderGrant')
                cancle();
            }
        });

        return (
            <View {...panResponder.panHandlers} style={curStyles.cancleCard}>
                <View style={[styles.middle, styles.center, { height: Display.w1(48) }]}>
                    <TextView style={[styles.fontNomal16]}>取消</TextView>
                </View>
            </View>
        )
    }

}
