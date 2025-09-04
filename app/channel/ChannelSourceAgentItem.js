"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';
import {View, ListView, Image,TouchableOpacity, DeviceEventEmitter} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import util from "../core/util";
import api from "../core/api";
import press from "../core/press";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display
    from "../core/Display";
import GroupGoodsDetail from "../group/GroupGoodsDetail";

class ChannelSourceAgentItem extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            bShowMore:false,
        };
    }

    static defaultProps = {
        data:null,
        onPressCancel:null,
    };

    props : {
        data:any,
        onPressCancel:PropTypes.func,
    };

    openProduct = () => {
        if (this.props.data && this.props.data.product) {
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GroupGoodsDetail', options:{data:this.props.data.product}});
        }
    }

    btnDel = () => {
        util.AlertDialog('提示', '确定要删除该仓储？', ()=>{
            if (this.props.onPressDel && this.props.data) {
                this.setState({bShowMore:false});
                this.props.onPressDel(this.props.data.code);
            }
        })
    }

    canCel =()=>{
        var params = {};
        if(this.props.data && this.props.data.storeCode){
            params.productAgentCode =this.props.data.storeCode;
            params.status = 3;
            //api.productAgentSetStatus()
        }
    }

    cancelGroup = () => {
       if(this.props.onPressCancel){
           this.props.onPressCancel(this.props.data);
       }
    }

    render() {
        var data = this.props.data;
        if (!data) {
            return null;
        }
        var stockTotalNum = 0;
        var minPrice = 0;
        var maxPrice = 0;
        var minSuggestedPrice = 0;
        var maxSuggestedPrice = 0;
        if (data.product && data.product.skus && data.product.skus.length > 0) {
            minPrice = data.product.skus[0].price;
            maxPrice = data.product.skus[0].price;
            minSuggestedPrice = data.product.skus[0].suggestedPrice;
            maxSuggestedPrice = data.product.skus[0].suggestedPrice;
            for (var i = 0; i < data.product.skus.length; i++) {
                stockTotalNum += data.product.skus[i].stock;
                if (data.product.skus[i].price < minPrice) {
                    minPrice = data.product.skus[i].price;
                }
                if (data.product.skus[i].price > maxPrice) {
                    maxPrice = data.product.skus[i].price;
                }
                if (data.product.skus[i].suggestedPrice < minSuggestedPrice) {
                    minSuggestedPrice = data.product.skus[i].suggestedPrice;
                }
                if (data.product.skus[i].suggestedPrice > maxSuggestedPrice) {
                    maxSuggestedPrice = data.product.skus[i].suggestedPrice;
                }
            }
        }else {
            stockTotalNum = data.stock;
            minPrice = data.price;
            maxPrice = data.price;
        }

        var stringPrice = util.fen2yuan(minPrice, true);
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + util.fen2yuan(maxPrice, true);
        }
        var total = 0;
        if(data.product && data.product.total){
            total = data.product.total;
        }
        var imageArr = [];

        if(data.product){
            var fileArr = [];
            try{
                if(data.product.fileJson && data.product.fileJson.length > 0){
                    fileArr = JSON.parse(data.product.fileJson).illustration;
                }
            }catch (e) {

            }

            for (var i = 0; i < fileArr.length; i++) {
                if (util.isImage(fileArr[i])) {
                    imageArr.push(fileArr[i]);
                }else if (util.isVideo(fileArr[i])) {
                    imageArr.push(fileArr[i]);
                }
            }
        }

        var title = "";
        if(data.product && data.product.name){
            title = data.product.name;
        }
        var imageArrView = [];

        var statusStr = "";
        if (data.product && data.product.status === -1) {
            statusStr = "已结束";
        }else if (data.product && data.product.status === 2) {
            statusStr = "已下架"
        }

        var fileArrLength = fileArr.length <= 3 ? fileArr.length : 3;
        for (var i = 0; i < fileArrLength; i++) {
            var marginL =  i > 0 ? Display.w1(12) : 0;
            if (imageArr[i]) {
                var isVideo = false;
                if (util.isVideo(imageArr[i])) {
                    isVideo = true;
                }
                imageArrView.push(<View key={i} style={{marginLeft:marginL, width:Display.w1(100), height:Display.w1(90)}} >
                    {
                        isVideo ?
                            <View>
                                <ImageCache width={Display.w1(100)} height={Display.w1(90)} thumbnailRatio={2} source={util.videoShotImg(imageArr[i])} onErrorDefault={true} borderRadius={4}/>
                                <View style={[styles.center,styles.middle,styles.absolute,{width:Display.w1(100), height:Display.w1(90)}]}>
                                    <Image style={{width:Display.w1(30),height:Display.w1(30)}} source={require("../img/merchant/videoDefault.png")}></Image>
                                </View>
                            </View>
                            :
                            <ImageCache width={Display.w1(100)} height={Display.w1(90)} thumbnailRatio={2} source={api.toSource(util.resizeImg(imageArr[i]))} borderRadius={4}/>
                    }
                    {
                        statusStr.length > 0 ?
                            <View style={[styles.absolute, styles.centerView,{width:'100%', height:'100%', top:0, borderRadius:4, backgroundColor:'#90909070'}]}>
                                <TextView style={{fontSize:16, color:'#ffffff', fontWeight:'600'}}>{statusStr}</TextView>
                            </View>
                            :
                            null
                    }
                </View>);
            }

        }

        var merchantImg = "";
        var merchantName = "";
        var locationCity =""
        if(data && data.agent){
            var m = data.agent;
            if(m.bgUrls && m.bgUrls.length>0){
                merchantImg = api.toSource(m.bgUrls[0]);
            }
            if(m.name){
                merchantName = m.name;
            }
        }


        return(
            <View style={[{width:Display.w1(345), backgroundColor:'#ffffff', padding:Display.w1(10), marginTop:Display.w1(15),marginLeft:Display.w1(15),borderRadius:6}]}>
                <View style={[styles.line,styles.middle]}>
                    <View style={[styles.line,styles.middle,{flex:1}]}>
                        <ImageCache borderRadius={12} source={merchantImg} width={Display.w1(18)} height={Display.w1(18)}/>
                        <TextView style={{marginLeft:Display.w1(10),fontSize:12, color:global_mainColor.mainColor}}>{merchantName}</TextView>
                    </View>
                    <Image></Image>
                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>{locationCity}</TextView>
                </View>

                <View style={[styles.line, {marginTop:Display.w1(10)}]}>
                    {
                        imageArrView
                    }
                </View>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(10)}]}>
                    <View style={[styles.line,styles.middle,{flex:1}]}>
                        <TextView style={{fontSize:18, color:'#ea333f'}}>{'¥ '+ stringPrice}</TextView>
                        <TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(10)}}>代理售价</TextView>
                    </View>
                    <TextView style={{fontSize:12, color:'#a0a0a0',marginTop:Display.w1(10)}}>参与人数：{total}</TextView>
                </View>
                <TextView style={{fontSize:14, color:'#323232',marginTop:Display.w1(10), width:Display.w1(322)}} ellipsizeMode={"tail"} numberOfLines={1}>{title}</TextView>
                <View style={{width:Display.w1(325), height:1, backgroundColor:'#eee', marginTop:Display.w1(10)}}/>
                <View style={{marginTop:Display.w1(15), marginBottom:Display.w1(15)}}>
                    <View style={[styles.line, styles.middle, styles.right]}>
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(86),height:Display.w1(30),borderRadius:4,borderWidth:1,borderColor:global_mainColor.mainColor,marginRight:Display.w1(20)}]} onPress={press.onPress(this.openProduct)}>
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>查看详情</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:4,borderWidth:1,borderColor:'#a0a0a0',marginRight:Display.w1(20)}]} onPress={press.onPress(this.cancelGroup)}>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>取消资格</TextView>
                        </TouchableOpacity>
                    </View>
                </View>

            </View>
        );
    }

}

export default ChannelSourceAgentItem;
