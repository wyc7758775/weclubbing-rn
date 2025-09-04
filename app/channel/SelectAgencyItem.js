"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    ListView,
    TouchableOpacity,
    Image,
    DeviceEventEmitter,
    Platform,
    AlertIOS,
    Alert
} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import api from "../core/api";
import TextView from "../component/TextView";
import Display from "../core/Display";
import PropTypes
    from "prop-types";
import Toast
    from "react-native-root-toast";
import LinearGradient
    from "react-native-linear-gradient";

class SelectAgencyItem extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            selected:false,
        };
    }

    componentWillReceiveProps(nextProps) {
        // let selected = nextProps.allSelected;
        // this.setState({ selected: selected });
    }

    static defaultProps = {
        data:null,
        type:0,
        onPress:null,
        areArr:[],
        slected:false,
        state:null,
    };

    props : {
        data:any,
        areArr:any,
        type:any,
        slected:PropTypes.bool,
        onPress:PropTypes.func,
        state:any,
    };

    _chatNameClick=()=> {
        if (this.props.onPress) {
            this.props.onPress();
        }
    }

    _prompt =()=> {
        Toast.show('群内已有该成员，无法选择', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    HuanXinImUserInfoSuccess  = (status, resultCode, message, data) => {
        if (data) {
            this.openView('IMSingleChatPage', {data:data});
        }
    }

    HuanXinImUserInfoError  = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }


    del = () => {
        if (this.props.data && api.d.user) {
            api.productAgentCancelAll({agentCode: api.d.user.merchantCode, storeCode:this.props.data.storeCode}, this.productAgentCancelAllSuccess, this.productAgentCancelAllError);
        }
    }

    productAgentCancelAllSuccess = (status, resultCode, message, data) => {
        Toast.show('取消代理成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("GroupForAgencyApply");
        DeviceEventEmitter.emit("GroupForAgency");
    }

    productAgentCancelAllError = (status, resultCode, message, data) => {
        Toast.show('取消代理失败' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }


    render() {

        if (this.props.data == '' || this.props.data == undefined || this.props.data == null){
            return null;
        }

        let typedata = this.props.data;
        let  data = this.props.state === 'Agent' && typedata.store != null ? typedata.store : typedata.agent;
        let companyName = '';
        if (data.name != null && data.name != undefined){
            companyName = data.name;
        }
        let tagName = '';
        if (data.tagName != null && data.tagName != undefined){
            tagName = data.tagName;
        }
        let addr = '';
        if (data.addr != null && data.addr != undefined){
            addr = data.addr;
        }

        // let inside = false;
        // if (this.props.areArr.length > 0) {
        //     for(let i = 0;i < this.props.areArr.length; i++){
        //         let uidata = this.props.areArr[i];
        //         if (data.userId == uidata) {
        //             inside = true;
        //         }
        //     }
        // }

        return(
            <TouchableOpacity onPress={()=> {typedata.isSelected ?this._chatNameClick(data):this._prompt()}}>
                <View style={[{width:Display.w1(347),backgroundColor:'#ffffff',marginTop:16,marginLeft:Display.w1(16),borderRadius:6}]}>
                    <View style={[styles.line,styles.margin10,styles.middle]}>
                        {
                            typedata.isSelected ?
                                <View>
                                    {
                                        this.props.slected ?
                                            <Image source={require('../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                                            :
                                            <Image source={require('../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                                    }
                                </View>
                                :
                                <View>
                                    <Image source={require('../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:'#bbbbbb'}]}/>
                                </View>
                        }
                        <View style={{marginLeft:Display.w1(10)}}>
                            <View style={[styles.line,styles.middle,{marginTop:Display.w1(10),marginRight:Display.w1(20)}]}>
                                <TextView numberOfLines={1} style={[styles.fontTitle16,{color:'#323232'}]}>{companyName}</TextView>
                                {/*<Image style={{width:Display.w1(18), height:Display.w1(18),marginLeft:10, resizeMode:'stretch'}} source={require('../img/icon/rectangle.png')}/>*/}
                                {/*<View style={styles.flex}></View>*/}
                            </View>
                            <LinearGradient colors={["#2E6DFF", "#5ABDFF"]}
                                            start={{ x: 0, y: 0.5 }}
                                            end={{ x: 0.5, y: 1 }}
                                            style={[styles.centerView, styles.line, {
                                                height: Display.w1(16),
                                                width: Display.w1(56),
                                                borderRadius: Display.w1(8),
                                                marginTop: Display.w1(4),
                                            }]}>
                                <TextView style={[{fontSize:11,color:'#ffffff'}]}>{tagName}</TextView>
                            </LinearGradient>
                            <TextView numberOfLines={1} style={[{fontSize:12,color:'#858C96',marginTop:4,marginRight:Display.w1(15)}] }>{addr}</TextView>
                            <View style={[styles.line,styles.marginTop6]}>
                                <TextView style={[{fontSize:12,color:'#858C96'}]}>热度 {data.hot ? data.hot : ''}</TextView>
                                <TextView style={[{fontSize:12,color:'#858C96',marginLeft:10}]}>本地排名 {data.hotRankLocal ? data.hotRankLocal : ''}</TextView>
                                <TextView style={[{fontSize:12,color:'#858C96',marginLeft:10}]}>行业排名 {data.tagRankLocal ? data.tagRankLocal : ''}</TextView>
                                {
                                    this.props.state === 'Agent' ? <TextView style={[{fontSize:12,color:'#858C96',marginLeft:10}]}>订单量 {typedata.orderNum}</TextView> : null
                                }
                            </View>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

}

export default SelectAgencyItem;
