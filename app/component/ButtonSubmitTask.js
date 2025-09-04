/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity} from "react-native";

import press from "../core/press";
import styles from '../core/styles';
import TextView from "./TextView";
import constant from "../core/constant";
import Display from "../core/Display";

class ButtonSubmitTask extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        label:'',
        onPress:null,
        onPressLogin:false,
        data:undefined,
        colorType:true,
        borderRadius:3,
        backgroundColor:global_mainColor.mainColor,
        textColor:'#FFFFFF',
        backgroundColor1:'#A0A0A0',
        textColor1:'#A0A0A0',
        borderWidth:1,
        borderColor:global_mainColor.mainColor,
        borderColor1:'#A0A0A0',
        tWidth:constant.WINDOW.width/4,

        other:false,

    }

    props : {
        label:PropTypes.string,
        onPress:PropTypes.func,
        onPressLogin:PropTypes.bool,
        colorType:PropTypes.bool,
        data:any,
        borderRadius:PropTypes.number,
        backgroundColor:any,
        textColor:any,
        backgroundColor1:any,
        textColor1:any,
        borderWidth:PropTypes.number,
        borderColor:PropTypes.string,
        borderColor1:PropTypes.string,
        tWidth:PropTypes.number,
        other:PropTypes.bool,
    };

    render() {
        let textColor = this.props.colorType ? this.props.textColor:this.props.textColor1;
        let backgroundColor = this.props.colorType ? this.props.backgroundColor:this.props.backgroundColor1;
        let borderWidth = this.props.other ? 1:0;
        let borderColor = this.props.colorType ? this.props.borderColor :this.props.borderColor1;
        let borderRadius= this.props.borderRadius ? this.props.borderRadius :3;
        return (
            <View style={[styles.center, styles.middle, styles.padding6,{height:Display.w(140)}]}>
                {
                    this.props.other ?
                        <TouchableOpacity onPress={press.onPressProps(this.props)} style={[styles.flex,styles.center, styles.middle, {width:this.props.tWidth,backgroundColor:"#ffffff",borderColor:borderColor,borderWidth:borderWidth, borderRadius:borderRadius}]}>
                            {
                                <TextView style={[styles.fontSize12, styles.paddingTop6,styles.paddingBottom6, {color:borderColor}]}>{this.props.label}</TextView>
                            }
                        </TouchableOpacity>:
                        <TouchableOpacity onPress={press.onPressProps(this.props)} style={[styles.flex,styles.center, styles.middle, {width:this.props.tWidth,backgroundColor: backgroundColor,borderRadius:borderRadius}]}>
                            {
                                <TextView style={[styles.fontSize12, styles.paddingTop6,styles.paddingBottom6, {color:"#FFFFFF"}]}>{this.props.label}</TextView>
                            }
                        </TouchableOpacity>
                }

            </View>
        );
    }
}

export default ButtonSubmitTask;