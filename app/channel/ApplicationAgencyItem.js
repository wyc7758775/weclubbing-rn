"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';
import {
    View,
    TouchableOpacity,
    Image,
    DeviceEventEmitter
} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import api from "../core/api";
import util from "../core/util";
import press from "../core/press";

import MediaView from "../component/MediaView";
import TextView from "../component/TextView";
import Display from "../core/Display";
import MerchantApplicationAgencyMgr from "./MerchantApplicationAgencyMgr";

class ApplicationAgencyItem extends NavView {

    constructor(props) {
        super(props);

        this.state = {
        };
    }

    static defaultProps = {
        data:null,
        onPressAcceptAll:null,
        onPressRefuseAll:null,
    };

    props : {
        data:any,
        onPressAcceptAll:PropTypes.func,
        onPressRefuseAll:PropTypes.func,
    };

    btnAgreeAll = () => {
        if (this.props.onPressAcceptAll && this.props.data) {
            this.props.onPressAcceptAll(this.props.data.agentCode);
        }
    }

    btnRefuseAll= () => {
        if (this.props.onPressRefuseAll && this.props.data) {
            this.props.onPressRefuseAll(this.props.data.agentCode);
        }
    }

    openMerchant = () => {
        if(this.props.data && this.props.data.agent){
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: 'GuideRealEstate',
                options: {userId:api.d.user.id, code:this.props.data.agentCode, tagCode:this.props.data.agent.tagCode}
            });
            //util.touchRouterWechat(this.props.data.agentCode,'home',  {userId:api.d.user.id, code:this.props.data.agentCode, tagCode:this.props.data.agent.tagCode});

        }
    }

    openDetail = () => {
        if(this.props.data && this.props.data.agent){
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: 'MerchantApplicationAgencyMgr',
                options: {agentCode:this.props.data.agentCode}
            });
        }
    }

    render() {
        let data = this.props.data;
        if (!data) {
            return null;
        }

        let imageArr = [];
        var fileArr = [];
        try{
            if(data.product && data.product.fileJson && data.product.fileJson.length > 0){
                fileArr = JSON.parse(data.product.fileJson).illustration
            }
        }catch (e) {

        }

        var length = fileArr.length > 5 ? 5 : fileArr.length;

        for (var i = 0; i < length; i++) {
            var url = fileArr[i];
            imageArr.push(<View key={i}>
                    <MediaView width={Display.w1(60)} height={Display.w1(60)} source={{uri:url}} data={i} index={i} list={fileArr}/>
                </View>
            );
        }

        var agentStoreStatusStr = "";
        if (data.agent.status == 3) {
            agentStoreStatusStr = "入驻已过期";
        }

        //onPress={press.onPress(this.selectVideo, {url:item.url, titleStr:item.title})}
        return(
            <TouchableOpacity style={[{width:Display.w1(345), backgroundColor:'#ffffff', marginTop:Display.w1(15),marginLeft:Display.w1(15),borderRadius:6, paddingLeft:Display.w1(10), paddingRight:Display.w1(10)}]}
                activeOpacity={1} onPress={press.onPress(this.openMerchant)}
            >
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(15)}]}>
                    <View style={[styles.line, styles.middle, {width:Display.w1(240), borderWidth:0}]}>
                        <TextView style={{fontSize:16, color:'#323232', fontWeight:'500'}} ellipsizeMode={"tail"} numberOfLines={1}>{data.agent.name}</TextView>
                        {
                            agentStoreStatusStr.length > 0 ?
                                <TextView style={{fontSize:16, color:'#f60b15', marginLeft:Display.w1(5)}}>({agentStoreStatusStr})</TextView>
                                :null
                        }
                    </View>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:14, color:'#a0a0a0'}}>{data.agent.tagName}</TextView>
                </View>
                {/*<TextView style={{color:'#a0a0a0', fontSize:14, marginTop:Display.w1(10), width:Display.w1(310)}} ellipsizeMode={"tail"} numberOfLines={1}>{data.agent.addr}</TextView>*/}
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(10)}]}>
                    <TextView style={{fontSize:12, color:'#323232'}}>热度 {data.agent.hot}</TextView>
                    <View style={{width:1, height:Display.w1(16), backgroundColor:'#eeeeee', marginLeft:Display.w1(10)}}/>
                    <TextView style={{fontSize:12, color:'#323232', marginLeft:Display.w1(10)}}>本地排名 {data.agent.tagRankLocal}</TextView>
                    <View style={{width:1, height:Display.w1(16), backgroundColor:'#eeeeee', marginLeft:Display.w1(10)}}/>
                    <TextView style={{fontSize:12, color:'#323232', marginLeft:Display.w1(10)}}>行业排名 {data.agent.tagRankCountry}</TextView>
                </View>
                <TextView style={{color:global_mainColor.mainColor, fontSize:14, marginTop:Display.w1(10)}} ellipsizeMode={"tail"} numberOfLines={1}>{data.waittingNum}个货源申请代理</TextView>
                <View style={[styles.line, {marginTop:Display.w1(10)}]}>
                     {
                        imageArr
                     }
                </View>
                <View style={{marginTop:Display.w1(10), height:1, backgroundColor:"#eeeeee"}}/>
                <View style={[styles.line, styles.middle, styles.right, {marginTop:Display.w1(15), marginBottom:Display.w1(15)}]}>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80), height:Display.w1(30), borderRadius:4, backgroundColor:global_mainColor.mainColor, marginRight:Display.w1(20)}]}
                                   onPress={press.onPress(this.btnAgreeAll)}
                    >
                       <TextView style={{fontSize:12, color:'#fff'}}>全部接受</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80), height:Display.w1(30), borderRadius:4, borderWidth:1, borderColor:global_mainColor.mainColor, marginRight:Display.w1(20)}]}
                                      onPress={press.onPress(this.openDetail)}
                    >
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>查看详情</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80), height:Display.w1(30), borderRadius:4, borderWidth:1, borderColor:'#a0a0a0'}]}
                                   onPress={press.onPress(this.btnRefuseAll)}
                    >
                       <TextView style={{fontSize:12, color:'#a0a0a0'}}>全部拒绝</TextView>
                    </TouchableOpacity>
                 </View>
            </TouchableOpacity>
        );
    }

}

export default ApplicationAgencyItem;
