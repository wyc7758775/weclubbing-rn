'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, TouchableOpacity, Dimensions, PixelRatio, Platform, BackHandler,DeviceEventEmitter} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import Display from "../core/Display";
import ScrollView from "../component/scrollview";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import IndustryConstant from "../industry/IndustryConstant";
import MineMerchantManage from "../MineMerchantManage";
import MerchantEnterCertificate from "./MerchantEnterCertificate";
import CheckinConstant from "./CheckinConstant";
import constant from "../core/constant";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

// 入驻图片实例
class CheckinPictureExample extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

    }

    componentDidMount() {
    }

    componentWillUnmount() {
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }
    }

    btnNextStep = () => {
        if(this.goBackKey){
            this.openViewAuto('MerchantEnterCertificate',{go_back_key:this.goBackKey});
        }else{
            this.changeViewAuto('MerchantEnterCertificate');
        }
    }

    btnMerchantMgr = () => {
        this.popMainMine(constant.BUSINESS);
    }

    renderContentView = () => {
        var rightView = <ButtonText labelStyle={{color:'#FFFFFF', fontSize:14}} label={'审核标准'} onPress={()=>{
            this.openView('HtmlContent',{content:{title:'审核标准',url:IndustryConstant.link_auditStandard}})
        }}/>;
        var leftView = this.createPressView(
            <Image style={{width:Display.w1(10),height:Display.w1(16), resizeMode:"contain", tintColor:'#fff'}} source={require("../img/merchant/back.png")}></Image>
            , this.exitView);
        var titletView = <TextView style={{fontSize:18, color:'#fff'}}>{'入驻资料'}</TextView>
        return (
            <ScrollView>
                <TitleBar leftView={leftView} titleView={titletView} rightView={rightView} backgroundColor={global_mainColor.mainColor}/>
                <Image style={{resizeMode:'contain', width:screenW, height:screenW*5.42}} source={require('../img/merchant/checkinProcess.png')}/>
                <View style={[styles.centerView, styles.absolute, {bottom:0, backgroundColor:'transparent', width:'100%'}]}>
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(343), height:Display.w1(44), borderRadius: Display.w1(44), backgroundColor: global_mainColor.mainColor}]}
                                      onPress={press.onPress(this.btnNextStep)}
                    >
                        <TextView style={{fontSize:16, color:'#ffffff'}}>已准备材料，下一步</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={{marginTop:Display.w1(16), marginBottom:Display.w1(24)}} onPress={press.onPress(this.btnMerchantMgr)}>
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>暂未准备，直接进入工作台</TextView>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        );
    }

    render () {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} sureText={'确定'}/>
        );
    };

}

export default CheckinPictureExample;
