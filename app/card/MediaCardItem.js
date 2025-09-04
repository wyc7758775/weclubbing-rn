import React, {Component} from 'react';

import {View, DeviceEventEmitter, TouchableOpacity, FlatList, RefreshControl, Image, Dimensions} from 'react-native';

import PropTypes from 'prop-types';
import LinearGradient from "react-native-linear-gradient";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import util from "../core/util";
import Display from "../core/Display";
import NavView from '../core/NavView';

import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
import Divider from "../component/Divider";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class MediaCardItem extends Component<{}> {

    constructor(props) {
        super(props);

    }

    static defaultProps = {
        data:null,
        onPress:null,
        onPressShare:null,
        isMineClerk:false,
        role:0,
        parentUserId:null,
        isParent:false,
        isMerchant:false,
        clerk_node:null,
    }

    props : {
        data:any,
        onPress:PropTypes.func,
        onPressShare:PropTypes.func,
        isMineClerk:PropTypes.bool,
        role:PropTypes.number,
        parentUserId:any,
        isParent:PropTypes.bool,
        isMerchant:PropTypes.bool,
        clerk_node:PropTypes.string,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    openDetail = () => {
        if (this.props.data) {
            if(this.props.onPress){
                this.props.onPress();
            }
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"MerchantProduct", options:{data:this.props.data,clerk_node:this.props.clerk_node,parentUserId:this.props.parentUserId,isMineClerk:this.props.isMineClerk,isMerchant:this.props.isMerchant}});
        }
    }

    btnShare = () => {
        if (this.props.onPressShare) {
            this.props.onPressShare(this.props.data);
        }
    }

    render () {
        var propsData = this.props.data;
        if (!propsData) {
            return null;
        }

        var image = null;
        if(propsData.fileJson){
            var file = JSON.parse(propsData.fileJson);
            image = api.toSource(file.illustration[0]);
        }
        //0 到店 1 物流
        var typeView = 0;
        var typeName = "";
        var strProductType = "";
        if(propsData.product && propsData.product.typeCode) {
            if (propsData.product && propsData.product.typeCode == 'virtual') {
                typeView = 2;
                typeName = '虚拟';
            } else if (propsData.product && propsData.product.typeCode == 'deposit' || propsData.product.typeCode == 'estate') {
                typeView = 3;
                typeName = '定金';
            } else if (propsData.product && propsData.product.typeCode == 'logistics') {
                typeView = 1;
                typeName = '物流';
                if (propsData.addressType && propsData.addressType == 'merchant') {
                    typeName = '到店';
                    typeView = 0;
                }
            } else if (propsData.product && propsData.product.typeCode == 'service') {
                typeView = 0;
                typeName = '到店';
            }
        }


        //购买人数
        var total = propsData.total;
        var map = {};
        if (propsData.typeCode == 'inreward' && propsData.inRewardEventProduct) {
            for (var i = 0; i < propsData.inRewardEventProduct.length; i++) {
                var item = propsData.inRewardEventProduct[i];
                var data = {};
                if (map[item.skuProperties]) {
                    data = map[item.skuProperties];
                    data.discountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                    data.managerBonus = item.managerBonus;
                }else{
                    data.discountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                    data.managerBonus = item.managerBonus;
                    map[item.skuProperties] = data;
                }
            }
        }

        //价格区间
        var minPrice = propsData.minPrice?util.fen2yuan(propsData.minPrice,true):"0";
        var maxPrice = propsData.maxPrice?util.fen2yuan(propsData.maxPrice,true):"0";
        var stringPrice = minPrice;
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + maxPrice;
        }
        //内部商城 共享合伙人提成，事业合伙人提成
        var minBonus = 0;
        var maxBonus = 0;
        var minManagerBonus = 0;
        var maxManagerBonus = 0;
        for(var i in map) {
            if (minBonus == 0) {
                if (propsData && propsData.typeCode == 'inreward') {
                    minBonus = map[i].bonus;
                    minManagerBonus = map[i].managerBonus;
                }
            }
            //minBonus
            if (propsData && propsData.typeCode == 'inreward') {
                if (map[i].bonus < minBonus) {
                    minBonus = map[i].bonus;
                }
                if (map[i].bonus > maxBonus) {
                    maxBonus = map[i].bonus;
                }
                if (map[i].managerBonus < minManagerBonus) {
                    minManagerBonus = map[i].managerBonus;
                }
                if (map[i].managerBonus > maxManagerBonus) {
                    maxManagerBonus = map[i].managerBonus;
                }
            }
        }

        var stringBonus = 0;
        var stringManageBonus = 0;
        var orgiolBonus = minBonus ? util.fen2yuan(minBonus):0;
        var orgiolManageBonus = minManagerBonus ? util.fen2yuan(minManagerBonus):0;

        if(this.props.isMineClerk){
            //判断角色
            if(this.props.role == 0){
                if(minBonus){
                    stringBonus = util.fen2yuan(minBonus, true);
                }
            }else if(this.props.role == 1){
                if(this.props.parentUserId){
                    if(minBonus){
                        stringBonus = util.fen2yuan(minBonus, true);
                    }
                }else{
                    if(minBonus && minManagerBonus){
                        stringBonus = util.fen2yuan(minBonus) +"+"+ util.fen2yuan(minManagerBonus);
                    }
                }

                if(minManagerBonus){
                    stringManageBonus = util.fen2yuan(minManagerBonus);
                }

            }else if(this.props.role == 2){
                if(minBonus && minManagerBonus){
                    stringBonus = util.fen2yuan(minBonus) +"+"+ util.fen2yuan(minManagerBonus);
                }
            }
        }else if(this.props.isMerchant){
            if(minBonus && minManagerBonus){
                stringBonus = util.fen2yuan(minBonus) +"+"+ util.fen2yuan(minManagerBonus);
            }
        }
        return (
            <TouchableOpacity onPress={press.onPress(() =>{this.openDetail()})}>
                <View>
                    <View style={[styles.line,styles.container,styles.centerView,styles.flex,{width:screenW-Display.w1(50),height:Display.w1(126),padding:5,backgroundColor:"#ffffff"}]}>
                        <View style={[styles.line,{width:screenW-Display.w1(50)}]}>
                            <View style={[styles.centerView, {width:Display.w1(90)}]}>
                                <ImageCache width={Display.w1(90)} height={Display.w1(90)} onErrorDefault={true} source={image} borderRadius={6} />
                            </View>
                            <View style={{width:Display.w1(10)}}/>
                            <View style={[styles.left, {width:screenW-Display.w1(150)}]}>
                                <View>
                                    <TextView numberOfLines={2} style={[styles.fontDeepMid14,{marginTop:2}]}>{propsData.title}</TextView>
                                </View>

                                <View style={[styles.line,styles.middle,{marginTop:2}]} >
                                    <TextView style={{fontSize:16,color:'#ea333f',fontWeight:"500"}}>￥{stringPrice}</TextView>
                                    <TextView style={{marginLeft:15,fontSize:10, color:'#a6a6a6'}}>{total}人已购</TextView>
                                </View>
                                <View style={[styles.line,styles.middle,{marginTop:2}]} >
                                    <View style={[styles.line,styles.middle,{flex:1}]} >
                                        <TextView style={[styles.centerView,styles.fontWhite10,{paddingLeft:6,paddingRight:6,borderRadius:2,backgroundColor:typeView==0?"#2fb0fb":"#ffca27"}]}>{typeName}</TextView>
                                    </View>
                                    {/*<View style={[styles.flex]}/>*/}
                                    {/*<View style={[styles.line,styles.middle,styles.right10,{width:Display.w1(20)}]}>*/}
                                    {/*    <Image style={{width:Display.w1(20), height:Display.w1(23)}} source={require("../img/card/shoppingcar.png")}/>*/}
                                    {/*</View>*/}
                                </View>
                                <View style={{flex:1}}></View>
                                <View>
                                    {
                                        this.props.isMineClerk ?
                                            <View>
                                                <View style={[styles.line,styles.middle]}>
                                                    {
                                                        this.props.role == 1 || this.props.role == 2 ?
                                                            <View style={[styles.line,{marginTop:Display.w1(5)}]}>
                                                                <TextView style={[styles.fontBlue10]}>事业合伙人提成: </TextView>
                                                                <TextView style={{fontSize:10, color:'#ff0011'}}>¥ {orgiolManageBonus}</TextView>
                                                            </View>:null
                                                    }

                                                    <View style={[styles.line,{marginLeft:Display.w1(5), marginTop:Display.w1(5)}]}>
                                                        <TextView style={[styles.fontBlue10]}>共享合伙人提成:</TextView>
                                                        <TextView numberOfLines={1} style={{width: Display.w1(40), fontSize:10, color:'#ff0011'}}>¥ {orgiolBonus}</TextView>
                                                    </View>
                                                </View>

                                                {
                                                    this.props.role == 1?
                                                        <View style={[styles.line,styles.middle]}>
                                                            <View style={[styles.line,{marginTop:Display.w1(5)}]}>
                                                                <TextView style={[styles.fontBlue8]}>我销售可获: </TextView>
                                                                <TextView style={{fontSize:8, color:'#ff0011'}}>¥ {stringBonus}</TextView>
                                                            </View>
                                                            <View style={[styles.line,{marginLeft:Display.w1(5), marginTop:Display.w1(5)}]}>
                                                                <TextView style={[styles.fontBlue8]}>下级销售我获: </TextView>
                                                                <TextView numberOfLines={1} style={{fontSize:8, color:'#ff0011'}}>¥ {stringManageBonus}返佣</TextView>
                                                            </View>
                                                        </View>
                                                        :null
                                                }
                                            </View>:null
                                    }

                                    {
                                        this.props.isMerchant ?
                                            <View style={[styles.line,styles.middle]}>
                                                <View style={[styles.line,{marginTop:Display.w1(5)}]}>
                                                    <TextView style={[styles.fontBlue10]}>事业合伙人提成: </TextView>
                                                    <TextView style={{fontSize:10, color:'#ff0011'}}>¥ {orgiolManageBonus}</TextView>
                                                </View>
                                                <View style={[styles.line,{marginLeft:Display.w1(5), marginTop:Display.w1(5)}]}>
                                                    <TextView style={[styles.fontBlue10]}>共享合伙人提成:</TextView>
                                                    <TextView style={{fontSize:10, color:'#ff0011'}}>¥ {orgiolBonus}</TextView>
                                                </View>
                                            </View>:null
                                    }
                                </View>
                            </View>
                        </View>
                    </View>
                </View>
                <Divider backgroundColor={"#f4f4f4"}></Divider>
            </TouchableOpacity>
        );

    }
}

export default MediaCardItem;