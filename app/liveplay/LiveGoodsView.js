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
import TextView from "../component/TextView";
import ImageCache from "../component/ImageCache";
import constant from "../core/constant";
const PHeight = 260;

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
//活动item
class LiveGoodsView extends Component<{}> {

    constructor(props) {
        super(props);

        this.state={
            iWidth:Display.w1(165),
            iHeight:Display.w1(185),
            index:0,
        }

        //库存总数
        this.stockTotalNum = 0;
        //折后价
        this.priceDis = 0;
        //优惠金额
        this.disscountPrice = 0;
        //全民赚佣金额
        this.rebateeventBonus = 0;
        //价格区间
        this.minPrice = 0;
        this.maxPrice = 0;
        //内部商城 共享合伙人提成，事业合伙人提成
        this.minBonus = 0;
        this.maxBonus = 0;
        this.minManagerBonus = 0;
        this.maxManagerBonus = 0;
        // this.initSukMapData();
    }

    static defaultProps = {
        data:null,
        index:0,
        selectedIndex:0,
        onPress:null,
        typeView:'paly',
        sendOnPress:null,
        checkOnPress:null,
        shoppingCartOnPress:null,
        pushMerchandise:null,
        selectedOnPress:null,
        curOrt:'PORTRAIT', //默认竖屏 LANDSCAPE：横屏
    };

    props : {
        data:PropTypes.object,
        onPress:PropTypes.func,
        index:any,
        typeView:any,
        selectedIndex:any,
        sendOnPress:any,
        checkOnPress:any,
        shoppingCartOnPress:any,
        pushMerchandise:PropTypes.func,
        selectedOnPress:PropTypes.func,
        curOrt:any,
    };

    componentDidMount() {
        // if (this.props.data) {
        //     api.merchantInfo(this.code, this.merchantInfoSuccess, this.merchantInfoError);
        // }

        //瀑布流图片宽高
        // var data = this.props.data;
        // if (data) {
        //     var fileUrls = data.fileJson ? JSON.parse(data.fileJson) : null;
        //     var fileImg = "";
        //     if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
        //         fileImg = fileUrls.illustration[0];
        //         Image.getSize(fileImg, (width, height) => {
        //             var h = this.state.iWidth * height/width;
        //             this.setState({iHeight:Math.max(h, Display.w1(185))});
        //         })
        //     }
        // }
    }

    componentWillUnmount(){
    }

