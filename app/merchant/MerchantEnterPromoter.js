'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, ImageBackground, TouchableOpacity, Dimensions, BackHandler} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from "../core/Display";
import UserView from "../core/UserView";
import TextInput from "../component/textinput";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import api from "../core/api";
import util from "../core/util";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class MerchantEnterPromoter extends NavView {

    constructor(props) {
        super(props);

        this.onPress = null;
        if (this.props.navigation.state.params.onPress)
        {
            this.onPress = this.props.navigation.state.params.onPress;
        }
        var promoterCode = '';
        if (this.props.navigation.state.params.promoterCode)
        {
            promoterCode = this.props.navigation.state.params.promoterCode;
        }
        this.state = {
            promoterCode:promoterCode
        }

    }

    componentDidMount() {
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
    }

    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
    }

    onBackAndroid = () => {
        var scenes = api.d.scenes;
        if(scenes && scenes.length>0){
            if(scenes[scenes.length-1].route.routeName == "MerchantEnterPromoter"){
                this.save();
                return true;
            }else{
                return false;
            }
        }
    };


    onSaveBack = () => {
        this.onPress(this.state.promoterCode);
        this.exitView();
    };

    save = () => {
        // if (!this.state.promoterCode || this.state.promoterCode.length == 0) {
        //     Toast.show('请填写邀请码', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }
        if (this.onPress) {
            this.onPress(this.state.promoterCode);
            this.exitView();
        }
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView(this.onSaveBack)} titleView={'推荐人编号'} rightView={this.getPressView('保存编号', this.save)}/>
                <View style={[styles.centerView, {height:Display.w1(45), width:screenW, marginTop:20}]}>
                    <View style ={[styles.center,{borderColor:"#eeeeee",borderRadius:4,borderWidth:1,width:screenW-Display.w1(30),height:(screenW-Display.w1(30))*48/357}]}>
                        <TextInput underlineBottom={5} placeholder={"请输入推荐人编号"} placeholderTextColor={"#a0a0a0"}
                                   value={this.state.promoterCode}
                                   onChangeText={ (context) => {
                                       this.setState({promoterCode:context});
                                   } }
                                   style={[{flex:1, fontSize: 14, color:'#323232'}]}
                        />
                    </View>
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

export default MerchantEnterPromoter;
