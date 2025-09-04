/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View,TouchableOpacity} from "react-native";

import press from '../core/press';
import styles from '../core/styles';
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import ArrowRight from "../component/ArrowRight";

/**
 * 入驻更多问题子列表tiem
 * author lhf
 * date 2019-12-09 10:23:50
 */
class JoinDetailsListItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            bShowMore:false,
        };
    }

    static defaultProps = {
        onPress:null,
        data:null,
    };

    props : {
        onPress:PropTypes.func,
        data:any,
    };


    render() {
        //取
        var data = this.props.data;

        return (
            <TouchableOpacity style={{backgroundColor:'#ffffff'}} onPress={press.onPress(this.props.onPress, this.props.data)}>
                <View style={{height:Display.w1(44),marginLeft:Display.w1(15), marginRight:Display.w1(15)}}>
                    <View style={[styles.line, styles.middle, styles.flex]}>
                        <View>
                            <TextView style={[styles.fontDeep14,{height:Display.w1(20)}]}>{data.title}</TextView>
                        </View>
                        <View style={styles.flex}/>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#a0a0a0'}/>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }
}
export default JoinDetailsListItem;
