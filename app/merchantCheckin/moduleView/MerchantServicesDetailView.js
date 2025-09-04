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

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class MerchantServicesDetailView extends NavView{

    constructor(props) {
        super(props);

        this.state = {
            showIncreaseService:false,
            serviceProductMap:{},               //服务详情Map
            showServicesCode:'',               //当前展示的增值服务code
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

    show = (code) => {
        if (!this.state.showIncreaseService) {
            if (!this.state.serviceProductMap[code]) {
                checkinApi.merchantPayServiceInfo({serviceCode:code},
                    (status, resultCode, message, data) =>{
                        if (data) {
                            let serviceProductMap = this.state.serviceProductMap;
                            serviceProductMap[code] = data;
                            this.setState({serviceProductMap});
                        }
                    });
            }
            this.setState({showServicesCode:code});
        }else {
            this.setState({showServicesCode:''});
        }
        this.setState({showIncreaseService:!this.state.showIncreaseService});
    }

    getIncreaseServiceItem = (text, index) => {
        if (text) {
            return (
                <View style={[styles.editLine, {paddingHorizontal:Display.w1(16), marginTop:Display.w1(20)}]} key={''+index}>
                    <Image style={{width:Display.w1(12), height:Display.w1(12)}} source={require('../img/gou.png')}/>
                    <TextView style={{fontSize:12, color:'#37424D', marginLeft:Display.w1(8), width:Display.w1(280)}}>{text}</TextView>
                </View>
            );
        }
        return null;
    }

    render() {
        if (this.state.showIncreaseService) {
            let servicesList = [];
            let servicesInfo = null;
            if (this.state.showServicesCode) {
                let data = this.state.serviceProductMap[this.state.showServicesCode];
                if (data) {
                    servicesInfo = data;
                    for (let i = 0; i < data.products.length; i++) {
                        servicesList.push(this.getIncreaseServiceItem(data.products[i].description, i));
                    }
                }
            }

            let name = '';
            let description = '';
            let title = '';
            if (servicesInfo) {
                if (servicesInfo.name) {
                    name = servicesInfo.name
                }
                if (servicesInfo.description) {
                    description = servicesInfo.description
                }
                if (servicesInfo.title) {
                    title = servicesInfo.title
                }
            }

            return (
                <View style = {[styles.absolute, {height:'100%', width:constant.WINDOW.width, bottom:0, backgroundColor:"#40404070"}]}>
                    <TouchableOpacity style={styles.flex} activeOpacity={1} onPress={this.show}/>
                    <View style={[styles.absolute, {bottom: 0}]}>
                        <AnimatedBottomView timeCount={200} bottomHeight={Display.w1(400)}>
                            <View style={{height:Display.w1(400), width:constant.WINDOW.width, borderTopLeftRadius:12, borderTopRightRadius:12, backgroundColor:"#fff"}}>
                                <View style={[styles.editLine, {paddingHorizontal:Display.w1(16), marginTop:Display.w1(12)}]}>
                                    <TextView style={{fontSize:14, color:'#37424D',fontWeight:'500'}}>增值服务</TextView>
                                    <View style={styles.flex}/>
                                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(20), height:Display.w1(20)}]} onPress={this.show}>
                                        <ActionX width={Display.w1(12)} height={Display.w1(12)} stroke={'#37424D'}/>
                                    </TouchableOpacity>
                                </View>
                                <ImageBackground style={[styles.editLine, {width:Display.w1(313), height:Display.w1(38), marginTop:Display.w1(18), marginLeft:Display.w1(12), paddingHorizontal:Display.w1(12)}]} source={require('../img/valueAddBg.png')}>
                                    <TextView style={{fontSize:14, color:'#37424D'}}>{name}</TextView>
                                </ImageBackground>
                                <View style={{height:1, width:Display.w1(343), marginTop:Display.w1(18), marginLeft:Display.w1(12), backgroundColor:'#EEEEEE'}}/>
                                <View style={{paddingHorizontal:Display.w1(12), marginTop:Display.w1(12), flex:1}}>
                                    <TextView style={{color:'#37424D', fontSize:14, fontWeight:'500'}}>·{title}</TextView>
                                    <TextView style={{color:'#808080', fontSize:12, marginTop:Display.w1(4)}}>{description}</TextView>
                                    <ScrollView>
                                        {servicesList}
                                        <View style={{height:Display.w1(20)}}/>
                                    </ScrollView>
                                </View>
                            </View>
                        </AnimatedBottomView>
                    </View>
                </View>
            );
        }
        return null;
    }
}

export default MerchantServicesDetailView;
