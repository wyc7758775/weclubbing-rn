"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { Platform, Image, DeviceEventEmitter, View, } from 'react-native';

import styles from '../core/styles'
import api from '../core/api';
import TextView from "../component/TextView";
import Display from "../core/Display";
import RedBadge from '../component/RedBadge'
import constant from '../core/constant'

class OrderMgrTabLabel extends Component<{}> {

    constructor(props) {
        super(props);
        var count = 0;
        if (api.d.personalMsgTipsData && this.props.message && this.props.message.length > 0) {
            count = api.d.personalMsgTipsData[this.props.message]
        }
        this.state = {
            count: count,
        }
    }

    static defaultProps = {
        message: '',
        // labelWidth:  parseInt(constant.WINDOW.width/5),
        labelWidth: Display.w1(85),
        tintColor: null,
        label: null,
        tabNumber: 4,
        isMine: false
    }

    props: {
        message: PropTypes.string,
        tintColor: any,
        label: any,
        labelWidth: PropTypes.number,
        tabNumber: PropTypes.number,
        isMine: PropTypes.bool
    }

    listenerEvent = () => {
        try {
            if (api.d.personalMsgTipsData && this.props.message && this.props.message.length > 0) {
                this.setState({count: api.d.personalMsgTipsData[this.props.message]})
            }
        } catch (e) {
        }
    }

    componentDidMount() {
        this.listenerMsgTips = DeviceEventEmitter.addListener('msgCenter_merchantOrderCountChange', this.listenerEvent)
    }

    componentWillUnmount() {
        this.listenerMsgTips && this.listenerMsgTips.remove()
    }

    render() {
        const { tabNumber, labelWidth, isMine } = this.props
        return (
            <View style={[styles.line, styles.center]}>
                {
                    this.props.tintColor != "#ffffff" ?
                        <View style={[styles.middle, styles.right, { height: Display.w1(32), width: labelWidth }]}>
                            <TextView style={{
                                fontSize: 14,
                                color: global_mainColor.mainColor,
                                fontWeight: '700',
                            }}>{this.props.label}</TextView>
                            <View style={{
                                marginTop: Display.w1(6),
                                height: Display.w1(2),
                                width: Display.w1(20),
                                backgroundColor: this.props.tintColor,
                                borderRadius: Display.w1(1)
                            }}></View>
                        </View> :
                        <View style={[styles.middle, styles.right, { height: Display.w1(32), width: labelWidth }]}>
                            <TextView style={{ fontSize: 14, color: '#000000', fontWeight: '500' }}>{this.props.label}</TextView>
                            <View style={{
                                marginTop: Display.w1(6),
                                height: Display.w1(2),
                                width: Display.w1(20),
                                backgroundColor: "#ffffff",
                                borderRadius: Display.w1(1)
                            }}></View>
                        </View>
                }
                {
                    !this.props.noRedBage ?
                        <RedBadge type={'numberByBorder'} count={this.state.count} propsStyles={{
                            top: 0,
                            left: this.props.label === '售后'? Display.w1(40): Display.w1(47),
                        }} />
                        : null
                }

            </View>
        );
    }
}

export default OrderMgrTabLabel;
