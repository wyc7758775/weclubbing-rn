'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {
    View, Image, TouchableOpacity, Platform, ListView, Dimensions, BackHandler, ScrollView, ImageBackground, RefreshControl,
    DeviceEventEmitter, FlatList} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from "../core/Display";
import press from "../core/press";
import api from "../core/api";

import util from "../core/util";

import TextView from "../component/TextView";

import memberApi from "../member/services/memberApi";

//会员签到
class MemberSignIn extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            bCanSignin:false,
            nowTime:new Date().getTime(),
        }
        this.timer = null;
    }

    static defaultProps = {
        storeCode: null,
        bLive:false,
        paddingHorizontal:Display.w1(12),
    }

    props : {
        storeCode: any,
        bLive: PropTypes.bool,
        paddingHorizontal: PropTypes.number,
    }

    componentDidMount() {
        if (api.d.user) {
            let params={};
            params.storeCode = this.props.storeCode;
            params.userCode = api.d.user.code;
            memberApi.memberSigninCheckStatus(params, this.memberSigninCheckStatusSuccess);
        }
    }

    componentWillUnmount() {
        this.timer && clearInterval(this.timer);
    }

    timeCounter =()=>{
        if (this.state.bCanSignin) {
            this.timer && clearInterval(this.timer);
        }
        let nowTime = new Date().getTime();
        if (nowTime >= util.getNextDateTime(1)) {
            this.setState({bCanSignin:true});
            this.timer && clearInterval(this.timer);
        }
        this.setState({nowTime:this.state.nowTime + 1000});
    }

    memberSigninCheckStatusSuccess = (status, resultCode, message, data) => {
        if (data == '1') {
            this.timer && clearInterval(this.timer);
            this.timer = null;
        }else {
            if (!this.timer) {
                //已签到
                this.timer = setInterval(this.timeCounter, 1000);
            }
        }

        this.setState({bCanSignin:data == '1'});
    }

    btnSignin = () => {
        if (api.d.user && !this.signinRequest) {
            let params={};
            params.storeCode = this.props.storeCode;
            params.userCode = api.d.user.code;
            this.signinRequest = true;
            memberApi.memberSignin(params, this.memberSigninSuccess, this.memberSigninError);
        }
    }

    memberSigninSuccess = (status, resultCode, message, data) => {
        this.setState({bCanSignin:false});
        if (!this.timer) {
            this.timer = setInterval(this.timeCounter, 1000);
        }
        this.signinRequest = false;
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER})
    }

    memberSigninError = (status, resultCode, message, data) => {
        this.signinRequest = false;
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER})
    }

    rendCanNotSignin = () => {
        // let endTime = util.getNextDateTime(1);
        // let {strEndTime} = util.getEndTimeSrt(endTime, this.state.nowTime);

        return (
            <View style={[styles.editLine, {paddingHorizontal: this.props.paddingHorizontal, width: '100%', height: Display.w1(48)}]}>
                <Image style={{width:Display.w1(24), height:Display.w1(24)}} source={require('../img/merchant/signin_d.png')}/>
                {/*<TextView style={{fontSize:12, color:'#808080', marginLeft:Display.w1(8)}}>距离下次签到还有{strEndTime}</TextView>*/}
                <TextView style={{fontSize:12, color:'#808080', marginLeft:Display.w1(8)}}>今日已签到，请明日再来</TextView>
                <View style={styles.flex}/>
                <View style={[styles.centerView, {width:Display.w1(58), height:Display.w1(24), borderRadius:Display.w1(24), backgroundColor:'#D8D8D8'}]}>
                    <TextView style={{fontSize:12, color:'#fff'}}>已签到</TextView>
                </View>
            </View>
        );
    }

    renderCanSignin = () => {
        return (
            <View style={[styles.editLine, {paddingHorizontal: this.props.paddingHorizontal, width: '100%', height: Display.w1(48)}]}>
                <Image style={{width:Display.w1(24), height:Display.w1(24), tintColor:global_mainColor.mainColor}} source={require('../img/merchant/signin.png')}/>
                <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginLeft:Display.w1(8)}}>签到领积分</TextView>
                <View style={styles.flex}/>
                <TouchableOpacity style={[styles.centerView, {width:Display.w1(58), height:Display.w1(24), borderRadius:Display.w1(24), backgroundColor:global_mainColor.mainColor}]}
                                  activeOpacity={1} onPress={press.onPress(this.btnSignin)}
                >
                    <TextView style={{fontSize:12, color:'#fff'}}>签到</TextView>
                </TouchableOpacity>
            </View>
        );
    }

    render() {
        if (this.state.bCanSignin) {
            return (
                <View>
                    {this.renderCanSignin()}
                    {
                        this.props.bLive ?
                            <View style={{width:Display.w1(319), height:0.5, marginLeft:Display.w1(12), backgroundColor:'#EEEEEE'}}/>
                            : null
                    }
                </View>
            );

        }else {
            return (
                <View>
                    {this.rendCanNotSignin()}
                    {
                        this.props.bLive ?
                            <View style={{width:Display.w1(319), height:0.5, marginLeft:Display.w1(12), backgroundColor:'#EEEEEE'}}/>
                            : null
                    }
                </View>
            );
        }
    }
}

export default MemberSignIn;