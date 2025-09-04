import React from 'react';
import styles from "../core/styles";
import {
    Image,
    ScrollView, TouchableOpacity,
    View
} from "react-native";
import TextView from "../component/TextView";
import * as Display from "../core/Display";
import ImageCache from "../component/ImageCache";
import NavView from "../core/NavView";
import TitleBar from "../component/TitleBar";
import ArrowRight from "../component/ArrowRight";
import api from "../core/api";
import util from '../core/util';
class ShoppingCartSubmitAddress extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }

        this.state = {
            data:[],
        };
    }

    static defaultProps = {
        data:null,      //活动data
    };

    props : {
        data:any,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    merchantItem =(data)=>{
        if(!data){
            return (
                <View style={[styles.line,styles.middle,{height:Display.w1(30)}]}>
                    <Image source={require('../img/merchant/mHomeIcon.png')}  style={{width:Display.w1(22),height:Display.w1(22)}}></Image>
                    <TextView numberOfLines={1} style={[styles.fontDeepMid16,{width:Display.w1(325),marginLeft:Display.w1(8)}]}>商家名称</TextView>
                </View>
            )
        }
        var d = null;
        if(data && data.length>0){
            d = data[0];
        }else{
            return(
                <View style={[styles.line,styles.middle,{height:Display.w1(30)}]}>
                    <Image source={require('../img/merchant/mHomeIcon.png')}  style={{width:Display.w1(22),height:Display.w1(22)}}></Image>
                    <TextView numberOfLines={1} style={[styles.fontDeepMid16,{width:Display.w1(325),marginLeft:Display.w1(8)}]}>商家名称</TextView>
                </View>
            )
        }
        var name = '商家名称';
        var merchantCode = '';
        var merchantBg = '';
        if(d && d.event && d.event.merchant && d.event.merchant.name){
            name = d.event.merchant.name;
            merchantCode = d.event.merchant.code;
            merchantBg = d.event.merchant.bgUrls && d.event.merchant.bgUrls.length>0? api.toSource(d.event.merchant.bgUrls[0]):'';
        }

        return(
            <TouchableOpacity onPress={()=>{
                //this.openView('GuideRealEstate',{code:merchantCode});
                util.touchRouterWechat(merchantCode,'home',  {code:merchantCode});
            }} style={[styles.line,styles.middle,{height:Display.w1(30)}]}>
                <ImageCache source={merchantBg} borderRadius={16} width ={Display.w1(22)} height={Display.w1(22)}></ImageCache>
                <View style={[styles.line,styles.middle,{width:Display.w1(320)}]}>
                    <TextView numberOfLines={1} style={[styles.fontDeepMid16,{width:Display.w1(300),marginRight:Display.w1(8),marginLeft:Display.w1(8)}]}>{name}</TextView>
                    <ArrowRight strokeWidth={2} stroke={"#c7c7c7"}/>
                </View>
            </TouchableOpacity>
        )
    }


    getEventData =(data)=>{
        var seSku = null;
        //读取选中sku
        if(data.event && data.event.onshelf && data.event.onshelf.onshelfSkus){
            var skus = data.event.onshelf.onshelfSkus;
            for(var i = 0;i<skus.length;i++){
                if(skus[i].properties && data.skuProperties && skus[i].properties == data.skuProperties){
                    seSku = skus[i];
                    break;
                }
            }
        }
        var num = data.num;
        var skuproperty = seSku && seSku.name ?  seSku.name:'';
        var price = seSku && seSku.price ? util.fen2yuan(seSku.price):'0';
        var imageUrl = seSku && seSku.url ? api.toSource( seSku.url):'';

        var title = ""
        if(data.event && data.event.title){
            title = data.event.title;
        }

        var lng = data.event && data.event.lng ?data.event.lng:'';
        var lat = data.event && data.event.lat ?data.event.lat:'';
        var address = data.event && data.event.address ? data.event.address:'';

        if(!lng){
            if(data.event && data.event.merchant && data.event.merchant.lng){
                lng = data.event.merchant.lng;
            }
        }
        if(!lat){
            if(data.event &&  data.event.merchant && data.event.merchant.lat){
                lat = data.event.merchant.lat;
            }
        }
        if(!address){
            if(data.event &&  data.event.merchant && data.event.merchant.addr){
                address = data.event.merchant.addr;
            }
        }
        //取默认图
        try{
            if (data.event && data.event.product && data.event.product.fileJson && !imageUrl) {
                var fileUrls = JSON.parse(data.event.product.fileJson).illustration;
                if (fileUrls[0] && util.isImage(fileUrls[0])) {
                    imageUrl = api.toSource(fileUrls[0]);
                }
            }
        }catch (e) {

        }

        return {title:title,num:num,skuproperty:skuproperty,price:price,imageUrl:imageUrl,lng:lng,lat:lat,address:address};

    }


    productItem =(data)=>{
        if(!data){
            return null;
        }
        var num = data.num;
        var skuproperty = data.skuproperty;
        var price = data.price;
        var imageUrl = data.imageUrl;
        var title = data.title;
        var address = data.address;
        var lng = data.lng;
        var lat = data.lat;
        return(
            <View style={{marginTop:Display.w1(20)}}>
                <View style={[styles.line,styles.middle]}>
                    <View>
                        <ImageCache source={imageUrl} borderRadius={3} width={Display.w1(60)} height={Display.w1(60)}></ImageCache>
                    </View>
                    <View style={{marginLeft:Display.w1(10),height:Display.w1(60)}}>
                        <TextView numberOfLines={1} style={[styles.fontDeepMid16,{width:Display.w1(260)}]}>{title}</TextView>
                        <View style={{flex:1}}></View>
                        <TextView numberOfLines={1} style={[styles.fontNomal10]}>{skuproperty}</TextView>
                        <View style={{flex:1}}></View>
                        <View style={[styles.line,styles.middle,{width:Display.w1(260)}]}>
                            <View style={[styles.line,styles.middle]}>
                                <View style={[styles.line]}>
                                    <View>
                                        <View style={{flex:1}}></View>
                                        <TextView style={[styles.fontRed12,{marginRight:2,marginBottom:3}]}>¥</TextView>
                                    </View>
                                    <TextView style={[styles.fontRedTitle16]}>{price}</TextView>
                                </View>
                            </View>
                            <View style={{flex:1}}></View>
                            <TextView style={[styles.fontNomal12]}>x{num}</TextView>
                        </View>
                    </View>
                </View>
                <TouchableOpacity onPress={()=>{
                    this.openView('LocationFullScreen',{location:{lng:lng, lat:lat, addr:address, name:'到店地址'}});
                }} style={[styles.line,styles.middle,{height:Display.w1(40)}]}>
                    <TextView style={[styles.fontDeepMid16]}>到店地址</TextView>
                    <View style={{flex:1}}></View>
                    <TextView numberOfLines={1} style={[styles.fontDeep12,{width:Display.w1(200),marginRight:Display.w1(8)}]}>{address}</TextView>
                    <ArrowRight strokeWidth={2} stroke={"#c7c7c7"}/>
                </TouchableOpacity>
            </View>

        )
    }

    render() {

        var data = this.data;
        var serviceView =[];
        var merchant = null;
        if(data){
            merchant = this.merchantItem(data);
            for(var i = 0;i<data.length;i++){
                let index = i;
                serviceView.push(
                    <View key={'index'+index}>
                        {this.productItem(this.getEventData(data[i]))}
                    </View>

                );
            }
        }



        return (
            <View style={[styles.container,{backgroundColor:"#ffffff"}]}>
                <TitleBar leftView={this.getBackView()} dividerHeight={0} titleView="到店地址"/>
                <ScrollView style={{marginRight:Display.w1(15),marginLeft:Display.w1(15)}}>
                    {merchant}
                    <View>
                        {serviceView}
                    </View>
                </ScrollView>
            </View>
        );
    }
};

export default ShoppingCartSubmitAddress;