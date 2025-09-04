/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, Image, DeviceEventEmitter,} from "react-native";
import styles from "../core/styles";
import ArrowRight from "../component/ArrowRight";
import * as Display from "../core/Display";
import TextView from "../component/TextView";
import util from "../core/util";
import LogisticsDetail from "./LogisticsDetail";
class ProductLogisticsItem extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.state = {
            logistics:null,
            provinceCode:null,
        }
    }

    componentDidMount(): void {

    }

    setProvinceCode = (provinceCode,logistics) =>{
        this.setState({
            logistics:logistics,
            provinceCode:provinceCode,
        })
    }

    static defaultProps = {
        data:null,
        logistics:null,
        provinceCode:null,
        skuProperties:null,
        buyNum:1,
        pauseVideo:null,
    };

    props : {
        data:any,
        logistics:any,
        provinceCode:any,
        buyNum:PropTypes.number,
        skuProperties:any,
        pauseVideo:any,
    };

    openDetail =()=>{
        if(this.props.data && this.props.data.product && this.props.data.product.logistictempCode){
            if(this.props.pauseVideo){
                this.props.pauseVideo();
            }
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"LogisticsDetail", options:{code:this.props.data.product.logistictempCode}});
        }
    }

    render() {
        var provinceName = '';
        if(this.props.data && this.props.data.product && this.props.data.product.orderLogisticsTemple){
            var temple = this.props.data.product.orderLogisticsTemple;
            if(temple.sourceProvinceName){
                provinceName = temple.sourceProvinceName;
            }
        }
        //是否是满件包邮
        var freePostageNum=false;
        if(this.state.logistics && this.state.logistics.chargerDetailList&& this.state.logistics.chargerDetailList[0].freePostageNum>0){
            freePostageNum=true;
        }
        var fee = '';
        var isEmail = true;
        var recProvinceName = null;
        var skuProperties = this.props.skuProperties;
        var skus = null;
        if(this.state.logistics && this.state.provinceCode){
            if(this.props.data && this.props.data.product && this.props.data.product.skus && this.props.data.product.skus.length>0){
                var skus = this.props.data.product.skus;
                for(var i = 0;i<skus.length;i++){
                    if(skus[i].properties && skus[i].properties == skuProperties){
                        skus = skus[i];
                        break;
                    }
                }
            }
           var logistics = util.logisticsCharging(this.state.logistics,this.state.provinceCode,this.props.buyNum,skus);
           if(logistics){
               recProvinceName = logistics.provinceName;
               if(logistics.logistic){
                   fee = util.fen2yuan(logistics.price);

               }else{
                   isEmail = false;
               }
           }
        }




        return (
            <TouchableOpacity onPress={this.openDetail}>
                <View style={[styles.line,styles.middle,{height:Display.w1(45),paddingHorizontal:Display.w1(12)}]}>
                    <View style={[styles.line,styles.middle,{flex:1}]}>
                        <TextView style={{fontSize:util.displayFontSizeLock(14), color:global_mainColor.textBlack, marginRight:Display.w1(15)}}>运费</TextView>
                        {
                            isEmail ?
                                <View style={[styles.line]}>
                                    {
                                        provinceName ?
                                            <View style={[styles.line]}>
                                                <TextView style={{fontSize:util.displayFontSizeLock(13), color:global_mainColor.textBlack, marginLeft:Display.w1(4)}}>{provinceName}发货</TextView>
                                            </View>:null
                                    }
                                    {
                                        recProvinceName ?
                                            <View style={[styles.line,styles.middle]}>
                                                <TextView style={{fontSize:util.displayFontSizeLock(13), color:global_mainColor.textBlack, marginLeft:Display.w1(4)}}>至</TextView>
                                                <TextView style={{fontSize:util.displayFontSizeLock(13), color:global_mainColor.textBlack, marginLeft:Display.w1(4)}}>{recProvinceName}</TextView>
                                            </View>:null
                                    }
                                    {
                                        fee >0 ?
                                            <TextView style={{fontSize:util.displayFontSizeLock(13), color:global_mainColor.textBlack, marginLeft:Display.w1(10)}}>运费：¥{fee}</TextView>:
                                            <TextView style={{fontSize:util.displayFontSizeLock(13), color:global_mainColor.textBlack, marginLeft:Display.w1(10)}}>包邮</TextView>
                                    }

                                </View>:
                                <View>
                                    <TextView style={{fontSize:util.displayFontSizeLock(13), color:global_mainColor.textBlack, marginLeft:Display.w1(15)}}>该商品不支持 {recProvinceName} 地区</TextView>
                                </View>
                        }

                    </View>
                    {
                        provinceName && !freePostageNum?
                            <View style={[styles.line,styles.middle]}>
                                <TextView style={{fontSize:util.displayFontSizeLock(13), color:global_mainColor.textBlack}}>详情</TextView>
                                <Image
                                    style={{
                                        width:Display.w1(12),
                                        height:Display.w1(12),
                                        tintColor:'#808080'}}
                                    source={require("../product/img/icon_forward.png")}
                                ></Image>
                            </View>
                            :
                            <View style={[styles.line,styles.middle]}>
                                <View style={[styles.centerView,{paddingHorizontal:2, paddingVertical: 1,backgroundColor:"rgba(255,244,246,1)",borderRadius:8}]}>
                                    <TextView style={[{fontSize:12,color:global_mainColor.textBlack}]}>满件包邮</TextView>
                                </View>
                                <Image
                                    style={{
                                        width:Display.w1(12),
                                        height:Display.w1(12),
                                        tintColor:'#858C96'}}
                                    source={require("../product/img/icon_forward.png")}
                                ></Image>
                            </View>
                    }

                </View>
            </TouchableOpacity>
        );
    }
}
export default ProductLogisticsItem;