'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, ImageBackground, TouchableOpacity, Dimensions, PixelRatio, DeviceEventEmitter} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from "../core/Display";
import UserView from "../core/UserView";
import ScrollView from "../component/scrollview/index";
import TextView from "../component/TextView";
import TextInput from "../component/textinput/index";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview/index";

class MerchantEnterTicket extends NavView {

    constructor(props) {
        super(props);

        this.onPress = null;
        if (this.props.navigation.state.params.onPress)
        {
            this.onPress = this.props.navigation.state.params.onPress;
        }
        //入驻优惠券
        var ticketCode = '';
        if (this.props.navigation.state.params.ticketCode)
        {
            ticketCode = this.props.navigation.state.params.ticketCode;
        }

        this.ticketCodeOp = 'checkin';          //checkin renew upgrade services
        if (this.props.navigation.state.params.ticketCodeOp)
        {
            this.ticketCodeOp = this.props.navigation.state.params.ticketCodeOp;
        }
        
        //增值服务列表，增值服务优惠券
        let servicesList = [];
        if (this.props.navigation.state.params.servicesList)
        {
            servicesList = JSON.parse(JSON.stringify(this.props.navigation.state.params.servicesList));
        }
        this.state = {
            ticketCode:ticketCode,
            servicesList:servicesList,
        }

    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    save = () => {
        // if (this.state.ticketCode.length == 0) {
        //     Toast.show('请填写充值券码', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }
        if (this.onPress) {
            let ticketCodeStr = this.state.ticketCode.replace(/\ +/g,"");
            this.onPress(ticketCodeStr, this.state.servicesList);
            this.exitView();
        }
    }

    renderServicesTicketCodeListView = () => {
        let list = [];
        if (this.state.servicesList) {
            for (let i = 0; i < this.state.servicesList.length; i++) {
                list.push(
                    <View style={{marginLeft:Display.w1(16), marginTop:Display.w1(20), width:Display.w1(343), borderRadius:12, backgroundColor:"#ffffff",
                        paddingHorizontal:Display.w1(12)
                    }} key={''+i}>
                        <TextView style={{fontSize:14, color:'#37424D', marginTop:Display.w1(12)}}>{this.state.servicesList[i].name}券码</TextView>
                        <View style ={[styles.center,{borderColor:"#eee", borderRadius:8, borderWidth:1, width:Display.w1(319), height:Display.w1(48), marginTop:Display.w1(12), marginBottom:Display.w1(19)}]}>
                            <TextInput underlineBottom={5} placeholder={"请输入券码"} placeholderTextColor={"#a0a0a0"}
                                       value={this.state.servicesList[i].ticketCode}
                                       // value={'50PS1U46N36L 50RQYWWMZASP'}
                                       onChangeText={ (context) => {
                                           this.state.servicesList[i].ticketCode = context
                                           this.setState({servicesList:this.state.servicesList});
                                       } }
                                       style={[{flex:1, fontSize: 14, color:'#323232'}]}
                            />
                        </View>
                    </View>
                )
            }
        }


        return (
            <View>
                {list}
            </View>
        );
    }

    renderContentView = () => {
        let text = '';
        if (this.ticketCodeOp == 'checkin') {
            text = "入驻";
        }else if (this.ticketCodeOp == 'renew') {
            text = "续费";
        }else if (this.ticketCodeOp == 'upgrade') {
            text = "升级";
        }
        return (
            <View style={{flex:1, backgroundColor:'#F6F6F6'}}>
                <TitleBar leftView={this.getBackView()} titleView={'充值券'} rightView={this.getPressView('保存', this.save)}/>
                <ScrollView>
                    {
                        this.ticketCodeOp !== 'services' ?
                            <View style={{marginLeft:Display.w1(16), marginTop:Display.w1(16), width:Display.w1(343), borderRadius:12, backgroundColor:"#ffffff",
                                paddingHorizontal:Display.w1(12)
                            }}>
                                <TextView style={{fontSize:14, color:'#37424D', marginTop:Display.w1(12)}}>{text}充值券</TextView>
                                <View style ={[styles.center,{borderColor:"#eee", borderRadius:8, borderWidth:1, width:Display.w1(319), height:Display.w1(48), marginTop:Display.w1(12), marginBottom:Display.w1(19)}]}>
                                    <TextInput underlineBottom={5} placeholder={"请输入券码"} placeholderTextColor={"#a0a0a0"}
                                               value={this.state.ticketCode}
                                               onChangeText={ (context) => { this.setState({ticketCode:context}); } }
                                               style={[{flex:1, fontSize: 14, color:'#323232'}]}
                                    />
                                </View>
                            </View>
                            :null
                    }
                    {
                        this.renderServicesTicketCodeListView()
                    }
                </ScrollView>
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

export default MerchantEnterTicket;