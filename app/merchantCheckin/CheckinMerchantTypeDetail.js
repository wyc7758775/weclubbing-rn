'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {View, Image, TouchableOpacity, Dimensions} from 'react-native';

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import Display from "../core/Display";
import ScrollView from "../component/scrollview";
import MultiView from "../component/multiview";
import FitImage from "../FitImage";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

// 入驻-商家类型详情介绍
class CheckinMerchantTypeDetail extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
        }

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data){
            this.data = this.props.navigation.state.params.data;
        }

        //增值服务列表
        this.servicesList = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.servicesList){
            this.servicesList = this.props.navigation.state.params.servicesList;
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    btnMerchantTypeFunction = () => {
        if (this.data) {
            this.openView('CheckinServicesHtmlPage',{content:{title:'全部专享功能', url:this.data.url}});
        }
    }

    btnCheckIn = () => {
        if (this.data) {
            this.openView('MerchantEnter', {
                checkinType: this.data.merchantType,
                protocol: this.data.protocol,
                online: this.data.online,
                offline: this.data.offline,
                go_back_key: this.goBackKey,
                servicesList:this.servicesList,
            })
        }
    }

    renderContentView = () => {
        if (!this.data) {
            return;
        }

        // 侧边按钮
        let imgFunction = "https://oss.vicpalm.com/static/weclubbing/checkin/img/" + this.data.merchantType + "/more.png"
        // 详细图
        let imgDetail = "https://oss.vicpalm.com/static/weclubbing/checkin/img/" + this.data.merchantType + "/detail.png"
        // 入驻按钮
        let imgCheckin = "https://oss.vicpalm.com/static/weclubbing/checkin/img/" + this.data.merchantType + "/btn.png"

        return (
            <View>
                <ScrollView showsVerticalScrollIndicator={false}>
                    <FitImage source={imgDetail} width={Display.w1(375)}/>
                </ScrollView>
                <TouchableOpacity style={[styles.absolute, {right:0, top:Display.w1(200)}]} onPress={press.onPress(this.btnMerchantTypeFunction)}>
                    <Image style={{width:Display.w1(30), height:Display.w1(121)}} source={api.toSource(imgFunction)}/>
                </TouchableOpacity>
                <View style={[styles.centerView, styles.absolute, {bottom:Display.w1(25), width:'100%'}]}>
                    <TouchableOpacity onPress={press.onPress(this.btnCheckIn)}>
                        <Image style={{width:Display.w1(343), height:Display.w1(44)}} source={api.toSource(imgCheckin)}/>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    render () {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} sureText={'确定'}/>
        );
    };

}

export default CheckinMerchantTypeDetail;
