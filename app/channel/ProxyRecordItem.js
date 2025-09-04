/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter} from "react-native";

import press from "../core/press";

import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";

import Toast from "react-native-root-toast";
class ProxyRecordItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
        };
    }

    componentDidMount() {

    }


    static defaultProps = {
        data:null,
        onPress:null,
    };

    props : {
        data:any,
        onPress:PropTypes.func,
    };

    openDetails = () => {
        console.log(this.props.data)
        if (!this.props.data.product) return
        let options = { permissionCode: null }
        if (this.props.data.product.typeCode === 'estate') {
            options.productCode = this.props.data.product.code
        } else {
            options.data = this.props.data.product
        }
        DeviceEventEmitter.emit('NavView', {
            func: 'navigate',
            name: 'GroupGoodsDetail',
            options: options
        })

        // if (this.props.data) {
        //     DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GroupGoodsDetail', options:{data:this.props.data.product, productCode:this.props.data.productCode}});
        // }
    }

    btnCancelApply = () =>{
        util.AlertDialog('提示', '是否取消申请代理此货源', this.productAgentCancel)
    }

    productAgentCancel = () => {
        if (this.props.data && api.d.user) {
            api.productAgentCancelAgent({productAgentCode:this.props.data.code}, this.productAgentCancelSuccess, this.productAgentCancelError);
        }
    }

    productAgentCancelSuccess = (status, resultCode, message, data) => {
        Toast.show('取消申请成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("GroupForAgencyApply");
        DeviceEventEmitter.emit("GroupForAgency");
    }

    productAgentCancelError = (status, resultCode, message, data) => {
        Toast.show('取消申请失败' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    btnApply = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GroupGoodsDetail', options:{data:this.props.data}});
    }

    btnExitAgent = () => {
        util.AlertDialog('提示', '是否退出代理此货源', this.exitAgent)
    }

    activityTypeSelectOnPress = (type, productType) => {
        if (this.props.data) {
            if (productType == 'EntityProduct') {
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ProductActivityNew', options:{activityType:type, productData:this.props.data.product, title:this.props.data.name, description:this.props.data.description}});
            }else if (productType == 'VirtualProduct') {
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ProductActivityNew', options:{activityType:type, productData:this.props.data.product, title:this.props.data.name, description:this.props.data.description}});
            }
        }
    }

    exitAgent = () => {
        if (this.props.data && api.d.user) {
            api.productAgentCancelAgent({productAgentCode: this.props.data.code}, this.exitAgentSuccess, this.exitAgentError);
        }
    }

    exitAgentSuccess = (status, resultCode, message, data) => {
        Toast.show('退出代理成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("GroupForAgencyApply");
        DeviceEventEmitter.emit("GroupForAgency");
    }

    exitAgentError = (status, resultCode, message, data) => {
        Toast.show('退出代理失败' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    render() {
        var data = this.props.data;
        if (!data) {
            return null;
        }
        var productStore = data.product.store;
        var productImg = null;
        try{
            if(data.product.fileJson && data.product.fileJson.length > 0){
                var file = JSON.parse(data.product.fileJson);
                productImg = api.toSource(file.illustration[0]);
            }
        }catch (e) {

        }


        var minPrice = 0;
        var maxPrice = 0;
        for(var i = 0; i < data.product.skus.length; i++) {
            var item = data.product.skus[i];
            if (minPrice == 0) {
                minPrice = item.price;
            }

            if (item.price < minPrice) {
                minPrice = item.price;
            }
            if (item.price > maxPrice) {
                maxPrice = item.price;
            }
        }

        var stringPrice = util.fen2yuan(minPrice, true);
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + util.fen2yuan(maxPrice, true);
        }

        var statusStr = '';
        if (data.status == 0) {
            statusStr = '已取消';
        }else if (data.status == 1) {
            statusStr = '等待品牌厂家通过申请';
        }else if (data.status == 2) {
            statusStr = '品牌厂家通过申请';
        }else if (data.status == 3) {
            statusStr = '品牌厂家驳回申请';
        }

        return (
            <TouchableOpacity style={{width:Display.w1(345), borderRadius:6, backgroundColor:"#ffffff", paddingLeft:Display.w1(15)}} onPress={press.onPress(this.openDetails)} activeOpacity={1}
                              onPress={press.onPress(this.openDetails)}
            >
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(10), paddingRight:Display.w1(15)}]}>
                    <View style={[styles.line, styles.middle, styles.flex]}>
                        <ImageCache resizeMode={"cover"} quality={100} width={Display.w1(20)} height={Display.w1(20)} source={productStore && productStore.bgUrls[0]} borderRadius={Display.w1(10)}></ImageCache>
                        {/* <Image style={{borderRadius:Display.w1(10), width:Display.w1(20), height:Display.w1(20)}} source={api.toSource(productStore.bgUrls[0])} /> */}
                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{width:Display.w1(150), marginLeft:Display.w1(10)}}>{productStore && productStore.name || '数据异常'}</TextView>
                    </View>
                    <Image style={{width:Display.w1(12), height:Display.w1(12)}} source={require('../img/icon/location.png')}/>
                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>南宁市</TextView>
                </View>

                <View style={[styles.line, styles.middle, {marginTop:Display.w1(15)}]} >
                    <View>
                    <ImageCache resizeMode={"cover"} quality={100} width={Display.w1(90)} height={Display.w1(90)} source={productImg} borderRadius={4}></ImageCache>
                        {
                            data.product.status === -1 ?
                                <View style={[styles.absolute, styles.centerView,{width:'100%', height:'100%', top:0, borderRadius:4, backgroundColor:'#90909070'}]}>
                                    <TextView style={{fontSize:16, color:'#ffffff', fontWeight:'600'}}>已结束</TextView>
                                </View>
                                :
                                null
                        }
                    </View>
                    <View style={{marginLeft:Display.w1(10)}}>
                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle16, {width:Display.w1(223)}]}>{data.product.name}</TextView>
                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{fontSize:14, color:'#323232', marginTop:Display.w1(5), width:Display.w1(223)}}>{data.product.description}</TextView>
                        <TextView style={{fontSize:12, color:'#a0a0a0', marginTop:Display.w1(7), width:Display.w1(223), flexWrap:'wrap'}}>渠道价格{stringPrice}</TextView>
                        <TextView style={{fontSize:12, color:'#323232', marginTop:Display.w1(5)}}>{statusStr}</TextView>
                    </View>

                </View>
                <View style={{width:Display.w1(315), height:1, marginTop:Display.w1(15),backgroundColor:"#eeeeee"}}/>
            </TouchableOpacity>
        );
    }
}

export default ProxyRecordItem;
