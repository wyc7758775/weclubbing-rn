'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, ImageBackground, TouchableOpacity, Dimensions, PixelRatio, DeviceEventEmitter} from 'react-native';

import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from "../core/Display";
import UserView from "../core/UserView";
import TextInput from "../component/textinput/index";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview/index";


const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class MerchantPastTicket extends NavView {

    constructor(props) {
        super(props);

        this.onPress = null;
        if (this.props.navigation.state.params.onPress)
        {
            this.onPress = this.props.navigation.state.params.onPress;
        }
        var ticketCode = '';
        if (this.props.navigation.state.params.ticketCode)
        {
            ticketCode = this.props.navigation.state.params.ticketCode;
        }
        var promoterCode = '';
        if (this.props.navigation.state.params.promoterCode)
        {
            promoterCode = this.props.navigation.state.params.promoterCode;
        }

        this.nameTxt = 'ticketCode';
        if (this.props.navigation.state.params.nameTxt)
        {
            this.nameTxt = this.props.navigation.state.params.nameTxt;
        }

        this.state = {
            ticketCode:ticketCode,
            promoterCode:promoterCode
        }

    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    save = () => {

        // if (this.state.ticketCode.length == 0 && this.nameTxt == 'ticketCode') {
        //     Toast.show('请填写充值劵码', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }

        // if (this.state.promoterCode.length == 0 && this.nameTxt == 'promotion') {
        //     Toast.show('请填写推荐人编号', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }

        if (this.onPress) {
            let ticketCodeStr = null;
            if (this.nameTxt == 'ticketCode'){
                ticketCodeStr = this.state.ticketCode.replace(/\ +/g,"");
                this.onPress(ticketCodeStr);
            } else {
                ticketCodeStr = this.state.promoterCode.replace(/\ +/g,"");
                this.onPress(ticketCodeStr);
            }
            this.exitView();
        }
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={ this.nameTxt == 'ticketCode' ? '充值劵' : '推荐人编号'} rightView={this.getPressView('保存', this.save)}/>
                <View style={[styles.centerView, {height:Display.w1(45), width:screenW, marginTop:20}]}>
                    <ImageBackground source={require("../img/mine/login/login_editBg.png")} style ={[styles.center,{width:screenW-Display.w1(30),height:(screenW-Display.w1(30))*48/357}]}>
                        <TextInput underlineBottom={5} placeholder={this.nameTxt == 'ticketCode' ? "请输入充值劵码" : "请输入推荐人编号"} placeholderTextColor={"#a0a0a0"}
                                   value={this.nameTxt == 'ticketCode' ? this.state.ticketCode : this.state.promoterCode}
                                   onChangeText={ (context) => {
                                       if (this.nameTxt == 'ticketCode') {
                                           this.setState({ticketCode:context});
                                       }else {
                                           this.setState({promoterCode:context});
                                       }
                                   } }
                                   style={[{flex:1, fontSize: 14, color:'#323232'}]}
                        />
                    </ImageBackground>
                </View>
            </View>
        );
    };

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }


}

export default MerchantPastTicket;
