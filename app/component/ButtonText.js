/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity} from "react-native";

import press from "../core/press";
import styles from '../core/styles';
import TextView from "./TextView";

class ButtonText extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        label:null,
        onPress:null,
        onPressLogin:false,
        labelStyle:null,
        data:undefined,
        margin:8,
    }

    props : {
        label:PropTypes.string,
        onPress:PropTypes.func,
        onPressLogin:PropTypes.bool,
        labelStyle:PropTypes.any,
        data:any,
        margin:PropTypes.number,
    };

    render() {
		return (
            <View style={[{margin:this.props.margin}]}>
                <TouchableOpacity onPress={press.onPressProps(this.props)}>
                    <TextView style={[styles.fontNomal14, this.props.labelStyle]}>{this.props.label}</TextView>
                </TouchableOpacity>
            </View>
		);
    }
}
export default ButtonText;