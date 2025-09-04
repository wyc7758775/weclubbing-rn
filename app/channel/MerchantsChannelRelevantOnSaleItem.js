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
import constant from "../core/constant";
import LinearGradient from "react-native-linear-gradient";
//import AnalyticsUtil from "../AnalyticsUtil";

//关联在售商品item
class MerchantsChannelRelevantOnSaleItem extends Component<{}> {

    constructor(props) {
        super(props);

        this.state={
            iWidth:Display.w1(165),
            iHeight:Display.w1(185),
        }
    }

    static defaultProps = {
        data:null,
        onPress:null,
        activityCode:null,
        onPressShare:null,
        AnalyticsTypeStr:'',
        bShowOperationView:false, //显示操作蒙板
        sourceType:'self_sell',     //self_sell , agent
        onPressDetail:null,
        cancelAgent:null,
    };

    props : {
        data:any,
        onPress:any,
        activityCode:any,
        onPressShare:any,
        AnalyticsTypeStr:PropTypes.string,
        bShowOperationView:PropTypes.bool,
        sourceType:PropTypes.string,
        onPressDetail:PropTypes.func,
        cancelAgent:PropTypes.func,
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

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    openDetail = () => {
        if (this.props.sourceType == 'self_sell') {
            if (this.props.AnalyticsTypeStr && this.props.AnalyticsTypeStr.length > 0) {
                //操作埋点
                //AnalyticsUtil.eventCount(this.props.AnalyticsTypeStr);
            }
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{data:this.props.data,activityCode:this.props.activityCode}});
        }else if (this.props.sourceType == 'agent') {
            if (this.props.onPressDetail) {
                this.props.onPressDetail();
            }
        }
    }

    openDetailAgent = () => {
        if (this.props.AnalyticsTypeStr && this.props.AnalyticsTypeStr.length > 0) {
            //操作埋点
            //AnalyticsUtil.eventCount(this.props.AnalyticsTypeStr);
        }
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{data:this.props.data,activityCode:this.props.activityCode}});
    }

    cancelAgent = () =>{
        if (this.props.cancelAgent && this.props.data) {
            this.props.cancelAgent(this.props.data);
        }
    }

    render() {
        if (!this.props.data) {
            return null;
        }
        var data = this.props.data;
        var fileUrls = data.fileJson ? JSON.parse(data.fileJson) : null;
        var fileImg = "";
        if (fileUrls && fileUrls.illustration && fileUrls.illustration.length > 0) {
            fileImg = fileUrls.illustration[0];
        }
        var merchant = data.merchant;
        var product = data.product;

        var typeCode = product ? product.typeCode : null;
        var strProductType = '';
        var distance = null;
        distance = util.distance(data.lng, data.lat, api.d.lng, api.d.lat);
        if (distance == '未定位' && merchant) {
            distance = util.distance(merchant.lng, merchant.lat, api.d.lng, api.d.lat);
        }
        if (typeCode == 'virtual') {
            strProductType = '虚拟';
        }else if (typeCode == 'deposit') {
            strProductType = '定金';
        }else if (typeCode == 'logistics') {
            strProductType = '物流';
            if (data.addressType && data.addressType == 'merchant') {
                strProductType = '到店';
            }
        }else if (typeCode == 'service') {
            strProductType = '到店';
        }




        //价格区间
        var minprice = "0";
        var maxprice = "0";
        if(data  && data.onshelf && data.onshelf.onshelfSkus && data.onshelf.onshelfSkus.length>0){
            for(var i = 0;i<data.onshelf.onshelfSkus.length;i++){
                var sku = data.onshelf.onshelfSkus[i];
                if(i>0 && sku.price<minprice){
                    minprice = sku.price;
                }else{
                    minprice = sku.price;
                }

                if(i>0 && sku.price>maxprice){
                    maxprice = sku.price;
                }else{
                    maxprice = sku.price;
                }
            }
            minprice = util.fen2yuan(minprice);
            maxprice = util.fen2yuan(maxprice);
        }
        var price = minprice;
        if(minprice != maxprice && maxprice !="0"){
            price = minprice + "-" +maxprice;
        }

        var merchantHead = "";
        if(merchant && merchant.bgUrls && merchant.bgUrls.length>0){
            merchantHead = api.toSource(merchant.bgUrls[0]);
        }

        return (
            <TouchableOpacity activeOpacity={0.9} onPress={press.onPress(this.openDetail)} style={[{backgroundColor:"#ffffff",width:Display.w1(165),borderRadius:3}]}>
                <View>
                    <ImageCache width={Display.w1(165)} height={Display.w1(155)} style={{borderTopRightRadius:3,borderTopLeftRadius:3, resizeMode:'cover'}} source={api.toSource(fileImg)}/>
                </View>
                <View style={{margin:6}}>
                    <View style={{height:Display.w1(36)}}>
                        <TextView style={{width:Display.w1(153), fontSize:14,fontWeight:'500', color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={2}>{data.title}</TextView>
                    </View>
                    <View style={[styles.line, styles.middle, {marginTop:Display.w1(5)}]}>
                        <View style={[styles.line,styles.flex]}>
                            <View>
                                <View style={{flex:1}}></View>
                                <TextView  style={{fontSize:12, color:"#ff0011",marginBottom:2}}>¥</TextView>
                            </View>
                            <TextView style={{fontSize:16,fontWeight:'500', color:"#ff0011"}}>{price}</TextView>
                        </View>
                        <View>
                            {
                                typeCode && typeCode == 'logistics' && data && data.addressType && data.addressType == 'user' ?
                                    <LinearGradient colors={["#fb6769","#ff0011"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                                    style={[styles.centerView,{
                                                        marginRight:-6,
                                                        borderTopLeftRadius: Display.w1(10),
                                                        borderTopRightRadius: 0,
                                                        borderBottomLeftRadius: Display.w1(10),
                                                        borderBottomRightRadius: 0,width:Display.w1(35)}]}
                                    >
                                        <TextView style={[styles.fontWhite12]}>{strProductType}</TextView>
                                    </LinearGradient>
                                    :
                                    <LinearGradient colors={["#45b9fc","#5e90fd"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                                    style={[styles.centerView,{
                                                        marginRight:-6,
                                                        borderTopLeftRadius: Display.w1(10),
                                                        borderTopRightRadius: 0,
                                                        borderBottomLeftRadius: Display.w1(10),
                                                        borderBottomRightRadius: 0,width:Display.w1(35)}]}
                                    >
                                        <TextView style={[styles.fontWhite12]}>{strProductType}</TextView>
                                    </LinearGradient>
                            }
                        </View>


                    </View>
                    <View style={[styles.centerView, {width:Display.w1(50),marginTop:Display.w1(5),borderWidth: 1, borderColor: "#ff0011", borderRadius:2, paddingLeft:2, paddingRight:2}]}>
                         <TextView style={{fontSize:10, color:"#ff0011"}}>{data && data.typeCodeName ? data.typeCodeName:""}</TextView>
                    </View>
                    <View style={[styles.line,styles.middle,{marginTop:Display.w1(5)}]}>
                        <View style={[styles.line,styles.middle,{flex:1}]}>
                            {
                                merchantHead && merchantHead.length > 0 ?
                                    <Image style={{width:Display.w1(18), height:Display.w1(18), borderRadius:Display.w1(18)/2, marginRight:Display.w1(5)}} source={merchantHead}/>
                                    :null
                            }
                            <TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(150)}} ellipsizeMode={"tail"} numberOfLines={1}>{merchant ? merchant.name : ''}</TextView>
                        </View>

                    </View>
                    <View style={[styles.line, {backgroundColor: "#ffffff", marginTop:Display.w1(8)}]}>
                        {
                            distance ?
                                <View style={[styles.line, styles.middle]}>
                                    <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(8)}} source={require('../img/icon/location.png')}/>
                                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>{distance}</TextView>
                                </View>
                                :null
                        }
                    </View>
                </View>
                {
                    this.props.bShowOperationView && this.props.sourceType == 'agent' ?
                        <View style={[styles.absolute, {width:Display.w1(165), height:Display.w1(155), top:0, backgroundColor:'#20202080', borderTopRightRadius:3,borderTopLeftRadius:3}]}>
                            <View style={[styles.flex, styles.centerView]}>
                                <TouchableOpacity style={[styles.centerView, {width:Display.w1(80), height:Display.w1(30), borderRadius:3, backgroundColor:global_mainColor.mainColor}]}
                                    onPress={press.onPress(this.openDetailAgent)}
                                >
                                    <TextView style={{fontSize:12, color:'#fff'}}>查看详情</TextView>
                                </TouchableOpacity>
                            </View>
                            <View style={[styles.flex, styles.centerView]}>
                                <TouchableOpacity style={[styles.centerView, {width:Display.w1(80), height:Display.w1(30), borderRadius:3, backgroundColor:'#a0a0a0'}]}
                                                  onPress={press.onPress(this.cancelAgent)}
                                >
                                    <TextView style={{fontSize:12, color:'#fff'}}>取消代理权</TextView>
                                </TouchableOpacity>
                            </View>
                        </View>
                        :null
                }
            </TouchableOpacity>
        );
    }

}

export default MerchantsChannelRelevantOnSaleItem;
