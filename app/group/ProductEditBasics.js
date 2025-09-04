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
import constant from "../core/constant";
import Display from "../core/Display";
import TextView from "../component/TextView";
import Divider from "../component/Divider";
import TitleBar from "../component/TitleBar";
import ArrowRight from "../component/ArrowRight";
import ArrowUp from "../component/ArrowUp"
import ArrowDown from "../component/ArrowDown"
import AutoExpandingInput from "../component/AutoExpandingInput";
import TextInput from "../component/textinput/index";
import MySwtich from "../component/MySwtich"
import DatePicker from "../component/DatePicker"
import PopupWindow from "../component/PopupWindow";
import DropDownMenu from "../component/DropDownMenu";
import MultiView from "../component/multiview";

import IndustryConstant from "../industry/IndustryConstant";
import ActivityNewMedia from "./ActivityNewMedia";
import SpecInputFrame from "./SpecInputFrame";
import SelectMineReceiveAddressView from "./SelectMineReceiveAddressView";
//import AnalyticsUtil from "../AnalyticsUtil";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

// 发布(编辑)活动、仓储基础样式逻辑
//ProductEditBasics

var btnSelectTag = function(params) {
    if (params && params.selectTagOnPress) {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantActivityNewTagSelect', options:{select:params.selectTagOnPress, tagCode:params.tagCode}});
    }
}

//行业分类选择
exports.getSelectTagView = function(params) {
    if (!params) {
        return null;
    }
    return (
        <TouchableOpacity onPress={press.onPress(btnSelectTag, params)} style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
            <TextView style={{fontSize:16, color:'#323232'}}>行业分类</TextView>
            <View style={styles.flex}/>
            <TextView style={{fontSize:14, color:'#323232'}}>{params.tagName}</TextView>
            <View style={{width:Display.w1(6)}}></View>
            <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)}/>
        </TouchableOpacity>
    );
}

var btnSelectCategory = function(data) {
    if (api.d.user && data) {
        var params = {};
        params.storeCode = api.d.user.merchantCode;
        params.countEvent = 0;
        params.excludeEmpty = 0;
        params.statuses = JSON.stringify([1, 2, 4]);
        var optionsParams = {
            merchantCode: api.d.user.merchantCode,
            categorySelectsList: data.categoryList,
            onPressAllFunc: data.onPressAllFunc,
            bSelects: true
        }
        if (data.type == 'event') {
            optionsParams.eventTypeParams = params;
        }else if (data.type == 'product') {
            optionsParams.productTypeParams = params;
        }
        DeviceEventEmitter.emit('NavView', {func: 'navigate', name: 'MerchantCardCategorySelectPage', options: optionsParams});
    }
}

//商品（货源）分类选择
exports.getSelectCategoryView = function(params) {
    if (!params) {
        return null;
    }
    var typeName = '';
    if (params.type == 'product') {
        typeName = '仓货分类';
    }else if (params.type == 'event') {
        typeName = '商品分类';
    }

    var productCategoryListView = null;
    if (params.categoryList && params.categoryList.length > 0) {
        var arr = [];
        for (var i = 0; i < params.categoryList.length; i++) {
            if (i >= 2) {
                arr.push(
                    <TextView key={'index'+i} style={{fontSize:12, color: "#202020"}}>…</TextView>
                )
                break;
            }
            arr.push(
                <View key={'index'+i} style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingHorizontal:Display.w1(10), borderRadius:14, backgroundColor:'#f6f7f8'}]}>
                    <TextView style={{fontSize:12, color: "#202020"}}>{params.categoryList[i].name}</TextView>
                </View>
            )
        }
        productCategoryListView = <View style={[styles.editLine]}>
            {arr}
        </View>
    }

    return (
        <TouchableOpacity onPress={press.onPress(btnSelectCategory, params)} style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
            <TextView style={{fontSize:16, color:'#323232'}}>{typeName}</TextView>
            <View style={styles.flex}/>
            {
                productCategoryListView ?
                    <View>
                        {productCategoryListView}
                    </View>
                    :null
            }
            <View style={{width:Display.w1(6)}}></View>
            <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)}/>
        </TouchableOpacity>
    );
}

//标题和描述
class TitleAndDescriptionView extends NavView {

    static defaultProps = {
        title:'11',
        description:'11',
    };

    props : {
        title:PropTypes.string,
        description:PropTypes.string,
    };

    constructor(props) {
        super(props);

        this.state = {
            title: this.props.title,
            description: this.props.description,
        };
    }

    getTitleString = () => {
        if (this.state.title) {
            return this.state.title;
        }else {
            return '';
        }
    }

    getDescriptionString = () => {
        if (this.state.description) {
            return this.state.description;
        }else {
            return '';
        }
    }

