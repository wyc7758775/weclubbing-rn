"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    FlatList,
    DeviceEventEmitter,
    View,
    TouchableOpacity,
    Image,
    Platform
} from 'react-native';

import api from "../../core/api";
import NavView from '../../core/NavView';
import Display from "../../core/Display";
import styles from "../../core/styles";
import TextView from "../../component/TextView";
import LinearGradient from 'react-native-linear-gradient';
import Divider from "../../component/Divider";
import util from "../../core/util";
import press from "../../core/press";
//import AnalyticsUtil from "../../AnalyticsUtil";

class TravelRecommend extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            list:[],
        };
    }

    componentDidMount() {
        this.listenerCity = DeviceEventEmitter.addListener('citySelected',this.cityEvent);
        this.listenerTaskHot = DeviceEventEmitter.addListener('hotReload',this.cityEvent);
        this.listenerHomeHot = DeviceEventEmitter.addListener('merchantHomeReload',this.cityEvent);
        this.load();
    }

    componentWillUnmount(){
        // 移除监听
        this.unmount = true;
        this.listenerCity.remove();
        this.listenerTaskHot.remove();
        this.listenerHomeHot.remove();
    }

    cityEvent = (e) => {
        this.load();
    };

    load = () => {
        var params = {};
        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.locationCityId = api.d.city ? api.d.city.id:"";
        params.recommendEvent = "travel";
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 1;
        }
        api.recommend_event_page(params,this.loadCountrySuccess,this.loadError);
    };

    loadCountrySuccess = (status, resultCode, message, data) => {
        if(data && data.list) {
            this.setState({
                list: data.list,
            });
        }
    };

    loadError = (status, resultCode, message, data) => {
    };

    _keyExtractor=(item, index)=>{
        return "recommend"+index;
    }

    openDetail = (data) => {
        //操作埋点
        //AnalyticsUtil.eventCount('guess_index_buy');
        //AnalyticsUtil.eventCount('T01_'+data.id);

        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{data:data}});
    }

    item = (data)=>{
        var item = data.item;
        var source = null;
        var fileUrls = item.fileJson ? JSON.parse(item.fileJson) : null;
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            source = api.toSource(fileUrls.illustration[0]);
        }
        var typeName = "";
        if(item && item.typeCodeName){
            typeName = item.typeCodeName;
        }
        var online = "";
        if(item && item.product && item.product.typeCode){
            if(item.product.typeCode == "service"){
                online = "到店";
            }
            if(item.product.typeCode == "logistics"){
                online = "物流";
            }
            if(item.product.typeCode == "virtual"){
                online = "虚拟";
            }
        }
        var name = "";
        if(item && item.title){
            name = item.title;
        }
        var price = "--";
        if(item && item.onshelf &&item.onshelf.onshelfSkus && item.onshelf.onshelfSkus.length>0){
            for(var i = 0;i<item.onshelf.onshelfSkus.length;i++){
                var sku = item.onshelf.onshelfSkus[i];
                if(i>0 && sku.price>price){
                    price = sku.price;
                }else{
                    price = sku.price;
                }
            }
            price = util.fen2yuan(price);
        }

        var buy = 0;
        if(item && item.total){
            buy = item.total;
        }
        var distance = "";
        var merchant = item.merchant;
        distance = util.distance(item.lng, item.lat, api.d.lng, api.d.lat);
        if (distance == '未定位' && merchant) {
            distance = util.distance(merchant.lng, merchant.lat, api.d.lng, api.d.lat);
        }
        return(
            <TouchableOpacity onPress={press.onPress(this.openDetail,item)} style={{marginRight:Display.w1(10),backgroundColor:"#ffffff",borderRadius:3,paddingRight:Display.w1(5),paddingLeft:Display.w1(5),paddingTop:Display.w1(9),paddingBottom:Display.w1(9),width:Display.w1(140),height:Display.w1(230)}}>
                <View style={{borderRadius:3,backgroundColor:"#eeeeee",width:Display.w1(130),height:Display.w1(135)}}>
                    {
                        source?
                            <Image style={{borderRadius:3,width:Display.w1(130),height:Display.w1(135)}} source={source}></Image>
                            :null
                    }
                </View>
                <View style={{marginTop:Display.w1(10)}}>
                    <TextView numberOfLines={1} style={[styles.fontDeep14]}>{name}</TextView>
                </View>
                {
                    online == "到店"?
                        <View style={[styles.absolute,{left:Display.w1(10),top:Display.w1(136),borderRadius:2,backgroundColor:global_mainColor.mainColor,paddingLeft:4,paddingRight:4}]}>
                            <TextView style={[styles.fontWhite10]}>{online}</TextView>
                        </View>:
                        <View style={[styles.absolute,{left:Display.w1(10),top:Display.w1(136),borderRadius:2,backgroundColor:"#ffca27",paddingLeft:4,paddingRight:4}]}>
                            <TextView style={[styles.fontWhite10]}>{online}</TextView>
                        </View>
                }


                <View style={[styles.line,styles.middle,{marginTop:Display.w1(5)}]}>
                    <TextView  style={[styles.fontRed12]}>¥</TextView>
                    <TextView  style={[styles.fontRed16]}>{price}</TextView>
                    {/*<TextView  style={[styles.fontNomal10,{marginLeft:Display.w1(6)}]}>{buy}人已购</TextView>*/}
                </View>
                <View style={{marginTop:Display.w1(5)}}>
                    <Divider backgroundColor={"#f4f4f4"}/>
                </View>
                <View style={[styles.line,styles.middle,{marginTop:Display.w1(5)}]}>
                    <View style={{flex:1}}>
                        <TextView style={[styles.fontBlue12]}>{typeName}</TextView>
                    </View>
                    <TextView style={[styles.fontNomal12]}>{distance}</TextView>
                </View>
            </TouchableOpacity>
        )

    }

    render() {
        var m = Display.w1(15);
        if(!this.state.list || this.state.list.length == 0){
            return null;
        }
        return(
            <LinearGradient colors={["#f4f4f4","#f4f4f4"]}>
                <View style={[{marginTop:Display.w1(20),marginRight:m,marginLeft:m}]}>
                    <View
                        style={[styles.line,styles.middle]}>
                        <TextView style={[styles.fontTitle16]}>骆越推荐</TextView>
                        <View style={[styles.line,{marginTop:1,paddingLeft:Display.w1(15)}]}>
                            <TextView style={[styles.fontNomal14]}>骆越广西特别推荐</TextView>
                        </View>
                        <View style={{flex:1}}></View>
                    </View>
                    <View style={[{marginTop:m}]}>
                        <FlatList
                            ref={scrollView => this.tagTopList = scrollView}
                            renderItem={this.item}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            horizontal={true}
                            showsHorizontalScrollIndicator={false}
                        />
                    </View>
                </View>
            </LinearGradient>
        );
    }

}

export default TravelRecommend;
