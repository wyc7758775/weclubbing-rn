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
import ActionAdd from "../component/ActionAdd";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

var arrSpecification = ['尺寸', '型号', '款式', '器型','材质', '口味','色号', '适用人群','颜色', '容量', '花型', '尺码', '地点', '香型', '货号', '组合',
    '成份', '版本', '度数', '运营商', '属性', '重量', '地区', '套餐', '类别', '适用年龄', '品类', '功效'];

//商品规格 发布货源
class MerchantChannelSpecificationMgr extends NavView {

    constructor(props) {
        super(props);

        this.onPress = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPress){
            this.onPress = this.props.navigation.state.params.onPress;
        }

        this.state = {
            bShowSelectPop:false,
            bShowCusNameInput:false,
            bShowBatchInput:false,
            editCusNameIndex:null,
            inputCusName:'',
            batchPrice:'',
            suggestedPrice:'',
            batchStock:'',
            refresh:false,
            specList:[],                    //规格清单
            selectSpecificationArr:[],      //弹框选择规格类型数组  index
            specificationArr:[],            //已选择的两种规格类型数组
            skuArr:[],                       //接口sku数组
            specificationDetailArr:[],      //两种规格自定义标签组合二维数组
            specificationDetailNameMap:{},  //specificationDetailArr 的name - index
        };
    }

    componentDidMount() {
        this.info();
    }

    componentWillUnmount() {
    }

    info = () => {
        api.specList(this.specListSuccess, this.specListError);
    }

    specListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({specList:data});
        }
    }

    specListError = (status, resultCode, message, data) => {
        if (data) {

        }
        Toast.show('获取规格清单失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    showCusNameInput = (index) => {
        if (this.state.bShowCusNameInput) {
            this.setState({bShowCusNameInput:false, editCusNameIndex:null, inputCusName:''});
        }else {
            this.setState({bShowCusNameInput:true, editCusNameIndex:index, inputCusName:''});
        }
    }

    showBatchInput = () => {
        this.setState({bShowBatchInput:!this.state.bShowBatchInput, batchPrice:'', suggestedPrice:'', batchStock:''});
    }

    showSelectPop = () => {
        this.setState({bShowSelectPop:!this.state.bShowSelectPop});
    }

    selectSpecificationItem = (index) => {
        var bFindItemIndex = -1;
        for (var i = 0; i < this.state.selectSpecificationArr.length; i++) {
            if (this.state.selectSpecificationArr[i] == index) {
                bFindItemIndex = i;
                break;
            }
        }

        if (this.state.selectSpecificationArr[bFindItemIndex] !== undefined && this.state.selectSpecificationArr[bFindItemIndex] !== null) {
            this.state.selectSpecificationArr.splice(bFindItemIndex, 1);
            this.setState({selectSpecificationArr:this.state.selectSpecificationArr});
        }else if ((this.state.selectSpecificationArr[bFindItemIndex] == undefined || this.state.selectSpecificationArr[bFindItemIndex] == null) && this.state.selectSpecificationArr.length < 2) {
            this.state.selectSpecificationArr.push(index);
            this.setState({selectSpecificationArr:this.state.selectSpecificationArr});
        }else if (this.state.selectSpecificationArr.length >= 2) {
            // Toast.show('最多可添加2个，请删除后重新选择', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
    }

    btnCusType = () => {
        var textArr = [];
        if (this.state.editCusNameIndex == 0 && this.state.specificationArr[0]) {
            textArr = this.state.specificationArr[0].textArr;
        }else if (this.state.editCusNameIndex == 1 && this.state.specificationArr[1]) {
            textArr = this.state.specificationArr[1].textArr;
        }
        for (var i = 0; i < textArr.length; i++) {
            if (this.state.inputCusName == textArr[i].text) {
                Toast.show('不能添加重名', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }
        textArr.push({text:this.state.inputCusName});
        this.showCusNameInput(this.state.editCusNameIndex);
        this.setSpecificationDetail();
    }

    btnBatchSet = () => {
        for (var i = 0; i < this.state.skuArr.length; i++) {
            var item = this.state.skuArr[i];
            item.price = this.state.batchPrice;
            item.suggestedPrice = this.state.suggestedPrice;
            item.stock = this.state.batchStock;
        }

        this.showBatchInput();
    }

    btnSave = () => {
        if (this.onPress) {
            this.onPress(this.state.skuArr);
        }
        this.exitView();
    }

    setSpecificationDetail_1 = () => {
        var SpecsCodeMap = {};
        for (var i = 0; i < this.state.skuArr.length; i++) {
            var productSpecs = this.state.skuArr[i].productSpecs;
            if (productSpecs) {
                var key = '';
                for (var j = 0; j < productSpecs.length; j++) {
                    key += productSpecs[j].value + '_';
                }
                if (key.length > 0) {
                    SpecsCodeMap[key] = {
                        price:this.state.skuArr[i].price,
                        stock:this.state.skuArr[i].stock,
                        suggestedPrice:this.state.skuArr[i].suggestedPrice,
                        url:this.state.skuArr[i].url,
                    };
                }
            }
        }

        var arr = [];
        var textArr1 = this.state.specificationArr[0] ? this.state.specificationArr[0].textArr : [];
        var textArr2 = this.state.specificationArr[1] ? this.state.specificationArr[1].textArr : [];
        for (var i = 0; i < textArr1.length; i++) {
            if (textArr2.length > 0) {
                for (var j = 0; j < textArr2.length; j++) {
                    var productSpecs = [];
                    productSpecs.push({specCode:this.state.specificationArr[0].code, value:textArr1[i].text});
                    productSpecs.push({specCode:this.state.specificationArr[1].code, value:textArr2[j].text});
                    var key = textArr1[i].text + '_' + textArr2[j].text + '_';
                    var price = '';
                    var suggestedPrice = '';
                    var stock = '';
                    var url = '';
                    if (SpecsCodeMap[key]) {
                        price = SpecsCodeMap[key].price;
                        suggestedPrice = SpecsCodeMap[key].suggestedPrice;
                        stock = SpecsCodeMap[key].stock;
                        url = SpecsCodeMap[key].url;
                    }
                    var data = {
                        price:price,
                        suggestedPrice:suggestedPrice,
                        stock:stock,
                        url:url,
                        productSpecs:productSpecs,
                    };
                    arr.push(data);
                }
            }else {
                var productSpecs = [];
                productSpecs.push({specCode:this.state.specificationArr[0].code, value:textArr1[i].text});
                var key = textArr1[i].text + '_';
                var price = '';
                var suggestedPrice = '';
                var stock = '';
                var url = '';
                if (SpecsCodeMap[key]) {
                    price = SpecsCodeMap[key].price;
                    suggestedPrice = SpecsCodeMap[key].suggestedPrice;
                    stock = SpecsCodeMap[key].stock;
                    url = SpecsCodeMap[key].url;
                }
                var data = {
                    price:price,
                    suggestedPrice:suggestedPrice,
                    stock:stock,
                    url:url,
                    productSpecs:productSpecs,
                };
                arr.push(data);
            }
        }
        this.setState({skuArr:arr});
    }

    setSpecificationDetail = () => {
        this.setSpecificationDetail_1();
    }

    btnSpecification = () => {
        this.showSelectPop();
        for (var i = 0; i < this.state.selectSpecificationArr.length; i++) {
            var selectIndex = this.state.selectSpecificationArr[i];
            if (!(this.state.specificationArr[i] && selectIndex == this.state.specificationArr[i].index)) {
                var selectSpecification = {
                    index:selectIndex,
                    code:this.state.specList[selectIndex].code,
                    name:this.state.specList[selectIndex].name,
                    textArr:[],
                };
                this.state.specificationArr.push(selectSpecification);
            }
        }
        this.setState({refresh:true});
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            var bSelect = false;
            for (var i = 0; i < this.state.selectSpecificationArr.length; i++) {
                if (this.state.selectSpecificationArr[i] == data.index) {
                    bSelect = true;
                    break;
                }
            }

            return (
                <TouchableOpacity style={[styles.centerView, {width:Display.w1(75), height:Display.w1(30), marginRight:Display.w1(15), marginBottom:Display.w1(15), borderRadius:2, backgroundColor:bSelect ? global_mainColor.mainColor : "#f4f4f4"}]}
                    onPress={press.onPress(this.selectSpecificationItem, data.index)}
                >
                    <TextView style={{fontSize:12, color:bSelect ? '#fff' : '#323232'}}>{item.name}</TextView>
                </TouchableOpacity>
            );
        }
    }

    btnSowCusTypeText = (index) => {
        this.showCusNameInput(index);
    }

    btnDelType = (index) => {
        if (index == 0){
            this.state.selectSpecificationArr.splice(0, 1);
            this.state.specificationArr.splice(0, 1);
        }else if (index == 1){
            this.state.selectSpecificationArr.splice(1, 1);
            this.state.specificationArr.splice(1, 1);
        }
        this.setSpecificationDetail();
    }

    btnDelText = (data) => {
        if (data.indexMain == 0) {
            var textArr = this.state.specificationArr[0].textArr;
            textArr.splice(data.indexSub, 1);
        }else if (data.indexMain == 1) {
            var textArr = this.state.specificationArr[1].textArr;
            textArr.splice(data.indexSub, 1);
        }
        this.setSpecificationDetail();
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
            this.state.skuArr[index].url = url;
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
        var arr = [];
        arr = arr.concat(data.textArr);
        arr.push({});
        for (var i = 0; i < arr.length;) {
            var textView = [];
            for (var j = 0; j < 3; j++) {
                if (!arr[i]) {
                    i++;
                    break;
                }
                var marginLeft = (i % 3 == 0) ? 0 : Display.w1(10);
                let indexSub = i;
                if (arr[i].text) {
                    textView.push(
                        <View key={j} style={[styles.centerView, {paddingRight:8, paddingTop:8, marginLeft:marginLeft}]}>
                            <View style={[styles.centerView, {width:Display.w1(100), height:Display.w1(30), borderWidth:1, borderColor:global_mainColor.mainColor, borderRadius:3}]}>
                                <TextView style={{fontSize:12, width:Display.w1(90), color:global_mainColor.mainColor}} ellipsizeMode={"tail"} numberOfLines={1}>{arr[i].text}</TextView>
                            </View>
                            <TouchableOpacity style={[styles.absolute, styles.centerView, {backgroundColor:'#a0a0a0', width:16, height:16, borderRadius:8, top:0, right:0}]}
                                              onPress={press.onPress(this.btnDelText, {indexMain:index, indexSub:indexSub})}
                            >
                                <ActionX padding={0} width={8} height={8} stroke={'#ffffff'} onPress={press.onPress(this.btnDelText, {indexMain:index, indexSub:indexSub})}/>
                            </TouchableOpacity>
                        </View>
                    );
                }else {
                    textView.push(
                        <View key={j} style={[styles.centerView, {paddingRight:8, paddingTop:8, marginLeft:marginLeft}]}>
                            <TouchableOpacity style={[styles.centerView, {width:Display.w1(90), height:Display.w1(30), borderRadius:3, backgroundColor:"#f4f4f4"}]}
                                              onPress={press.onPress(this.btnSowCusTypeText, index)}
                            >
                                <TextView style={{fontSize:12, color:'#323232'}}>+添加自定义</TextView>
                            </TouchableOpacity>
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
                    <View style={styles.flex}/>
                    <TouchableOpacity onPress={press.onPress(this.btnDelType, index)}>
                        <TextView style={{color:'#a0a0a0', fontSize:12}}>删除</TextView>
                    </TouchableOpacity>
                </View>
                {
                    ViewObj
                }
            </View>
        );
    }

    getSpeInputView = (index) => {
        var data = null;
        if (this.state.skuArr[index]) {
            data = this.state.skuArr[index];
        }

        if (!data) {
            return null;
        }

        var name = '';
        if (data.productSpecs) {
            for (var i = 0; i < data.productSpecs.length; i++){
                name += data.productSpecs[i].value;
                if (i != data.productSpecs.length - 1) {
                    name += '-';
                }
            }
        }

        return (
            <View key={index}>
                <View style={{height:Display.w1(5), backgroundColor:"#f4f4f4"}}/>
                <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                    <TextView style={{fontSize:14, color:'#323232'}}>{name}</TextView>
                    <View style={styles.flex}/>
                    <TouchableOpacity onPress={press.onPress(this.chooseSkuImg, index)}>
                        {
                            data.url.length > 0 ?
                                <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={api.toSource(util.resizeImg(data.url, 100, 100))}/>
                                :
                                <TextView style={{fontSize:14, color:'#323232'}}>上传图片</TextView>
                        }
                    </TouchableOpacity>
                </View>
                <View style={{height:1, marginLeft:Display.w1(15), backgroundColor:"#eeeeee"}}/>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(15)}]}>
                    <View style={[styles.line, styles.middle, {width:Display.w1(160), height:Display.w1(40), marginLeft:Display.w1(15), borderRadius:3, borderWidth:1, borderColor:"#eeeeee"}]}>
                        <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(10)}}>渠道价</TextView>
                        <View style={{height:Display.w1(15), width:1, marginLeft:Display.w1(10), backgroundColor:'#eee'}}/>
                        <TextInput onChangeText={(content) => { data.price = content; this.setState({refresh:true}); }}
                                   keyboardType="numeric"
                                   placeholder="输入渠道价" underlineColor='#32323200'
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
                    <View style={[styles.line, styles.middle, {width:Display.w1(160), height:Display.w1(40), marginLeft:Display.w1(20), borderRadius:3, borderWidth:1, borderColor:"#eeeeee"}]}>
                        <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(10)}}>库存</TextView>
                        <View style={{height:Display.w1(15), width:1, marginLeft:Display.w1(10), backgroundColor:'#eee'}}/>
                        <TextInput onChangeText={(content) => { data.stock = content; this.setState({refresh:true}); }}
                                   keyboardType="numeric"
                                   placeholder="输入库存" underlineColor='#32323200'
                                   placeholderTextColor={"#a0a0a0"}
                                   value={data.stock}
                                   style={[{
                                       flex:1,
                                       height:Display.w1(40),
                                       fontSize: 14,
                                       marginLeft:Display.w1(10),
                                       color:'#323232'}]}
                        />
                    </View>
                </View>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(20), marginBottom:Display.w1(15)}]}>
                    <View style={[styles.line, styles.middle, {width:Display.w1(160), height:Display.w1(40), marginLeft:Display.w1(15), borderRadius:3, borderWidth:1, borderColor:"#eeeeee"}]}>
                        <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(10)}}>建议零售价</TextView>
                        <View style={{height:Display.w1(15), width:1, marginLeft:Display.w1(10), backgroundColor:'#eee'}}/>
                        <TextInput onChangeText={(content) => { data.suggestedPrice = content; this.setState({refresh:true}); }}
                                   keyboardType="numeric"
                                   placeholder="输入建议零售价" underlineColor='#32323200'
                                   placeholderTextColor={"#a0a0a0"}
                                   value={data.suggestedPrice}
                                   style={[{
                                       flex:1,
                                       height:Display.w1(40),
                                       fontSize: 14,
                                       marginLeft:Display.w1(10),
                                       color:'#323232'}]}
                        />
                    </View>
                </View>
            </View>
        );
    }

    getSpecificationDetailView = () => {
        var arr = [];
        // for (var i = 0; i < this.state.specificationDetailArr.length; i++) {
        //     var item = this.state.specificationDetailArr[i];
        //     if (item.sub.length > 0) {
        //         var subArr = item.sub;
        //         for (var j = 0; j < subArr.length; j++) {
        //             arr.push(this.getSpeInputView(i, j));
        //         }
        //     }else {
        //         arr.push(this.getSpeInputView(i, -1));
        //     }
        // }

        for (var i = 0; i < this.state.skuArr.length; i++) {
            var item = this.state.skuArr[i];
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
        if (this.state.specificationArr[0]) {
            speArr.push(this.getSpecificationTypeView(this.state.specificationArr[0], 0));
        }
        if (this.state.specificationArr[1]) {
            speArr.push(<View style={{height:1, backgroundColor:'#eee'}} key={'i'}/>);
            speArr.push(this.getSpecificationTypeView(this.state.specificationArr[1], 1));
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'商品规格和价格'}/>
                <ScrollView>
                    {
                        speArr.length > 0 ?
                            speArr
                            :
                            <View style={[styles.centerView]}>
                                <TouchableOpacity activeOpacity={1} style={{width:Display.w1(345), height:Display.w1(120), marginTop:Display.w1(10), marginBottom:Display.w1(30), backgroundColor:"#e9f4ff", borderRadius:4}}
                                                  onPress={press.onPress(this.showSelectPop)}
                                >
                                    <View style={[styles.centerView, {borderWidth:1, borderColor:'#fff', margin:Display.w1(5), borderStyle:"dashed", flex:1}]}>
                                        <ActionAdd stroke={global_mainColor.mainColor} width={Display.w1(20)} height={Display.w1(20)}/>
                                        <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>添加规格</TextView>
                                    </View>
                                </TouchableOpacity>
                            </View>
                    }
                    <View style={{height:1, backgroundColor:"#f4f4f4"}}/>
                    {
                        speArr.length == 1 ?
                            <View style={[styles.centerView, {padding:Display.w1(15)}]}>
                                <TouchableOpacity activeOpacity={1} style={{width:Display.w1(345), height:Display.w1(120), marginTop:Display.w1(10), marginBottom:Display.w1(30), backgroundColor:"#e9f4ff", borderRadius:4}}
                                                  onPress={press.onPress(this.showSelectPop)}
                                >
                                    <View style={[styles.centerView, {borderWidth:1, borderColor:'#fff', margin:Display.w1(5), borderStyle:"dashed", flex:1}]}>
                                        <ActionAdd stroke={global_mainColor.mainColor} width={Display.w1(20)} height={Display.w1(20)}/>
                                        <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>添加规格</TextView>
                                    </View>
                                </TouchableOpacity>
                            </View>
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
                {/*规格选择框*/}
                {
                    this.state.bShowSelectPop ?
                        <PopupWindow visible={this.state.bShowSelectPop} backgroundColor="#40404030">
                            <TouchableOpacity style={{flex:1, width:'100%'}} onPress={press.onPress(this.showSelectPop)}/>
                            <View style={[{width:constant.WINDOW.width, backgroundColor:'#fff',
                                borderTopLeftRadius: 5,
                                borderTopRightRadius: 5,
                                borderBottomLeftRadius: 0,
                                borderBottomRightRadius: 0,
                            }]}>
                                <View style={[styles.centerView, {height:Display.w1(50)}]}>
                                    <TextView style={{fontSize:18, color:'#323232'}}>选择规格</TextView>
                                </View>
                                <View style={[styles.centerView, {width:'100%'}]}>
                                    <View style={{width:Display.w1(258), height:1, backgroundColor:"#eeeeee"}}/>
                                </View>
                                <FlatList style={{marginTop:Display.w1(20), marginLeft:Display.w1(15), height:Display.w1(290)}}
                                          renderItem={this.flatListItem}
                                          data={this.state.specList}
                                          keyExtractor={this._keyExtractor}
                                          scrollEventThrottle={50}
                                          numColumns={4}
                                />
                                <TouchableOpacity style={[styles.centerView, {backgroundColor: global_mainColor.mainColor, borderRadius:3, width:Display.w1(345), height:Display.w1(44), marginLeft:Display.w1(15), marginTop:Display.w1(10), marginBottom:Display.w1(20)}]} activeOpacity={0.95}
                                    onPress={press.onPress(this.btnSpecification)}
                                >
                                    <TextView style={{color:'#ffffff', fontSize:16}}>确定</TextView>
                                </TouchableOpacity>
                            </View>
                        </PopupWindow>
                        :null
                }
                {/*自定义输入框*/}
                {
                    this.state.bShowCusNameInput ?
                        <TouchableOpacity style={[styles.absolute, styles.centerView, {width:'100%', height:'100%', backgroundColor:'#8F8F8F70'}]} activeOpacity={1}
                                          onPress={press.onPress(this.showCusNameInput)}
                        >
                            <View style={[styles.centerView, {width:Display.w1(300), height:Display.w1(200), borderRadius:6, backgroundColor:'#fff'}]}>
                                <TextView style={{fontSize:16, color:'#323232'}}>自定义</TextView>
                                <View style={{borderWidth:1, borderRadius:6, borderColor:'#a0a0a0', marginTop:Display.w1(20)}}>
                                    <TextInput underlineBottom={5} placeholder={"请输入"} placeholderTextColor={"#a0a0a0"}
                                               value={this.state.inputCusName}
                                               onChangeText={ (context) => { this.setState({inputCusName:context}); } }
                                               style={[{fontSize: 14, color:'#999999', width:Display.w1(200), height:Display.w1(40)}]}
                                               autoFocus={true}
                                    />
                                </View>
                                <View style={[styles.line, styles.centerView, {marginTop:Display.w1(20)}]}>
                                    <TouchableOpacity style={[styles.centerView, {backgroundColor:global_mainColor.mainColor, width:'60%', height:Display.w1(40), borderRadius:6}]} onPress={this.btnCusType}>
                                        <TextView style={{color:'#fff', fontSize:16}}>确定</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableOpacity>
                        :null
                }
                {/*批量设置*/}
                {
                    this.state.bShowBatchInput ?
                        <View style={[styles.absolute, styles.centerView, {width:'100%', height:'100%', backgroundColor:'#8F8F8F70'}]} activeOpacity={1}>
                            <View style={[{width:Display.w1(280), height:Display.w1(290), borderRadius:3, backgroundColor:'#fff'}]}>
                                <View style={[styles.line, styles.centerView, {height:Display.w1(50)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>批量设置</TextView>
                                    <TouchableOpacity style={[styles.absolute, styles.centerView, {right:0, width:Display.w1(40), height:'100%'}]} onPress={press.onPress(this.showBatchInput)}>
                                        <ActionX stroke={'#808080'} width={Display.w1(10)} height={Display.w1(10)} onPress={this.showBatchInput}/>
                                    </TouchableOpacity>
                                </View>
                                <View style={{height:1, backgroundColor:'#eee'}}/>
                                <View style={[styles.line, styles.middle, {height:Display.w1(45), marginTop:Display.w1(10)}]}>
                                    <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15)}}>渠道价</TextView>
                                    <View style={{height:Display.w1(15), marginLeft:Display.w1(15), width:1, marginRight:Display.w1(15), backgroundColor:'#eee'}}/>
                                    <TextView style={{fontSize:14, color:'#323232'}}>¥</TextView>
                                    <TextInput onChangeText={(content) => { this.setState({batchPrice:content}); }}
                                               keyboardType="numeric"
                                               placeholder="输入渠道价" underlineColor='#32323200'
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
                                <View style={[styles.line, styles.middle, {height:Display.w1(45)}]}>
                                    <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15)}}>建议零售价</TextView>
                                    <View style={{height:Display.w1(15), marginLeft:Display.w1(15), width:1, marginRight:Display.w1(15), backgroundColor:'#eee'}}/>
                                    <TextView style={{fontSize:14, color:'#323232'}}>¥</TextView>
                                    <TextInput onChangeText={(content) => { this.setState({suggestedPrice:content}); }}
                                               keyboardType="numeric"
                                               placeholder="输入建议零售价" underlineColor='#32323200'
                                               placeholderTextColor={"#a0a0a0"}
                                               value={this.state.suggestedPrice}
                                               style={[{
                                                   flex:1,
                                                   width:Display.w1(150),
                                                   height:Display.w1(40),
                                                   fontSize: 14,
                                                   color:'#323232'}]}
                                    />
                                </View>
                                <View style={{height:1, marginLeft:Display.w1(15), marginRight:Display.w1(15), backgroundColor:'#eee'}}/>
                                <View style={[styles.line, styles.middle, {height:Display.w1(45)}]}>
                                    <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15)}}>库存数</TextView>
                                    <View style={{height:Display.w1(15), marginLeft:Display.w1(15), width:1, marginRight:Display.w1(15), backgroundColor:'#eee'}}/>
                                    <TextInput onChangeText={(content) => { this.setState({batchStock:content}); }}
                                               keyboardType="numeric"
                                               placeholder="请填写库存数量" underlineColor='#32323200'
                                               placeholderTextColor={"#a0a0a0"}
                                               value={this.state.batchStock}
                                               style={[{
                                                   flex:1,
                                                   width:Display.w1(150),
                                                   height:Display.w1(40),
                                                   fontSize: 14,
                                                   color:'#323232'}]}
                                    />
                                </View>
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
export default MerchantChannelSpecificationMgr;

class PopupWindow extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        children:null,
        visible:false,
        onClose:null,
        backgroundColor:'#00000066',
    };

    props : {
        children:any,
        visible:PropTypes.bool,
        onClose:PropTypes.func,
        backgroundColor:any,
    };

    onClose = () => {
        if(this.props.onClose){
            this.props.onClose();
        }
    }

    render() {
        return (
            <Modal transparent={true}
                   hardwareAccelerated={true}
                   visible={this.props.visible}
                   supportedOrientations={['portrait', 'landscape']}
                   animationType={'fade'}
                   onDismiss={this.onClose}
                   onRequestClose={this.onClose}>
                <View style={{flex:1,backgroundColor:this.props.backgroundColor, justifyContent: 'center',alignItems: 'center',}}>
                    {this.props.children}
                </View>
            </Modal>
        );
    }
};
