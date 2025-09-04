import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, ListView, DeviceEventEmitter} from "react-native";

import press from "../core/press";
import styles from "../core/styles";
import Display from "../core/Display";
import util from "../core/util";
import api from "../core/api";
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
import LinearGradient from "react-native-linear-gradient";

/**
 * 商务名片item
 * anthor lhf
 * date 2019-12-31
 */

class WorkSequenceDragonItem extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            iWidth: Display.w1(165),
            iHeight: Display.w1(185),
        }
    }

    static defaultProps = {
        data: null,
        onPress: null,
        activityCode: null,
        onPressShare: null,
    };

    props: {
        data:any,
        onPress: PropTypes.func,
        activityCode: PropTypes.func,
        onPressShare: PropTypes.func,
    };

    componentDidMount() {

    }

    componentWillUnmount() {
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
        }
    }

    btnShare = () => {
        if (this.props.onPressShare) {
            this.props.onPressShare(this.props.data);
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    openDetail = () => {
        DeviceEventEmitter.emit('NavView', {
            func: 'navigate',
            name: 'MerchantProduct',
            options: {data: this.props.data, activityCode: this.props.activityCode}
        });
    }

    render() {
        if (!this.props.data) {
            return null;
        }
        var propsData = this.props.data;
        var merchant = propsData.merchant;
        var image = null;
        if(propsData.fileJson){
            var file = JSON.parse(propsData.fileJson);
            image = api.toSource(file.illustration[0]);
        }
        //0 到店 1 物流
        var typeView = 0;

        if(propsData.product.typeCode == "service"){
            typeView = 0
        }

        if(propsData.product.typeCode == "logistics"){
            typeView = 1;
            if (propsData.addressType && propsData.addressType == 'merchant') {
                typeView = 0;
            }
        }

        var typeCode = propsData.product ? propsData.product.typeCode : null;
        var strProductType = '';
        //定位
        var distance = null;
        distance = util.distance(propsData.lng, propsData.lat, api.d.lng, api.d.lat);
        if (distance == '未定位' && merchant) {
            distance = util.distance(merchant.lng, merchant.lat, api.d.lng, api.d.lat);
        }

        if (typeCode == 'virtual') {
            strProductType = '虚拟商品';
        }else if (typeCode == 'logistics') {
            strProductType = '物流商品';
        }else if (typeCode == 'service') {
            strProductType = '到店商品';
        }

        var map = {};
        if (propsData.product) {
            for (var i = 0; i < propsData.product.skus.length; i++) {
                var item = propsData.product.skus[i];
                var data = {};
                if (map[item.properties]) {
                    data = map[item.properties];
                    data.stock = item.stock;
                }else{
                    data.stock = item.stock;
                    map[item.properties] = data;
                }
            }
        }

        if (propsData.onshelf && propsData.onshelf.onshelfSkus) {
            for (var i = 0; i < propsData.onshelf.onshelfSkus.length; i++) {
                var item = propsData.onshelf.onshelfSkus[i];
                var data = {};
                if (map[item.properties]) {
                    data = map[item.properties];
                    data.price = item.price;
                    data.url = item.url;
                }else{
                    data.price = item.price;
                    data.url = item.url;
                    map[item.properties] = data;
                }
            }
        }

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
        //库存总数
        var stockTotalNum = 0;
        //优惠金额
        var priceDis = 0;
        //全民赚佣金额
        var rebateeventBonus = 0;
        //价格区间
        var minPrice = 0;
        var maxPrice = 0;
        //内部商城 共享合伙人提成，事业合伙人提成
        var minBonus = 0;
        var maxBonus = 0;
        var minManagerBonus = 0;
        var maxManagerBonus = 0;
        for(var i in map) {
            if (minPrice == 0) {
                minPrice = map[i].price;
                if (map[i].discountPrice) {
                    priceDis = minPrice - map[i].discountPrice;
                }
                if (propsData && propsData.typeCode == 'inreward') {
                    minBonus = map[i].bonus;
                    minManagerBonus = map[i].managerBonus;
                }
            }

            //价格区间
            if (map[i].price < minPrice) {
                minPrice = map[i].price;
            }
            if (map[i].price > maxPrice) {
                maxPrice = map[i].price;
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
            if (propsData && propsData.typeCode == 'universalRebate') {
                rebateeventBonus = map[i].bonus;
            }
            stockTotalNum += map[i].stock;
        }

        var stringPrice = util.fen2yuan(minPrice, true);
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + util.fen2yuan(maxPrice, true);
        }
        var color=[];
        if(data){color=["#fb6769", "#ff0011"]}else{color=["#45b9fc", "#5e90fd"]};

        return (
            <TouchableOpacity activeOpacity={0.9} onPress={press.onPress(this.openDetail)}
                              style={[{backgroundColor: "#ffffff", width: Display.w1(165), borderRadius: 3}]}>
                <View>
                    <ImageCache width={Display.w1(165)} height={Display.w1(155)} resizeMode={'cover'} onErrorDefault={true} source={image} borderBottomRightRadius={5} borderBottomLeftRadius={5}/>
                </View>
                <View style={{margin: 6}}>
                    <View style={{height: Display.w1(36)}}>
                        <TextView style={{width: Display.w1(153), fontSize: 14, fontWeight: '500', color: '#323232'}}
                                  ellipsizeMode={"tail"} numberOfLines={2}>{propsData.title}</TextView>
                    </View>
                    <View style={[styles.line, styles.middle, {marginTop: Display.w1(5)}]}>
                        <View style={[styles.line, styles.flex]}>
                            <View>
                                <View style={{flex: 1}}></View>
                                <TextView style={{fontSize: 12, color: "#ff0011", marginBottom: 2}}>¥</TextView>
                            </View>
                            <TextView style={{fontSize: 16, fontWeight: '500', color: "#ff0011"}}>{stringPrice}</TextView>
                        </View>
                        <View>
                        <LinearGradient colors={color} start={{x: 0, y: 0}}
                                        end={{x: 1, y: 0}}
                                        style={[styles.centerView, {
                                            marginRight: -6,
                                            borderTopLeftRadius: Display.w1(10),
                                            borderTopRightRadius: 0,
                                            borderBottomLeftRadius: Display.w1(10),
                                            borderBottomRightRadius: 0, width: Display.w1(35)
                                        }]}
                        >
                            <TextView style={[styles.fontWhite12]}>{typeView==0?"到店":"物流"}</TextView>
                        </LinearGradient>
                        </View>


                    </View>
                    <View style={[styles.centerView, {
                        width: Display.w1(50),
                        marginTop: Display.w1(5),
                        borderWidth: 1,
                        borderColor: "#ff0011",
                        borderRadius: 2,
                        paddingLeft: 2,
                        paddingRight: 2
                    }]}>
                        <TextView style={styles.fontRed10}>{strProductType}</TextView>
                    </View>
                    <View style={[styles.line, styles.middle, {marginTop: Display.w1(5)}]}>
                        <View style={[styles.line, styles.middle, {flex: 1}]}>
                            <Image style={{width:Display.w1(16), height:Display.w1(16), borderRadius:8, marginRight:Display.w1(8)}} source={api.toSource(merchant.bgUrls[0])}/>
                            <TextView style={{fontSize: 12, color: '#a0a0a0', width: Display.w1(150)}}
                                      ellipsizeMode={"tail"}
                                      numberOfLines={1}>{merchant.name}</TextView>
                        </View>
                        <View style={styles.flex}/>
                        <View style={[styles.line, styles.middle]}>
                            <Image style={{
                                width: Display.w1(14),
                                height: Display.w1(14),
                                marginRight: Display.w1(8)
                            }} source={require('../img/icon/location.png')}/>
                            <TextView style={{fontSize: 12, color: '#a0a0a0'}}>{distance}</TextView>
                        </View>
                    </View>
                    <View style={[styles.line, {backgroundColor: "#ffffff", marginTop: Display.w1(8)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <Image style={{width:Display.w1(16), height:Display.w1(16), marginRight:Display.w1(8)}} source={require('../img/icon/attendNum.png')}/>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{propsData.attendNum}</TextView>
                        </View>
                        <View style={styles.flex}/>
                        <TouchableOpacity style={[styles.line, styles.middle, {height: "100%"}]}
                                          onPress={press.onLogin(this.btnShare)}>
                            <Image style={{width: Display.w1(15), height: Display.w1(15)}}
                                   source={require('../img/clerk/share.png')}/>
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginLeft: Display.w1(5)
                            }}>分享</TextView>
                        </TouchableOpacity>

                    </View>
                </View>
            </TouchableOpacity>
        );
    }
}

export default WorkSequenceDragonItem;