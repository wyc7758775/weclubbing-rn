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
import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import ImageCache from "../../component/ImageCache";
import api from "../../core/api";
import TextView from "../../component/TextView";
import util from "../../core/util";
const PHeight = 260;
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
//活动item
class LiveGoodsHeadView extends Component<{}> {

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
        cancelProductPush:null,
        typeView:'paly',
        sendOnPress:null,
        checkOnPress:null,
        shoppingCartOnPress:null,
        pushMerchandise:null,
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
        cancelProductPush:PropTypes.func,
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

        if (propsData.typeCode == 'universalRebate' && propsData.rebateEventProducts) {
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
        }else if (propsData.typeCode == 'inreward' && propsData.inRewardEventProduct) {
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
        }else if (propsData.typeCode == 'original' && propsData.originalEventProducts) {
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
                if (propsData.typeCode == 'inreward') {
                    this.minBonus = map[i].bonus;
                    this.minManagerBonus = map[i].managerBonus;
                }
                if (propsData.typeCode == 'universalRebate') {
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
            if (propsData.typeCode == 'inreward') {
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
            if (propsData.typeCode == 'universalRebate') {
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

    openDetail = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{data:this.props.data,liveWH:{'winWidth':screenW,'winHeight':screenH}}});
    }

    onPressBtr = (data) => {
        this.setState({index:data.index});
    }

    render() {

        const { data }=this.props;

        if (data == null || data == undefined){
            return null;
        }

        var fileUrls = data.fileJson ? JSON.parse(data.fileJson) : null;
        var fileImg = "";
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
        }
        var merchant = data.merchant;
        // var product = data.product;
        var distance = null;
        distance = util.distance(data.lng, data.lat, api.d.lng, api.d.lat);
        if (distance == '未定位' && merchant) {
            distance = util.distance(merchant.lng, merchant.lat, api.d.lng, api.d.lat);
        }

        // var priceDisFen = this.minPrice - this.disscountPrice;
        // var stringPrice = util.fen2yuan(priceDisFen, true);


        //价格区间
        var minPrice = data.minPrice?util.fen2yuan(data.minPrice,true):"0";
        var maxPrice = data.maxPrice?util.fen2yuan(data.maxPrice,true):"0";
        var stringPrice = minPrice;
        // if (minPrice !== maxPrice) {
        //     stringPrice += ' - ' + maxPrice;
        // }

        //onPress={press.onPress(this.props.onPress,{item:this.props.data})}
        // onPress={press.onPress(this.onPressBtr,{index:this.props.index})}
        return (
            <View>
                <TouchableOpacity onPress={press.onPress(this.props.onPress,this.props.data)}
                                  style={[styles.line,styles.flex,
                                      {
                                          padding:Display.w1(16),
                                          backgroundColor:'#ffffff',
                                      }]}>
                    <View style={[styles.flex,styles.line]}>
                        <ImageCache borderRadius={8} width={Display.w1(88)} height={Display.w1(88)} source={api.toSource(fileImg)}/>
                        <View style={[styles.flex,{marginLeft:Display.w1(8)}]}>
                            <TextView style={{marginTop:Display.w1(2), fontSize:14, color:this.props.curOrt == 'PORTRAIT' ? '#323232' : '#fff', lineHeight:18}} ellipsizeMode={"tail"} numberOfLines={2}>{data.title}</TextView>
                            <View style={styles.flex}/>
                            <View style={[styles.line,styles.middle]}>
                                <TextView style={[styles.fontRedTitle16,{marginTop:Display.w1(2)}]}>{'¥ '+ stringPrice}</TextView>
                                <View style={[styles.centerView,{marginLeft:8,marginTop:Display.w1(2)}]}>
                                    <TextView style={{fontSize:10, color:"#a6a6a6"}}>{data.totalNum && data.totalNum > 0 ? data.totalNum + '人已购' : ''}</TextView>
                                </View>
                                <View style={styles.flex}/>
                                <TouchableOpacity activeOpacity={0.9} onPress={press.onPress(this.props.sendOnPress,this.props.data)} style={[styles.centerView,{width:Display.w1(30), height:Display.w1(30),marginRight:Display.w1(16)}]}>
                                    <Image source={require('../../img/huanxinIM/goodslist_send.png')} style={[{width:24,height:24, tintColor:global_mainColor.mainColor}]}/>
                                </TouchableOpacity>
                                {
                                    this.props.typeView == 'paly' ?
                                        <TouchableOpacity activeOpacity={0.9} onPress={press.onPress(this.props.shoppingCartOnPress,this.props.data)} style={[styles.centerView,{width:Display.w1(30), height:Display.w1(30)}]}>
                                            <Image source={require('../../img/huanxinIM/goodslist_shopping.png')} style={[{width:24,height:24, tintColor:global_mainColor.mainColor}]}/>
                                        </TouchableOpacity>
                                        :
                                        <TouchableOpacity activeOpacity={0.9} onPress={press.onPress(this.props.cancelProductPush)} style={[styles.centerView,{width:Display.w1(30), height:Display.w1(30)}]}>
                                            <Image source={require('../../img/folder/anchor_goodslist_close.png')} style={[{width:24,height:24}]}/>
                                        </TouchableOpacity>

                                }
                            </View>
                        </View>
                    </View>
                </TouchableOpacity>
                <View style={[styles.flex,{height:4,backgroundColor:'#ededed'}]}/>
                <View style={[styles.center,{paddingLeft: Display.w1(15),paddingRight:Display.w1(15),marginTop:Display.w1(16)}]}>
                    <TextView style={styles.fontDeepMid16}>{'商品列表'}</TextView>
                </View>
            </View>

        );
    }

}

export default LiveGoodsHeadView;
