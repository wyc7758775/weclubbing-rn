import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Dimensions, Image, TouchableOpacity, DeviceEventEmitter, View, ImageBackground} from "react-native";

import Toast from "react-native-root-toast";
import LinearGradient from "react-native-linear-gradient";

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

class OptionalServicesView extends NavView{

    constructor(props) {
        super(props);

        let map = {};
        let bShow = false;
        let optionalServices = [];
        if (this.props.feeInfoData) {
            if (this.props.feeInfoData.services) {
                for (let i = 0; i < this.props.feeInfoData.services.length; i++) {
                    let item = this.props.feeInfoData.services[i];
                    //有赠送的服务
                    if (item.optional && item.optional.size && item.optional.list) {
                        optionalServices.push(item);
                    }
                }
                if (optionalServices.length) {
                    bShow = true;
                }
            }

            for (let i = 0; i < optionalServices.length; i++) {
                let optional = optionalServices[i].optional;
                let list = optional.list;
                for (let j = 0; j < list.length; j++) {
                    let code = list[j].code;
                    let isSelect = false;
                    if (this.props.defSelectList) {
                        for (let defIndex = 0; defIndex < this.props.defSelectList.length; defIndex++) {
                            if (code == this.props.defSelectList[defIndex].code) {
                                isSelect = true;
                                break;
                            }
                        }
                    }
                    map[code] = {isSelect:isSelect};
                }
            }
        }

        this.state = {
            bShow:bShow,
            feeInfoData:this.props.feeInfoData,
            selectServicesCodeMap:map,
            optionalServices:optionalServices, //[optional_1, optional_2]
        }
    }

    static defaultProps = {
        defSelectList:[],        //[service_1, service_2]
        selectFunc:null,
        feeInfoData:null,
    };

