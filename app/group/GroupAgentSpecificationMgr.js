'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import PropTypes from 'prop-types';
import React, {Component} from 'react';
import {View, TouchableOpacity, Modal, FlatList, Dimensions, DeviceEventEmitter,Platform, PixelRatio, Image} from 'react-native';

import Toast from "react-native-root-toast";
import RNMediaPicker from "react-native-media-picker";

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import util from "../core/util"
import ScrollView from "../component/scrollview";
import constant from "../core/constant";
import Display from "../core/Display";
import TextView from "../component/TextView";
import ActionX from "../component/ActionX";
import TitleBar from "../component/TitleBar";
import TextInput from "../component/textinput";
import ArrowRight from "../component/ArrowRight";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

var arrSpecification = ['尺寸', '型号', '款式', '器型','材质', '口味','色号', '适用人群','颜色', '容量', '花型', '尺码', '地点', '香型', '货号', '组合',
    '成份', '版本', '度数', '运营商', '属性', '重量', '地区', '套餐', '类别', '适用年龄', '品类', '功效'];

//商品规格 代理商品
class GroupAgentSpecificationMgr extends NavView {

    constructor(props) {
        super(props);

        this.onPress = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPress){
            this.onPress = this.props.navigation.state.params.onPress;
        }

        //玩法
        this.activityType = 'discount';//['discount', 'reward', 'discountReward']
        if (this.props.navigation.state.params && this.props.navigation.state.params.activityType){
            this.activityType = this.props.navigation.state.params.activityType;
        }

