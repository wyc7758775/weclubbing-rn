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
import GroupGoodsDetail from "./GroupGoodsDetail";
import Toast from "react-native-root-toast";
//import AnalyticsUtil from "../AnalyticsUtil";

class GroupApplicationForAgencyItem extends Component<{}> {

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
        permissionCode:null,
        permissionData:null,
    };

    props : {
        data:any,
        onPress:PropTypes.func,
        permissionCode:any,
        permissionData:any,
    };

    openProductDetails = () => {
        // console.warn(this.props.data);
        if (this.props.data && this.props.data.product) {
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GroupGoodsDetail', options:{productCode:this.props.data.product.code}});
        }
    }

    btnAgentApply = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GroupApplicationForAgencyApply', options:{data:this.props.data,permissionData:this.props.permissionData,permissionCode:this.props.permissionCode}});
    }

    btnCancelAllAgentApply = () =>{
        //操作埋点
        //AnalyticsUtil.eventCount('agent_apply_to_exit_agent');

        util.AlertDialog('提示', '是否取消该商铺所有代理', this.productAgentCancelAll)
    }

    productAgentCancelAll = () => {
        const data = this.props.data;
        if (data && api.d.user) {
            if(this.props.permissionCode){
                api.productAgentCancelAll({agentCode:this.props.permissionCode, storeCode:data.storeCode}, this.productAgentCancelAllSuccess, this.productAgentCancelAllError);
            }else{
                api.productAgentCancelAll({agentCode:api.d.user.merchantCode, storeCode:data.storeCode}, this.productAgentCancelAllSuccess, this.productAgentCancelAllError);
            }
        }
    }

    productAgentCancelAllSuccess = (status, resultCode, message, data) => {
        Toast.show('取消代理成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("GroupForAgency");
    }

    productAgentCancelAllError = (status, resultCode, message, data) => {
        Toast.show('取消代理失败' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    render() {
        var data = this.props.data;
        if (!data) {
            return null;
        }
        var productStore = data.product.store;
        var productImg = null;
        if(data.product.fileJson && data.product.fileJson.length > 0){
            var file = JSON.parse(data.product.fileJson);
            productImg = api.toSource(file.illustration[0]);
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

        return (
            <TouchableOpacity style={{width:Display.w1(343), borderRadius:6, backgroundColor:"#ffffff", paddingHorizontal:Display.w1(12)}} onPress={press.onPress(this.btnAgentApply)} activeOpacity={1}>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(12)}]}>
                    <View style={[styles.line, styles.middle, styles.flex]}>
                        <Image style={{borderRadius:Display.w1(10), width:Display.w1(20), height:Display.w1(20)}} source={api.toSource(productStore.bgUrls[0])} />
                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{width:Display.w1(150), marginLeft:Display.w1(10)}}>{productStore.name}</TextView>
                    </View>
                    <Image style={{width:Display.w1(12), height:Display.w1(12),marginRight:Display.w1(8)}} source={require('../img/icon/location.png')}/>
                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>南宁市</TextView>
                </View>

                <View style={[styles.line, styles.middle, {marginTop:Display.w1(15)}]} >
                    <View>
                        {
                            productImg ?
                                <ImageCache width={Display.w1(90)} height={Display.w1(90)} borderRadius={4} source={productImg} />
                                :<View style={{width:Display.w1(90), height:Display.w1(90), borderRadius:4, backgroundColor:"#eeeeee"}}></View>
                        }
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
                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{fontSize:16, color:'#323232', fontWeight:'500', width:Display.w1(223)}}>{(data.acceptNum || 0)}个货源待编辑</TextView>
                        {
                            data.waittingNum ?
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{fontSize:14, color:'#323232', width:Display.w1(223)}}>{(data.waittingNum || 0)}个货源申请</TextView>
                                :null
                        }
                        {/*<TextView style={{fontSize:12, color:'#a0a0a0', marginTop:Display.w1(7), width:Display.w1(223), flexWrap:'wrap'}}>出厂价￥{stringPrice}</TextView>*/}
                        <View style={[styles.line, styles.bottom, {marginTop:Display.w1(12)}]}>
                            <TextView style={{fontSize:12, color:'#ff6f00'}}>出厂价¥</TextView>
                            <TextView style={{fontSize:16, color:'#ff6f00', marginLeft:2}}>{stringPrice}</TextView>
                        </View>
                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{fontSize:12, color:data.waittingNum && !data.acceptNum ? "#a0a0a0" : '#fb5c56', marginTop:Display.w1(8), width:Display.w1(223)}}>
                            {data.waittingNum && data.acceptNum ? "部分货源通过申请等待编辑" : ""}
                            {!data.waittingNum && data.acceptNum ? "通过申请等待编辑" : ""}
                            {data.waittingNum && !data.acceptNum ? "等待品牌厂家通过申请" : ""}
                        </TextView>
                    </View>

                </View>
                <View style={{width:Display.w1(319), height:1, marginTop:Display.w1(12),backgroundColor:"#eeeeee"}}/>
                <View style={[styles.line, styles.middle, styles.right, {height:Display.w1(52)}]}>
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(80), height:Display.w1(28), marginLeft:Display.w1(20), borderRadius:14, borderWidth:1, borderColor:"#a0a0a0"}]}
                                      onPress={this.btnAgentApply}
                    >
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>查看详情</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(80), height:Display.w1(28), marginLeft:Display.w1(20), borderRadius:14, borderWidth:1, borderColor:"#a0a0a0"}]}
                                      onPress={this.btnCancelAllAgentApply}>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>取消代理</TextView>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    }
}

export default GroupApplicationForAgencyItem;
