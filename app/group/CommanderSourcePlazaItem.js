"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    ListView,
    TouchableOpacity,
    Image,
    ImageBackground
} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import util from "../core/util";
import api from "../core/api";
import press from "../core/press";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display
    from "../core/Display";
//import GroupGoodsManagement from "./GroupGoodsManagement";
import GroupGoodsDetail from "./GroupGoodsDetail";

class CommanderSourcePlazaItem extends NavView {

    constructor(props) {
        super(props);

        let data = this.props.data;

        this.state = {
        };
    }

    static defaultProps = {
        data:null,
        permissionCode:null,
    };

    props : {
        data:any,
        permissionCode:any,
    };

    commodityProductView = ({ color, bgColor, name, value }) => {
        return (
            <View style={[styles.centerView, { backgroundColor: bgColor , paddingHorizontal: Display.w1(4), borderRadius:12}]}>
                <TextView style={{ fontSize: 10, color: color}}>{value}</TextView>
            </View>
        )
    }

    render() {
        let data = this.props.data;
        if (!data) {
            return null;
        }

        var store = data.store;

        var stockTotalNum = 0; // 没卵用了
        var minPrice = 0; // 最小sku价格
        var maxPrice = 0; // 最大sku价格
        var minSuggestedPrice = 0; // 我看着也没卵用
        var maxSuggestedPrice = 0; // 这个也不见界面有渲染
        var EarningsArr = [];   //收益
        var minEarnings = 0;
        var maxEarnings = 0; //
        if (data.skus && data.skus.length > 0) {
            minPrice = data.skus[0].price;
            maxPrice = data.skus[0].price;
            minSuggestedPrice = data.skus[0].suggestedPrice;
            maxSuggestedPrice = data.skus[0].suggestedPrice;

            for (var i = 0; i < data.skus.length; i++) {
                stockTotalNum += data.skus[i].stock;
                if (data.skus[i].price < minPrice) {
                    minPrice = data.skus[i].price;
                }
                if (data.skus[i].price > maxPrice) {
                    maxPrice = data.skus[i].price;
                }
                if (data.skus[i].suggestedPrice < minSuggestedPrice) {
                    minSuggestedPrice = data.skus[i].suggestedPrice;
                }
                if (data.skus[i].suggestedPrice > maxSuggestedPrice) {
                    maxSuggestedPrice = data.skus[i].suggestedPrice;
                }

                var Earnings = (data.skus[i].suggestedPrice - data.skus[i].price) / data.skus[i].price * 100;
                // Earnings = Math.floor(Earnings * 100) / 100;
                Earnings = Math.floor(Earnings);
                if (Earnings < minEarnings) {
                    minEarnings = Earnings;
                }
                if (Earnings > maxEarnings) {
                    maxEarnings = Earnings;
                }
                EarningsArr.push(Earnings);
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

        var stringSuggestedPrice = util.fen2yuan(minSuggestedPrice, true);
        if (minSuggestedPrice !== maxSuggestedPrice) {
            stringSuggestedPrice += ' - ' + util.fen2yuan(maxSuggestedPrice, true);
        }

        var string1 = '已有' + data.agentNum + '人代理，库存剩余' + stockTotalNum; // 没看到用

        var stringEndTime = util.format(data.endTime, "YYYY年MM月DD日 HH:mm"); // 没看到用

        var stringEarnings = maxEarnings + '%'; // 最后展示收益的
        // if (maxEarnings > minEarnings) {
        //     stringEarnings += ' - ' + maxEarnings + '%';
        // }

        var fileArr = [];
        try{
            if(data.fileJson && data.fileJson.length > 0){
              let illustration = JSON.parse(data.fileJson);
              if(illustration.illustration && illustration.illustration.length>0){
                  fileArr = illustration.illustration;
              }
            }
        }catch (e) {

        }
        //var fileArr = data.fileJson && data.fileJson.length > 0 ? JSON.parse(data.fileJson).illustration : [];

        var stringStock = "" + (stockTotalNum > 999 ? '999+':stockTotalNum); // 无
        var stringAgentNum = '已代理' + data.agentNum + '人'; // 无

        //货源类型view
        var productTypeView = null;
        let logisticsView = this.commodityProductView({
            color: '#FF6F00', name: '邮', value: '物流商品', bgColor: '#FF6F0005'
        })

        let serviceView = this.commodityProductView({
            color: global_mainColor.mainColor, name: '自', value: '到店自提', bgColor: global_mainColor.mainColorOpacityBg
        })

        if (data.typeCode == 'virtual') {
            productTypeView = this.commodityProductView({
                color: '#FFB74D', name: '虚', value: '虚拟商品', bgColor: '#fef7f1'
            })
        } else if (data.typeCode == 'deposit') {
            productTypeView = this.commodityProductView({
                color: '#FFB74D', name: '定', value: '定金商品', bgColor: '#fef7f1'
            })
        } else if (data.typeCode == 'logistics') {
            productTypeView = logisticsView
            if (data.addressType && data.addressType == 'merchant') {
                productTypeView = serviceView;
            }
        } else if (data.typeCode == 'service') {
            productTypeView = serviceView;
        } else if (data.typeCode === 'estate') {
            productTypeView = this.commodityProductView({
                color: global_mainColor.mainColor, name: '定', value: '定金商品', bgColor: '#fef7f1'
            })
        }

        return(
            <TouchableOpacity style={[{backgroundColor:"#ffffff",width:Display.w1(168), borderRadius:16, overflow: 'hidden'}]} activeOpacity={1}
                              onPress={press.onPress( ()=>{
                                  let options = { permissionCode: this.props.permissionCode }
                                  if (data.typeCode === 'estate') {
                                      options.productCode = data.code
                                  } else {
                                      options.data = data
                                  }
                                  this.openView('GroupGoodsDetail', options)
                                  }
                              )}
            >
                <View>
                    {
                        data.typeCode == 'estate' ?
                            <Image style={[styles.absolute, { bottom: 0, width: Display.w1(168), height: Display.w1(134) }]} source={require('../RealEstate/images/goodBg.png')}></Image> : null
                    }
                    {
                        fileArr && fileArr[0] ?
                            <ImageCache width={Display.w1(168)} height={Display.w1(168)} borderRadius={0} style={{resizeMode:'cover'}} source={api.toSource(fileArr[0])}/>
                            :
                            <View style={{backgroundColor:"#eeeeee", width:Display.w1(168),height:Display.w1(168)}}></View>
                    }
                </View>
                <View style={{ width:'100%'}}>
                    <TextView style={{marginTop: Display.w1(4), marginHorizontal: Display.w1(8), fontSize: 14, color: '#202020' }} ellipsizeMode={"tail"} numberOfLines={1}>
                        {data.name}
                    </TextView>
                    <View style={[styles.line, styles.middle, { marginLeft: Display.w1(8) }]}>
                        <View style={[styles.line, styles.bottom, styles.flex]}>
                            <TextView style={{ fontSize: 14, color: "#ff6f00", fontWeight:'600'}}>¥</TextView>
                            <TextView style={{ fontSize: 20, color: "#ff6f00", fontWeight:'600'}}>{stringPrice}</TextView>
                        </View>
                    </View>
                    {/*<TextView style={{fontSize:8, color:'#ff6f00', marginTop:Display.w1(2), marginLeft:Display.w1(8)}}>{stringEarnings == '0%'? "" : "预计收益" + stringEarnings}</TextView>*/}
                    <View style={{height:Display.w1(21)}}>
                        {
                            stringEarnings == '0%'? null : <TextView style={{fontSize:8, color:'#ff6f00', marginTop:Display.w1(2), marginLeft:Display.w1(8)}}>预计收益 {stringEarnings}</TextView>
                        }
                    </View>
                    <View style={[styles.editLine, {marginLeft:Display.w1(8)}]}>
                        {productTypeView}
                        {
                            data.returnAble == 1 ?
                                <View style={[styles.centerView, {backgroundColor:'#F6F6F6', marginLeft:Display.w1(4), borderRadius:7, paddingHorizontal:Display.w1(4)}]}>
                                    <TextView style={{fontSize:10, color:"#37424D"}}>{"支持售后"}</TextView>
                                </View>
                                :
                                <View style={[styles.centerView, {backgroundColor:'#F6F6F6', marginLeft:Display.w1(4), borderRadius:7, paddingHorizontal:Display.w1(4)}]}>
                                    <TextView style={{fontSize:10, color:"#A0A0A0"}}>{"不支持售后"}</TextView>
                                </View>
                        }
                    </View>
                    {
                        store ?
                            <View style={[styles.line,styles.middle, {marginTop:Display.w1(8), marginLeft:Display.w1(8)}]}>
                                <ImageCache width={Display.w1(18)} height={Display.w1(18)} borderRadius={Display.w1(18)} borderWidth={1} borderColor={'#f6f6f6'}
                                            source={api.toSource(util.resizeImg(util.getMerchantInfoHeadimg(store) , 100, 100))}/>
                                <TextView style={{marginLeft:Display.w1(5), fontSize:10, color:'#808080', width:Display.w1(122)}} ellipsizeMode={"tail"} numberOfLines={1}>{store.name}</TextView>
                            </View>
                            :
                            null
                    }
                    <View style={{height:Display.w1(8)}}/>
                </View>
            </TouchableOpacity>
        );
    }

}

export default CommanderSourcePlazaItem;
