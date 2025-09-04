import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter, Dimensions, Platform} from "react-native";

import press from "./core/press";

import styles from "./core/styles";
import TextView from "./component/TextView";
import Display from "./core/Display";

const {height, width} = Dimensions.get('window');

class AddressItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            image: null,
            name: null,
            user: null,
            isNew: true,
        };
    }

    props: {
        data: any,
        onPress: PropTypes.func,
        theEditor: PropTypes.func,
    };

    onPressDetails = () => {
        this.props.onPress(this.props.data);
    }

    jumpToSupply = () => {
        this.props.theEditor(this.props.data);
    }

    render() {
        let task = this.props.data;
        let xxaddress = task.provinceName + task.cityName + task.areaName + task.address;
        let isDefault = null;
        if (task.isDefault == 1) {
            isDefault = 1;
        }
        return (
            <TouchableOpacity onPress={press.onPress(this.onPressDetails)} activeOpacity={0.9}
                              style={[{overflow: 'hidden', backgroundColor: "#ffffff", marginTop:Display.w1(10)}]}>
                <View style={[styles.line, styles.middle]}>
                    <View>
                        <View style={[styles.line, styles.middle, {width: Display.w1(150)}]}>
                            <TextView style={{fontSize:16, color:'#323232'}}>{task.linkman}</TextView>
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(15)}}>{task.phone}</TextView>
                            {
                                isDefault ?
                                    <View style={[styles.centerView, {
                                        marginLeft:Display.w1(15),
                                        width: Display.w1(30),
                                        height: Display.w1(20),
                                        borderRadius: 3,
                                        backgroundColor: '#E6F8FF'
                                    }]}>
                                        <TextView style={[{color: '#577CFF', fontSize: 10}]}>默认</TextView>
                                    </View> : null
                            }
                        </View>
                        <TextView style={[{color: '#323232', fontSize: 14, marginTop:Display.w1(10), width: Display.w1(280)}]}>{xxaddress}</TextView>
                    </View>
                    <View style={styles.flex}/>
                    <View style={{height:20, width: 1, marginRight:Display.w1(15), backgroundColor: '#eee'}}/>
                    <TouchableOpacity onPress={this.jumpToSupply}>
                        <TextView style={[{color: '#a0a0a0', fontSize: 14}]}>编辑</TextView>
                    </TouchableOpacity>

                </View>
                <View style={{height:Display.w1(10)}}></View>
            </TouchableOpacity>
        );
    }

}

export default AddressItem;
