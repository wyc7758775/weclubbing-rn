import React from 'react';
import {
    DeviceEventEmitter,
    Image,
    TouchableOpacity,
    View
} from "react-native";
import {Component} from "react";
import Display from "../core/Display";
import api from '../core/api';
import styles from "../core/styles";
import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import util from "../core/util";
import press from "../core/press";
import Toast from "react-native-root-toast";
import NavView from "../core/NavView";
class ShoppingCartListItem extends Component {

    constructor(props) {
        super(props);
        this.state={
            buyNum:{},
            selectStockNum:1,
        }

    }
    static defaultProps = {
        data:null,
        selectPress:null,
        addCallBack:null,
    };
    props : {
        data:any,
        selectPress:any,
        addCallBack:any,
    };
    componentDidMount() {

    }
    componentWillUnmount() {

    }

    selectBtn =(skuKey)=>{
        if(this.props.selectPress){
            var selected = 1;
            if(this.props.data[skuKey]){
                if(this.props.data[skuKey].seleted){
                    if(this.props.data[skuKey].seleted == 1){
                        selected = 2;
                    }else{
                        selected = 1;
                    }
                }
            }
            this.props.selectPress(this.props.data,skuKey,selected)
        }
    }

    selectAll =(selected)=>{
        if(this.props.selectPress){
            for(let key in this.props.data){
                this.props.selectPress(this.props.data,key,selected,true)
            }

        }
    }

    getOtherSku = (data) =>{
        if(!data){
            return '';
        }
        let arr = [];
        try{
            let d = data.split('&');
            for(let i = 0;i < d.length;i++){
                let item  = d[i].split(':');
                if(item.length>1){
                    let obj = {}
                    obj.text = item[0];
                    obj.value = item[1];
                    arr.push(obj);
                }
            }
            return arr;
        }catch (e) {

        }
        return '';
    }

