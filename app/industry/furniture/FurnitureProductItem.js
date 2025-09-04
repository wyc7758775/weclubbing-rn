import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, ListView, DeviceEventEmitter} from "react-native";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import util from "../../core/util";
import api from "../../core/api";
import TextView from "../../component/TextView";
import ImageCache from "../../component/ImageCache";
//import AnalyticsUtil from "../../AnalyticsUtil";

//活动item
class FurnitureProductItem extends Component<{}> {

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
        openDetail:null,
        AnalyticsTypeStr:'',
    };

    props : {
        data:any,
        onPress:any,
        activityCode:any,
        onPressShare:any,
        openDetail:any,
        AnalyticsTypeStr:PropTypes.string,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
        }
    }

    btnShare =()=>{
        if(this.props.onPressShare){
            this.props.onPressShare(this.props.data);
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    openDetail = () => {
        if (this.props.AnalyticsTypeStr && this.props.AnalyticsTypeStr.length > 0) {
            //操作埋点
            //AnalyticsUtil.eventCount(this.props.AnalyticsTypeStr);
        }
        if (this.props.openDetail) {
            this.props.openDetail(this.props.data);
        }else {
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{eventCode:this.props.data.code}});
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
        var distance = null;
        distance = util.distance(data.lng, data.lat, api.d.lng, api.d.lat);
        if (distance == '未定位' && merchant) {
            distance = util.distance(merchant.lng, merchant.lat, api.d.lng, api.d.lat);
        }

        //货源类型view
        var productTypeView = null;
        var logisticsView = <View style={[styles.editLine, {backgroundColor:"#e9f4ff",borderRadius: 4}]}>
            {/*<View style={[styles.centerView, {backgroundColor: "#ff6f00", paddingRight:2, paddingLeft:2}]}>*/}
            {/*    <TextView style={{fontSize:10, color: "#ffffff"}}>邮</TextView>*/}
            {/*</View>*/}
            <TextView style={{fontSize:10, color: global_mainColor.mainColor, marginRight:2, marginLeft:2}}>物流商品</TextView>
        </View>;

        var serviceView = <View style={[styles.editLine, {backgroundColor:"#e9f4ff",borderRadius: 4}]}>
            {/*<View style={[styles.centerView, {backgroundColor: global_mainColor.mainColor, paddingRight:2, paddingLeft:2}]}>*/}
            {/*    <TextView style={{fontSize:10, color: "#ffffff"}}>自</TextView>*/}
            {/*</View>*/}
            <TextView style={{fontSize:10, color: global_mainColor.mainColor, marginRight:2, marginLeft:2}}>到店商品</TextView>
        </View>;

        if (typeCode == 'virtual') {
            productTypeView = <View style={[styles.editLine, {backgroundColor:"#e9f4ff",borderRadius: 4}]}>
                {/*<View style={[styles.centerView, {backgroundColor: "#FFB74D", paddingRight:2, paddingLeft:2}]}>*/}
                {/*    <TextView style={{fontSize:10, color: "#ffffff"}}>虚</TextView>*/}
                {/*</View>*/}
                <TextView style={{fontSize:10, color: global_mainColor.mainColor, marginRight:2, marginLeft:2}}>虚拟商品</TextView>
            </View>;

        }else if (typeCode == 'deposit') {
            productTypeView = <View style={[styles.editLine, {backgroundColor:"#e9f4ff",borderRadius: 4}]}>
                {/*<View style={[styles.centerView, {backgroundColor: "#FFB74D", paddingRight:2, paddingLeft:2}]}>*/}
                {/*    <TextView style={{fontSize:10, color: "#ffffff"}}>订</TextView>*/}
                {/*</View>*/}
                <TextView style={{fontSize:10, color: global_mainColor.mainColor, marginRight:2, marginLeft:2}}>定金商品</TextView>
            </View>;
        }else if (typeCode == 'logistics') {
            productTypeView = logisticsView;
            if (data.addressType && data.addressType == 'merchant') {
                productTypeView = serviceView;
            }
        }else if (typeCode == 'service') {
            productTypeView = serviceView;
        }

        //价格区间
        var minprice = data.minPrice?util.fen2yuan(data.minPrice):"0";
        var maxprice = data.maxPrice?util.fen2yuan(data.maxPrice):"0";

        if (data.minPrice === undefined || data.minPrice === null) {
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
        }

        var price = minprice;
        // if(minprice != maxprice && maxprice !="0"){
        //     price = minprice + "-" +maxprice;
        // }

        var merchantHead = "";
        if(merchant && merchant.bgUrls && merchant.bgUrls.length>0){
            merchantHead = api.toSource(merchant.bgUrls[0]);
        }

        var total = null;
        if (data.total !== undefined) {
            total = data.total;
        }

        return (
            <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.openDetail)} style={[styles.line,styles.middle,{backgroundColor:"#f6f6f6",height:Display.w1(88),width:Display.w1(259),borderRadius:8}]}>
                <View>
                    <ImageCache width={Display.w1(88)} borderTopLeftRadius={8} borderBottomRightRadius={0} borderBottomLeftRadius={0} borderTopRightRadius={8}
                                height={Display.w1(88)} style={{resizeMode:'cover'}} source={api.toSource(fileImg)}/>
                </View>
                <View style={{height:Display.w1(80),marginLeft:Display.w1(8)}}>
                    <View style={{height:Display.w1(28),marginLeft:Display.w1(4), marginRight:Display.w1(4)}}>
                        <TextView style={{width:Display.w1(153), fontSize:14, color:'#202020'}} ellipsizeMode={"tail"} numberOfLines={2}>{data.title}</TextView>
                    </View>
                    <View style={[styles.line, styles.middle, {marginTop:Display.w1(6)}]}>
                        <View style={[styles.line, styles.bottom, styles.flex]}>
                            <TextView  style={{fontSize:12, color:"#ff6f00"}}>¥</TextView>
                            <TextView style={{fontSize:16, color:"#ff6f00"}}>{price}</TextView>
                        </View>
                    </View>
                    <View style={[styles.editLine, {marginTop:Display.w1(6)}]}>
                        {productTypeView}
                        <View style={[styles.centerView, {minWidth:Display.w1(40), marginLeft:Display.w1(5), borderWidth: 1, borderColor: "#37424d", borderRadius:4, paddingLeft:2, paddingRight:2}]}>
                            <TextView style={{fontSize:10, color:"#37424d"}}>{data && data.typeCodeName ? data.typeCodeName:""}</TextView>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

}

export default FurnitureProductItem;
