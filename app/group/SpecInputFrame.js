/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Platform, DeviceEventEmitter} from "react-native";

import press from "../core/press";

import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";

import TextInput from "../component/textinput";
import TextView from "../component/TextView";
import Display from "../core/Display";

//单个规格输入框
class SpecInputFrame extends PureComponent<{}> {

    constructor(props) {
        super(props);

        this.ref = null;
    }

    static defaultProps = {
        data:null,
        placeholder:"请输入",
        typeText:'',
        onChangeTextOnPress:null,
        width:Display.w1(150),
        isEditable: true
    };

    props : {
        data:any,
        placeholder:PropTypes.string,
        typeText:PropTypes.string,
        onChangeTextOnPress:PropTypes.func,
        width:PropTypes.number,
        isEditable: PropTypes.bool
    };

    setFocus = () => {
        if (this.ref){
            this.ref.setFocus();
        }
    }

    render() {
        return (
            <View style={[styles.line, styles.middle, {width:this.props.width, height:Display.w1(40), borderRadius:3, borderWidth:1, borderColor:"#eeeeee"}]}>
                <TextView style={{fontSize:12, color:'#323232', marginLeft:Display.w1(10)}}>{this.props.typeText}</TextView>
                <View style={{height:Display.w1(15), width:1, marginLeft:Display.w1(5), backgroundColor:'#eee'}}/>
                <TextInput
                    onChangeText={(content) => {
                        if (this.props.onChangeTextOnPress) {
                            this.props.onChangeTextOnPress(content);
                        }
                    }}
                    editable={this.props.isEditable}
                   ref={(ref) => {this.ref = ref; }}
                   keyboardType="numeric"
                   blurOnSubmit={true}
                   placeholder={this.props.placeholder} underlineColor='#32323200'
                   placeholderTextColor={"#a0a0a0"}
                   value={this.props.data}
                   style={[{
                       flex:1,
                       marginLeft:Display.w1(10),
                       height:Display.w1(40),
                       fontSize: 12,
                       color:'#323232'}]}
                />
            </View>
        );
    }
};

export default SpecInputFrame;
