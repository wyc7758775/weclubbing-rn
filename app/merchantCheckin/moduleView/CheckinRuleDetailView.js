import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Dimensions, Image, TouchableOpacity, DeviceEventEmitter, View, ImageBackground} from "react-native";

import Toast from "react-native-root-toast";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import NavView from "../../core/NavView";
import api from "../../core/api";
import util from "../../core/util";
import constant from "../../core/constant";

import ScrollView from "../../component/scrollview"
import PopupWindow from "../../component/PopupWindow"
import TextView from "../../component/TextView";
import ArrowRight from "../../component/ArrowRight";
import ActionX from "../../component/ActionX";
import AnimatedBottomView from "../../component/AnimatedBottomView";
import AlertInput from "../../component/AlertInput";

import CheckinConstant from "../CheckinConstant";
import checkinApi from "../services/checkinApi";
import IndustryConstant from "../../industry/IndustryConstant";
import WebView from "../../component/cusWebView/CusWebView";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class CheckinRuleDetailView extends NavView{

    constructor(props) {
        super(props);

        this.state = {
            bShow:false,
        }
    }

    static defaultProps = {
    };

    props : {
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    show = () => {
        this.setState({bShow:!this.state.bShow});
    }

    render() {
        if (!this.state.bShow) {
            return null;
        }

        return (
            <View style = {[styles.absolute, {height:'100%', width:constant.WINDOW.width, bottom:0, backgroundColor:"#40404070"}]}>
                <TouchableOpacity style={styles.flex} activeOpacity={1} onPress={this.show}/>
                <View style={[styles.absolute, {bottom: 0}]}>
                    <AnimatedBottomView timeCount={200} bottomHeight={Display.w1(400)}>
                        <View style={{height:Display.w1(400), width:constant.WINDOW.width, borderTopLeftRadius:12, borderTopRightRadius:12, backgroundColor:"#fff"}}>
                            <View style={[styles.line, styles.centerView, {height:Display.w1(48), width:'100%'}]}>
                                <TextView style={{fontSize:16, color:'#37424D'}}>入驻规则</TextView>
                                <TouchableOpacity style={[styles.center, styles.absolute, {right:0, height:'100%', paddingHorizontal:Display.w1(16)}]} activeOpacity={1} onPress={this.show}>
                                    <ActionX stroke={'#37424D'} width={Display.w1(12)} height={Display.w1(12)}/>
                                </TouchableOpacity>
                            </View>
                            <WebView style={[styles.flex, {width:'100%'}]} source={{uri:IndustryConstant.upgradeCosttime}} originWhitelist={['*']}/>
                        </View>
                    </AnimatedBottomView>
                </View>
            </View>
        );
    }
}

export default CheckinRuleDetailView;
