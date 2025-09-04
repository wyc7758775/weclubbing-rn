/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, Image, Modal} from "react-native";
import styles from "../core/styles";
import Display from "../core/Display";

import PopupWindow from "../component/PopupWindow";
import TextView from "../component/TextView";

/**
 * 主页分享选择，精简主页还是经典主页
 */
class ShareMerchantSelected extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        right:0,
        top:0,
        backgroundColor:'#ffffff',
        onSimple:null,
        onNomal:null,
    };

    props : {
        right:PropTypes.number,
        top:PropTypes.number,
        backgroundColor:any,
        onSimple:PropTypes.func,
        onNomal:PropTypes.func,
    };

    render() {
        return (
            <View style={[styles.absolute,{width:Display.w1(164),height:Display.w1(96),right:this.props.right, top:this.props.top,borderRadius:12, backgroundColor:this.props.backgroundColor,
                shadowOffset: {
                    width: 0,
                    height: 1
                },
                shadowColor: "rgba(0, 0, 0, 0.16)",
                shadowRadius: 2,
                shadowOpacity: 1,
                elevation:5,
            }]}>
                <TouchableOpacity onPress={()=>{
                    if(this.props.onSimple){
                        this.props.onSimple();
                    }
                }} style={[styles.line,styles.centerView,{height:Display.w1(48)}]}>
                    <Image style={{tintColor:"#323232",width:Display.w1(19),height:Display.w1(19)}} source={require("../img/merchant/simpleShare.png")}></Image>
                    <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(8)}]}>分享精简主页</TextView>
                </TouchableOpacity>
                <TouchableOpacity onPress={()=>{
                    if(this.props.onNomal){
                        this.props.onNomal();
                    }
                }} style={[styles.line,styles.centerView,{height:Display.w1(48)}]}>
                    <Image style={{tintColor:"#323232",width:Display.w1(19),height:Display.w1(19)}} source={require("../img/merchant/mHomeIcon.png")}></Image>
                    <TextView style={[styles.fontDeep14,{marginLeft:Display.w1(8)}]}>分享常规主页</TextView>
                </TouchableOpacity>
            </View>
        );
    }
}
export default ShareMerchantSelected;