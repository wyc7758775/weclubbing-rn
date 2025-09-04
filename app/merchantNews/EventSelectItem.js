"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';

import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    ListView,
    DeviceEventEmitter,
    Dimensions,
    Platform
} from "react-native";

import LinearGradient from "react-native-linear-gradient";

import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import util from "../core/util";
import api from "../core/api";
import NavView from "../core/NavView";
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//动态商品item
class EventSelectItem extends NavView {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        data:null,
        bSelect:false,
        onPress:null,
    };

    props : {
        data:any,
        bSelect:PropTypes.bool,
        onPress:any,
    };

    componentDidMount() {
    }

    componentWillUnmount(){

    }

    getTypeView = () => {
        if (!this.props.data) {
            return null;
        }

        let typeView = null;
        let data = this.props.data;
        var typeCode = data.product ? data.product.typeCode : null;

        //货源类型view
        var productTypeView = null;
        var logisticsView = <View style={[styles.editLine, { borderColor: "#ff6f00", borderWidth:1, borderRadius: 4}]}>
            <View style={[styles.centerView, {backgroundColor: "#ff6f00", paddingRight:2, paddingLeft:2}]}>
                <TextView style={{fontSize:10, color: "#ffffff"}}>邮</TextView>
            </View>
            <TextView style={{fontSize:10, color: "#ff6f00", marginRight:2, marginLeft:2}}>物流商品</TextView>
        </View>;

        var serviceView = <View style={[styles.editLine, { borderColor: global_mainColor.mainColor, borderWidth:1, borderRadius: 4}]}>
            <View style={[styles.centerView, {backgroundColor: global_mainColor.mainColor, paddingRight:2, paddingLeft:2}]}>
                <TextView style={{fontSize:10, color: "#ffffff"}}>自</TextView>
            </View>
            <TextView style={{fontSize:10, color: global_mainColor.mainColor, marginRight:2, marginLeft:2}}>到店商品</TextView>
        </View>;

        if (typeCode == 'virtual') {
            productTypeView = <View style={[styles.editLine, { borderColor: "#FFB74D", borderWidth:1, borderRadius: 4}]}>
                <View style={[styles.centerView, {backgroundColor: "#FFB74D", paddingRight:2, paddingLeft:2}]}>
                    <TextView style={{fontSize:10, color: "#ffffff"}}>虚</TextView>
                </View>
                <TextView style={{fontSize:10, color: "#FFB74D", marginRight:2, marginLeft:2}}>虚拟商品</TextView>
            </View>;

        }else if (typeCode == 'deposit') {
            productTypeView = <View style={[styles.editLine, { borderColor: "#FFB74D", borderWidth:1, borderRadius: 4}]}>
                <View style={[styles.centerView, {backgroundColor: "#FFB74D", paddingRight:2, paddingLeft:2}]}>
                    <TextView style={{fontSize:10, color: "#ffffff"}}>订</TextView>
                </View>
                <TextView style={{fontSize:10, color: "#FFB74D", marginRight:2, marginLeft:2}}>定金商品</TextView>
            </View>;
        }else if (typeCode == 'logistics') {
            productTypeView = logisticsView;
            if (data.addressType && data.addressType == 'merchant') {
                productTypeView = serviceView;
            }
        }else if (typeCode == 'service') {
            productTypeView = serviceView;
        }


        return <View style={[styles.editLine]}>
            {productTypeView}
            {
                api.d.event_hidden == 1 && Platform.OS === "ios" ? null :
                    <View style={[styles.centerView, {minWidth:Display.w1(40), marginLeft:Display.w1(16), borderWidth: 1, borderColor: "#ff6f00", borderRadius:4, paddingLeft:2, paddingRight:2}]}>
                        <TextView style={{fontSize:10, color:"#ff6f00"}}>{data && data.typeCodeName ? data.typeCodeName:""}</TextView>
                    </View>
            }
        </View>;
    }

    render() {
        if (!this.props.data) {
            return null;
        }

        let data = this.props.data;
        let fileUrls = data.fileJson ? JSON.parse(data.fileJson) : null;
        let fileImg = "";
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
        }

        //价格区间
        let minPrice = data.minPrice?util.fen2yuan(data.minPrice,true):"0";
        let maxPrice = data.maxPrice?util.fen2yuan(data.maxPrice,true):"0";
        let stringPrice = minPrice;
        // if (minPrice !== maxPrice) {
        //     stringPrice += ' - ' + maxPrice;
        // }

        let typeView = this.getTypeView();

        //已售
        var total = null;
        if (data.total !== undefined) {
            total = data.total;
        }

        return (
            <TouchableOpacity style={{width:Display.w1(168), backgroundColor:'#fff', borderRadius:12}} activeOpacity={0.9} onPress={press.onPress(this.props.onPress, this.props.data)}>
                {
                    fileImg ?
                        <ImageCache width={Display.w1(168)} height={Display.w1(168)} onErrorDefault={true}
                                    source={fileImg} borderRadius={12}/>
                        :
                        <View style={{
                            width: Display.w1(168),
                            height: Display.w1(168),
                            borderTopLeftRadius: 12,
                            borderTopRightRadius: 12,
                            backgroundColor: '#eee'
                        }}/>
                }
                <View style={{borderBottomLeftRadius: 12, borderBottomRightRadius: 12, paddingLeft: Display.w1(8)}}>
                    <TextView style={{width: Display.w1(154), marginTop: Display.w1(4), fontSize: 14, color: '#37424D'}} ellipsizeMode={"tail"} numberOfLines={2}>{data.title}</TextView>
                    <TextView style={{fontSize: 14, color: '#FF6F00', height: Display.w1(28)}}>¥{stringPrice}</TextView>
                    {
                        typeView
                    }
                    {
                        total !== null && total !== undefined ?
                            <View style={[styles.line, styles.middle, {marginTop: Display.w1(5)}]}>
                                <Image
                                    style={{width: Display.w1(12), height: Display.w1(12), marginRight: Display.w1(5)}}
                                    source={require('../img/icon/attendNum.png')}/>
                                <TextView style={{fontSize: 10, color: '#a0a0a0'}}>{total}</TextView>
                            </View>
                            :
                            null
                    }
                </View>
                <View style={{height: Display.w1(12)}}/>
                {
                    this.props.bSelect ?
                        <View style={[styles.centerView, styles.absolute, {width:'100%', height:'100%', backgroundColor:'#00000080', borderRadius: 12}]}>
                            <Image style={{width:Display.w1(33), height:Display.w1(33), tintColor:'#fff'}} source={require('../img/merchant/news/select.png')}/>
                            <TextView style={{fontSize:14, color:'#FFFFFF', marginTop:Display.w1(12)}}>已选择</TextView>
                        </View>
                        :null
                }
            </TouchableOpacity>
        );
    }

}

export default EventSelectItem;