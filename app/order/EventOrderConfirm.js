import NavView from "../core/NavView";
import React from 'react';
import MultiView from "../component/multiview/index";
import {DeviceEventEmitter, Image, KeyboardAvoidingView, TouchableOpacity, View} from "react-native";
import styles from "../core/styles";
import ScrollView from "../component/scrollview/index";
import TitleBar from "../component/TitleBar";
import * as Display from "../core/Display";
import ArrowRight from "../component/ArrowRight";
import TextView from "../component/TextView";
import Divider from "../component/Divider";
import * as press from "../core/press";
import constant from "../core/constant";
import TextInput from "../component/textinput/index";
import api from "../core/api";
import * as util from "../core/util";
import Toast from "react-native-root-toast";
import * as MerchantUtilMap from "../MerchantUtilMap";
import PopupWindow from "../component/PopupWindow";
import DropDownMenu from "../component/DropDownMenu";
import CustomerOrderDetail from "./CustomerOrderDetail";

//确认订单页面
class EventOrderConfirm extends NavView {
    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;

        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        this.discount = "YES";
        if (this.props.navigation.state.params && this.props.navigation.state.params.discount){
            this.discount = this.props.navigation.state.params.discount;
        }

        this.state = {
            status:"content",
            note:"",
            buyNum:1,
            data:this.data,
            selectAddress:null,
            discountSelect:0,
            discounts:[],
            address:null,
            showMapSelect:false,
            mapArray:[],
            mapTitle:[],
        };

    }

    componentDidMount() {
        //获取可用优惠券
        if(this.state.data && this.state.data.productCode && this.discount && this.discount == "YES"){
            api.coupon_mylist(this.state.data.productCode,this.getCouponSuccess,this.getCouponError);
        }

        //获取默认收货地址
        if(this.state.data && this.state.data.product && this.state.data.product.typeCode){
            if(this.state.data.product.typeCode == "logistics"){
                api.customer_address_default(this.getAddressSuccess,this.getAddressError);
            }
        }

        if(this.state.data){
            this.textMapInstalled();
        }
    }

    componentWillUnmount(){
        // 移除监听
    }

    submit = () =>{
        var param = {};
        //收货地址，如果是物流服务
        if(this.state.data.product.typeCode == "logistics" && !this.state.address){
            Toast.show('请选择收货地址！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        //名字，地址，电话
        if(this.state.data && this.state.data.product && this.state.data.product.typeCode == "logistics"){
            //param.address = this.state.address.address;
            var province = this.state.address.provinceName ? this.state.address.provinceName:"";
            var city = this.state.address.cityName ? this.state.address.cityName:"";
            var area = this.state.address.areaName ?this.state.address.areaName:"";
            var ad = this.state.address.address ? this.state.address.address:"";
            param.address = province+city+area+ad;
            param.phone = this.state.address.phone;
            param.linkman = this.state.address.linkman;
            param.userCode = this.state.address.userCode;
            param.lng = 0;
            param.lat = 0;
        }

        //如果是到店服务,把到店地址赋值上去
        if(this.state.data && this.state.data.product && this.state.data.product.typeCode == "service"){
            if(this.state.data && this.state.data.address && this.state.data.lng && this.state.data.lat){
                param.address = this.state.data.address;
                param.lng = this.state.data.lng;
                param.lat = this.state.data.lat;
            }else{
                param.address = this.state.data.merchant.addr;
                param.lng = this.state.data.merchant.lng;
                param.lat = this.state.data.merchant.lat;
            }
        }
        //收货地址，如果是物流服务
        if(!this.state.data || !this.state.data.productCode){
            Toast.show('获取产品信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        param.productCode = this.state.data.productCode;
        //备注
        param.customerOrderMemo = this.state.note;
        //获取价格
        if(!this.state.data.product || !this.state.data.product.price){
            Toast.show('获取价格信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        //价格和数量
        param.price = this.state.data.product.price;
        if(this.state.buyNum <= 0){
            Toast.show('购买数量不能少于1', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        param.num = this.state.buyNum;

        //优惠券代码
        if(this.state.discounts.length>0){
            var arr= []
            for(var i = 0;i<this.state.discounts.length;i++) {
                var item = this.state.discounts[i]
                arr.push(item.id);
            }
            param.couponIds = JSON.stringify(arr);
        }
        if(this.state.data.product && !this.state.data.product.name){
            param.productName = this.state.data.title;
        }

        if(this.state.data && this.state.data.code && this.state.data.typeCode){
            param.eventCode = this.state.data.code;
            if(this.state.data.typeCode == "discount"){
                this.setState({status:"loading"});
                api.discount_order_new(param,this.submitSuccess,this.submitError);
            }else if(this.state.data.typeCode == "reward"){
                this.setState({status:"loading"});
                api.reward_order_new(param,this.submitSuccess,this.submitError);
            }else if(this.state.data.typeCode == "inreward"){
                this.setState({status:"loading"});
                api.internalRewardOrderNew(param,this.submitSuccess,this.submitError);
            }
            else{
                this.setState({status:"loading"});
                api.customer_order_new(param,this.submitSuccess,this.submitError);
            }
        }
    }

    submitSuccess = (status, resultCode, message, data) =>{
        this.setState({status:"content"});
        if(data && this.state.data && this.state.data.product){
            Toast.show('订单提交成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            ///通知刷新列表
            DeviceEventEmitter.emit('merchantTaskNew');
            var goBackKey = this.goBackKey ? this.goBackKey : this.props.navigation.state.key;
            this.openView("CustomerOrderDetail",{orderCode:data, go_back_key:goBackKey});
        }
    }

    submitError = (status, resultCode, message, data) =>{
        this.setState({status:"content"});
        Toast.show('提交失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }


    getCouponSuccess = (status, resultCode, message, data) => {
        if(data){
            this.setState({discounts:data});
        }
    }

    getCouponError = (status, resultCode, message, data) => {

    }

    getAddressSuccess =(status, resultCode, message, data)=>{
        if(data){
            this.setState({address:data});
        }
    }
    getAddressError = (status, resultCode, message, data) =>{

    }

    setCount = (num) => {
        var num = this.state.buyNum + num;
        if(num < 1){
            Toast.show('购买数量不能小于1！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(this.state.data && this.state.data.product && this.state.data.product.stock < num){
            Toast.show('库存不足', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        this.setState({buyNum:num});
    }

    selectAdrr = () =>{
        this.openView("MineAddress",{getAddress:this.getAddress});
    }
    getAddress = (data) =>{
        this.setState({address:data});
    }


    ///地图处理
    //检测手机上安装了哪些地图
    textMapInstalled = () =>{
        if(this.state.data && this.state.data.merchant){
            MerchantUtilMap.findEvents(this.state.data.merchant.lng+"",this.state.data.merchant.lat+"",
                this.state.data.merchant.addr,(events)=>{
                    var array = [];
                    events.map(
                        (index, item) => {
                            array.push(index.title);
                        }
                    )
                    this.setState({mapArray:events,mapTitle:array});
                })
        }

    }
    showMap = () =>{
        // if(this.state.mapTitle.length>0){
        //     this.setState({showMapSelect:true});
        // }else{
        //     Toast.show('未检测到您手机安装有高德，百度，腾讯等地图软件', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        // }
        if(this.state.data && this.state.data.address && this.state.data.lng && this.state.data.lat){
            this.openView('LocationFullScreen',{location:{lng:this.state.data.lng, lat:this.state.data.lat, addr:this.state.data.address, name:this.state.data.title}});

        }else{
            if(this.state.data && this.state.data.merchant){
                this.openView('LocationFullScreen',{location:{lng:this.state.data.merchant.lng, lat:this.state.data.merchant.lat, addr:this.state.data.merchant.addr, name:this.state.data.title}});
            }

        }
    }
    showMapOff = () =>{
        this.setState({showMapSelect:false});
    }

    //拉起第三方地图
    showMapLineOff = (line) =>{
        if(line>=0 && this.state.data && this.state.data.merchant){
            MerchantUtilMap.addEvent(this.state.mapArray[line].title,this.state.mapArray[line].url
                ,this.state.data.merchant.lng+"",this.state.data.merchant.lat+"",this.state.data.merchant.addr);
        }
        this.setState({showMapSelect:false});
    }

    //订单地址item
    addressView=()=>{

        var isOnline = true;
        if(this.state.data && this.state.data.product && this.state.data.product.typeCode){
            if(this.state.data.product.typeCode == "logistics"){
                isOnline = true;
            }else{
                isOnline = false;
            }
        }
        var addr =this.state.address;
        var maddr = "";
        if(this.state.data && this.state.data.merchant){
            maddr = this.state.data.merchant.addr;
        }
        if(this.state.data && this.state.data.address && this.state.data.lng && this.state.data.lat){
            maddr = this.state.data.address;
        }

        if(isOnline && addr){
            var province = addr.provinceName ? addr.provinceName:"";
            var city = addr.cityName ? addr.cityName:"";
            var area = addr.areaName ?addr.areaName:"";
            var ad = addr.address ? addr.address:"";
            maddr = province+city+area+ad;
        }

        return(
            <View>
                {
                    isOnline ?
                        <TouchableOpacity onPress={press.onPress(this.selectAdrr)} style={[styles.line,styles.middle,{paddingRight:Display.w(40),paddingLeft:Display.w(40),height:Display.w1(90)}]}>
                            <Image source={require("../img/home/locationIcon.png")} style={{width:Display.w1(19),height:Display.w1(19)}}></Image>
                            <View style={{width:Display.w1(16)}}></View>
                            {
                                addr ?
                                    <View style={{width:Display.w1(270)}}>
                                        <View style={[styles.line,styles.middle]}>
                                            <TextView style={[styles.fontTitle16]}>{addr.linkman}</TextView>
                                            <View style={{width:Display.w1(16)}}></View>
                                            <TextView style={[styles.fontNomal14]}>{addr.phone}</TextView>
                                        </View>
                                        <View style={{height:Display.w1(4)}}></View>
                                        <TextView numberOfLines={2}  style={[styles.fontDeep14]}>{maddr}</TextView>
                                    </View>:
                                    <View style={{width:Display.w1(270)}}>
                                        <View style={[styles.line,styles.middle]}>
                                            <TextView style={[styles.fontTitle16]}>请填写收货地址</TextView>
                                        </View>
                                    </View>
                            }
                            <View style={{flex:1}}>
                            </View>
                            <ArrowRight/>
                        </TouchableOpacity>:
                        <View style={[styles.line,styles.middle,{paddingRight:Display.w(40),paddingLeft:Display.w(40),height:Display.w1(90)}]}>
                            <Image source={require("../img/merchant/express.png")} style={{width:Display.w1(19),height:Display.w1(19)}}></Image>
                            <View style={{width:Display.w1(16)}}></View>
                            <View style={[styles.line,styles.middle,{width:Display.w1(240),height:Display.w1(45)}]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={2} style={[styles.fontNomal16]}>{maddr}</TextView>
                            </View>
                            <View style={{flex:1}}></View>
                            <TouchableOpacity onPress={this.showMap} style={[styles.line,styles.middle]}>
                                <Image source={require("../img/merchant/Navigation.png")} style={{width:Display.w1(16),height:Display.w1(16)}}></Image>
                                <View style={{width:Display.w1(10)}}></View>
                                <TextView style={[styles.fontBlue16]}>导航</TextView>
                            </TouchableOpacity>
                            <View style={{width:Display.w1(8)}}></View>
                        </View>
                }
            </View>

        )
    }
    //商品信息item
    productView=()=>{

        var title = "产品标题描述";
        if(this.state.data && this.state.data.title){
            title = this.state.data.title;
        }
        var price = null;
        var priceNatrue = null;
        if(this.state.data && this.state.data.product && this.state.data.product.price){
            priceNatrue = util.fen2yuan(this.state.data.product.price);
            price = priceNatrue;
        }
        if(this.state.data && priceNatrue && this.state.data.discountPrice){
            price = util.fen2yuan(this.state.data.product.price - this.state.data.discountPrice);
        }

        var detail = "商品详细特色说明或规格说商品详细特色说明...";
        if(this.state.data && this.state.data.product && this.state.data.product.description){
            detail = this.state.data.product.description;
        }

        var image = require("../img/sharePageBg.jpg");
        if(this.state.data && this.state.data.product && this.state.data.product.fileJson){
            try{
                var file = JSON.parse(this.state.data.product.fileJson);
                image = api.toSource(file.illustration[0]);
            }catch (e) {

            }

        }
        var share = null;
        if(this.state.data && this.state.data.typeCodeName){
            share = this.state.data.typeCodeName;
        }
        var jtype = "店内分享折扣";
        var arr = []
        if(this.state.discounts.length>0){
            for(var i = 0;i<this.state.discounts.length;i++){
                var item = this.state.discounts[i]
                var num = 1;
                if(item.operation && item.operation == "add"){
                    num = 1;
                }else if(item.operation && item.operation == "add_and_multiply"){
                    num = this.state.buyNum;
                }
                var zhekou = util.fen2yuan(item.value*num);
                arr.push(
                    <View key={"juan"+i}>
                        <Divider height={0.6} backgroundColor={"#f4f4f4"}/>
                        <View style={[styles.line,styles.middle,{height:Display.w1(45)}]}>
                            <TextView style={[styles.fontTitle16]}>优惠券</TextView>
                            <View style={{flex:1}}></View>
                            <TextView style={[styles.fontNomal16]}>{item.name}</TextView>
                            <View style={{width:Display.w1(8)}}></View>
                            <TextView style={[styles.fontRed16]}>-¥{zhekou}</TextView>
                        </View>
                    </View>
                )
            }

        }

        return(
            <TouchableOpacity onPress={press.onPress(this.onPressDetails)} activeOpacity={0.9}  style={[{
                backgroundColor:"#ffffff",paddingRight:Display.w(40),paddingLeft:Display.w(40)
            }]}>

                <View style={[{marginTop:Display.w(40),marginBottom:Display.w(40),backgroundColor:"#ffffff"}]} >
                    <View style={[styles.line,{height:Display.w1(96)}]}>
                        <View style={[styles.marginBottom8,styles.marginRight8]}>
                            <Image style={[{width:Display.w1(96),height:Display.w1(96),borderRadius:2}]} source={image}/>
                        </View>
                        <View style={[styles.flex]}>
                            <View style={[styles.line]}>
                                <View style={{width:Display.w1(220)}}>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle16]}>{title}</TextView>
                                </View>
                            </View>
                            <View style={[styles.line,styles.paddingTop6]}>
                                <View style={{width:Display.w1(220)}}>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={2} style={[styles.fontLight14]}>{detail}</TextView>
                                </View>
                            </View>
                            <View style={{flex:1}}></View>
                            <View style={[styles.line,styles.middle,{marginBottom:4}]}>
                                {
                                    arr.length>0 ?
                                        <View style={[styles.line,styles.middle]}>
                                            <TextView style={[styles.fontRed18]}>¥{price}</TextView>
                                            <View style={{width:Display.w1(8)}}></View>
                                            <TextView  style={[styles.fontNomal14,{textDecorationLine:'line-through'}]}>¥{priceNatrue}</TextView>
                                        </View>:
                                        <View>
                                            <TextView  style={[styles.fontNomal16]}>¥{priceNatrue}</TextView>
                                        </View>

                                }
                                <View style={{width:Display.w1(16)}}></View>
                                {
                                    share ?
                                        <View style={[styles.line,styles.middle,styles.center,{width:Display.w1(72),height:Display.w1(22)
                                            ,borderRadius: 2,
                                            backgroundColor: "#fff8f8",
                                            borderStyle: "solid",
                                            borderWidth: 1,
                                            borderColor: "#fb5c56"}]}>
                                            <TextView style={[styles.fontRed14]}>{share}</TextView>
                                        </View>:null
                                }

                            </View>
                        </View>
                    </View>
                </View>
                <Divider height={0.6} backgroundColor={"#f4f4f4"}/>
                <View style={[styles.line,styles.middle,{height:Display.w1(45)}]}>
                    <TextView style={[styles.fontTitle16]}>购买数量</TextView>
                    <View style={{flex:1}}></View>
                    <View style={[styles.line,styles.middle]}>
                        <TouchableOpacity onPress={press.onPress(this.setCount,-1)}>
                            <Image source={require("../img/merchant/reduce.png")} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                        </TouchableOpacity>
                        <View style={{width:Display.w1(10)}}></View>
                        <TextView style={[styles.fontDeep18]}>{this.state.buyNum}</TextView>
                        <View style={{width:Display.w1(10)}}></View>
                        <TouchableOpacity onPress={press.onPress(this.setCount,1)}>
                            <Image source={require("../img/merchant/plus.png")} style={{width:Display.w1(20),height:Display.w1(20)}}></Image>
                        </TouchableOpacity>
                    </View>

                </View>
                {
                    arr
                }

                <Divider height={0.6} backgroundColor={"#f4f4f4"}/>
                <KeyboardAvoidingView
                    behavior="padding"
                    keyboardVerticalOffset={150}
                >
                    <View style={[styles.line,styles.middle,{height:Display.w1(45)}]}>
                        <TextView style={[styles.fontTitle16]}>买家留言</TextView>
                        <View style={{width:Display.w1(8)}}></View>
                        <TextInput onChangeText={(value) => {this.setState({note:value})}}
                                   placeholder="选填：填写留言"
                                   underlineColor='#32323200'
                                   value={this.state.note}
                                   style={[{height:Display.w1(45),width:Display.w1(270)}]}/>
                    </View>
                </KeyboardAvoidingView>

            </TouchableOpacity>
        )


    }

    orderSubmit = () =>{

        var zhekou = 0;
        if(this.state.discounts.length>0){
            var z = 0;
            for(var i = 0;i<this.state.discounts.length;i++) {
                var item = this.state.discounts[i];
                if(item.operation && item.operation == "add"){
                    z = z + item.value;
                }else if(item.operation && item.operation == "add_and_multiply"){
                    z = z + item.value*this.state.buyNum;
                }
            }
            zhekou = z;
        }

        var total = "--";
        if(this.state.data && this.state.data.product && this.state.data.product.price){
            total = util.fen2yuan(this.state.data.product.price*this.state.buyNum  - zhekou);
        }

        return(
            <View style={[{backgroundColor:"#ffffff",bottom:0,width:constant.WINDOW.width}]}>
                <Divider backgroundColor={"#eeeeee"}/>
                <View style={[styles.line,styles.middle,{height:Display.w1(49)}]}>
                    <View style={[styles.line,styles.middle,{flex:2,height:Display.w1(49)}]}>
                        <View style={{width:Display.w1(16)}}></View>
                        <TextView style={[styles.fontTitle16]}>合计：</TextView>
                        <TextView style={[styles.fontRed16]}>¥{total}</TextView>
                        <View style={{width:Display.w1(12)}}></View>
                        {
                            zhekou ?
                                <TextView style={[styles.fontLight14]}>优惠¥{util.fen2yuan(zhekou)}</TextView>:null
                        }
                    </View>
                    <TouchableOpacity onPress={press.onPress(this.submit)} style={[styles.middle,styles.center,{flex:1,backgroundColor:"#fb5c56",height:Display.w1(49)}]}>
                        <TextView style={[styles.fontWhite18]}>提交订单</TextView>
                    </TouchableOpacity>
                </View>
            </View>
            )

    }



    renderContentView = () => {
        var addressView = this.addressView();
        var productView = this.productView();
        var orderSubmit = this.orderSubmit();
        return (
            <View style={[styles.container]}>
                <ScrollView>
                    {addressView}
                    <Divider height={Display.w1(10)} backgroundColor={"#f4f4f4"}/>
                    {productView}
                    <Divider height={0.8} backgroundColor={"#f4f4f4"}/>
                </ScrollView>
                {
                    this.state.showMapSelect ?
                        <PopupWindow visible={this.state.showMapSelect} onClose={this.showMapOff} backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width, bottom:0}]}>
                                <DropDownMenu callback={this.showMapLineOff} mText = {this.state.mapTitle} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :
                        null
                }
                {orderSubmit}
            </View>
        )
    }


    render() {

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"确认订单"}/>
                <MultiView status={this.state.status}   renderContentView={this.renderContentView}/>
            </View>
        );
    }
}
export default EventOrderConfirm;