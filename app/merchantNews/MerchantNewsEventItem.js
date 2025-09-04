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
    Dimensions
} from "react-native";

import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import util from "../core/util";
import api from "../core/api";
import NavView from "../core/NavView";
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
import NewsUtil from "./NewsUtil";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//动态商品item
class MerchantNewsEventItem extends NavView {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        data:null,
        onPress:null,
        bShowBuyButton:false,
        width:Display.w1(343),
    };

    props : {
        data:any,
        onPress:any,
        bShowBuyButton:PropTypes.bool,
        width:PropTypes.number,
    };

    componentDidMount() {
    }

    componentWillUnmount(){

    }

    renderItem = () => {
        if (!this.props.data) {
            return null;
        }

        var data = this.props.data;
        var fileUrls = [];
        try {
            if(data.fileJson){
                fileUrls = JSON.parse(data.fileJson);
            }
        }catch (e) {

        }
        var fileImg = "";
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
        }
        var merchant = data.merchant;

        // var priceDisFen = this.minPrice - this.disscountPrice;
        // var stringPrice = util.fen2yuan(priceDisFen, true);


        //价格区间
        var minPrice = data.minPrice?util.fen2yuan(data.minPrice,true):"0";
        var maxPrice = data.maxPrice?util.fen2yuan(data.maxPrice,true):"0";
        var stringPrice = minPrice;
        // if (minPrice !== maxPrice) {
        //     stringPrice += ' - ' + maxPrice;
        // }
        let itemHeight = NewsUtil.eventItemHeight;

        return (
            <View style={[styles.editLine, {height:itemHeight, width:this.props.width, backgroundColor:'#F6F6F6', paddingHorizontal:Display.w1(12), borderRadius:12}]}>
                <ImageCache width={Display.w1(40)} height={Display.w1(40)} style={{resizeMode:'cover',borderRadius:8}} source={api.toSource(fileImg)}/>
                <View style={[styles.flex, {marginLeft:Display.w1(8)}]}>
                    <TextView style={{fontSize:12, color:'#323232', maxWidth:Display.w1(160)}} ellipsizeMode={"tail"} numberOfLines={1}>{data.title}</TextView>
                    <View style={[styles.line,styles.middle, {marginTop:Display.w1(4)}]}>
                        <TextView style={{fontSize:10, color:"#FF6F00"}}>{'¥ '+ stringPrice}</TextView>
                        <View style={[styles.centerView,{marginLeft:8}]}>
                            <TextView style={{fontSize:10, color:"#a6a6a6"}}>{data.totalNum && data.totalNum > 0 ? '已售：' + data.totalNum : ''}</TextView>
                        </View>
                    </View>
                </View>
                <View style={styles.flex}/>
                {
                    this.props.bShowBuyButton ?
                        <View style={[styles.centerView, {paddingHorizontal:Display.w1(8), paddingVertical:Display.w1(3), backgroundColor:global_mainColor.mainColor, borderRadius:10}]}>
                            <TextView style={{fontSize:10, color:'#fff'}}>立即购买</TextView>
                        </View>
                        :null
                }
            </View>
        );
    }

    render() {
        if (!this.props.data) {
            return null;
        }
        if (this.props.onPress) {
            return (
                <TouchableOpacity activeOpacity={0.9} onPress={press.onPress(this.props.onPress,this.props.data)}>
                    {this.renderItem()}
                </TouchableOpacity>
            );
        }else {
            return this.renderItem();
        }
    }

}

export default MerchantNewsEventItem;