    props : {
        defSelectList:PropTypes.array,
        selectFunc:PropTypes.func,
        feeInfoData:PropTypes.object,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    reset = (feeInfoData) => {
        let map = {};
        let bShow = false;
        let optionalServices = [];
        if (feeInfoData) {
            if (feeInfoData.services) {
                for (let i = 0; i < feeInfoData.services.length; i++) {
                    let item = feeInfoData.services[i];
                    //有赠送的服务
                    if (item.optional && item.optional.size && item.optional.list) {
                        optionalServices.push(item);
                    }
                }
                if (optionalServices.length) {
                    bShow = true;
                }
            }

            for (let i = 0; i < optionalServices.length; i++) {
                let optional = optionalServices[i].optional;
                let list = optional.list;
                for (let j = 0; j < list.length; j++) {
                    let code = list[j].code;
                    let isSelect = false;
                    if (this.props.defSelectList) {
                        for (let defIndex = 0; defIndex < this.props.defSelectList.length; defIndex++) {
                            if (code == this.props.defSelectList[defIndex].code) {
                                isSelect = true;
                                break;
                            }
                        }
                    }
                    map[code] = {isSelect:isSelect};
                }
            }
        }
        this.setState({
            bShow:bShow,
            feeInfoData:feeInfoData,
            selectServicesCodeMap:map,
            optionalServices:optionalServices
        })
    }

    btnSure = () => {
        let list = [];
        if (this.state.feeInfoData && this.state.feeInfoData.services) {
            for (let i = 0; i < this.state.feeInfoData.services.length; i++) {
                let item = this.state.feeInfoData.services[i];
                let code = item.code;
                if (this.state.selectServicesCodeMap[code] && this.state.selectServicesCodeMap[code].isSelect) {
                    list.push(item);
                }
            }
        }
        this.props.selectFunc && this.props.selectFunc(list);
        this.show();
    }

    show = () => {
        this.setState({bShow:!this.state.bShow});
    }

    selectService = (selectCode) => {
        let selectData = this.state.selectServicesCodeMap[selectCode];
        //多选
        if (selectData) {
            let parent = selectData.parent;
            selectData.isSelect = !selectData.isSelect;
            if (selectData.isSelect) {
                //打勾的是子项，判断是否勾完同级子项，勾完则父项打勾
                if (parent) {
                    let isAll = true;
                    for (let code in this.state.selectServicesCodeMap) {
                        if (this.state.selectServicesCodeMap[code].parent == parent) {
                            if (!this.state.selectServicesCodeMap[code].isSelect) {
                                isAll = false;
                                break;
                            }
                        }
                    }
                    if (isAll && this.state.selectServicesCodeMap[parent]) {
                        this.state.selectServicesCodeMap[parent].isSelect = true;
                    }
                }else {
                    //打勾的是父项，子项全部打勾
                    for (let code in this.state.selectServicesCodeMap) {
                        if (this.state.selectServicesCodeMap[code].parent == selectCode) {
                            this.state.selectServicesCodeMap[code].isSelect = true;
                        }
                    }
                }
            }else {
                // 取消勾选子项
                if (parent) {
                    if (this.state.selectServicesCodeMap[parent].isSelect) {
                        this.state.selectServicesCodeMap[parent].isSelect = false;
                    }
                }
            }
        }
        this.setState({selectServicesCodeMap: this.state.selectServicesCodeMap});
    }

    render() {
        if (!this.state.bShow) {
            return null;
        }
        let optionalListView = [];
        let roleName = this.state.feeInfoData && this.state.feeInfoData.payDetail && this.state.feeInfoData.payDetail.roleName ? this.state.feeInfoData.payDetail.roleName : '';
        for (let i = 0; i < this.state.optionalServices.length; i++) {
            let optional = this.state.optionalServices[i].optional;
            let list = optional.list;
            let size = optional.size;
            let description = optional.description;
            let itemView = [];
            for (let j = 0; j < list.length; j++) {
                let code = list[j].code;
                let select = this.state.selectServicesCodeMap[code].isSelect;
                itemView.push(
                    <TouchableOpacity style={[styles.editLine, {height:Display.w1(40)}]} onPress={()=>{this.selectService(code)}} key={''+j}>
                        {
                            select ?
                                <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('../img/icon_checkbox.png')}/>
                                :
                                <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('../img/icon_checkbox_e.png')}/>
                        }
                        <TextView style={{fontSize:12, color:'#37424D', marginLeft:Display.w1(12)}}>{list[j].name}</TextView>
                    </TouchableOpacity>
                )
            }
            optionalListView.push(
                <View style={[styles.middle]} key={''+i}>
                    <TextView style={{fontSize:16, color:'#1E222E', marginTop:Display.w1(16), maxWidth:Display.w1(270)}}>{roleName}</TextView>
                    <TextView style={{fontSize:16, color:'#1E222E', marginTop:2, maxWidth:Display.w1(270)}}>{description}</TextView>
                    <TextView style={{fontSize:14, color:'#7D7F85', marginTop:2}}>立即勾选【{list.length + '选' + size}】</TextView>
                    <View style={{maxWidth:Display.w1(250), marginTop:Display.w1(20)}}>
                        {itemView}
                    </View>
                </View>
            );
        }

        return (
            <TouchableOpacity style={[styles.absolute, styles.centerView, {width:'100%', height:'100%', backgroundColor:'#000000A6'}]} activeOpacity={1} onPress={this.show}>
                <TouchableOpacity style={{width:Display.w1(307), height:Display.w1(447), backgroundColor:'#fff', borderRadius:12}} activeOpacity={1}>
                    <ScrollView>
                        {optionalListView}
                    </ScrollView>
                    <View style={[styles.centerView, {width:'100%', height:Display.w1(80)}]}>
                        <TouchableOpacity onPress={press.onPress(this.btnSure)}>
                            <LinearGradient style={[styles.centerView, {borderRadius:Display.w1(22), width:Display.w1(266), height:Display.w1(44)}]} colors={['#F8C296', '#F0A06A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                                <TextView style={{fontSize:16, color:'#321503', fontWeight:'500'}}>确定</TextView>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        );
    }
}

export default OptionalServicesView;
