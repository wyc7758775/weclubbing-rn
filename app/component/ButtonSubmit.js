/**
 *
 */
import React, { Component } from 'react'
import PropTypes from 'prop-types'
import { View, TouchableOpacity } from "react-native"

import press from "../core/press"
import styles from '../core/styles'
import TextView from "./TextView"
import Display from "../core/Display";


class ButtonSubmit extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        label: '',
        onPress: null,
        onPressLogin: false,
        data: undefined,
        backgroundColor: global_mainColor.mainColor,
        textColor: '#FFFFFF',
        borderWidth: 0,
        borderRadius: 22,
        borderColor: '#A0A0A0',
        height: Display.w1(44),
        type: 'supLarge' // large - middle - small
    }

    props: {
        label: PropTypes.string,
        onPress: PropTypes.func,
        onPressLogin: PropTypes.bool,
        data: any,
        backgroundColor: any,
        textColor: any,
        borderWidth: PropTypes.number,
        borderRadius: PropTypes.number,
        borderColor: PropTypes.string,
        type: PropTypes.string,
        height: PropTypes.number
    };

    render() {
        const { type } = this.props
        const currentStyles =
            type === 'middle' ? {
                width: Display.w1(160)
            } : type === 'small' ? {
                width: Display.w1(100)
            } : type === 'large' ? {
                width: Display.w1(230)
            } : type === 'supLarge' ? {
                width: Display.w1(343)
            } : null
        return (
            <View style={[styles.line, styles.centerView, styles.middle, styles.paddingTop16, styles.paddingBottom16]}>
                <TouchableOpacity
                    onPress={press.onPressProps(this.props)}
                    style={[currentStyles, styles.centerView, styles.middle, {
                        height: this.props.height, backgroundColor: this.props.backgroundColor, borderColor: this.props.borderColor, borderWidth: this.props.borderWidth, borderRadius: this.props.borderRadius
                    }]}>
                    <TextView style={[styles.fontSize16, { color: this.props.textColor }]}>{this.props.label}</TextView>
                </TouchableOpacity>
            </View>
        );
    }
}

export default ButtonSubmit;