    render () {
        return (
            <View>
                <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15)}]}>
                    <TextView style={{fontSize:16, color:'#323232'}}>标题</TextView>
                </View>
                <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                    <TextInput placeholder="例如：韩版复古皮鞋，新潮时尚款" placeholderTextColor={"#a0a0a0"} maxLength={50}
                               value={this.state.title}
                               onChangeText={ (text) => { this.setState({title:text}); } }
                               style={[{flex:1, fontSize: 14, color:'#323232'}]}
                    />
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(15)}}>{this.state.title.length+'/50'}</TextView>
                </View>
                <Divider background={'#eeeeee'}/>
                <View style={[styles.middle, styles.line, {marginTop:Display.w1(10), paddingLeft:Display.w1(15)}]}>
                    <TextView style={{fontSize:16, color:'#323232'}}>描述</TextView>
                </View>
                <View style={{paddingLeft:Display.w1(15), paddingRight:Display.w1(15), paddingTop:Display.w1(10), paddingBottom:Display.w1(10)}}>
                    <AutoExpandingInput onChangeText={(content) => { this.setState({description: content}) }}
                                        fontSize={14}
                                        height={Display.w1(80)}
                                        maxLength={600}
                                        placeholder="例如：货源详情说明等(选填)"
                                        multiline={true}
                                        value={this.state.description}/>
                    <View style={[styles.flex, styles.bottom]}>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>{this.state.description.length+'/600'}</TextView>
                    </View>
                </View>
            </View>
        );
    }
}
exports.TitleAndDescriptionView = TitleAndDescriptionView;

//图片视频
class ActivityMediaView extends NavView {

    static defaultProps = {
        pictureList:['https://oss.vicpalm.com/upload/merchant/album/2020/03/16/10/54/16/99_VBvPAq.png', 'https://oss.vicpalm.com/upload/merchant/album/2020/03/16/10/55/42/99_jSxWHN.png'],
        videoList:[],
        videoPath:'',
        detailPictureList:['https://oss.vicpalm.com/upload/merchant/album/2020/03/12/16/44/20/99_bTXslX.jpg', 'https://oss.vicpalm.com/upload/merchant/album/2020/03/12/16/44/23/99_te226r.jpg'],
    };

    props : {
        pictureList:PropTypes.string,
        videoList:PropTypes.string,
        videoPath:PropTypes.string,
        detailPictureList:PropTypes.string,
    };

    constructor(props) {
        super(props);

        this.state = {
            pictureList:this.props.pictureList,
            videoList:this.props.videoList,
            videoPath:this.props.videoPath,
            detailPictureList:this.props.detailPictureList,
        };
    }

    getPictureList = () => {
        if (this.state.pictureList) {
            return this.state.pictureList;
        }else {
            return [];
        }
    }

    getVideoList = () => {
        if (this.state.videoList) {
            return this.state.videoList;
        }else {
            return [];
        }
    }

    getVideoPath = () => {
        if (this.state.videoPath) {
            return this.state.videoPath;
        }else {
            return '';
        }
    }

    getDetailPictureList = () => {
        if (this.state.detailPictureList) {
            return this.state.detailPictureList;
        }else {
            return [];
        }
    }