    //购买数量
    btnSubNum =(subNum,skuKey)=>{
        var data = this.props.data;
        //获取库存
        var selectStockNum = 0;
        var item = data[skuKey];


        if(item && item.event && item.event.product && item.event.product.skus){
            var skus = item.event.product.skus;
            for(var i = 0;i<skus.length;i++){
                if(skus[i].properties && item.skuProperties && skus[i].properties == item.skuProperties){
                    selectStockNum = skus[i].stock;
                    break;
                }
            }
        }

        //限制虚拟商品购买数量
        if(item && item.event && item.event.product && item.event.product.typeCodeEnum && item.event.product.typeCodeEnum == "VIRTUAL" && subNum>0){
            Toast.show('虚拟类型商品单次只能购买一个商品', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        var num = 0;
        if(item){
            num = item.num + subNum;
        }

        if(num < 1){
            Toast.show('购买数量不能小于1！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if(selectStockNum < num){
            Toast.show('库存不足', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if(this.props.addCallBack){
            this.props.addCallBack(skuKey,num);
        }

    }

    //标签类表
    tagsArr = (data)=>{
        var infoTags= [];
        var product = data.event && data.event.product ? data.event.product:null;
        var event = data.event;
        if(!product){
            return infoTags;
        }

        if(product.typeCode){
            let productName = '';
            if(product.typeCode == "service"){
                productName = '到店商品';
            }else if (product.typeCode == "logistics"){
                if (event && event.addressType && event.addressType == 'user') {
                    productName = '物流商品';
                }else if (event && event.addressType &&  event.addressType == 'merchant') {
                    productName = '到店商品';
                }

            }else if(product.typeCode == "virtual"){
                productName = '虚拟商品';
            }else if(product.typeCode == "deposit"){
                productName = '定金商品';
            }

            if(productName == '到店商品'){
                infoTags.push(
                    <View key={"tag_2"} style={[styles.centerView,{marginRight:Display.w1(8),paddingVertical:1,paddingHorizontal:Display.w1(5), borderRadius:6, backgroundColor:global_mainColor.mainColorOpacityBg}]}>
                        <TextView style={{fontSize:7, color:global_mainColor.mainColor}}>{productName}</TextView>
                    </View>
                )
            }else if (productName == '虚拟商品' || productName == '定金商品') {
                infoTags.push(
                    <View key={"tag_2"} style={[styles.centerView,{marginRight:Display.w1(8),paddingVertical:1,paddingHorizontal:Display.w1(5), borderRadius:6, backgroundColor:"#FFB74D10"}]}>
                        <TextView style={{fontSize:7, color:"#FFB74D"}}>{productName}</TextView>
                    </View>
                )
            }else {
                infoTags.push(
                    <View key={"tag_2"} style={[styles.centerView,{marginRight:Display.w1(8),paddingVertical:1,paddingHorizontal:Display.w1(5), borderRadius:6, backgroundColor:"#FF6F0010"}]}>
                        <TextView style={{fontSize:7, color:"#FF6F00"}}>{productName}</TextView>
                    </View>
                )
            }

            if(event.typeCode){
                let eventName = '';
                if(event.typeCode == 'original'){
                    eventName = '原价商品';
                }else if(event.typeCode == 'universalRebate'){
                    eventName = '全民赚佣';
                }else if(event.typeCode == 'inreward'){
                    eventName = '名片商城';
                }

                if (eventName) {
                    infoTags.push(
                        <View key={"event_tag_2"} style={[styles.centerView, {marginRight:Display.w1(8), paddingVertical:1, paddingHorizontal:Display.w1(5), borderRadius:6, backgroundColor:"#FF6F0010"}]}>
                            <TextView style={{color:"#FF6F00", fontSize:7}}>{eventName}</TextView>
                        </View>
                    )
                }
            }
        }
        return infoTags;
    }

    cartItem =(data,key)=>{
        if(!data){
            return null;
        }

        let skuKey = key;
        var seleted = data.seleted ? data.seleted:1;

        var title = ""
        if(data.event && data.event.title){
            title = data.event.title;
        }


        var tagsArr = this.tagsArr(data);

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

        //判断还有多少库存
        var selectStockNum = 0;
        if(data && data.event && data.event.product && data.event.product.skus){
            var skus = data.event.product.skus;
            for(var i = 0;i<skus.length;i++){
                if(skus[i].properties && data.skuProperties && skus[i].properties == data.skuProperties){
                    selectStockNum = skus[i].stock;
                    break;
                }
            }
        }

        var skuproperty = seSku && seSku.name ?  seSku.name:'';
        var otherSku = this.getOtherSku(data.customerOrderMemo);
        var otherSkuView = [];
        if(otherSku){
            for(let i = 0;i < otherSku.length;i++){
                if(otherSku[i].text && otherSku[i].value){
                    otherSkuView.push(
                        <TextView numberOfLines={1} style={[styles.fontNomal12,{width:Display.w1(206)}]}>{otherSku[i].text+":"+otherSku[i].value}</TextView>
                    )
                }
            }
        }
        var stringPrice = seSku && seSku.price ? util.fen2yuan(seSku.price,true):'0';
        var finalPrice =  seSku && seSku.price ? seSku.price:'0';

        var discountPrice = 0;
        //商品折扣
        var zekou = 0;
        if(data.coupons && data.coupons.length>0){
            for(var i = 0;i<data.coupons.length;i++){
                var item = data.coupons[i]
                discountPrice =discountPrice + item.value;
            }
        }

        if(discountPrice>0){
            finalPrice =util.fen2yuan(finalPrice-discountPrice,true);
        }else{
            finalPrice = util.fen2yuan(finalPrice,true);
        }

        var imageUrl = seSku && seSku.url ? api.toSource( seSku.url):'';
        //取默认图
        try{
            if (data.event && data.event.fileJson && !imageUrl) {
                var fileUrls = JSON.parse(data.event.fileJson).illustration;
                if (fileUrls[0] && util.isImage(fileUrls[0])) {
                    imageUrl = api.toSource(fileUrls[0]);
                }
            }
        }catch (e) {

        }


        var endTime =data.event && data.event.endTime ? util.timeChangeDateWithHour(data.event.endTime):'';

        var num = 0;
        if(data.num != null && data.num !=undefined){
            num = data.num;
        }
        if(selectStockNum < num){
            num = selectStockNum;
        }

        var timeOut = false;
        var nowTime = new Date().getTime();
        if(data.event && data.event.endTime){
            if(nowTime>data.event.endTime){
                timeOut = true;
            }
        }
        var status = -1;
        let statusName = '商品已失效';
        if(data.status && data.event  && data.event.product && data.event.product.store && data.event.product.store.status && data.event.status  && data.event.product.status && data.status == 1 && data.event.status ==1 && data.event.product.status == 1 && data.event.product.store.status == 1 && selectStockNum>0 && !timeOut){
            status = 1;
        }else{
            endTime = '商品已失效';
            statusName = '商品已失效';
            if(timeOut){
                endTime = '商品已过期';
                statusName = '商品已过期';
            }else if(selectStockNum<=0){
                endTime = '商品库存不足';
                statusName = '商品库存不足';
            }
        }
        var name = null;
        if(data.refUser && data.refUser.nickname && data.refUser.nickname.length>0){
            name = data.refUser.nickname.length >6? data.refUser.nickname.substring(0,5)+"..":data.refUser.nickname;
        }


        return(
            <TouchableOpacity activeOpacity={0.8} onPress={
                ()=>{
                    if(data){
                        if(data.event && data.event.code){
                            //console.log('data'+JSON.stringify(data))
                            if(status == 1){
                                if(data.event.typeCode != 'inreward'){
                                    //this.openView('MerchantProduct',{eventCode:data.event.code});
                                    if(data.event.merchant){
                                        util.touchRouterWechat(data.event.merchant.code,'event',{eventCode:data.event.code})
                                    }else{
                                        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{eventCode:data.event.code}});
                                    }

                                }else{
                                    let vars = data.vars;
                                    if(vars && vars.length>0){
                                        for(let i = 0;i<vars.length;i++){
                                            if(vars[i].keyName && vars[i].value && vars[i].keyName == "ref_user_code"){
                                                if(data.event.merchant){
                                                    util.touchRouterWechat(data.event.merchant.code,'event',{eventCode:data.event.code,clerk_code:vars[i].value})
                                                }else{
                                                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{eventCode:data.event.code,clerk_code:vars[i].value}});
                                                }
                                                //DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantProduct', options:{eventCode:data.event.code,clerk_code:vars[i].value}});

                                                break;
                                            }
                                        }
                                    }
                                }
                            }else{
                                Toast.show(statusName, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                            }

                            // if(data.refUser){
                            //     this.openView('MerchantProduct',{eventCode:data.event.code,clerk_code:data.refUser});
                            // }else{
                            //
                            // }
                        }
                    }
                }
            } key={'item'+data.id} style={{width:'100%'}}>

                <View style={[styles.line,styles.middle, {width:'100%',marginTop:Display.w1(15),paddingBottom:Display.w1(10)}]}>
                    <TouchableOpacity onPress={
                        ()=>{
                            this.selectBtn(skuKey);
                        }
                    } style={[styles.centerView,{paddingHorizontal:Display.w1(8)}]}>
                        {
                            seleted == 2 ?
                                <Image source={require('../img/icon/checkbox_select.png')} style={{resizeMode:'contain',width:Display.w1(20),height:Display.w1(20)}}></Image> :
                                <Image source={require('../img/merchant/dotUnselect.png')}  style={{resizeMode:'contain',width:Display.w1(20),height:Display.w1(20)}}></Image>
                        }

                    </TouchableOpacity>
                    <TouchableOpacity style={{marginLeft:Display.w1(4)}}
                        onPress={
                            ()=>{
                                this.selectBtn(skuKey);
                            }}
                    >
                        <ImageCache source={imageUrl} borderRadius={8} width={Display.w1(90)} height={Display.w1(90)}></ImageCache>
                        {
                            status != 1?
                                <View style={[styles.centerView,styles.absolute,{backgroundColor:"#00000070",borderRadius:8,width:Display.w1(90),height:Display.w1(90)}]}>
                                    <TextView style={[styles.fontWhiteTitle16]}>已失效</TextView>
                                </View>:null
                        }
                    </TouchableOpacity>

                    <View style={{marginLeft:Display.w1(12), marginRight:Display.w1(8), flex:1}}>
                        <TextView numberOfLines={1} style={{fontSize:11, color:"#37424D", width:Display.w1(175)}}>{title}</TextView>
                        <View style={{flex:1}}></View>
                        <View style={styles.line}>
                            <View style={{backgroundColor:'#80808005', borderRadius:8, paddingVertical:1, paddingHorizontal:Display.w1(5)}}>
                                <TextView numberOfLines={1} style={{fontSize:10, color:"#37424D", maxWidth:Display.w1(173)}}>{skuproperty}</TextView>
                            </View>
                            <View style={styles.flex}/>
                        </View>
                        {
                            otherSkuView
                        }
                        <View style={{flex:1}}></View>
                        <View style={[styles.line,styles.middle]}>
                            <View style={[styles.line,{flex:1}]}>
                                {
                                    discountPrice>0?
                                        <View>
                                            <View style={[styles.line]}>
                                                <View>
                                                    <View style={{flex:1}}></View>
                                                    <TextView style={[styles.fontRed12,{marginRight:2,marginBottom:3}]}>¥</TextView>
                                                </View>
                                                <TextView style={[styles.fontRedTitle18]}>{finalPrice}</TextView>
                                            </View>
                                            <View>
                                                <View style={{flex:1}}></View>
                                                <TextView style={[styles.fontNomal10,{marginLeft:Display.w1(6),marginBottom:3,textDecorationLine:'line-through'}]}>原价¥{stringPrice}</TextView>
                                            </View>
                                        </View>
                                        :
                                        <View style={[styles.line]}>
                                            <View>
                                                <View style={{flex:1}}></View>
                                                <TextView style={{fontSize:10,color:'#FF6F00'}}>¥</TextView>
                                            </View>
                                            <TextView style={[styles.fontOrange12]}>{stringPrice}</TextView>
                                        </View>
                                }
                            </View>
                            {
                                status == 1 ?
                                    <View style={[styles.absolute,styles.line, styles.middle,{right:0}]}>
                                        <TouchableOpacity style={[styles.centerView, {width:Display.w1(20), height:Display.w1(20)}]}
                                                          onPress={()=>{
                                                              this.btnSubNum(-1,skuKey)
                                                          }}
                                        >
                                            {
                                                num == 1?
                                                    <Image source={require("../img/merchant/icon_minus.png")} style={{width:Display.w1(10),height:Display.w1(10), tintColor:'#d8d8d8'}}></Image>
                                                    :
                                                    <Image source={require("../img/merchant/icon_minus.png")} style={{width:Display.w1(10),height:Display.w1(10)}}></Image>
                                            }
                                        </TouchableOpacity>
                                        <View style={[styles.centerView,{minWidth:Display.w1(40), paddingHorizontal:Display.w1(2), borderRadius:2, backgroundColor:"#F6F7F8"}]}>
                                            <TextView style={{fontSize:14, color:'#000000'}}>{num}</TextView>
                                        </View>
                                        <TouchableOpacity style={[styles.centerView, {width:Display.w1(20), height:Display.w1(20)}]}
                                                          onPress={
                                                              ()=>{
                                                                  this.btnSubNum(1,skuKey)
                                                              }}
                                        >
                                            <Image source={require("../img/merchant/icon_plus.png")} style={{width:Display.w1(10),height:Display.w1(10)}}></Image>
                                        </TouchableOpacity>
                                    </View>:null
                            }

                        </View>
                        <View style={{flex:1}}></View>
                        <View style={[styles.line,styles.middle]}>
                            {tagsArr}
                        </View>
                    </View>
                </View>
                {
                    status==1 && endTime ?
                        <View style={[styles.line,styles.middle,{marginLeft:Display.w1(38),marginRight:Display.w1(10),marginBottom:Display.w1(4)}]}>
                            {
                                data && data.event && data.event.product && data.event.product.typeCode == "deposit"?
                                    <View style={[styles.line,styles.middle,{flex:1, height:Display.w1(30)}]}>
                                        <Image source={require('../img/merchant/endIcon.png')} style={{width:Display.w1(48),height:Display.w1(14),resizeMode:'contain'}}></Image>
                                        <TextView style={[styles.fontNomal12,{marginLeft:4}]}>商品将在{endTime}结束</TextView>
                                    </View>:null
                            }


                            {
                                name ?
                                    <TextView style={[styles.fontNomal12,{height:Display.w1(30)}]}>由{name}分享</TextView>:null
                            }

                        </View>:
                        <View style={[styles.line,styles.middle,{marginLeft:Display.w1(38),marginRight:Display.w1(10),marginBottom:Display.w1(4)}]}>
                            {
                                data && data.event && data.event.product && data.event.product.typeCode == "deposit"?
                                    <View style={[styles.line,styles.middle,{flex:1, height:Display.w1(30)}]}>
                                        <Image source={require('../img/merchant/endIcon.png')} style={{width:Display.w1(48),height:Display.w1(14),resizeMode:'contain'}}></Image>
                                        <TextView style={[styles.fontRed12,{marginLeft:4}]}>{endTime}</TextView>
                                    </View>:null
                            }
                            {
                                name ?
                                    <TextView style={[styles.fontNomal12,{height:Display.w1(30)}]}>由{name}分享</TextView>:null
                            }
                        </View>
                }
            </TouchableOpacity>
        )
    }


    merchantItem =(data)=>{
        if(!data){
            return (
                <View style={[styles.line,styles.middle,{height:Display.w1(30)}]}>
                    <Image source={require('../img/merchant/mHomeIcon.png')}  style={{width:Display.w1(16),height:Display.w1(16)}}></Image>
                    <TextView numberOfLines={1} style={[styles.fontDeepMid12,{width:Display.w1(325),marginLeft:Display.w1(8)}]}>商家名称</TextView>
                </View>
            )
        }
        var name = '商家名称';
        let merchantBg = '';
        let selected = 2;
        let merchantCode = '';
        let merchantType = null
        for(let index in data){
            let item = data[index];
            if(item){
                if(item.event && item.event.merchant){
                    merchantType = item.event.merchant.merchantType
                    if(item.event.merchant.name){
                        name = item.event.merchant.name;
                    }
                    if(item.event.merchant.code){
                        merchantCode = item.event.merchant.code;
                    }
                    if(item.event.merchant.headimg){
                        merchantBg = api.toSource(item.event.merchant.headimg);
                    }
                }
                if(item.seleted && item.seleted != 2){
                    selected = 1;
                }
            }
        }



        return(
            <View style={[styles.line,styles.middle,{height:Display.w1(46)}]}>
                <TouchableOpacity onPress={
                    ()=>{
                        if(selected == 1){
                            this.selectAll(2);
                        }else{
                            this.selectAll(1);
                        }

                    }
                } style={[styles.line,styles.middle,{paddingHorizontal:Display.w1(8), height:'100%'}]}>
                    {
                        selected == 2 ?
                            <Image source={require('../img/icon/checkbox_select.png')} style={{resizeMode:'contain',width:Display.w1(20),height:Display.w1(20)}}></Image> :
                            <Image source={require('../img/merchant/dotUnselect.png')}  style={{resizeMode:'contain',width:Display.w1(20),height:Display.w1(20)}}></Image>
                    }
                </TouchableOpacity>

                <View style={{marginLeft:Display.w1(4)}}>
                    <ImageCache resizeMode={'cover'} thumbnailRatio={0.8} borderRadius={4} width={Display.w1(16)} height={Display.w1(16)} source={merchantBg}></ImageCache>
                </View>
                <TouchableOpacity onPress={()=>{
                    if (merchantType && merchantType === '365') return
                    // if(item.event && item.event.merchant.merchantType === '365') return
                    //DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GuideRealEstate', options:{code:merchantCode}});
                    util.touchRouterWechat(merchantCode,'home',  {code:merchantCode});

                }}>
                    <TextView numberOfLines={1} style={{width:Display.w1(280), marginLeft:Display.w1(8), fontSize:12, color:"#000000"}}>{name}</TextView>
                </TouchableOpacity>
            </View>
        )
    }
    render() {
        var item = this.props.data;
        if(!item){
            return<View/>
        }
        var merchantView  = this.merchantItem(item);
        var viewArr = [];
        for(let index in item){
            viewArr.push(this.cartItem(item[index],index));
            viewArr.push(<View key={"shopLine"+index} style={{marginLeft:Display.w1(12), width:Display.w1(320), height:0.6, backgroundColor:"#EEEEEE"}}></View>)
        }
        if(viewArr.length>1 && viewArr.length % 2 == 0){
            viewArr.pop()
        }

        return (
            <View style={{borderRadius:12, marginLeft:Display.w1(16), marginRight:Display.w1(16), marginTop:Display.w1(12), width:Display.w1(343), backgroundColor:'#ffffff'}}>
                {merchantView}
                {viewArr}
                <View style={{height:Display.w1(6)}}/>
                {/*<View style={{backgroundColor:'#ffffff',marginBottom:Display.w1(6)}}>*/}
                    {/**/}
                {/*</View>*/}
            </View>
        );
    }
};

export default ShoppingCartListItem;