    initSukMapData = () => {
        if (!this.props.data) {
            return;
        }

        var propsData = this.props.data;

        var map = {};
        if (propsData && propsData.product) {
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

        if (propsData && propsData.onshelf && propsData.onshelf.onshelfSkus) {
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

        if (propsData && propsData.typeCode == 'universalRebate' && propsData.rebateEventProducts) {
            for (var i = 0; i < propsData.rebateEventProducts.length; i++) {
                var item = propsData.rebateEventProducts[i];
                var data = {};
                if (map[item.skuProperties]) {
                    data = map[item.skuProperties];
                    data.discountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                    this.disscountPrice = item.discountPrice;
                }else{
                    data.discountPrice = item.discountPrice;
                    this.disscountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                    map[item.skuProperties] = data;
                }
            }
        }else if (propsData && propsData.typeCode == 'inreward' && propsData.inRewardEventProduct) {
            for (var i = 0; i < propsData.inRewardEventProduct.length; i++) {
                var item = propsData.inRewardEventProduct[i];
                var data = {};
                if (map[item.skuProperties]) {
                    data = map[item.skuProperties];
                    data.discountPrice = item.discountPrice;
                    this.disscountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                    data.managerBonus = item.managerBonus;
                }else{
                    data.discountPrice = item.discountPrice;
                    this.disscountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                    data.managerBonus = item.managerBonus;
                    map[item.skuProperties] = data;
                }
            }
        }else if (propsData && propsData.typeCode == 'original' && propsData.originalEventProducts) {
            for (var i = 0; i < propsData.originalEventProducts.length; i++) {
                var item = propsData.originalEventProducts[i];
                var data = {};
                if (map[item.skuProperties]) {
                    data = map[item.skuProperties];
                    data.discountPrice = item.discountPrice;
                    this.disscountPrice = item.discountPrice;
                }else{
                    data.discountPrice = item.discountPrice;
                    this.disscountPrice = item.discountPrice;
                    map[item.skuProperties] = data;
                }
            }
        }

        //价格区间
        //库存总数
        this.stockTotalNum = 0;
        //折后价
        this.priceDis = 0;
        //全民赚佣金额
        this.rebateeventBonus = 0;
        //价格区间
        this.minPrice = 0;
        this.maxPrice = 0;
        //内部商城 共享合伙人提成，事业合伙人提成
        this.minBonus = 0;
        this.maxBonus = 0;
        this.minManagerBonus = 0;
        this.maxManagerBonus = 0;
        for(var i in map) {
            if (this.minPrice == 0) {
                this.minPrice = map[i].price;
                if (map[i].discountPrice) {
                    this.priceDis = this.minPrice - map[i].discountPrice;
                }
                if (propsData && propsData.typeCode == 'inreward') {
                    this.minBonus = map[i].bonus;
                    this.minManagerBonus = map[i].managerBonus;
                }
                if (propsData && propsData.typeCode == 'universalRebate') {
                    this.rebateeventBonus = map[i].bonus;
                }
            }

            //价格区间
            if (map[i].price < this.minPrice) {
                this.minPrice = map[i].price;
            }
            if (map[i].price > this.maxPrice) {
                this.maxPrice = map[i].price;
            }

            //minBonus
            if (propsData && propsData.typeCode == 'inreward') {
                if (map[i].bonus < this.minBonus) {
                    this.minBonus = map[i].bonus;
                }
                if (map[i].managerBonus < this.minManagerBonus) {
                    this.minManagerBonus = map[i].managerBonus;
                }
                if (map[i].bonus > this.maxBonus) {
                    this.maxBonus = map[i].bonus;
                }
                if (map[i].managerBonus > this.maxManagerBonus) {
                    this.maxManagerBonus = map[i].managerBonus;
                }
            }
            if (propsData && propsData.typeCode == 'universalRebate') {
                this.rebateeventBonus = map[i].bonus;
            }
            this.stockTotalNum += map[i].stock;
        }
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    render() {
        const { data, selectedOnPress } = this.props;

        if(data == undefined && data == null){
           return null;
        }

        let goodsData = data;
        let fileUrls = null;
        if (goodsData && goodsData.fileJson && goodsData.fileJson != null && goodsData.fileJson != undefined){
            try{
                fileUrls = JSON.parse(goodsData.fileJson);
            }catch(e){

            }
        }

        let fileImg = "";
        if (fileUrls && fileUrls.illustration && fileUrls.illustration != null && fileUrls.illustration != undefined && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
        }

        if (goodsData && fileImg == '' && goodsData.productHeading) {
            fileImg = goodsData.productHeading;
        }

        let goodsTitle = '';
        if (goodsData && goodsData.title && goodsData.title != null && goodsData.title != undefined){
            goodsTitle = goodsData.title;
        }

        let total = '';
        if (goodsData && goodsData.totalNum && goodsData.totalNum != null && goodsData.totalNum != undefined){
            total = goodsData.totalNum;
        }

        //价格区间
        let minPrice = "";
        if (goodsData && goodsData.minPrice && goodsData.minPrice != null && goodsData.minPrice != undefined){
            minPrice = util.fen2yuan(goodsData.minPrice,true);
        }

        return(
            <TouchableOpacity onPress={press.onPress(selectedOnPress,goodsData)}
                              style={[styles.line,styles.flex,styles.middle,
                                  {
                                      width:Display.w1(208),
                                      height:Display.w1(72),
                                      padding:Display.w1(8),
                                      marginLeft:15,
                                      backgroundColor:'#ffffff',
                                      borderRadius:5}]}>
                <View style={[styles.flex,styles.line]}>
                    <ImageCache width={Display.w1(56)} height={Display.w1(56)} source={api.toSource(fileImg)}/>
                    <View style={[styles.flex,{marginLeft:Display.w1(8)}]}>
                        <TextView style={[styles.fontDeepMid12,{lineHeight:18}]} numberOfLines={2}>{goodsTitle}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:16, color:"#fb5c56"}}>{'¥ '+ minPrice}</TextView>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

}

export default LiveGoodsView;
