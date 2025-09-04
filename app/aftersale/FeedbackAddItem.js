/**
 *
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { TouchableOpacity } from "react-native";

import press from '../core/press';
import styles from '../core/styles';
import TextView from "../component/TextView";
import * as Display from "../core/Display";

class FeedbackAddItem extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        onPress: null,
        data: null,
    };

    props: {
        onPress: PropTypes.func,
        data: any,
    };


    render() {
        // 取数据
        var data = this.props.data;
        var typeName = "";
        var isYesShow = false;
        if (data) {
            typeName = data.typeName;
            isYesShow = data.isYesShow;
        } else {
            return null
        }

        return (
            <TouchableOpacity
                onPress={press.onPress(this.props.onPress, this.props.data)}
                style={[styles.centerView, { paddingTop: Display.w1(5), paddingBottom: Display.w1(5), paddingLeft: Display.w1(10), paddingRight: Display.w1(10), height: Display.w1(28), marginRight: Display.w1(8), marginTop: Display.w1(8), borderRadius: Display.w1(14), backgroundColor: isYesShow ? global_mainColor.mainColorOpacityBg : "#F8F8F8" }]} >
                <TextView style={[isYesShow ? styles.fontBlue12 : styles.fontNomal12]}>{typeName}</TextView>
            </TouchableOpacity>
        );
    }
}
export default FeedbackAddItem;
