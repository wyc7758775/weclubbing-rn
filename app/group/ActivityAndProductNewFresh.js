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
import ProductEditBasics from "./ProductEditBasics";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//发布自卖活动并新增仓储(生鲜)
class ActivityAndProductNewFresh extends NavView {

    constructor(props) {
        super(props);

        var merchantData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantData)
        {
            merchantData = this.props.navigation.state.params.merchantData;
        }

        //活动类型 discount 分享打折 reward 分享佣金 inreward 名片商城 original 原价 universalRebate 全民赚佣 inneraddrebate 多玩法活动
        this.activityType = 'original';
        var priceStr = '原价';
        if (this.props.navigation.state.params && this.props.navigation.state.params.activityType)
        {
            this.activityType = this.props.navigation.state.params.activityType;
            if (this.activityType == 'inreward') {
                priceStr = '零售价';
            }
        }

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key) {
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        this.state = {
            refresh:false,
            merchantData:merchantData,
            tagName:merchantData ? merchantData.tagName : '',
            tagCode:merchantData ? merchantData.tagCode : '',
            pictureList:[],
            videoList:[],
            videoPath:'',
            detailPictureList:[],
            skuArr:[],          //sku
            showAllSpec:false,
            price:'',
            internalPrice:'',           //零售价(原价与零售价同时存在时使用)
            discountPrice:'',        //折扣金额
            channelPrice:'',         //出厂价
            managerBonus:'',
            inreward_bonus:'',        //共享合伙提成
            universalRebate_bonus:'',//佣金金额
            stock:'',
            weight:'', //计费方式:重量/件数
            switchDiscounts:0,
            switchPhone:1,
            switchSalesReturn:1,//是否支持退货退款
            warnShowIndex:'',
            location:merchantData ? {id:merchantData.merchantCityId, name:'请选择地点！', addr:merchantData.addr, lng:merchantData.lng, lat:merchantData.lat} : {id:-2, name:'请选择地点！', addr:'',lng:0,lat:0},
            priceStr:priceStr,
            internalPriceStr:'零售价',
            logisticstempleData:null,
            categoryList:[{code:0, name:'未分类'}],      //活动分类列表
            productCategoryList:[{code:0, name:'未分类'}],   //货源分类列表
        };

        //当前页面保留的sku数据
        this.specificationData = null;
        this.priceStr = '原价';
        if (this.activityType == 'inreward') {
            this.priceStr = "零售价";
        }

        this.weightString = '';
        this.weightUnitString = '';
    }

    componentDidMount() {
        if (api.d.user && !this.state.merchantData) {
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
        this.listenerLocationSelect = DeviceEventEmitter.addListener('locationSelect',this.locationSelectEvent);
    }

    componentWillUnmount() {
        this.listenerLocationSelect.remove();
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            var location = {id:data.merchantCityId, name:'请选择地点！', addr:data.addr, lng:data.lng, lat:data.lat};
            this.setState({merchantData:data, tagName:data.tagName, tagCode:data.tagCode, location:location});
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    changeEventType = (list) => {
        this.setState({categoryList:list});
    }

    changeProductType =(list)=>{
        this.setState({productCategoryList:list});
    }

    selectTag = (data) => {
        if (data) {
            this.setState({tagCode:data.code, tagName:data.name});
        }
    }

    locationSelectEvent = (e) => {
        this.setState({location : e});
    };

    //编辑规格
    selectSkus = () => {
        if (!ProductEditBasics.CheckDiscountPrice({discountPrice:this.state.discountPrice, switchDiscounts:this.state.switchDiscounts})) {
            return;
        }
        var typeCode = 'logistics';
        if (this.state.pathway == 'service_service') {
            typeCode = 'service'
        }else if (this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') {
            typeCode = 'logistics'
        }
        var data = {onPressSave:this.saveSpecification, skuArrData:this.specificationData, speType:'onSelf-'+this.activityType, productTypeCode:typeCode};
        if (this.state.switchDiscounts) {
            data.discountPrice = this.state.discountPrice;
        }

        //操作埋点
        if (this.activityType == 'original') {
            //AnalyticsUtil.eventCount('example_setsku_or');
        }else if (this.activityType == 'universalRebate') {
            //AnalyticsUtil.eventCount('example_setsku_re');
        }else if (this.activityType == 'inreward') {
            //AnalyticsUtil.eventCount('example_setsku_in');
        }else if (this.activityType == 'inneraddrebate') {
            //AnalyticsUtil.eventCount('example_setsku_com');
        }
        this.openView('ProductNewSpecification', data)
    }

    //单位元
    CheckSku = (data, screenName) => {
        //检查金额，佣金，库存是否填写
        var checkPriceData = ProductEditBasics.CheckPrice(data, false);
        if (!checkPriceData.result) {
            return false;
        }

        if (data.activityType == 'original' || data.activityType == 'universalRebate' || data.activityType == 'inneraddrebate' || data.activityType == 'inreward') {
            //新增自卖活动-四种玩法
            //计算收益
            var earningsData = ProductEditBasics.GetEarnings(data);
            var earningsFen = earningsData.earningsFen;        //三种活动玩法的收益
            var inner_earningsFen = earningsData.inner_earningsFen;  //多玩法-名片商城收益
            var rebate_earningsFen = earningsData.rebate_earningsFen; //多玩法-全民赚佣收益
            if (data.activityType == 'inneraddrebate') {
                if (inner_earningsFen <= 0) {
                    Toast.show('名片商城收益必须大于0', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return false;
                }else if (rebate_earningsFen <= 0) {
                    Toast.show('全民赚佣收益必须大于0', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return false;
                }
            }else {
                if (earningsFen <= 0) {
                    Toast.show('收益必须大于0', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return false;
                }
            }
        }

        return true;
    }

    btnNewActivity = () => {
        if (!this.state.merchantData) {
            Toast.show('未获取到企业信息', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.tagCode.length == 0) {
            Toast.show('未获取到商品分类，请选择', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        var title = '';
        var description = '';
        if (this.TitleAndDescriptionViewRef) {
            title = this.TitleAndDescriptionViewRef.getTitleString();
            description = this.TitleAndDescriptionViewRef.getDescriptionString();
        }
        if (title.length == 0) {
            Toast.show('请填写商品标题', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (title.length > 0 && util.isEmojiCharacter(title)) {
            Toast.show('商品标题不能包含表情符', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (description.length > 0 && util.isEmojiCharacter(description)) {
            Toast.show('内容详情不能包含表情符', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        // if (description.length == 0) {
        //     Toast.show('请填写内容详情', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }
        var pictureList = [];
        var videoList = [];
        var detailPictureList = [];
        if (this.ActivityMediaViewRef) {
            var list = this.ActivityMediaViewRef.getPictureList();
            for (var i = 0; i < list.length; i++) {
                if (list[i].length > 0) {
                    pictureList.push(list[i]);
                }
            }
            videoList = this.ActivityMediaViewRef.getVideoList();
            detailPictureList = this.ActivityMediaViewRef.getDetailPictureList();
        }

        if (pictureList.length == 0) {
            Toast.show('请上传商品轮播图', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (videoList.length > 0 && !util.isVideo(videoList[0])) {
            Toast.show('商品视频不能为图片', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (videoList.length > 0) {
            pictureList.push(videoList[0]);
        }

        if (detailPictureList.length == 0) {
            Toast.show('请上传商品详情图', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        //地址参数
        if (!this.state.location || this.state.location.id == -2) {
            Toast.show('请选择到店地址', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        var addressStr = this.state.location.addr;
        var lng = this.state.location.lng;
        var lat = this.state.location.lat;

        var fileUrls = {illustration:pictureList, longPicture:detailPictureList};

        var nowTime = new Date().getTime();
        var startTime = util.format(nowTime, "YYYY-MM-DD HH:mm") + ":00";
        var endTime = util.format(nowTime + 10*365*24*60*60*1000, "YYYY-MM-DD HH:mm") + ":00";

        var skuInputData = this.SpecificationViewRef ? this.SpecificationViewRef.getSkuInputData() : {};

        var priceFen = skuInputData && skuInputData.price ? parseFloat(skuInputData.price) : '';
        priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen);
        var channelPriceFen = skuInputData && skuInputData.channelPrice ? parseFloat(skuInputData.channelPrice) : '';
        channelPriceFen = isNaN(channelPriceFen) ? 0 : util.yuan2fen(channelPriceFen);

        var stock = skuInputData && skuInputData.stock ? parseFloat(skuInputData.stock) : '';
        stock = isNaN(stock) ? 99999 : stock;

        var discountPriceFen = parseFloat(this.state.discountPrice);
        discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);

        var skuArr = this.state.skuArr ? this.state.skuArr : [];
        //校验sku
        if (skuArr.length == 0) {
            var checkData = skuInputData;
            checkData.switchDiscounts = this.state.switchDiscounts;
            checkData.discountPrice = this.state.discountPrice;
            checkData.activityType = this.activityType;
            if (!this.CheckSku(checkData)) {
                return;
            }
        }else {
            for (var i = 0; i < skuArr.length; i++) {
                var item = skuArr[i];
                var checkData = {price:item.price, stock:item.stock, discountPrice:this.state.discountPrice};
                checkData.universalRebate_bonus = item.universalRebate_bonus ? item.universalRebate_bonus : '';
                checkData.managerBonus = item.managerBonus ? item.managerBonus : '';
                checkData.bonus = item.bonus ? item.bonus : '';
                checkData.internalPrice = item.internalPrice ? item.internalPrice : '';
                checkData.channelPrice = item.channelPrice ? item.channelPrice : '';
                checkData.activityType = this.activityType;
                checkData.switchDiscounts = this.state.switchDiscounts;
                checkData.discountPrice = this.state.discountPrice;
                if (!this.CheckSku(checkData)) {
                    this.selectSkus();
                    return;
                }
            }
        }

        var skuArr = [];
        //多玩法活动（分开两个sku）
        var innerskus = [];
        var rebateskus = [];
        //组合sku参数
        for (var i = 0; i < this.state.skuArr.length; i++) {
            //多玩法活动
            if (this.activityType == 'inneraddrebate') {
                //内部龙 price零售价 bonus共享合伙提成
                var itemInner = {
                    price:util.yuan2fen(this.state.skuArr[i].internalPrice),
                    channelPrice:util.yuan2fen(this.state.skuArr[i].channelPrice),
                    stock:this.state.skuArr[i].stock,
                    productSpecs:this.state.skuArr[i].productSpecs,
                    url:this.state.skuArr[i].url,
                    bonus:util.yuan2fen(this.state.skuArr[i].bonus),
                    managerBonus:util.yuan2fen(this.state.skuArr[i].managerBonus),
                }
                //全民赚佣 price原价 bonus佣金金额
                var itemRebate = {
                    price:util.yuan2fen(this.state.skuArr[i].price),
                    channelPrice:util.yuan2fen(this.state.skuArr[i].channelPrice),
                    stock:this.state.skuArr[i].stock,
                    productSpecs:this.state.skuArr[i].productSpecs,
                    url:this.state.skuArr[i].url,
                    bonus:util.yuan2fen(this.state.skuArr[i].universalRebate_bonus),
                }
                if (this.state.switchDiscounts) {
                    itemInner.discountPrice = discountPriceFen;
                    itemRebate.discountPrice = discountPriceFen;
                }
                innerskus.push(itemInner);
                rebateskus.push(itemRebate);
            }else{
                var item = {
                    price:util.yuan2fen(this.state.skuArr[i].price),
                    stock:this.state.skuArr[i].stock,
                    channelPrice:util.yuan2fen(this.state.skuArr[i].channelPrice),
                    productSpecs:this.state.skuArr[i].productSpecs,
                    url:this.state.skuArr[i].url,
                }
                //名片商城
                if (this.activityType == 'inreward') {
                    item.bonus = util.yuan2fen(this.state.skuArr[i].bonus);
                    item.managerBonus = util.yuan2fen(this.state.skuArr[i].managerBonus);
                }
                //全民赚佣
                if (this.activityType == 'universalRebate') {
                    item.bonus = util.yuan2fen(this.state.skuArr[i].universalRebate_bonus);
                }
                if (this.state.switchDiscounts) {
                    item.discountPrice = discountPriceFen;
                }
                skuArr.push(item);
            }
        }

        var managerBonusFen = parseFloat(skuInputData && skuInputData.managerBonus ? skuInputData.managerBonus : '0');
        managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen);
        managerBonusFen = parseInt(managerBonusFen);
        //在本页面填的sku
        if (this.activityType == 'inneraddrebate' && innerskus.length == 0) {
            var internalPrice = parseFloat(skuInputData && skuInputData.internalPrice ? skuInputData.internalPrice : '0');
            internalPrice = isNaN(internalPrice) ? 0 : util.yuan2fen(internalPrice);

            var inreward_bonus = parseFloat(skuInputData && skuInputData.bonus ? skuInputData.bonus : '0');
            inreward_bonus = isNaN(inreward_bonus) ? 0 : util.yuan2fen(inreward_bonus);
            innerskus.push(
                {price:internalPrice, channelPrice:channelPriceFen, stock:stock, bonus:inreward_bonus, managerBonus:managerBonusFen, url:'', productSpecs:[{specCode:'default',value:'默认'}]}
            );
            var universalRebate_bonus = parseFloat(skuInputData && skuInputData.universalRebate_bonus ? skuInputData.universalRebate_bonus : '0');
            universalRebate_bonus = isNaN(universalRebate_bonus) ? 0 : util.yuan2fen(universalRebate_bonus);
            rebateskus.push(
                {price:priceFen, channelPrice:channelPriceFen, stock:stock, bonus:universalRebate_bonus, url:'', productSpecs:[{specCode:'default',value:'默认'}]}
            );
            if (this.state.switchDiscounts) {
                innerskus[0].discountPrice = discountPriceFen;
                rebateskus[0].discountPrice = discountPriceFen;
            }
        }else{
            if (skuArr.length == 0) {
                skuArr.push(
                    {price:priceFen, channelPrice:channelPriceFen, stock:stock, url:'', productSpecs:[{specCode:'default',value:'默认'}]}
                );
                if (this.state.switchDiscounts) {
                    skuArr[0].discountPrice = discountPriceFen;
                }
                if (this.activityType == 'inreward') {
                    var bonus = parseFloat(skuInputData && skuInputData.bonus ? skuInputData.bonus : '0');
                    bonus = isNaN(bonus) ? 0 : util.yuan2fen(bonus);
                    skuArr[0].bonus = bonus;
                    skuArr[0].managerBonus = managerBonusFen;
                }
                //全民赚佣
                if (this.activityType == 'universalRebate') {
                    var bonus = parseFloat(skuInputData && skuInputData.universalRebate_bonus ? skuInputData.universalRebate_bonus : '0');
                    bonus = isNaN(bonus) ? 0 : util.yuan2fen(bonus);
                    skuArr[0].bonus = bonus;
                }
            }
        }

        var params = {
            eventFileJson:JSON.stringify(fileUrls), productFileJson:JSON.stringify(fileUrls), title:title, description:description,
            tagCode:this.state.tagCode, tagName:this.state.tagName, startTime:startTime, endTime:endTime,
            autoFinishTime:0, returnAble:this.state.switchSalesReturn, autoDrawback:1, productTypeCode:'fresh', addressType:'merchant',
            address:addressStr, lng:lng, lat:lat,
            numPerUser:0, storeCode:this.state.merchantData.code,
        };

        //生鲜时间参数
        params.deadline = '16:00:00';
        params.deliveryStartTime = '09:00:00';
        params.deliveryEndTime = '18:00:00';
        params.loop = '2';
        params.deliveryDate = '1';
        params.firstTime = '2020-04-28';

        //分类参数
        if (this.state.categoryList) {
            var categoryCodes = [];
            var bIsNoneCategory = false;
            for (var i = 0; i < this.state.categoryList.length; i++) {
                if (this.state.categoryList[i].code == 0) {
                    bIsNoneCategory = true;
                    break;
                }
                categoryCodes.push(this.state.categoryList[i].code);
            }
            if (!bIsNoneCategory) {
                params.categoryCodes = JSON.stringify(categoryCodes);
            }
        }
        if (this.state.productCategoryList) {
            var categoryCodes = [];
            var bIsNoneCategory = false;
            for (var i = 0; i < this.state.productCategoryList.length; i++) {
                if (this.state.productCategoryList[i].code == 0) {
                    bIsNoneCategory = true;
                    break;
                }
                categoryCodes.push(this.state.productCategoryList[i].code);
            }
            if (!bIsNoneCategory) {
                params.productCategoryCodes = JSON.stringify(categoryCodes);
            }
        }

        if (this.activityType == 'inreward') {
            params.skus = JSON.stringify(skuArr);
            api.newSkuInternalRewardEvent(params, this.activityNewSuccess, this.activityNewError);
            this.setState({status:'loading'});
        }else if (this.activityType == 'original') {
            params.skus = JSON.stringify(skuArr);
            api.newSkuOriginalEvent(params, this.activityNewSuccess, this.activityNewError);
            this.setState({status:'loading'});
        }else if (this.activityType == 'universalRebate') {
            params.skus = JSON.stringify(skuArr);
            api.newSkuRebateEvent(params, this.activityNewSuccess, this.activityNewError);
            this.setState({status:'loading'});
        }else if (this.activityType == 'inneraddrebate') {
            params.innerskus = JSON.stringify(innerskus);
            params.rebateskus = JSON.stringify(rebateskus);
            api.newSkuInneraddrebateEvent(params, this.activityNewSuccess, this.activityNewError);
            this.setState({status:'loading'});
        }

        //操作埋点
        if (this.activityType == 'original') {
            //AnalyticsUtil.eventCount('example_or_publish');
        }else if (this.activityType == 'universalRebate') {
            //AnalyticsUtil.eventCount('example_re_publish');
        }else if (this.activityType == 'inreward') {
            //AnalyticsUtil.eventCount('example_in_publish');
        }else if (this.activityType == 'inneraddrebate') {
            //AnalyticsUtil.eventCount('example_com_publish');
        }
    }

    activityNewSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        DeviceEventEmitter.emit('ActivityNewSuccess');
        Toast.show('发布商品成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        }else {
            this.exitView();
        }
    };

    activityNewError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('发布商品失败 '+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    //保存规格回调
    saveSpecification = (data) => {
        if (!data) {
            return;
        }
        this.specificationData = data;
        var skuArrTemp = [];
        for (var i = 0; i < data.skuArr.length; i++) {
            skuArrTemp.push(data.skuArr[i])
        }
        this.setState({skuArr:skuArrTemp});
    }

    onSelectDate = (data) => {
        var endTime = util.format(data, "YYYY-MM-DD HH:mm") + ":00"
        this.setState({endTime:data, warnShowIndex:''});
    }

    renderContentView = () => {
        var rightView = <TouchableOpacity style={[styles.line,styles.middle, {marginRight:Display.w1(15)}]}
                                          onPress={press.onPress( ()=>{
                                              this.openView('HtmlContent',{content:{title:'说明',url:IndustryConstant.link_playIntroduce}});
                                          } )}>
            <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require("../img/icon/help.png")}/>
        </TouchableOpacity>;

        var TitleAndDescriptionView = ProductEditBasics.TitleAndDescriptionView;
        var ActivityMediaView = ProductEditBasics.ActivityMediaView;
        var DiscountsView = ProductEditBasics.DiscountsView;
        var SalesReturnView = ProductEditBasics.SalesReturnView;
        var SpecificationView = ProductEditBasics.SpecificationView;
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'商品发布'} rightView={rightView}/>
                <ScrollView keyboardShouldPersistTaps={'handled'}>
                    {ProductEditBasics.getSelectTagView({tagName:this.state.tagName, tagCode:this.state.tagCode, selectTagOnPress:this.selectTag})}
                    <Divider background={'#eeeeee'}/>
                    {ProductEditBasics.getSelectCategoryView({type:'product', categoryList:this.state.productCategoryList, onPressAllFunc:this.changeProductType})}
                    {ProductEditBasics.getSelectCategoryView({type:'event', categoryList:this.state.categoryList, onPressAllFunc:this.changeEventType})}
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    <TitleAndDescriptionView ref={(ref)=>{
                        if (ref) {
                            this.TitleAndDescriptionViewRef = ref;
                        }
                    }}/>
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    {/*活动配图*/}
                    <ActivityMediaView ref={(ref)=>{
                        if (ref) {
                            this.ActivityMediaViewRef = ref;
                        }
                    }}/>
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    {/*商品规格*/}
                    <TouchableOpacity style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}
                                      onPress={press.onPress(this.selectSkus)}
                    >
                        <TextView style={{fontSize:16, color:'#323232'}}>商品规格及价格</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:12, color:'#ff130b', marginRight:Display.w1(10)}}>更多规格和库存</TextView>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#ff130b'}/>
                    </TouchableOpacity>
                    {/*商品规格*/}
                    <SpecificationView skuArr={this.state.skuArr} activityType={this.activityType} switchSalesReturn={this.state.switchSalesReturn}
                                       productTypeCode={'fresh'} switchDiscounts={this.state.switchDiscounts}
                                       discountPrice={this.state.discountPrice}
                                       ref={(ref)=>{
                                           if (ref) {
                                               this.SpecificationViewRef = ref;
                                           }
                                       }}
                    />
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    {/*分享折扣*/}
                    <DiscountsView onChangeDiscounts={(discountPrice)=>{ this.setState({discountPrice:discountPrice}); }} onPressSwitchDiscounts={(text)=>{ this.setState({switchDiscounts:text}); }}/>
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    <View>
                        <TouchableOpacity onPress={press.onPress( ()=>{this.openView('LocationSelect',{selectEvent:'locationSelect', location:this.state.location});} )}>
                            <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                <TextView style={{fontSize:16, color:'#323232'}}>到店地址定位</TextView>
                                <View style={styles.flex}/>
                                {
                                    this.state.location && this.state.location.addr ?
                                        <TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(180)}} ellipsizeMode={"tail"} numberOfLines={2}>{this.state.location.addr}</TextView>
                                        :null
                                }
                                <ArrowRight width={Display.w1(8)} height={Display.w1(12)} backgroundColor={'#c7c7c7'}/>
                            </View>
                        </TouchableOpacity>
                        <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                        {
                            this.state.location.id != -2  ?
                                <View>
                                    <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                        <TextView style={{fontSize:16,color:"#323232"}}>详细地址</TextView>
                                        <View style={styles.flex}/>
                                        <TextInput underlineBottom={0} placeholder="如无法定位详细地址，可自行手动输入" placeholderTextColor={"#a0a0a0"}

                                                   onChangeText={ (addr) => {
                                                       var location = this.state.location;
                                                       location.addr = addr;
                                                       this.setState({location:location});
                                                   } }
                                                   multiline = {true}
                                                   underlineColorAndroid="transparent"
                                                   textAlignVertical='top'
                                                   value={this.state.location.addr}
                                                   style={[{textAlign:'left', width:Display.w1(250), fontSize: 14, color:'#323232'}]}
                                        />
                                    </View>
                                    <View style={{paddingLeft:Display.w1(15)}}>
                                        <Divider backgroundColor={'#eeeeee'}/>
                                    </View>
                                </View>:null
                        }
                    </View>
                    {/*是否退款*/}
                    <SalesReturnView switchSalesReturn={this.state.switchSalesReturn} onPressSalesReturn={(salesReturn)=>{ this.setState({switchSalesReturn:salesReturn}); }}/>
                    <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                    <View style={[styles.middle]}>
                        <TouchableOpacity style={[styles.centerView, {width: Display.w1(345), height: Display.w1(44), marginTop:Display.w1(35), marginBottom:Display.w1(20), borderRadius: 3, backgroundColor: global_mainColor.mainColor}]}
                                          onPress={press.onPress(this.btnNewActivity)}
                        >
                            <TextView style={{fontSize:18, color:'#ffffff', fontWeight:'600'}}>发布商品</TextView>
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity style={[styles.line,styles.centerView, {marginBottom:Display.w1(20),width:constant.WINDOW.width}]}
                                      onPress={press.onPress( ()=>{
                                          this.openView('HtmlContent',{content:{title:'说明',url:IndustryConstant.link_publicIntroduce}});
                                      } )}>
                        <Image style={{tintColor:global_mainColor.mainColor,width:Display.w1(12), height:Display.w1(12)}} source={require("../img/icon/help.png")}/>
                        <TextView style={[styles.fontBlue12,{marginLeft:Display.w1(6)}]}>商品发布规范</TextView>
                    </TouchableOpacity>
                </ScrollView>
            </View>
        );
    }
    render () {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
export default ActivityAndProductNewFresh;