    render () {
        return (
            <View>
                <View style={[{marginTop:Display.w1(10),paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                    <TextView style={{fontSize:16, color:'#323232'}}>视频图片</TextView>
                    <TextView style={{fontSize:12, color:'#a0a0a0',marginTop:Display.w1(6)}}>视频时长需要大于5秒小于1分钟,图片最多6张</TextView>
                </View>
                <View style={[{marginLeft:Display.w1(15), marginTop:Display.w1(10)}]}>
                    <ActivityNewMedia
                        data={this.state.pictureList}
                        size={6}
                        width={1000}
                        height={1000}
                        videoText={"视频(选填)"}
                        imageText={"轮播图"}
                        onSave={(arr) =>{
                            this.setState({pictureList:arr})}
                        }
                        parentWidth={Display.w1(345)}
                        video={true}
                        dataVideo={this.state.videoList}
                        videoPath={this.state.videoPath}
                        onSaveVideo={(arr,Path) =>{
                            // path解决ios无法播放本地录制视频
                            this.setState({videoList:arr,videoPath:Path})}
                        }
                        upload={api.uploadFile} uploads={api.uploadFiles}
                        uploadPath="merchant/event"/>
                </View>

                <View style={[{marginTop:Display.w1(20),paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>商品详情长图最多上传18张</TextView>
                </View>
                <View style={[{marginLeft:Display.w1(15), marginTop:Display.w1(10),marginBottom:Display.w1(15)}]}>
                    <ActivityNewMedia
                        data={this.state.detailPictureList}
                        size={18}
                        imageText={"详情长图"}
                        onSave={(arr) =>{
                            this.setState({detailPictureList:arr})}
                        }
                        parentWidth={Display.w1(345)}
                        video={false}
                        longFigure={true}
                        upload={api.uploadFile} uploads={api.uploadFiles}
                        uploadPath="merchant/event"/>
                </View>
            </View>
        );
    }
}
exports.ActivityMediaView = ActivityMediaView;

//分享优惠
class DiscountsView extends NavView {

    static defaultProps = {
        switchDiscounts:0,
        discountPrice:'',
        onPressSwitchDiscounts:null,
        onChangeDiscounts:null,
    };

    props : {
        switchDiscounts:PropTypes.string,
        discountPrice:PropTypes.string,
        onPressSwitchDiscounts:PropTypes.func,
        onChangeDiscounts:PropTypes.func,
    };

    constructor(props) {
        super(props);

        this.state = {
            switchDiscounts:this.props.switchDiscounts,
            discountPrice:this.props.discountPrice,
        };
    }

    getSwitchDiscounts = () => {
        return this.state.switchDiscounts;
    }

    getDiscountPrice = () => {
        return this.state.discountPrice;
    }

    render () {
        return (
            <View>
                <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                    <TextView style={{fontSize:16, color:'#323232'}}>是否有分享优惠</TextView>
                    <View style={styles.flex}/>
                    <MySwtich
                        checkedColor={global_mainColor.mainColor}
                        unCheckColor={'#c7c7c7'}
                        buttonWidth={Display.w1(48)}
                        buttonHeight={Display.w1(14)*2}
                        borderRadius={Display.w1(14)}
                        borderWidth={0}
                        marginLeft={0}
                        state={this.state.switchDiscounts}
                        onCheckChangeListener={(isCheck)=>{
                            if (isCheck){
                                this.setState({switchDiscounts:1}, ()=>{
                                    if (this.props.onPressSwitchDiscounts) {
                                        this.props.onPressSwitchDiscounts(this.state.switchDiscounts);
                                    }
                                });
                            }else{
                                this.setState({switchDiscounts:0}, ()=>{
                                    if (this.props.onPressSwitchDiscounts) {
                                        this.props.onPressSwitchDiscounts(this.state.switchDiscounts);
                                    }
                                });
                            }
                        }}
                    />
                </View>
                <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                {
                    this.state.switchDiscounts == 1 ?
                        <View style={[styles.center, {marginTop:Display.w1(10), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                            <TextView style={{fontSize:16, color:'#323232'}}>优惠金额</TextView>
                            <View style={[styles.line, styles.middle, {height:Display.w1(40)}]}>
                                <TextView style={{fontSize:14, color:'#a0a0a0'}}>用户分享商品后购买获得的优惠</TextView>
                                <View style={styles.flex}/>
                                <TextView style={{fontSize:14, color:'#323232'}}>¥</TextView>
                                <TextInput placeholder="优惠金额" placeholderTextColor={"#a0a0a0"}
                                           keyboardType="numeric"
                                           underlineBottom={0}
                                           value={this.state.discountPrice}
                                           onChangeText={ (text) => {
                                               this.setState({discountPrice:text}, ()=>{
                                                   if (this.props.onChangeDiscounts) {
                                                       this.props.onChangeDiscounts(this.state.discountPrice);
                                                   }
                                               });
                                           } }
                                           style={[{flex:1, textAlign:'center', fontSize: 14, color:'#323232'}]}
                                />
                            </View>
                        </View>
                        :null
                }
            </View>
        );
    }
}
exports.DiscountsView = DiscountsView;

//退货退款
class SalesReturnView extends NavView {

    static defaultProps = {
        switchSalesReturn:1,
        onPressSalesReturn:null,
    };

    props : {
        switchSalesReturn:PropTypes.string,
        onPressSalesReturn:PropTypes.func,
    };

    constructor(props) {
        super(props);

        this.state = {
            switchSalesReturn:this.props.switchSalesReturn,
        };
    }

    getSwitchSalesReturn = () => {
        return this.state.switchSalesReturn;
    }

    render () {
        return (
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
                            this.setState({switchSalesReturn:1}, ()=>{
                                if (this.props.onPressSalesReturn) {
                                    this.props.onPressSalesReturn(this.state.switchSalesReturn);
                                }
                            });
                        }else{
                            this.setState({switchSalesReturn:0}, ()=>{
                                if (this.props.onPressSalesReturn) {
                                    this.props.onPressSalesReturn(this.state.switchSalesReturn);
                                }
                            });
                        }
                    }}
                />
            </View>
        );
    }
}
exports.SalesReturnView = SalesReturnView;

// 规格输入框（列表）
class SpecificationView extends NavView {

    static defaultProps = {
        skuArr:[],
        activityType:'original',        //玩法类型 original:原价  inneraddrebate:名片+赚佣  universalRebate:赚佣  inreward:名片
        productTypeCode:'',             //货源类型
        switchDiscounts:0,              //开启折扣
        switchSalesReturn:1,            //退货退款
        discountPrice:'',                //折扣金额
        logisticstempleData:null,       //物流模板数据 实体商品所需参数（logistics service）
        screenName:'',                   //使用场景
    };

    props : {
        skuArr:any,
        activityType:PropTypes.string,
        productTypeCode:PropTypes.string,
        switchDiscounts:PropTypes.number,
        switchSalesReturn:PropTypes.number,
        discountPrice:PropTypes.string,
        logisticstempleData:PropTypes.string,
        screenName:PropTypes.string,
    };

    constructor(props) {
        super(props);

        this.state = {
            showAllSpec:false,
            price:'120',                   //原价
            internalPrice:'100',           //零售价(原价与零售价同时存在时使用)
            channelPrice:'10',         //出厂价
            managerBonus:'6',            //事业合伙人提成
            inreward_bonus:'5',        //共享合伙提成
            universalRebate_bonus:'4',//佣金金额
            stock:'4',
            weight:'1', //计费方式:重量/件数
            damagePrice:'',          //违约金（定金玩法）
        };

        this.getSpecInputConfig();
    }

    //规格输入框配置
    getSpecInputConfig = () => {
        var SpeInputTypeArr = [
            {data:this.state.price, placeholder:'输入原价', typeText:'原价', onChangeTextOnPress:(content) => { this.setState({price:content});}, earningsType:'earningsFen'},
            {data:this.state.channelPrice, placeholder:'输入出厂价', typeText:'出厂价', onChangeTextOnPress:(content) => { this.setState({channelPrice:content});}},
            {data:this.state.stock, placeholder:'输入库存', typeText:'库存', onChangeTextOnPress:(content) => { this.setState({stock:content});}},
        ];

        //不同玩法不同配置
        if (this.props.activityType == 'original') {
        }else if (this.props.activityType == 'inneraddrebate') {
            SpeInputTypeArr[0].earningsType = 'rebate_earningsFen';
            SpeInputTypeArr.splice(1, 0, {data:this.state.internalPrice, placeholder:'输入零售价', typeText:'零售价', onChangeTextOnPress:(content) => { this.setState({internalPrice:content});}, earningsType:'inner_earningsFen'});
            SpeInputTypeArr.push({data:this.state.inreward_bonus, placeholder:'提成金', typeText:'共享合伙提成', onChangeTextOnPress:(content) => { this.setState({inreward_bonus:content});}});
            SpeInputTypeArr.push({data:this.state.managerBonus, placeholder:'提成金', typeText:'事业合伙提成', onChangeTextOnPress:(content) => { this.setState({managerBonus:content});}});
            SpeInputTypeArr.push({data:this.state.universalRebate_bonus, placeholder:'佣金金额', typeText:'佣金金额', onChangeTextOnPress:(content) => { this.setState({universalRebate_bonus:content});}});
        }else if (this.props.activityType == 'universalRebate') {
            SpeInputTypeArr.push({data:this.state.universalRebate_bonus, placeholder:'佣金金额', typeText:'佣金金额', onChangeTextOnPress:(content) => { this.setState({universalRebate_bonus:content});}});
        }else if (this.props.activityType == 'inreward') {
            SpeInputTypeArr[0].typeText = '零售价';
            SpeInputTypeArr[0].placeholder = '输入零售价';
            SpeInputTypeArr.push({data:this.state.inreward_bonus, placeholder:'提成金', typeText:'共享合伙提成', onChangeTextOnPress:(content) => { this.setState({inreward_bonus:content});}});
            SpeInputTypeArr.push({data:this.state.managerBonus, placeholder:'提成金', typeText:'事业合伙提成', onChangeTextOnPress:(content) => { this.setState({managerBonus:content});}});
        }

        //不同货源类型不同配置
        if (this.props.productTypeCode == 'logistics' || this.props.productTypeCode == 'service') {
            if (this.props.logisticstempleData && this.props.logisticstempleData.chargeType == 1) {
                var weightString = '重量';
                var weightUnitString = '份/kg';
                SpeInputTypeArr.push({data:this.state.weight, placeholder:weightUnitString, typeText:weightString, onChangeTextOnPress:(content) => { this.setState({weight:content});}});
            }
        }else if (this.props.productTypeCode == 'virtual' || this.props.productTypeCode == 'deposit') {
            //违约金
            if (this.props.productTypeCode == 'deposit'&& this.props.switchSalesReturn == 1) {
                SpeInputTypeArr.push({data:this.state.damagePrice, placeholder:'输入违约金', typeText:'违约金', onChangeTextOnPress:(content) => { this.setState({damagePrice:content});}});
            }
        }else if (this.props.productTypeCode == 'fresh') {
        }

        return SpeInputTypeArr;
    }

    getSkuArr = () => {
        if (this.props.skuArr && this.props.skuArr.length > 0) {
            return this.props.skuArr;
        }else {
            return [];
        }
    }

    getSkuInputData = () => {
        return {
            price:this.state.price, channelPrice:this.state.channelPrice, internalPrice:this.state.internalPrice, stock:this.state.stock, weight:this.state.weight, damagePrice:this.state.damagePrice,
            universalRebate_bonus:this.state.universalRebate_bonus, managerBonus:this.state.managerBonus, bonus:this.state.inreward_bonus
        };
    }

    getEarningsData = (data) => {
        data.activityType = this.props.activityType;
        data.switchDiscounts = this.props.switchDiscounts;
        data.discountPrice = this.props.discountPrice;
        return GetEarnings(data);
    }

    getSpecificationItemView = (data, index) => {
        var priceTypeText = "原价";

        if (this.props.activityType == 'inreward') {
            priceTypeText = "零售价";
        }
        var name = '';
        if (data.productSpecs && data.productSpecs.length > 0) {
            for (var j = 0; j < data.productSpecs.length; j++){
                name += data.productSpecs[j].value;
                if (j != data.productSpecs.length - 1) {
                    name += '-';
                }
            }
        }

        //计算收益
        var earningsData = this.getEarningsData(data);
        var earningsFen = earningsData.earningsFen;        //三种活动玩法的收益
        var inner_earningsFen = earningsData.inner_earningsFen;  //多玩法-名片商城收益
        var rebate_earningsFen = earningsData.rebate_earningsFen; //多玩法-全民赚佣收益

        // if () {
        //
        // }


        return (
            <View style={{paddingLeft:Display.w1(15), marginTop:index > 0 ? Display.w1(10) : 0}} key={index}>
                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{name}</TextView>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(5), flexWrap:'wrap'}]}>
                    <View style={{width:'33%'}}>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>{priceTypeText + '：¥'+data.price}</TextView>
                    </View>
                    {
                        this.props.activityType == 'inneraddrebate' && data.internalPrice ?
                            <View style={{width:'33%'}}>
                                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'零售价：¥'+data.internalPrice}</TextView>
                            </View>
                            :null
                    }
                    <View style={{width:'33%'}}>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'出厂价：¥'+data.channelPrice}</TextView>
                    </View>
                    <View style={{width:'33%'}}>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'库存：'+data.stock}</TextView>
                    </View>
                    {
                        (this.props.activityType == 'universalRebate' || this.props.activityType == 'inneraddrebate') && data.universalRebate_bonus ?
                            <View style={{width:'33%'}}>
                                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'佣金金额：¥'+data.universalRebate_bonus}</TextView>
                            </View>
                            :null
                    }
                    {
                        (this.props.activityType == 'inreward' || this.props.activityType == 'inneraddrebate') && data.managerBonus ?
                            <View style={{width:'33%'}}>
                                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'事业提成：¥'+data.managerBonus}</TextView>
                            </View>
                            :null
                    }
                    {
                        (this.props.activityType == 'inreward' || this.props.activityType == 'inneraddrebate') && data.bonus ?
                            <View style={{width:'33%'}}>
                                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'共享提成：¥'+data.bonus}</TextView>
                            </View>
                            :null
                    }
                    {
                        (this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') && this.props.logisticstempleData && this.props.logisticstempleData.chargeType == 2 ?
                            <View style={{width:'33%'}}>
                                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{this.weightString+ '：1'}</TextView>
                            </View>
                            :null
                    }
                    {
                        (this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') && this.props.logisticstempleData && this.props.logisticstempleData.chargeType == 1 && data.weight && this.weightString.length > 0 ?
                            <View style={{width:'33%'}}>
                                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{this.weightString+'：'+data.weight}</TextView>
                            </View>
                            :null
                    }
                </View>
                <View style={[styles.line, styles.middle, {width:'100%'}]}>
                    {
                        this.props.activityType == 'inneraddrebate' ?
                            <View style={[styles.line, {width:'100%'}]}>
                                <TextView style={{color:'#a0a0a0', fontSize:12}}>{'全民赚佣收益：¥' + util.fen2yuan(rebate_earningsFen, true)}</TextView>
                                <TextView style={{color:'#a0a0a0', fontSize:12, marginLeft:Display.w1(15)}}>{'名片商城收益：¥' + util.fen2yuan(inner_earningsFen, true)}</TextView>
                            </View>
                            :
                            <View style={[styles.line, {width:'100%'}]}>
                                <TextView style={{color:'#a0a0a0', fontSize:12}}>{'收益：¥' + util.fen2yuan(earningsFen, true)}</TextView>
                            </View>
                    }
                </View>
            </View>
        );
    }

    getSpeInputArr = () => {
        var tempData = {};
        tempData.price = this.state.price;
        tempData.internalPrice = this.state.internalPrice;
        tempData.managerBonus = this.state.managerBonus;
        tempData.bonus = this.state.inreward_bonus;
        tempData.universalRebate_bonus = this.state.universalRebate_bonus;
        tempData.channelPrice = this.state.channelPrice;

        //计算收益
        var earningsData = this.getEarningsData(tempData);
        var earningsFen = earningsData.earningsFen;        //三种活动玩法的收益
        var inner_earningsFen = earningsData.inner_earningsFen;  //多玩法-名片商城收益
        var rebate_earningsFen = earningsData.rebate_earningsFen; //多玩法-全民赚佣收益

        var InputArr = [];
        var SpeInputTypeArr = this.getSpecInputConfig();
        if (SpeInputTypeArr) {
            for (var i = 0; i < SpeInputTypeArr.length; i++) {
                var item = SpeInputTypeArr[i];
                var earningsView = null;
                if (item.earningsType) {
                    var str = '';
                    var earnings = null;
                    if (item.earningsType == 'rebate_earningsFen') {
                        str = '全民赚佣收益：¥';
                        earnings = rebate_earningsFen;
                    }else if (item.earningsType == 'inner_earningsFen') {
                        str = '名片商城收益：¥';
                        earnings = inner_earningsFen;
                    }else if (item.earningsType == 'earningsFen') {
                        str = '收益：¥';
                        earnings = earningsFen;
                    }
                    if (earnings !== null) {
                        earningsView = <View style={[styles.bottom, {width:'100%'}]}>
                            <TextView style={{color:global_mainColor.mainColor, fontSize:10}}>{str + util.fen2yuan(earnings, true)}</TextView>
                        </View>;
                    }
                }
                InputArr.push(
                    <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}} key={'index:'+i}>
                        <SpecInputFrame data={item.data} typeText={item.typeText} placeholder={item.placeholder} onChangeTextOnPress={item.onChangeTextOnPress}/>
                        {earningsView}
                    </View>
                );
            }
        }

        return InputArr;
    }

    getSpecificationInputView = () => {
        var SpeInputArr = this.getSpeInputArr();

        return (
            <View>
                {
                    SpeInputArr && SpeInputArr.length > 0 ?
                        <View style={[styles.line, {flexWrap: 'wrap'}]}>
                            {SpeInputArr}
                            {/*/!*物流 计费方式*!/*/}
                            {/*{*/}
                                {/*(this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') &&*/}
                                {/*this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 1 && this.weightString.length > 0 ?*/}
                                    {/*<View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>*/}
                                        {/*<SpecInputFrame ref={(ref)=>{this.weightSpecRef = ref}} data={this.state.weight} placeholder={this.weightUnitString} typeText={this.weightString} onChangeTextOnPress={(content) => { this.setState({weight:content}); }}/>*/}
                                    {/*</View>*/}
                                    {/*:null*/}
                            {/*}*/}
                            {/*{*/}
                                {/*this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate' ?*/}
                                    {/*<View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>*/}
                                        {/*<SpecInputFrame data={this.state.universalRebate_bonus} placeholder={'佣金金额'} typeText={'佣金金额'} onChangeTextOnPress={(content) => { this.setState({universalRebate_bonus:content}); }}/>*/}
                                    {/*</View>*/}
                                    {/*:null*/}
                            {/*}*/}
                        </View>
                        :null
                }
            </View>
        );
    }

    render () {
        var arr = [];
        if (this.props.skuArr) {
            var length = this.props.skuArr.length;
            if (!this.state.showAllSpec && this.props.skuArr.length > 2) {
                length = 2;
            }

            for (var i = 0; i < length; i++) {
                var item = this.props.skuArr[i];
                arr.push(this.getSpecificationItemView(item, i));
            }
        }
        return (
            <View>
                {
                    arr.length > 0 ?
                        <View style={{marginBottom:Display.w1(15)}}>
                            {arr}
                            {
                                this.props.skuArr && this.props.skuArr.length > 2 ?
                                    <View style={[styles.centerView, {width:'100%', marginTop:Display.w1(15)}]}>
                                        <TouchableOpacity style={[styles.line, styles.middle]} onPress={press.onPress( ()=>{ this.setState({showAllSpec:!this.state.showAllSpec}); } )}>
                                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(10)}}>{this.state.showAllSpec ? "收起隐藏" : "展开查看"}</TextView>
                                            {
                                                this.state.showAllSpec ?
                                                    <ArrowUp stroke={'#a0a0a0'} width={Display.w1(8)} height={Display.w1(6)}/>
                                                    :
                                                    <ArrowDown stroke={'#a0a0a0'} width={Display.w1(8)} height={Display.w1(6)}/>
                                            }
                                        </TouchableOpacity>
                                    </View>
                                    :
                                    null
                            }
                        </View>
                        :
                        this.getSpecificationInputView()
                }
            </View>
        );
    }
}
exports.SpecificationView = SpecificationView;

