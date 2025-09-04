'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Image, DeviceEventEmitter} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from '../core/Display';
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import api from "../core/api";
import ButtonSubmit from "../component/ButtonSubmit";
import constant from "../core/constant";
import util from '../core/util';

class AuthcPhoneComplete extends NavView {

    constructor(props) {
        super(props);
        this.phoneNum = this.props.navigation.state.params.phoneNum;
        this.state={
            phoneNum:this.phoneNum,
        }

    }

    componentDidMount() {
        this.reload = DeviceEventEmitter.addListener('phoneChange',this.change);
        this.exitChangel = DeviceEventEmitter.addListener('phoneNoneChange',this.exitChange);
    }

    componentWillUnmount() {
        this.reload.remove();
        this.exitChangel.remove();
    }

    change=(e)=>{
        this.setState({phoneNum:api.d.user.phone});
    }

    exitChange=(e)=>{
        this.exitView();
    }

    render() {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="手机认证"/>
                <View style={[styles.centerView]}>
                    <View style={{marginTop:Display.w1(17),marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                        <Image source={require("../img/setting/picture_phone.png")} style ={{resizeMode: 'contain', width:Display.w1(345),height:Display.w1(158)}}/>
                    </View>
                    <View style={[styles.centerView,{width:constant.WINDOW.width,marginTop:Display.w1(24)}]}>
                        <TextView style={[styles.fontBlue18]}>已认证的手机号码</TextView>
                    </View>
                    <View style={{marginTop:Display.w1(16),marginBottom:Display.w1(8),height:0.6,backgroundColor:"#f4f4f4",width:Display.w1(160)}}></View>
                    <View style={[styles.middle]}>
                        {
                            this.state.phoneNum && this.state.phoneNum.length > 0 ?
                                <View style={[styles.line,styles.middle]}>
                                    <Image source={require("../img/setting/icon_phone_black_20px.png")} style ={{resizeMode: 'contain', width:Display.w1(16),height:Display.w1(16)}}/>
                                    <TextView style={[{marginLeft:Display.w1(6),color:"#37424d"}]}>{util.hiddenString(this.state.phoneNum,3,4)}</TextView>
                                </View> : null
                        }
                    </View>
                    <View style={{marginTop:Display.w1(16),marginBottom:Display.w1(8),height:0.6,backgroundColor:"#f4f4f4",width:Display.w1(160)}}></View>
                </View>
                <View style={{marginTop:Display.w1(40),marginLeft:Display.w1(15),marginRight:Display.w1(15)}}>
                    <ButtonSubmit onPress={()=>{
                        this.openView("MineAuthcPhone");
                    }} label="更换手机号码"/>
                </View>
            </View>
        );
    }
}
export default AuthcPhoneComplete;