        var skuArrData = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.skuArrData){
            skuArrData = this.props.navigation.state.params.skuArrData;
        }

        var skuInputArr = [];
        for (var i = 0; i < skuArrData.length; i++) {
            var data = {};
            if (skuArrData[i].price) {
                data.price = util.fen2yuan(skuArrData[i].price, true);
            }
            if (skuArrData[i].bonus) {
                data.bonus = util.fen2yuan(skuArrData[i].bonus, true);
            }
            if (skuArrData[i].priceDis) {
                data.priceDis = util.fen2yuan(skuArrData[i].priceDis, true);
            }
            data.channelPrice = util.fen2yuan(skuArrData[i].channelPrice, true);
            data.url = skuArrData[i].url;
            data.name = skuArrData[i].name;
            data.stock = skuArrData[i].stock;
            skuInputArr.push(data);
        }

        var specList = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.specList){
            specList = this.props.navigation.state.params.specList;
        }

        this.state = {
            bShowBatchInput:false,
            editCusNameIndex:null,
            inputCusName:'',
            batchPrice:'',
            batchPriceDis:'',
            batchBonus:'',
            batchImg:'',
            refresh:false,
            selectSpecificationArr:[],      //弹框选择规格类型数组  index
            skuArr:skuArrData,                //接口sku数组
            skuInputArr:skuInputArr,
            specificationDetailArr:[],      //两种规格自定义标签组合二维数组
            specificationDetailNameMap:{},  //specificationDetailArr 的name - index
            specList:specList,                  //货源规格
            warnShowSkuIndex:-1,    //错误提示index
            warnShowType:'',        //错误提示框类型
        };
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    showBatchInput = () => {
        if (this.state.skuInputArr.length == 0) {
            Toast.show('请先添加规格', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        this.setState({bShowBatchInput:!this.state.bShowBatchInput, batchPrice:'', batchPriceDis:'', batchBonus:'', batchImg:''});
    }

    IsReward = () => {
        if (this.activityType == 'reward' || this.activityType == 'discountReward') {
            return true;
        }
        return false;
    }

    IsDiscount = () => {
        if (this.activityType == 'discount' || this.activityType == 'discountReward') {
            return true;
        }
        return false;
    }

    /**
     * 数字型字符串
     * @param v
     * @returns {*}
     */
    number = (v)=>{
        var s = v + "";
        s = s.replace(/[^\d.]/g, "");
        //必须保证第一位为数字而不是.
        s = s.replace(/^\./g, "");
        //保证只有出现一个.而没有多个.
        s = s.replace(/\.{2,}/g, ".");
        //保证.只出现一次，而不能出现两次以上
        s = s.replace(".", "$#$").replace(/\./g, "").replace("$#$", ".");
        return s;
    }

    check = (data) => {
        var bReward = this.IsReward();
        var bDiscount = this.IsDiscount();

        //检查金额，库存是否填写
        if (data.price.length == 0) {
            Toast.show('请填写单价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'price'};
        }
        if (!util.checkYuan(data.price)) {
            return {result:false, type:'price'};
        }

        if (bDiscount && data.priceDis.length == 0) {
            Toast.show('请填写折扣价格', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'priceDis'};
        }
        if (bDiscount && !util.checkYuan(data.priceDis)) {
            return {result:false, type:'priceDis'};
        }

        if (bReward && data.bonus.length == 0) {
            Toast.show('请填写佣金金额', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'bonus'};
        }

        if (bReward && !util.checkYuan(data.bonus, false)) {
            return {result:false, type:'bonus'};
        }

        //判断金额是否正确
        var price = parseFloat(data.price);
        var priceDis = parseFloat(data.priceDis);
        var bonus = parseFloat(data.bonus);

        for (var i = 0; i < this.state.skuInputArr.length; i++) {
            var channelPrice = this.state.skuInputArr[i].channelPrice
            if (price <= channelPrice) {
                Toast.show('原价不能小于渠道价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return {result:false, type:'price'};
            }
            if ((bDiscount && priceDis <= channelPrice)) {
                Toast.show('折后价不能小于渠道价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return {result:false, type:'priceDis'};
            }
            // if ((bReward && bonus <= price - channelPrice)) {
            //     Toast.show('佣金金额需小于渠道价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            //     return {result:false, type:'bonus'};
            // }
        }

        if (price > 10000000) {
            Toast.show('原价不能超过 1千万', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'price'};
        }
        if (priceDis > 10000000) {
            Toast.show('折后价不能超过 1千万', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'priceDis'};
        }
        if (bonus > 10000000) {
            Toast.show('佣金金额不能超过 1千万', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'bonus'};
        }
        if (bDiscount && price - priceDis <= 0) {
            Toast.show('折后价需要小于原价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'priceDis'};
        }
        if (bReward) {
            if (bDiscount) {
                if (bonus - priceDis >= 0) {
                    Toast.show('佣金金额需要小于折后价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return {result:false, type:'bonus'};
                }
            }else {
                if (bonus - price >= 0) {
                    Toast.show('佣金金额需要小于原价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return {result:false, type:'bonus'};
                }
            }
        }

        return {result:true, type:''};
    }

    btnBatchSet = () => {
        var checkData = this.check({price:this.state.batchPrice, priceDis:this.state.batchPriceDis, bonus:this.state.batchBonus});
        if (checkData.result == false) {
            return;
        }

        //设置sku
        for (var i = 0; i < this.state.skuInputArr.length; i++) {
            var item = this.state.skuInputArr[i];
            item.price = this.state.batchPrice;
            item.priceDis = this.state.batchPriceDis;
            item.bonus = this.state.batchBonus;
            if (this.state.batchImg.length > 0) {
                item.url = this.state.batchImg;
            }
            if (this.state.batchPriceDis.length > 0) {
                item.priceDis = this.state.batchPriceDis;
            }
            if (this.state.batchBonus.length > 0) {
                item.bonus = this.state.batchBonus;
            }
        }

        this.showBatchInput();
    }

    btnSave = () => {
        var bReward = this.IsReward();
        var bDiscount = this.IsDiscount();

        if (this.onPress) {
            for (var i = 0; i < this.state.skuInputArr.length; i++) {
                var data = this.state.skuArr[i];
                if (data) {
                    if (bDiscount && this.state.skuInputArr[i].priceDis.length > 0) {
                        data.discountPrice = this.state.skuInputArr[i].price - this.state.skuInputArr[i].priceDis;
                    }
                    data.channelPrice = util.yuan2fen(this.state.skuInputArr[i].channelPrice);
                    data.url = this.state.skuInputArr[i].url;
                    data.price = util.yuan2fen(this.state.skuInputArr[i].price);
                    data.priceDis = bDiscount && this.state.skuInputArr[i].priceDis && this.state.skuInputArr[i].priceDis.length > 0 ? util.yuan2fen(this.state.skuInputArr[i].priceDis) : "";
                    data.bonus = bReward && this.state.skuInputArr[i].bonus && this.state.skuInputArr[i].bonus.length > 0 ? util.yuan2fen(this.state.skuInputArr[i].bonus) : "";
                    var checkData = this.check({price:data.price, priceDis:data.priceDis, bonus:data.bonus});
                    if (checkData.result == false) {
                        this.setState({warnShowSkuIndex:i, warnShowType:checkData.type});
                        return;
                    }
                }
            }
            this.onPress(this.state.skuArr);
        }
        this.exitView();
    }

    chooseBatchImg = () => {
        if(this.state.status == "loading")return;
        let wi = 1080;
        let hi = 1080;

        let w = screenW;
        let h = Math.floor(w * hi / wi);
        RNMediaPicker.showImagePicker({
            count: 1,
            isCamera: true,
            isCrop: false,
            CropW: wi,
            CropH: hi,
            isGif: false,
            showCropCircle: false,
            circleCropRadius: 0,
            showCropFrame: true,
            showCropGrid: false,
            quality: 90
        }, (err, files) => {
            if(!err){
                var list = [];
                for(var i = 0; i < files.length; i++){
                    list.push(files[i].uri);
                }
                api.uploadImages(list, 'merchant/sku', wi, hi,
                    (status, resultCode, message, data) =>{
                        if (data) {
                            var url = this.getUrl(data[0]);
                            this.setState({batchImg:url});
                        }
                    },
                    this.editMediaError
                );
            }
        });
    }

    chooseSkuImg = (index) => {
        if(this.state.status == "loading")return;
        let wi = 1080;
        let hi = 1080;

        let w = screenW;
        let h = Math.floor(w * hi / wi);
        RNMediaPicker.showImagePicker({
            count: 1,
            isCamera: true,
            isCrop: false,
            CropW: wi,
            CropH: hi,
            isGif: false,
            showCropCircle: false,
            circleCropRadius: 0,
            showCropFrame: true,
            showCropGrid: false,
            quality: 90
        }, (err, files) => {
            if(!err){
                var list = [];
                for(var i = 0; i < files.length; i++){
                    list.push(files[i].uri);
                }
                api.uploadImages(list, 'merchant/sku', wi, hi,
                    (status, resultCode, message, data) =>{
                        this.editMediaSuccess(data, index)
                    },
                    this.editMediaError
                );
            }
        });
    }

    editMediaSuccess = (data, index) => {
        var arr = [];
        if (data) {
            var url = this.getUrl(data[0]);
            this.state.skuInputArr[index].url = url;
            this.setState({refresh:true});
        }
    };

    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    editMediaError = (status, resultCode, message, data) => {
        Toast.show('编辑错误！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    getSpecificationTypeView = (data, index) => {
        if (!data) {
            return null;
        }

        var ViewObj = [];
        var arr = data.productSpecs;
        for (var i = 0; i < arr.length;) {
            var textView = [];
            for (var j = 0; j < 3; j++) {
                if (!arr[i]) {
                    i++;
                    break;
                }
                var marginLeft = (i % 3 == 0) ? 0 : Display.w1(10);
                if (arr[i].value) {
                    textView.push(
                        <View key={j} style={[styles.centerView, {marginLeft:marginLeft}]}>
                            <View style={[styles.centerView, {width:Display.w1(100), height:Display.w1(30), borderWidth:1, borderColor:global_mainColor.mainColor, borderRadius:3}]}>
                                <TextView style={{fontSize:12, width:Display.w1(90), color:global_mainColor.mainColor}} ellipsizeMode={"tail"} numberOfLines={1}>{arr[i].value}</TextView>
                            </View>
                        </View>
                    );
                }
                i++;
            }
            var lineView = <View key={i} style={[styles.line, {marginBottom:Display.w1(20), marginLeft:Display.w1(15)}]}>
                {
                    textView
                }
            </View>
            ViewObj.push(lineView);
        }

        return (
            <View key={index}>
                <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                    <TextView style={{color:'#323232', fontSize:16}}>{data.name}</TextView>
                </View>
                <View style={{marginTop:Display.w1(10)}}>
                    {
                        ViewObj
                    }
                </View>
            </View>
        );
    }

    //sku arr 输入框
    getSpeInputView = (index) => {
        var data = null;
        if (this.state.skuInputArr[index]) {
            data = this.state.skuInputArr[index];
        }

        if (!data) {
            return null;
        }

        var bReward = this.IsReward();
        var bDiscount = this.IsDiscount();

        var bWarn = false;
        if (this.state.warnShowSkuIndex == index) {
            bWarn = true;
        }

        var DiscountInputView = <View style={[styles.line, styles.middle, {width:Display.w1(160), height:Display.w1(40), marginTop:Display.w1(10), marginBottom:Display.w1(15), marginRight:Display.w1(20), borderRadius:3, borderWidth:1, borderColor:bWarn && this.state.warnShowType == 'priceDis' ? '#f60b15' : "#eeeeee"}]}>
            <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(10)}}>折后价</TextView>
            <View style={{height:Display.w1(15), width:1, marginLeft:Display.w1(10), backgroundColor:'#eee'}}/>
            <TextInput onChangeText={(content) => { data.priceDis = content; this.setState({refresh:true}); }}
                       keyboardType="numeric"
                       placeholder="输入折后价" underlineColor='#32323200'
                       placeholderTextColor={"#a0a0a0"}
                       value={data.priceDis}
                       style={[{
                           flex:1,
                           height:Display.w1(40),
                           fontSize: 14,
                           marginLeft:Display.w1(10),
                           color:'#323232'}]}
            />
        </View>

        var RewardInputView = <View style={[styles.line, styles.middle, {width:Display.w1(160), height:Display.w1(40), marginTop:Display.w1(10), marginBottom:Display.w1(15), marginRight:Display.w1(20), borderRadius:3, borderWidth:1, borderColor:bWarn && this.state.warnShowType == 'bonus' ? '#f60b15' : "#eeeeee"}]}>
            <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(10)}}>佣金金额</TextView>
            <View style={{height:Display.w1(15), width:1, marginLeft:Display.w1(10), backgroundColor:'#eee'}}/>
            <TextInput onChangeText={(content) => { data.bonus = content; this.setState({refresh:true}); }}
                       keyboardType="numeric"
                       placeholder="输入佣金金额" underlineColor='#32323200'
                       placeholderTextColor={"#a0a0a0"}
                       value={data.bonus}
                       style={[{
                           flex:1,
                           height:Display.w1(40),
                           fontSize: 14,
                           marginLeft:Display.w1(10),
                           color:'#323232'}]}
            />
        </View>

        return (
            <View key={index}>
                <View style={{height:Display.w1(5), backgroundColor:"#f4f4f4"}}/>
                <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                    <TextView style={{fontSize:14, color:'#323232'}}>{data.name}</TextView>
                    {
                        bWarn ?
                            <Image style={{height:Display.w1(15), width:Display.w1(15), marginLeft:Display.w1(10), tintColor:'#f60b15'}} source={require("../img/task/Personaldetails_normal_report.png")}/>
                            :null
                    }
                    <View style={styles.flex}/>
                    <TouchableOpacity onPress={press.onPress(this.chooseSkuImg, index)}>
                        {
                            data.url.length > 0 ?
                                <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={api.toSource(data.url)}/>
                                :
                                <TextView style={{fontSize:14, color:'#323232'}}>上传图片</TextView>
                        }
                    </TouchableOpacity>
                </View>
                <View style={{height:1, marginLeft:Display.w1(15), backgroundColor:"#eeeeee"}}/>
                <View style={[styles.line, styles.middle, {paddingLeft:Display.w1(15), marginTop:Display.w1(10)}]}>
                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>渠道价¥{data.channelPrice}</TextView>
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(15)}}>库存{data.stock}</TextView>
                </View>
                <View style={[styles.line, styles.middle, {flexWrap:'wrap', paddingLeft:Display.w1(15)}]}>
                    <View style={[styles.line, styles.middle, {width:Display.w1(160), height:Display.w1(40), marginTop:Display.w1(10), marginBottom:Display.w1(15), marginRight:Display.w1(20), borderRadius:3, borderWidth:1, borderColor:bWarn && this.state.warnShowType == 'price' ? '#f60b15' : "#eeeeee"}]}>
                        <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(10)}}>单价</TextView>
                        <View style={{height:Display.w1(15), width:1, marginLeft:Display.w1(10), backgroundColor:'#eee'}}/>
                        <TextInput onChangeText={(content) => { data.price = content; this.setState({refresh:true}); }}
                                   keyboardType="numeric"
                                   placeholder="输入单价" underlineColor='#32323200'
                                   placeholderTextColor={"#a0a0a0"}
                                   value={data.price}
                                   style={[{
                                       flex:1,
                                       marginLeft:Display.w1(10),
                                       height:Display.w1(40),
                                       fontSize: 14,
                                       color:'#323232'}]}
                                   />
                    </View>
                    {
                        bDiscount ?
                            DiscountInputView
                            :
                            null
                    }
                    {
                        bReward ?
                            RewardInputView
                            :
                            null
                    }
                </View>
            </View>
        );
    }

    getSpecificationDetailView = () => {
        var arr = [];

        for (var i = 0; i < this.state.skuInputArr.length; i++) {
            arr.push(this.getSpeInputView(i));
        }

        return (
            <View>
                {
                    arr
                }
            </View>
        );
    }

    render() {
        var speArr = [];
        if (this.state.specList[0]) {
            speArr.push(this.getSpecificationTypeView(this.state.specList[0], 0));
        }
        if (this.state.specList[1]) {
            speArr.push(<View style={{height:1, backgroundColor:'#eee'}} key={'i'}/>);
            speArr.push(this.getSpecificationTypeView(this.state.specList[1], 1));
        }

        var bReward = this.IsReward();
        var bDiscount = this.IsDiscount();

        var strActivityType = "";
        if (this.activityType == 'discount') {
            strActivityType = "分享折扣";
        }else if (this.activityType == 'reward') {
            strActivityType = "分享佣金";
        }else if (this.activityType == 'discountReward') {
            strActivityType = "佣金折扣";
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'商品规格和价格'}/>
                <ScrollView>
                    <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>代理玩法</TextView>
                        <View style={styles.flex}/>
                        {
                            this.state.warnShowIndex == 4 ?
                                <Image style={{height:Display.w1(15), width:Display.w1(15), tintColor:'#f60b15'}} source={require("../img/task/Personaldetails_normal_report.png")}/>
                                :null
                        }
                        <TextView style={{fontSize:14, color:'#323232', marginRight:Display.w1(10)}}>{strActivityType}</TextView>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} backgroundColor={'#c7c7c7'}/>
                    </View>
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    {
                        speArr.length > 0 ?
                            speArr
                            :
                            null
                    }
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    <View style={[styles.line, styles.middle, {height:Display.w1(60), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <View style={[styles.flex]}>
                            <TextView style={{fontSize:16, color:'#323232'}}>价格和库存</TextView>
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginTop:Display.w1(5)}}>请先选择商品规格</TextView>
                        </View>
                        <TouchableOpacity onPress={press.onPress(this.showBatchInput)}>
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>批量设置</TextView>
                        </TouchableOpacity>
                    </View>
                    {/*规格组合view*/}
                    {
                        this.getSpecificationDetailView()
                    }
                </ScrollView>
                <View style={[styles.centerView, {width:'100%', height:Display.w1(90)}]}>
                    <TouchableOpacity style={[styles.centerView, {backgroundColor: global_mainColor.mainColor, borderRadius:6, width:Display.w1(345), height:Display.w1(44)}]} activeOpacity={0.95}
                                      onPress={press.onPress(this.btnSave)}
                    >
                        <TextView style={{color:'#ffffff', fontSize:16}}>保存</TextView>
                    </TouchableOpacity>
                </View>
                {/*批量设置*/}
                {
                    this.state.bShowBatchInput ?
                        <View style={[styles.absolute, styles.centerView, {width:'100%', height:'100%', backgroundColor:'#8F8F8F70'}]} activeOpacity={1}>
                            <View style={[{width:Display.w1(280), height: bReward && bDiscount ? Display.w1(335) + 1 : Display.w1(290+45), borderRadius:3, backgroundColor:'#fff'}]}>
                                <View style={[styles.line, styles.centerView, {height:Display.w1(50)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>批量设置</TextView>
                                    <TouchableOpacity style={[styles.absolute, styles.centerView, {right:0, width:Display.w1(40), height:'100%'}]} onPress={press.onPress(this.showBatchInput)}>
                                        <ActionX stroke={'#808080'} width={Display.w1(10)} height={Display.w1(10)} onPress={this.showBatchInput}/>
                                    </TouchableOpacity>
                                </View>
                                <View style={{height:1, backgroundColor:'#eee'}}/>
                                <View style={[styles.line, styles.middle, {height:Display.w1(45), marginTop:Display.w1(10)}]}>
                                    <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15)}}>单买价</TextView>
                                    <View style={{height:Display.w1(15), marginLeft:Display.w1(15), width:1, marginRight:Display.w1(15), backgroundColor:'#eee'}}/>
                                    <TextView style={{fontSize:14, color:'#323232'}}>¥</TextView>
                                    <TextInput onChangeText={(content) => { this.setState({batchPrice:content}); }}
                                               keyboardType="numeric"
                                               placeholder="输入单价" underlineColor='#32323200'
                                               placeholderTextColor={"#a0a0a0"}
                                               value={this.state.batchPrice}
                                               style={[{
                                                   flex:1,
                                                   width:Display.w1(150),
                                                   height:Display.w1(40),
                                                   fontSize: 14,
                                                   color:'#323232'}]}
                                    />
                                </View>
                                <View style={{height:1, marginLeft:Display.w1(15), marginRight:Display.w1(15), backgroundColor:'#eee'}}/>
                                {
                                    bDiscount ?
                                        <View>
                                            <View style={[styles.line, styles.middle, {height:Display.w1(45)}]}>
                                                <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15)}}>折后价</TextView>
                                                <View style={{height:Display.w1(15), marginLeft:Display.w1(15), width:1, marginRight:Display.w1(15), backgroundColor:'#eee'}}/>
                                                <TextView style={{fontSize:14, color:'#323232'}}>¥</TextView>
                                                <TextInput onChangeText={(content) => { this.setState({batchPriceDis:content}); }}
                                                           keyboardType="numeric"
                                                           placeholder="输入折后价" underlineColor='#32323200'
                                                           placeholderTextColor={"#a0a0a0"}
                                                           value={this.state.batchPriceDis}
                                                           style={[{
                                                               flex:1,
                                                               width:Display.w1(150),
                                                               height:Display.w1(40),
                                                               fontSize: 14,
                                                               color:'#323232'}]}
                                                />
                                            </View>
                                            <View style={{height:1, marginLeft:Display.w1(15), marginRight:Display.w1(15), backgroundColor:'#eee'}}/>
                                        </View>:null
                                }
                                {
                                    bReward ?
                                        <View>
                                            <View style={[styles.line, styles.middle, {height:Display.w1(45)}]}>
                                                <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15)}}>佣金金额</TextView>
                                                <View style={{height:Display.w1(15), marginLeft:Display.w1(15), width:1, marginRight:Display.w1(15), backgroundColor:'#eee'}}/>
                                                <TextView style={{fontSize:14, color:'#323232'}}>¥</TextView>
                                                <TextInput onChangeText={(content) => { this.setState({batchBonus:content}); }}
                                                           keyboardType="numeric"
                                                           placeholder="输入佣金金额" underlineColor='#32323200'
                                                           placeholderTextColor={"#a0a0a0"}
                                                           value={this.state.batchBonus}
                                                           style={[{
                                                               flex:1,
                                                               width:Display.w1(150),
                                                               height:Display.w1(40),
                                                               fontSize: 14,
                                                               color:'#323232'}]}
                                                />
                                            </View>
                                            <View style={{height:1, marginLeft:Display.w1(15), marginRight:Display.w1(15), backgroundColor:'#eee'}}/>
                                        </View>:null
                                }
                                <View style={{height:1, marginLeft:Display.w1(15), marginRight:Display.w1(15), backgroundColor:'#eee'}}/>
                                <TouchableOpacity style={[styles.line, styles.middle, {height:Display.w1(45), paddingRight:Display.w1(15)}]} onPress={press.onPress(this.chooseBatchImg)}>
                                    <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15)}}>上传图片</TextView>
                                    <View style={styles.flex}/>
                                        {
                                            this.state.batchImg.length > 0 ?
                                                <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={api.toSource(this.state.batchImg)}/>
                                                :
                                                <TextView style={{fontSize:14, color:'#323232'}}>上传图片</TextView>
                                        }
                                </TouchableOpacity>
                                <View style={{height:1, marginLeft:Display.w1(15), marginRight:Display.w1(15), backgroundColor:'#eee'}}/>
                                <View style={[styles.line, styles.centerView, {marginTop:Display.w1(30)}]}>
                                    <TouchableOpacity style={[styles.centerView, {backgroundColor:global_mainColor.mainColor, width:Display.w1(250), height:Display.w1(40), borderRadius:6}]} onPress={this.btnBatchSet}>
                                        <TextView style={{color:'#fff', fontSize:16}}>确定</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                        :null
                }
            </View>
        );
    }

}
export default GroupAgentSpecificationMgr;