/**
 * 数字型字符串
 * @param v
 * @returns {*}
 */
var NumberStr = function (v) {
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

var CheckStock = function (str, tipsStr = '库存') {
    var cs = str.trim();
    var cv = NumberStr(str);
    cv = cv.replace(".","");
    if(cs != cv || cs.length == 0){
        Toast.show("请填写正确的" + tipsStr + "！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return null;
    }
    var yuan = parseFloat(cv);
    if(yuan < 0){
        Toast.show(tipsStr + "不能负数！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return null;
    }
    // else if(yuan == 0){
    //     Toast.show(tipsStr + "不能为0！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    //     return null;
    // }
    if(yuan > 100000000){
        Toast.show(tipsStr + "不能大于1亿！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return null;
    }

    return yuan;
};

var CheckDiscountPrice = function (data) {
    //优惠金额检查
    if (data.switchDiscounts) {
        if (data.discountPrice.length == 0) {
            Toast.show('请填写优惠金额', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        if (!util.checkYuan(data.discountPrice)) {
            return false;
        }
        var discountPriceFen = parseFloat(data.discountPrice);
        discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);
        discountPriceFen = parseInt(discountPriceFen);
        if (discountPriceFen < 1) {
            Toast.show('优惠金额不能小于0.01元', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return false;
        }
        // if (discountPriceFen > 1000) {
        //     Toast.show('优惠金额不能大于10元', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return false;
        // }else if (discountPriceFen < 1) {
        //     Toast.show('优惠金额不能小于0.01元', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return false;
        // }
    }
    return true;
}
exports.CheckDiscountPrice = CheckDiscountPrice;

var CheckWeight = function (logisticstempleData, str) {
    if (!str) {
        return null;
    }
    if (typeof(str) !=='string') {
        str = '' + str;
    }

    var cs = str.trim();
    var cv = NumberStr(str);

    if (!logisticstempleData) {
        return '1';
    }
    //按件计费默认1，不输入
    if (logisticstempleData && logisticstempleData.chargeType == 2) {
        return '1';
    }
    var tipsStr = '重量';
    if (logisticstempleData.chargeType == 2) {
        cv = cv.replace(".","");
        tipsStr = '件数';
    }
    if(cs != cv || cs.length == 0){
        Toast.show("请填写正确的" + tipsStr + "！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return null;
    }
    var yuan = parseFloat(cv);
    if(yuan < 0){
        Toast.show(tipsStr + "不能负数！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return null;
    }
    else if(yuan == 0){
        Toast.show(tipsStr + "不能为0！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return null;
    }
    if (logisticstempleData.chargeType == 1) {
        var str = cv.split(".");
        if (str && str[1]) {
            var length = cv.split(".")[1].length
            if (length > 3) {
                Toast.show(tipsStr + "单位不能小于1克！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return null;
            }
        }
    }

    if(yuan > 100000){
        Toast.show(tipsStr + "不能大于10万", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return null;
    }
    return yuan;
};
exports.CheckWeight = CheckWeight;

var CheckPrice = function (data, isBatchSet) {
    var priceStr = '原价';
    if (data.activityType == 'inreward') {
        priceStr = "零售价";
    }

    if (!data.price || data.price.length == 0) {
        Toast.show('请填写' + priceStr, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return {result:false, type:'price'};
    }
    if (!util.checkYuan(data.price)) {
        return {result:false, type:'price'};
    }
    var maxFen = util.getMaxPriceFen();
    var priceFen = parseFloat(data.price);
    priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen);
    priceFen = parseInt(priceFen);
    if (priceFen > maxFen) {
        Toast.show(priceStr + '不能超过'+util.fen2yuan(maxFen, true), {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return {result:false, type:'price'};
    }
    if (!data.channelPrice || data.channelPrice.length == 0) {
        Toast.show('请填写' + priceStr, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return {result:false, type:'price'};
    }
    if (!util.checkYuan(data.channelPrice)) {
        return {result:false, type:'price'};
    }
    var channelPriceFen = parseFloat(data.channelPrice);
    channelPriceFen = isNaN(channelPriceFen) ? 0 : util.yuan2fen(channelPriceFen);
    channelPriceFen = parseInt(channelPriceFen);
    if (channelPriceFen > priceFen) {
        Toast.show(priceStr + '必须大于出厂价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return {result:false, type:'price'};
    }

    if (!data.stock || data.stock.length == 0) {
        Toast.show('请填写库存数量', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        return {result:false, type:'stock'};
    }
    if (CheckStock(data.stock) === null) {
        return {result:false, type:'stock'};
    }

    if (!CheckDiscountPrice(data)) {
        return {result:false, type:''};
    }

    if ((data.activityType == 'universalRebate' || data.activityType == 'inneraddrebate') && !isBatchSet) {
        if (!data.universalRebate_bonus || data.universalRebate_bonus.length == 0) {
            Toast.show('请填写佣金金额', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:''};
        }
        if (!util.checkYuan(data.universalRebate_bonus)) {
            return {result:false, type:''};
        }
    }

    if (data.activityType == 'inreward' || data.activityType == 'inneraddrebate') {
        if (!data.bonus || data.bonus.length == 0) {
            Toast.show('请填写共享合伙提成', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'bonus'};
        }
        if (!util.checkYuan(data.bonus)) {
            return {result:false, type:''};
        }
        if (!data.managerBonus || data.managerBonus.length == 0) {
            Toast.show('请填写事业合伙提成', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'managerBonus'};
        }
        if (!util.checkYuan(data.managerBonus)) {
            return {result:false, type:''};
        }
        if (data.activityType == 'inneraddrebate') {
            if (!data.internalPrice || data.internalPrice.length == 0) {
                Toast.show('请填写零售价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return {result:false, type:'internalPrice'};
            }
            if (!util.checkYuan(data.internalPrice)) {
                return {result:false, type:''};
            }
            var priceFen = util.yuan2fen(data.internalPrice);
            priceFen = parseInt(priceFen);
            if (priceFen > maxFen) {
                Toast.show('零售价不能超过'+util.fen2yuan(maxFen, true), {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return {result:false, type:'price'};
            }
        }
    }

    return {result:true, type:''};
}
exports.CheckPrice = CheckPrice;

//计算收益（传入单位元）
var GetEarnings = function (data) {
    if (data) {
        var earningsFen = 0;        //三种活动玩法的收益
        var inner_earningsFen = 0;  //多玩法-名片商城收益
        var rebate_earningsFen = 0; //多玩法-全民赚佣收益
        var priceFen = parseFloat(data.price);
        priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen);
        earningsFen = priceFen;

        var channelPriceFen = parseFloat(data.channelPrice);
        channelPriceFen = isNaN(channelPriceFen) ? 0 : util.yuan2fen(channelPriceFen);
        earningsFen -= channelPriceFen;

        if (data.activityType) {
            if (data.activityType == 'universalRebate') {
                var universalRebate_bonusFen = parseFloat(data.universalRebate_bonus);
                universalRebate_bonusFen = isNaN(universalRebate_bonusFen) ? 0 : util.yuan2fen(universalRebate_bonusFen);
                earningsFen -= universalRebate_bonusFen;
            }else if (data.activityType == 'inneraddrebate') {
                var internalPriceFen = parseFloat(data.internalPrice);
                internalPriceFen = isNaN(internalPriceFen) ? 0 : util.yuan2fen(internalPriceFen);
                inner_earningsFen = internalPriceFen - channelPriceFen;
                rebate_earningsFen = priceFen - channelPriceFen;

                //全民赚佣
                var universalRebate_bonusFen = parseFloat(data.universalRebate_bonus);
                universalRebate_bonusFen = isNaN(universalRebate_bonusFen) ? 0 : util.yuan2fen(universalRebate_bonusFen);
                rebate_earningsFen -= universalRebate_bonusFen;

                //名片商城
                var managerBonusFen = parseFloat(data.managerBonus);
                managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen);
                inner_earningsFen -= managerBonusFen;

                var bonusFen = parseFloat(data.bonus);
                bonusFen = isNaN(bonusFen) ? 0 : util.yuan2fen(bonusFen);
                inner_earningsFen -= bonusFen;
            }else if (data.activityType == 'inreward') {
                //名片商城
                var managerBonusFen = parseFloat(data.managerBonus);
                managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen);
                earningsFen -= managerBonusFen;

                var bonusFen = parseFloat(data.bonus);
                bonusFen = isNaN(bonusFen) ? 0 : util.yuan2fen(bonusFen);
                earningsFen -= bonusFen;
            }

            //收益扣除优惠金额
            if (data.switchDiscounts) {
                var discountPriceFen = parseFloat(data.discountPrice);
                discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);

                if (data.activityType && data.activityType == 'inneraddrebate') {
                    inner_earningsFen -= discountPriceFen;
                    rebate_earningsFen -= discountPriceFen;
                }else {
                    earningsFen -= discountPriceFen;
                }
            }
        }
    }

    return {earningsFen:earningsFen, inner_earningsFen:inner_earningsFen, rebate_earningsFen:rebate_earningsFen};
}
exports.GetEarnings = GetEarnings;
