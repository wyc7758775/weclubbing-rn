'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, TouchableOpacity, Dimensions, ImageBackground, BackHandler, ScrollView, DeviceEventEmitter} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api";
import util from "../core/util"
import Display from "../core/Display";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import checkinApi from "./services/checkinApi"
import ProtocolSubmit from "./ProtocolSubmit";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

//提交协议审核状态页面
class ProtocolSubmitAudit extends NavView {

    constructor(props) {
        super(props);

        var params = this.props.navigation.state.params;

        //审核中状态
        this.signStatus = 6;

        this.state = {
            status:'content',
        }
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    renderContentView = () => {
        let imgStatus = null;
        let signStatusStr = '';
        let message = '';
        if (this.signStatus == 6) {
            signStatusStr = '审核中';
            message = '信息已提交正在审核，审核通过后即可签约';
            imgStatus = <Image style={{width:Display.w1(32), height:Display.w1(32)}} source={require('./img/protocol_audit.png')}/>;
        }

        return (
            <View style={{flex:1, backgroundColor:global_mainColor.backgroundColor}}>
                <TitleBar leftView={this.getBackView()} titleView={'详情'}/>
                <View style={[styles.centerView, {width: Display.w1(351), marginTop:Display.w1(12), marginLeft:Display.w1(12),  borderRadius: 12, backgroundColor: "#ffffff", paddingVertical:Display.w1(16)}]}>
                    <View style={[styles.centerView, {width:Display.w1(50), height:Display.w1(50), backgroundColor:global_mainColor.backgroundColor, borderRadius:Display.w1(25)}]}>
                        {imgStatus}
                    </View>
                    <View style={[styles.centerView]}>
                        <TextView style={{fontSize:util.displayFontSizeLock(16), fontWeight:'500', color:global_mainColor.textBlack, marginTop:Display.w1(25)}}>{signStatusStr}</TextView>
                        {
                            message ?
                                <TextView style={{fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack, marginTop:Display.w1(12)}}>{message}</TextView>
                                :null
                        }
                    </View>
                </View>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }


}

export default ProtocolSubmitAudit;
