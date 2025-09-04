"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { Platform, Image, DeviceEventEmitter, View, } from 'react-native';

import styles from './core/styles'
import press from "./core/press";
import api from './core/api';
import TextView from "./component/TextView";
import Display from "./core/Display";
import RedBadge from './component/RedBadge'

class MainTaskTabLabel extends Component<{}> {

    constructor(props) {
        super(props);
        var count = 0;
        if (this.props.message && this.props.message.length > 0) {
            count = api.d[this.props.message]
        }
        this.state = {
            count: count,
        }
    }

    static defaultProps = {
        message: '',
        labelWidth: 70,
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
            this.setState({ count: api.d[this.props.message] })
        } catch (e) {
        }
    }

    componentDidMount() {
        // this.listener = DeviceEventEmitter.addListener('newestOrderNumber', this.listenerEvent)
    }

    componentWillUnmount() {
        // this.listener && this.listener.remove()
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
                                color: '#2E6DFF',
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
                        <RedBadge type={'number'} count={this.state.count} propsStyles={{
                            top: 0,
                            right: 0,
                        }} />
                        : null
                }

            </View>
        );
    }
}

export default MainTaskTabLabel;
