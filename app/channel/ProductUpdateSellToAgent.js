'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import PropTypes from 'prop-types';
import React, {Component} from 'react';
import {View, TouchableOpacity, ListView, Dimensions, DeviceEventEmitter,Platform, PixelRatio, Image} from 'react-native';
import Toast from "react-native-root-toast";
import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import util from "../core/util"
import ScrollView from "../component/scrollview/index";
import ActionX from "../component/ActionX";
import Display from "../core/Display";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import TextInput from "../component/textinput";
import MultiView from "../component/multiview";
import MySwtich from "../component/MySwtich";
import SpecInputFrame from "../group/SpecInputFrame";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//最开始进入界面时显示的sku item数量
const BeginShowSpecificationItemCount = 9;

//（仓储-自卖）转(货源-代理)
class ProductUpdateSellToAgent extends NavView {

    constructor(props) {
        super(props);


        var skuArr = [];
        try{
            if (this.props.navigation.state.params && this.props.navigation.state.params.skuArr)
            {
                skuArr = JSON.parse(JSON.stringify(this.props.navigation.state.params.skuArr));
                this.initSkusData(skuArr);
            }
        }catch (e) {

        }


        this.productCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.productCode)
        {
            this.productCode = this.props.navigation.state.params.productCode;
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key){
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        this.state = {
            status:'content',
            refresh:false,
            bShowBatchInput:false,
            batchSuggestedPrice:'',
            skuArr:skuArr,
            data:null,
            switchAutoAgent:0,
            switchSalesReturn:0,    //退货
            warnShowSkuIndex:-1,
            bShowSpecificationItemView:skuArr.length > BeginShowSpecificationItemCount ? false : true,   //sku条数大于30时延迟显示
        };

        this.bSendSuccess = false;
        this.refMap = {};
    }

    initSkusData = (skuArr) => {
        for (var i = 0; i < skuArr.length; i++) {
            skuArr[i].price = skuArr[i].price ? util.fen2yuan(skuArr[i].price, true) : '';
            skuArr[i].suggestedPrice = skuArr[i].suggestedPrice ? util.fen2yuan(skuArr[i].suggestedPrice, true) : '';
        }
    }

    productInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({data:data});
            if(data.skus){
                this.initSkusData(data.skus);
                this.setState({skuArr:data.skus, switchAutoAgent:data.autoAgent, switchSalesReturn:data.returnAble});
            }
        }
        this.setState({status:'content'});
    };

    productInfoError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        this.exitView();
        Toast.show('获取货源详情失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    componentDidMount() {
        /// && (!this.state.skuArr || this.state.skuArr.length == 0)
        if(this.productCode){
            this.setState({status:'loading'});
            api.product_info(this.productCode, this.productInfoSuccess, this.productInfoError);
        }
        if (!this.state.bShowSpecificationItemView) {
            this.timer = setTimeout(() => {
                this.setState({bShowSpecificationItemView:true});
                this.timer && clearTimeout(this.timer);
                this.timer = null;
            }, 1500);
        }
    }

    componentWillUnmount() {
        if (this.goBackKey && this.bSendSuccess) {
            this.props.navigation.goBack(this.goBackKey);
        }
        this.timer && clearTimeout(this.timer);
        this.timer = null;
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
        //检查金额，库存是否填写
        if (data.suggestedPrice.length == 0) {
            Toast.show('请填写建议零售价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'suggestedPrice'};
        }
        if (!util.checkYuan(data.suggestedPrice)) {
            return {result:false, type:'suggestedPrice'};
        }
        var priceFen = parseFloat(data.price);
        priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen);
        priceFen = parseInt(priceFen);

        var suggestedPriceFen = parseFloat(data.suggestedPrice);
        suggestedPriceFen = isNaN(suggestedPriceFen) ? 0 : util.yuan2fen(suggestedPriceFen);
        suggestedPriceFen = parseInt(suggestedPriceFen);
        if (priceFen > suggestedPriceFen) {
            Toast.show('建议零售价必须大于出厂价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'suggestedPrice'};
        }
        return {result:true, type:''};
    }

    btnBatchSet = () => {
        //设置sku
        for (var i = 0; i < this.state.skuArr.length; i++) {
            // var batchData = {suggestedPrice:this.state.batchSuggestedPrice, price:this.state.skuArr[i].price};
            // var checkData = this.check(batchData);
            // if (checkData.result == false) {
            //     return;
            // }
            var item = this.state.skuArr[i];
            if (this.state.batchSuggestedPrice && this.state.batchSuggestedPrice.length > 0) {
                item.suggestedPrice = this.state.batchSuggestedPrice;
            }
        }

        this.showBatchInput();
    }

    btnUpdateProduct = () => {
        if (!this.state.bShowSpecificationItemView) {
            return;
        }

        var skus = [];
        for (var i = 0; i < this.state.skuArr.length; i++) {
            var checkData = this.check({suggestedPrice:this.state.skuArr[i].suggestedPrice, price:this.state.skuArr[i].price});
            if (checkData.result == false) {
                if (this.refMap[i] && this.refMap[i][checkData.type]) {
                    this.refMap[i][checkData.type].setFocus();
                }
                this.setState({warnShowSkuIndex:i});
                return;
            }
            skus.push({properties:this.state.skuArr[i].properties, suggestedPrice:util.yuan2fen(this.state.skuArr[i].suggestedPrice)})
        }

        var params = {productCode:this.productCode, skus:JSON.stringify(skus), autoAgent:this.state.switchAutoAgent, returnAble:this.state.switchSalesReturn};
        api.updateProductSelfToAgent(params, this.updateProductSuccess, this.updateProductError);
        this.setState({status:'loading'});
    }

    updateProductSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        DeviceEventEmitter.emit('productUpdateAgent');
        Toast.show('发布成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.bSendSuccess = true;
        this.exitView();
    };

    updateProductError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('发布失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    showBatchInput = () => {
        this.setState({bShowBatchInput:!this.state.bShowBatchInput});
    }

    getSpecificationItemView = (data, index) => {
        var bWarn = false;
        if (this.state.warnShowSkuIndex == index) {
            bWarn = true;
        }

        return (
            <View style={{paddingLeft:Display.w1(15), marginBottom:Display.w1(20)}} key={index}>
                <View style={[styles.line, styles.middle]}>
                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>{data.name}</TextView>
                    {
                        bWarn ?
                            <Image style={{height:Display.w1(15), width:Display.w1(15), marginLeft:Display.w1(10), tintColor:'#f60b15'}} source={require("../img/task/Personaldetails_normal_report.png")}/>
                            :null
                    }
                </View>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(5), flexWrap:'wrap'}]}>
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(15)}}>{'出厂价：¥'+data.price}</TextView>
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(15)}}>{'库存：'+data.stock}</TextView>
                    {
                        data.suggestedPrice && data.suggestedPrice.length > 0 ?
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'建议零售价：'+data.suggestedPrice}</TextView>
                            :
                            <TextView style={{fontSize:12, color:'#ff0000'}}>{'建议零售价：待编辑'}</TextView>
                    }
                </View>
                <View style={{marginTop:Display.w1(10)}}>
                    <SpecInputFrame data={data.suggestedPrice} warnShowType={'price'} placeholder='建议零售价' typeText='建议零售价' onChangeTextOnPress={(content) => { data.suggestedPrice = content; this.setState({refresh:true, warnShowSkuIndex:-1}); }}
                                    ref={(ref)=>{
                                        if (this.refMap[index]) {
                                            this.refMap[index]['suggestedPrice'] = ref;
                                        }else {
                                            this.refMap[index] = {'suggestedPrice':ref};
                                        }
                                    }}
                    />
                </View>
            </View>
        );
    }

    renderSpecificationView = () => {
        var arr = [];

        for (var i = 0; i < this.state.skuArr.length; i++) {
            if (!this.state.bShowSpecificationItemView && i > BeginShowSpecificationItemCount - 1) {
                break;
            }

            arr.push(this.getSpecificationItemView(this.state.skuArr[i], i));
        }
        return (
            <View>
                {
                    arr.length > 0 ?
                        <View>
                            {arr}
                        </View>
                        :
                        null
                }
            </View>
        );
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'发布到企业货源广场'}/>
                <ScrollView style={{flex:1}} keyboardShouldPersistTaps={'handled'}>
                    <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>货源代理规格和价格</TextView>
                        <View style={styles.flex}/>
                        <TouchableOpacity onPress={press.onPress(this.showBatchInput)}>
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>批量设置</TextView>
                        </TouchableOpacity>
                    </View>
                    {
                        this.renderSpecificationView()
                    }
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>是否允许企业一键代理</TextView>
                        <View style={styles.flex}/>
                        <MySwtich
                            checkedColor={global_mainColor.mainColor}
                            unCheckColor={'#c7c7c7'}
                            buttonWidth={Display.w1(48)}
                            buttonHeight={Display.w1(14)*2}
                            borderRadius={Display.w1(14)}
                            borderWidth={0}
                            marginLeft={0}
                            state={this.state.switchAutoAgent}
                            onCheckChangeListener={(isCheck)=>{
                                if (isCheck){
                                    this.setState({switchAutoAgent:1});
                                }else{
                                    this.setState({switchAutoAgent:0});
                                }
                            }}
                        />
                    </View>
                    <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                    <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>是否退货退款</TextView>
                        <View style={styles.flex}/>
                        <MySwtich
                            checkedColor={global_mainColor.mainColor}
                            unCheckColor={'#c7c7c7'}
                            buttonWidth={Display.w1(48)}
                            buttonHeight={Display.w1(14)*2}
                            borderRadius={Display.w1(14)}
                            borderWidth={0}
                            marginLeft={0}
                            state={this.state.switchSalesReturn}
                            onCheckChangeListener={(isCheck)=>{
                                if (isCheck){
                                    this.setState({switchSalesReturn:1});
                                }else{
                                    this.setState({switchSalesReturn:0});
                                }
                            }}
                        />
                    </View>
                </ScrollView>
                <View style={[styles.middle]}>
                    <TouchableOpacity style={[styles.centerView, {width: Display.w1(345), height: Display.w1(44), marginTop:Display.w1(35), marginBottom:Display.w1(35), borderRadius: 3, backgroundColor: global_mainColor.mainColor}]}
                                      onPress={press.onPress(this.btnUpdateProduct)}
                    >
                        <TextView style={{fontSize:18, color:'#ffffff', fontWeight:'600'}}>发布货源</TextView>
                    </TouchableOpacity>
                </View>
                {
                    this.state.bShowBatchInput ?
                        <View style={[styles.absolute, styles.centerView, {width:'100%', height:'100%', backgroundColor:'#8F8F8F70'}]} activeOpacity={1}>
                            <View style={[{width:Display.w1(280), paddingBottom:Display.w1(20), borderRadius:3, backgroundColor:'#fff'}]}>
                                <View style={[styles.line, styles.centerView, {height:Display.w1(50)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>批量设置</TextView>
                                    <TouchableOpacity style={[styles.absolute, styles.centerView, {right:0, width:Display.w1(40), height:'100%'}]} onPress={press.onPress(this.showBatchInput)}>
                                        <ActionX stroke={'#808080'} width={Display.w1(10)} height={Display.w1(10)} onPress={this.showBatchInput}/>
                                    </TouchableOpacity>
                                </View>
                                <View style={{height:1, backgroundColor:'#eee'}}/>
                                <View style={[styles.line, styles.middle, {height:Display.w1(45)}]}>
                                    <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15)}}>建议零售价</TextView>
                                    <View style={{height:Display.w1(15), marginLeft:Display.w1(15), width:1, marginRight:Display.w1(15), backgroundColor:'#eee'}}/>
                                    <TextView style={{fontSize:14, color:'#323232'}}>¥</TextView>
                                    <TextInput onChangeText={(content) => { this.setState({batchSuggestedPrice:content}); }}
                                               keyboardType="numeric"
                                               placeholder={'输入建议零售价'} underlineColor='#32323200'
                                               placeholderTextColor={"#a0a0a0"}
                                               value={this.state.batchSuggestedPrice}
                                               style={[{
                                                   flex:1,
                                                   width:Display.w1(150),
                                                   height:Display.w1(40),
                                                   fontSize: 14,
                                                   color:'#323232'}]}
                                    />
                                </View>
                                <View style={{height:1, marginLeft:Display.w1(15), backgroundColor:'#eee'}}/>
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

    render() {
        return (
            <View style={{flex:1}}>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    };
}
export default ProductUpdateSellToAgent;
