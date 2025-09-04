"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import {FlatList, View, TouchableOpacity, Image, RefreshControl} from 'react-native';

import PropTypes from "prop-types";

import api from "../core/api";
import Display from "../core/Display";
import styles from "../core/styles";
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
import press from "../core/press";
import util from "../core/util";
import MerchantTypePermission from "../core/util/MerchantTypePermission";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";

class MerchantLivesPageItem extends PureComponent<{}> {
    constructor(props) {
        super(props);
    }

    static defaultProps = {
        data:null,
        onPress:null,
        topView:true,
    };

    props : {
        data:any,
        onPress:PropTypes.func,
        topView:PropTypes.bool,
    };


    // shouldComponentUpdate(nextProps): void {
    //     //不在首页不刷新
    //     // console.warn(api.d.scenes.length);
    //     // if(api.d.scenes && api.d.scenes.length>1){
    //     //     return false;
    //     // }
    //     // if(nextProps && nextProps.data && this.props.data && nextProps.data.id && this.props.data.id){
    //     //     if(nextProps.data.id == this.props.data.id){
    //     //         return false;
    //     //     }
    //     // }
    //     return true;
    // }

    render() {
        let item = this.props.data;
        let description = '';
        if (item && item.description && item.description != '未设置'){
            description = item.description;
            if(description){
                description = description.replace(/[\r\n]/g,"");
            }
        }

        var merchantName = '';
        if (item && item.name) {
            merchantName = item.name;
        }

        var merchantHead = null;
        if(item.bgUrls && item.bgUrls.length > 0){
            merchantHead = api.toSource(util.getMerchantInfoHeadimg(item));
        }
        var bg = "";
        if (item.bgUrl) {
            bg = api.toSource(item.bgUrl);
        }else if (item.bgUrls && item.bgUrls.length > 0) {
            bg = api.toSource(item.bgUrls[0]);
        }

        let count = item.affiliations_count;
        let countStr = '' + item.affiliations_count;
        if (count) {
            if (count >= 1000) {
                count = count / 1000
                countStr = '' + count.toFixed(1) + 'k';
            }
        }

        let isLive = true;
        if (item.recordingUrl) {
            isLive = false;
        }

        let isUltimatePermission = item && MerchantTypePermission.merchantHavePermission(item.merchantType, 'ultimate') && item.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA;

        return(
            <TouchableOpacity onPress={press.onLogin(this.props.onPress,item)} activeOpacity={0.9} style={{borderRadius:12, width:Display.w1(168), height:Display.w1(224), overflow:'hidden'}}>
                <ImageCache resizeMode={"cover"} width={Display.w1(168)} height={Display.w1(224)} source ={bg} borderRadius={12}></ImageCache>
                <View style={[styles.absolute, styles.editLine, {top:Display.w1(12), paddingHorizontal:Display.w1(8)}]}>
                    <View style={[styles.editLine, {height:Display.w1(16)}]}>
                        <View style={[styles.absolute, {backgroundColor:'#333333', borderRadius:8, width:'100%', height:Display.w1(16), opacity:0.8}]}>
                        </View>
                        {
                            isLive && this.props.topView ?
                                <Image style={{width:Display.w1(50), height:Display.w1(16)}} source={require('../img/mainhome/living.gif')}/>
                                :null
                        }
                        <Image style={{width:Display.w1(8), height:Display.w1(8), marginLeft:Display.w1(4), marginRight:Display.w1(2)}} source={require('../img/mainhome/icon_hot.png')}/>
                        <TextView style={{fontSize:10, color:"#F6F6F6", marginRight:Display.w1(4)}}>{countStr}</TextView>
                    </View>
                    <View style={styles.flex}/>
                    {
                        item.isPrivate && item.isPrivate == 1 ?
                            <Image source={require("../img/huanxinIM/Live_yinsi.png")} style ={{ width:Display.w1(40),height:Display.w1(16)}}/>
                            : null
                    }
                </View>
                <View style={[styles.absolute, {bottom:0, width:'100%'}]}>
                    <Image style={{position: 'absolute', width:Display.w1(168), height:Display.w1(72)}} source={require('../img/mainhome/shadow.png')}/>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:12, color:'#fff', marginLeft:Display.w1(8)}}>{description}</TextView>
                    <View style={[styles.editLine, {marginVertical:Display.w1(8), paddingHorizontal:Display.w1(8)}]}>
                        <ImageCache resizeMode={"cover"} width={Display.w1(20)} height={Display.w1(20)} source ={merchantHead} borderRadius={20} borderWidth={1} borderColor={'#fff'}></ImageCache>
                        <TextView style={{fontSize:11, color:"#fff", width:Display.w1(112), marginLeft:Display.w1(4)}} numberOfLines={1}>{merchantName}</TextView>
                    </View>
                    {
                        isUltimatePermission && this.props.topView ?
                            <Image style={[styles.absolute, {right:Display.w1(4), bottom:Display.w1(38), width:Display.w1(30), height:Display.w1(60)}]} source={require('../img/mainhome/ultimate_living.gif')}/>
                            :null
                    }
                </View>
            </TouchableOpacity>
        )
    }
}

export default MerchantLivesPageItem;
