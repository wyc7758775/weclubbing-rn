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
import ActivityNewMedia from "./ActivityNewMedia";
import SpecInputFrame from "./SpecInputFrame";
import SelectMineReceiveAddressView from "./SelectMineReceiveAddressView";
//import AnalyticsUtil from "../AnalyticsUtil";
import IndustryConstant from "../industry/IndustryConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//发布自卖活动并新增仓储(实体)
class ActivityAndProductNew extends NavView {

    constructor(props) {
        super(props);

        // this.pathwayStrArr = ['到店商品', '物流仓储和物流商品', '物流仓储和到店商品'];
        // this.pathwayTypeArr = ['service_service', 'logistics_logistics', 'logistics_service'];
        this.pathwayStrArr = ['到店商品', '物流商品'];
        this.pathwayTypeArr = ['logistics_service', 'logistics_logistics'];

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

        var nowTime = new Date().getTime();
        var endTime = new Date(nowTime + 10*365*24*60*60*1000);

        this.state = {
            refresh:false,
            title:'',
            description:'',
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
            endTime:endTime,
            pathway:this.pathwayTypeArr[0],//service_service:到店-到店 logistics_service 物流-到店 logistics_logistics 物流-物流
            showPathwayLine:false,
            location:merchantData ? {id:merchantData.merchantCityId, name:'请选择地点！', addr:merchantData.addr, lng:merchantData.lng, lat:merchantData.lat} : {id:-2, name:'请选择地点！', addr:'',lng:0,lat:0},
            priceStr:priceStr,
            internalPriceStr:'零售价',
            logisticstempleData:null,
            freeShippAreaList:[],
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

    btnSelectCategory = (type) => {
        if (api.d.user) {
            if (type == 'event') {
                var params = {};
                params.storeCode = api.d.user.merchantCode;
                params.countEvent = 0;
                params.excludeEmpty = 0;
                params.statuses = JSON.stringify([1, 2, 4]);
                this.openView('MerchantCardCategorySelectPage', {merchantCode:api.d.user.merchantCode, onPressAllFunc:this.changeEventType, categorySelectsList:this.state.categoryList, eventTypeParams:params, bSelects:true})
            }else if (type == 'product') {
                var params = {};
                params.storeCode = api.d.user.merchantCode;
                params.countProduct = 0;
                params.excludeEmpty = 0;
                params.statuses = JSON.stringify([1, 2, 4]);
                this.openView('MerchantCardCategorySelectPage', {merchantCode:api.d.user.merchantCode, onPressAllFunc:this.changeProductType, categorySelectsList:this.state.productCategoryList, productTypeParams:params, bSelects:true})
            }
        }
    }

    btnSelectTag = () => {
        //复用新增活动的分类选择页面
        this.openView('MerchantActivityNewTagSelect',{select:this.selectTag, tagCode:this.state.tagCode});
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
        if (!this.checkDiscountPrice()) {
            return;
        }
        var typeCode = 'logistics';
        if (this.state.pathway == 'service_service') {
            typeCode = 'service'
        }else if (this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') {
            typeCode = 'logistics'
        }
        var data = {onPressSave:this.saveSpecification, skuArrData:this.specificationData, speType:'onSelf-'+this.activityType, productTypeCode:typeCode, logisticstempleData:this.state.logisticstempleData};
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

    selectLogisticstemple = (data) => {
        if (data) {
            if (data && data.chargeType == 1) {
                this.weightString = '重量';
                this.weightUnitString = '份/kg';
            }else if (data && data.chargeType == 2) {
                this.weightString = '件数';
                this.weightUnitString = '件';
            }

            if (this.state.logisticstempleData && this.state.logisticstempleData.code !== data.code) {
                if (data.chargeType == 2) {
                    for (var i = 0; i < this.state.skuArr.length; i++) {
                        this.state.skuArr[i].weight = '1';
                    }
                    this.setState({weight:'1'});
                }else if (data.chargeType == 1) {
                    for (var i = 0; i < this.state.skuArr.length; i++) {
                        this.state.skuArr[i].weight = null;
                    }
                    this.setState({weight:''});
                }
            }
            this.setState({logisticstempleData:data}, ()=>{
                if (this.weightSpecRef) {
                    this.weightSpecRef.setFocus();
                }
            });
            //物流模板中的包邮区域列表（省） 当代理商选择到店商品时，需要代理商填收货地址，收货地址中的省份code在包邮区域列表中（freeShippAreaList）则可以发活动，反之不能发活动
            //旧数据没有物流模板的都是包邮，可以发活动
            api.logisics_detail_info(data.code,
                (status, resultCode, message, data)=>{
                    if (data) {
                        this.setState({freeShippAreaList:data.freeShippAreaList});
                    }
                },
                (status, resultCode, message, data)=>{
                    this.setState({logisticstempleData:null, weight:'', freeShippAreaList:[]});
                    Toast.show('获取物流模板信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                },
            );
        }else {
            this.weightString = '';
            this.weightUnitString = '';
            for (var i = 0; i < this.state.skuArr.length; i++) {
                if (this.state.skuArr[i].weight) {
                    this.state.skuArr[i].weight = null;
                }
            }
            this.setState({logisticstempleData:null, weight:''});
        }
    }

    showPathwayLine = () =>{
        this.setState({showPathwayLine:true});
    }

    showPathLineOff = (line) =>{
        if(line<0){
            this.setState({showPathwayLine:false});
        }else{
            // service_service:到店-到店 logistics_service 物流-到店 logistics_logistics 物流-物流
            var pathwayStr = '';

            if (this.pathwayTypeArr[line]) {
                pathwayStr = this.pathwayTypeArr[line];
            }

            this.setState({showPathwayLine:false, pathway: pathwayStr});
        }
    }

    addressViewCallBack = (data) => {
        this.setState({refresh:true});
    }

    //是否可以包邮（根据物流模板）
    canFreeShippFromLogistictemp = (provinceCode) => {
        if (!this.state.logisticstempleData) {
            return true;
        }

        for (var i = 0; i < this.state.freeShippAreaList.length; i++) {
            if (provinceCode == this.state.freeShippAreaList[i].provinceCode) {
                return true;
            }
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
    checkStock = (str, tipsStr = '库存') =>{
        var cs = str.trim();
        var cv = this.number(str);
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

    checkDiscountPrice = () => {
        //优惠金额检查
        if (this.state.switchDiscounts) {
            if (this.state.discountPrice.length == 0) {
                Toast.show('请填写优惠金额', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return false;
            }
            if (!util.checkYuan(this.state.discountPrice)) {
                return false;
            }
            var discountPriceFen = parseFloat(this.state.discountPrice);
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

    checkWeight = (str) =>{
        if (!str) {
            return null;
        }
        if (typeof(str) !=='string') {
            str = '' + str;
        }

        var cs = str.trim();
        var cv = this.number(str);

        if (!this.state.logisticstempleData) {
            return '1';
        }
        //按件计费默认1，不输入
        if (this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 2) {
            return '1';
        }
        var tipsStr = '重量';
        if (this.state.logisticstempleData.chargeType == 2) {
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
        if (this.state.logisticstempleData.chargeType == 1) {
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

    checkPrice = (data, isBatchSet) => {
        if (!data.price || data.price.length == 0) {
            Toast.show('请填写' + this.priceStr, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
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
            Toast.show(this.priceStr + '不能超过'+util.fen2yuan(maxFen, true), {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'price'};
        }
        if (!data.channelPrice || data.channelPrice.length == 0) {
            Toast.show('请填写' + this.priceStr, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'price'};
        }
        if (!util.checkYuan(data.channelPrice)) {
            return {result:false, type:'price'};
        }
        var channelPriceFen = parseFloat(data.channelPrice);
        channelPriceFen = isNaN(channelPriceFen) ? 0 : util.yuan2fen(channelPriceFen);
        channelPriceFen = parseInt(channelPriceFen);
        if (channelPriceFen > priceFen) {
            Toast.show(this.priceStr + '必须大于出厂价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'price'};
        }

        if (!data.stock || data.stock.length == 0) {
            Toast.show('请填写库存数量', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'stock'};
        }
        if (this.checkStock(data.stock) === null) {
            return {result:false, type:'stock'};
        }

        if (!this.checkDiscountPrice()) {
            return {result:false, type:''};
        }

        if ((this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate') && !isBatchSet) {
            if (!data.universalRebate_bonus || data.universalRebate_bonus.length == 0) {
                Toast.show('请填写佣金金额', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return {result:false, type:''};
            }
            if (!util.checkYuan(data.universalRebate_bonus)) {
                return {result:false, type:''};
            }
        }

        if (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') {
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
            if (this.activityType == 'inneraddrebate') {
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

    //计算收益（传入单位元）
    getEarnings = (data) => {
        var earningsFen = 0;        //三种活动玩法的收益
        var inner_earningsFen = 0;  //多玩法-名片商城收益
        var rebate_earningsFen = 0; //多玩法-全民赚佣收益
        var priceFen = parseFloat(data.price);
        priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen);
        earningsFen = priceFen;

        var channelPriceFen = parseFloat(data.channelPrice);
        channelPriceFen = isNaN(channelPriceFen) ? 0 : util.yuan2fen(channelPriceFen);
        earningsFen -= channelPriceFen;

        if (this.activityType == 'universalRebate') {
            var universalRebate_bonusFen = parseFloat(data.universalRebate_bonus);
            universalRebate_bonusFen = isNaN(universalRebate_bonusFen) ? 0 : util.yuan2fen(universalRebate_bonusFen);
            earningsFen -= universalRebate_bonusFen;
        }

        if (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') {
            if (this.activityType == 'inneraddrebate') {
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
            }else {
                //名片商城
                var managerBonusFen = parseFloat(data.managerBonus);
                managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen);
                earningsFen -= managerBonusFen;

                var bonusFen = parseFloat(data.bonus);
                bonusFen = isNaN(bonusFen) ? 0 : util.yuan2fen(bonusFen);
                earningsFen -= bonusFen;
            }
        }

        //收益扣除优惠金额
        if (this.state.switchDiscounts) {
            var discountPriceFen = parseFloat(this.state.discountPrice);
            discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);

            if (this.activityType == 'inneraddrebate') {
                inner_earningsFen -= discountPriceFen;
                rebate_earningsFen -= discountPriceFen;
            }else {
                earningsFen -= discountPriceFen;
            }
        }

        return {earningsFen:earningsFen, inner_earningsFen:inner_earningsFen, rebate_earningsFen:rebate_earningsFen};
    }

    //单位元
    checkSku = (data) => {
        //检查金额，佣金，库存是否填写
        var checkPriceData = this.checkPrice(data, false);
        if (!checkPriceData.result) {
            return false;
        }

        if (this.activityType == 'original' || this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate' || this.activityType == 'inreward') {
            //新增自卖活动-四种玩法
            //计算收益
            var earningsData = this.getEarnings(data);
            var earningsFen = earningsData.earningsFen;        //三种活动玩法的收益
            var inner_earningsFen = earningsData.inner_earningsFen;  //多玩法-名片商城收益
            var rebate_earningsFen = earningsData.rebate_earningsFen; //多玩法-全民赚佣收益
            if (this.activityType == 'inneraddrebate') {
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
        if ((this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 1) {
            //检查 重量 是否填写
            if (!data.weight || data.weight.length == 0) {
                Toast.show('规格未填写 '+this.weightString+' ,请重新编辑规格', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            if (!this.checkWeight(data.weight)) {
                return;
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
        if (this.state.title.length == 0) {
            Toast.show('请填写商品标题', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.title.length > 0 && util.isEmojiCharacter(this.state.title)) {
            Toast.show('商品标题不能包含表情符', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.description.length > 0 && util.isEmojiCharacter(this.state.description)) {
            Toast.show('内容详情不能包含表情符', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        // if (this.state.description.length == 0) {
        //     Toast.show('请填写内容详情', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }
        var pictureList = [];
        var video = null;

        for (var i = 0; i < this.state.pictureList.length; i++) {
            if (this.state.pictureList[i].length > 0) {
                pictureList.push(this.state.pictureList[i]);
            }
        }
        if (pictureList.length == 0) {
            Toast.show('请上传商品轮播图', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.videoList.length > 0 && !util.isVideo(this.state.videoList[0])) {
            Toast.show('商品视频不能为图片', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.videoList.length > 0) {
            pictureList.push(this.state.videoList[0]);
        }

        if (this.state.detailPictureList.length == 0) {
            Toast.show('请上传商品详情图', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (!this.state.endTime) {
            this.setState({warnShowIndex:'endTime'});
            Toast.show('请设置截止时间', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.endTime) {
            var endTime = new Date(this.state.endTime).getTime();
            var curTime = new Date().getTime();
            if (curTime >= endTime) {
                this.setState({warnShowIndex:'endTime'});
                Toast.show('截止时间必须大于当前时间', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }

        if (this.state.pathway.length == 0) {
            Toast.show('请选择商品途径', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        //收货地址参数数据
        var receiveAddressSubmitData = null;
        var addressStr = this.state.location.addr;
        var lng = this.state.location.lng;
        var lat = this.state.location.lat;
        if (this.state.pathway == 'service_service') {
            addressStr = this.state.merchantData.addr;
            lng = this.state.merchantData.lng;
            lat = this.state.merchantData.lat;
        }
        //到店
        if (this.state.pathway == 'logistics_service') {
            var bFreeShipp = true;
            if (this.receiveAddressRdf) {
                var addressData = this.receiveAddressRdf.backAddress();
                if (addressData) {
                    addressStr = addressData.provinceName + addressData.cityName + addressData.areaName + addressData.street;
                    receiveAddressSubmitData = {
                        provinceName:addressData.provinceName,
                        provinceCode:addressData.provinceCode,
                        cityName:addressData.cityName,
                        cityCode:addressData.cityCode,
                        areaName:addressData.areaName,
                        areaCode:addressData.areaCode,
                        street:addressData.street,
                        linkman:addressData.linkman,
                        phone:addressData.phone,
                    };
                }else {
                    Toast.show('未获取到提货地址，请先添加', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
            }else {
                Toast.show('未获取到提货地址，请先添加', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            //有物流模板的话，判断包不包邮
            if (this.state.logisticstempleData) {
                if (this.receiveAddressRdf) {
                    var addressData = this.receiveAddressRdf.backAddress();
                    if (addressData) {
                        var provinceCode = addressData.provinceCode;
                        bFreeShipp = this.canFreeShippFromLogistictemp(provinceCode);
                    }
                }
            }
            if (!bFreeShipp) {
                Toast.show('当前提货地址不包邮或不配送，无法发布到店商品', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }

        var fileUrls = {illustration:pictureList, longPicture:this.state.detailPictureList};

        var priceFen = parseFloat(this.state.price);
        priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen);
        var channelPriceFen = parseFloat(this.state.channelPrice);
        channelPriceFen = isNaN(channelPriceFen) ? 0 : util.yuan2fen(channelPriceFen);


        var stock = parseInt(this.state.stock);
        stock = isNaN(stock) ? 99999 : stock;

        var discountPriceFen = parseFloat(this.state.discountPrice);
        discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);

        var weightG = parseFloat(this.state.weight);
        weightG = isNaN(weightG) ? 0 : util.kg2g(weightG);

        var nowTime = new Date().getTime();
        var startTime = util.format(nowTime, "YYYY-MM-DD HH:mm") + ":00";
        var endTime = util.format(new Date(this.state.endTime), "YYYY-MM-DD HH:mm") + ":00";

        var productTypeCode = 'logistics';
        var addressType = 'merchant';
        if (this.state.pathway == 'service_service') {
            productTypeCode = 'service'
            addressType = 'merchant'
        }else if (this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') {
            productTypeCode = 'logistics'
            if (this.state.pathway == 'logistics_logistics') {
                addressType = 'user'
            }else {
                addressType = 'merchant'
            }
        }

        if (this.state.skuArr.length == 0) {
            var checkData = {price:this.state.price, stock:this.state.stock, discountPrice:this.state.discountPrice, weight:this.state.weight,
                universalRebate_bonus:this.state.universalRebate_bonus, managerBonus:this.state.managerBonus, bonus:this.state.inreward_bonus,
                internalPrice:this.state.internalPrice, channelPrice:this.state.channelPrice,
            };

            if (!this.checkSku(checkData)) {
                return;
            }
        }else {
            for (var i = 0; i < this.state.skuArr.length; i++) {
                var item = this.state.skuArr[i];

                var checkData = {price:item.price, stock:item.stock, discountPrice:this.state.discountPrice};
                checkData.universalRebate_bonus = item.universalRebate_bonus ? item.universalRebate_bonus : '';
                checkData.managerBonus = item.managerBonus ? item.managerBonus : '';
                checkData.bonus = item.bonus ? item.bonus : '';
                checkData.internalPrice = item.internalPrice ? item.internalPrice : '';
                checkData.channelPrice = item.channelPrice ? item.channelPrice : '';
                checkData.weight = item.weight ? item.weight : '';
                if (!this.checkSku(checkData)) {
                    this.selectSkus();
                    return;
                }
            }
        }

        var skuArr = [];
        //多玩法活动（分开两个sku）
        var innerskus = [];
        var rebateskus = [];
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
                if ((this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') && this.state.logisticstempleData) {
                    if (this.state.logisticstempleData.chargeType == 1) {
                        itemInner.weight = util.kg2g(this.state.skuArr[i].weight);
                        itemRebate.weight = util.kg2g(this.state.skuArr[i].weight);
                    }else if (this.state.logisticstempleData.chargeType == 2) {
                        itemInner.weight = '1';
                        itemRebate.weight = '1';
                    }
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
                if ((this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') && this.state.logisticstempleData) {
                    if (this.state.logisticstempleData.chargeType == 1) {
                        item.weight = util.kg2g(this.state.skuArr[i].weight);
                    }else if (this.state.logisticstempleData.chargeType == 2) {
                        item.weight = '1';
                    }
                }
                skuArr.push(item);
            }
        }

        var managerBonusFen = parseFloat(this.state.managerBonus);
        managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen);
        managerBonusFen = parseInt(managerBonusFen);
        //在本页面填的sku
        if (this.activityType == 'inneraddrebate' && innerskus.length == 0) {
            var internalPrice = parseFloat(this.state.internalPrice);
            internalPrice = isNaN(internalPrice) ? 0 : util.yuan2fen(internalPrice);

            var inreward_bonus = parseFloat(this.state.inreward_bonus);
            inreward_bonus = isNaN(inreward_bonus) ? 0 : util.yuan2fen(inreward_bonus);
            innerskus.push(
                {price:internalPrice, channelPrice:channelPriceFen, stock:stock, bonus:inreward_bonus, managerBonus:managerBonusFen, url:'', productSpecs:[{specCode:'default',value:'默认'}]}
            );
            var universalRebate_bonus = parseFloat(this.state.universalRebate_bonus);
            universalRebate_bonus = isNaN(universalRebate_bonus) ? 0 : util.yuan2fen(universalRebate_bonus);
            rebateskus.push(
                {price:priceFen, channelPrice:channelPriceFen, stock:stock, bonus:universalRebate_bonus, url:'', productSpecs:[{specCode:'default',value:'默认'}]}
            );
            if (this.state.switchDiscounts) {
                innerskus[0].discountPrice = discountPriceFen;
                rebateskus[0].discountPrice = discountPriceFen;
            }
            if (this.state.logisticstempleData) {
                if (this.state.logisticstempleData == 1) {
                    innerskus[0].weight = weightG;
                    rebateskus[0].weight = weightG;
                }else if (this.state.logisticstempleData == 2) {
                    innerskus[0].weight = '1';
                    rebateskus[0].weight = '1';
                }
            }
        }else{
            if (skuArr.length == 0) {
                skuArr.push(
                    {price:priceFen, channelPrice:channelPriceFen, stock:stock, url:'', productSpecs:[{specCode:'default',value:'默认'}]}
                );
                if (this.state.switchDiscounts) {
                    skuArr[0].discountPrice = discountPriceFen;
                }
                if (this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') {
                    skuArr[0].weight = weightG;
                }
                if (this.activityType == 'inreward') {
                    var bonus = parseFloat(this.state.inreward_bonus);
                    bonus = isNaN(bonus) ? 0 : util.yuan2fen(bonus);
                    skuArr[0].bonus = bonus;
                    skuArr[0].managerBonus = managerBonusFen;
                }
                //全民赚佣
                if (this.activityType == 'universalRebate') {
                    var bonus = parseFloat(this.state.universalRebate_bonus);
                    bonus = isNaN(bonus) ? 0 : util.yuan2fen(bonus);
                    skuArr[0].bonus = bonus;
                }
            }
        }

        var params = {
            eventFileJson:JSON.stringify(fileUrls), productFileJson:JSON.stringify(fileUrls), title:this.state.title, description:this.state.description,
            tagCode:this.state.tagCode, tagName:this.state.tagName, startTime:startTime, endTime:endTime,
            autoFinishTime:0, returnAble:this.state.switchSalesReturn, autoDrawback:1, productTypeCode:productTypeCode, addressType:addressType,
            address:addressStr, lng:lng, lat:lat,
            numPerUser:0, storeCode:this.state.merchantData.code,
        };
        if (this.state.logisticstempleData) {
            params.logistictempCode = this.state.logisticstempleData.code;
        }

        //收货地址参数
        if (receiveAddressSubmitData !== null) {
            var merchantAddrParams = {};
            merchantAddrParams.addressStr = addressStr;
            merchantAddrParams.lng = this.state.location.lng;
            merchantAddrParams.lat = this.state.location.lat;
            merchantAddrParams.merchantCode = api.d.user.merchantCode;

            merchantAddrParams.provinceName = receiveAddressSubmitData.provinceName;
            merchantAddrParams.provinceCode = receiveAddressSubmitData.provinceCode;
            merchantAddrParams.cityName = receiveAddressSubmitData.cityName;
            merchantAddrParams.cityCode = receiveAddressSubmitData.cityCode;
            merchantAddrParams.areaName = receiveAddressSubmitData.areaName;
            merchantAddrParams.areaCode = receiveAddressSubmitData.areaCode;
            merchantAddrParams.street = receiveAddressSubmitData.street;
            merchantAddrParams.phone = receiveAddressSubmitData.phone;
            merchantAddrParams.linkman = receiveAddressSubmitData.linkman;
            api.merchant_address_save(merchantAddrParams);

            params.provinceName = receiveAddressSubmitData.provinceName;
            params.provinceCode = receiveAddressSubmitData.provinceCode;
            params.cityName = receiveAddressSubmitData.cityName;
            params.cityCode = receiveAddressSubmitData.cityCode;
            params.areaName = receiveAddressSubmitData.areaName;
            params.areaCode = receiveAddressSubmitData.areaCode;
            params.street = receiveAddressSubmitData.street;
            params.phone = receiveAddressSubmitData.phone;
            params.linkman = receiveAddressSubmitData.linkman;
        }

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

    getSpecificationItemView = (data, index) => {
        var priceTypeText = "原价";

        if (this.activityType == 'inreward') {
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
        var earningsData = this.getEarnings(data);
        var earningsFen = earningsData.earningsFen;        //三种活动玩法的收益
        var inner_earningsFen = earningsData.inner_earningsFen;  //多玩法-名片商城收益
        var rebate_earningsFen = earningsData.rebate_earningsFen; //多玩法-全民赚佣收益

        return (
            <View style={{paddingLeft:Display.w1(15), marginTop:index > 0 ? Display.w1(10) : 0}} key={index}>
                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{name}</TextView>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(5), flexWrap:'wrap'}]}>
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{priceTypeText + '：¥'+data.price}</TextView>
                    {
                        this.activityType == 'inneraddrebate' && data.internalPrice ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'零售价：'+data.internalPrice}</TextView>
                            :null
                    }
                    {/*<TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'出厂价：¥'+data.channelPrice}</TextView>*/}
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'库存：'+data.stock}</TextView>
                    {
                        (this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate') && data.universalRebate_bonus ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'佣金金额：'+data.universalRebate_bonus}</TextView>
                            :null
                    }
                    {
                        (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') && data.managerBonus ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'事业合伙提成：'+data.managerBonus}</TextView>
                            :null
                    }
                    {
                        (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') && data.bonus ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'共享合伙提成：'+data.bonus}</TextView>
                            :null
                    }
                    {
                        (this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 2 ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{this.weightString+ '：1'}</TextView>
                            :null
                    }
                    {
                        (this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 1 && data.weight && this.weightString.length > 0 ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{this.weightString+'：'+data.weight}</TextView>
                            :null
                    }
                </View>
                <View style={[styles.line, styles.middle, {width:'100%'}]}>
                    {
                        this.activityType == 'inneraddrebate' ?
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

    getSpecificationInputView = () => {
        var pricePlaceholder = "输入原价";
        var priceTypeText = "原价";

        //事业合伙提成，共享合伙提成
        var otherSpeInputArr = [];

        if (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') {
            if (this.activityType == 'inreward') {
                pricePlaceholder = "输入零售价";
                priceTypeText = "零售价";
            }
            otherSpeInputArr.push(
                <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}} key={0}>
                    <SpecInputFrame data={this.state.managerBonus} placeholder={"提成金"} typeText={"事业合伙提成"} onChangeTextOnPress={(content) => { this.setState({managerBonus:content}); }}/>
                </View>
            );
            otherSpeInputArr.push(
                <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}} key={1}>
                    <SpecInputFrame data={this.state.inreward_bonus} placeholder={"提成金"} typeText={"共享合伙提成"} onChangeTextOnPress={(content) => { this.setState({inreward_bonus:content}); }}/>
                </View>
            );
        }

        var tempData = {};
        tempData.price = this.state.price;
        tempData.internalPrice = this.state.internalPrice;
        tempData.managerBonus = this.state.managerBonus;
        tempData.bonus = this.state.inreward_bonus;
        tempData.universalRebate_bonus = this.state.universalRebate_bonus;
        tempData.channelPrice = this.state.channelPrice;

        //计算收益
        var earningsData = this.getEarnings(tempData);
        var earningsFen = earningsData.earningsFen;        //三种活动玩法的收益
        var inner_earningsFen = earningsData.inner_earningsFen;  //多玩法-名片商城收益
        var rebate_earningsFen = earningsData.rebate_earningsFen; //多玩法-全民赚佣收益

        return (
            <View>
                <View style={[styles.line, {flexWrap: 'wrap'}]}>
                    <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>
                        <SpecInputFrame data={this.state.price} placeholder={pricePlaceholder} typeText={priceTypeText} onChangeTextOnPress={(content) => { this.setState({price:content}); }}/>
                        {
                            this.activityType == 'inneraddrebate' ?
                                <View style={[styles.bottom, {width:'100%'}]}>
                                    <TextView style={{color:global_mainColor.mainColor, fontSize:10}}>{'全民赚佣收益：¥' + util.fen2yuan(rebate_earningsFen, true)}</TextView>
                                </View>
                                :
                                <View style={[styles.bottom, {width:'100%'}]}>
                                    <TextView style={{color:global_mainColor.mainColor, fontSize:10}}>{'收益：¥' + util.fen2yuan(earningsFen, true)}</TextView>
                                </View>
                        }
                    </View>
                    {
                        this.activityType == 'inneraddrebate' ?
                            <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>
                                <SpecInputFrame data={this.state.internalPrice} placeholder={'请输入零售价'} typeText={'零售价'} onChangeTextOnPress={(content) => { this.setState({internalPrice:content}); }}/>
                                <View style={[styles.bottom, {width:'100%'}]}>
                                    <TextView style={{color:global_mainColor.mainColor, fontSize:10}}>{'名片商城收益：¥' + util.fen2yuan(inner_earningsFen, true)}</TextView>
                                </View>
                            </View>
                            :null
                    }
                    <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>
                        <SpecInputFrame data={this.state.channelPrice} placeholder={'请输入出厂价'} typeText={'出厂价'} onChangeTextOnPress={(content) => { this.setState({channelPrice:content}); }}/>
                    </View>
                    <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>
                        <SpecInputFrame data={this.state.stock} placeholder={"输入库存"} typeText={"库存"} onChangeTextOnPress={(content) => { this.setState({stock:content}); }}/>
                    </View>
                    {
                        otherSpeInputArr.length > 0 ?
                            otherSpeInputArr
                            :null
                    }
                    {/*物流 计费方式*/}
                    {
                        (this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') &&
                        this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 1 && this.weightString.length > 0 ?
                            <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>
                                <SpecInputFrame ref={(ref)=>{this.weightSpecRef = ref}} data={this.state.weight} placeholder={this.weightUnitString} typeText={this.weightString} onChangeTextOnPress={(content) => { this.setState({weight:content}); }}/>
                            </View>
                            :null
                    }
                    {
                        this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate' ?
                            <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>
                                <SpecInputFrame data={this.state.universalRebate_bonus} placeholder={'佣金金额'} typeText={'佣金金额'} onChangeTextOnPress={(content) => { this.setState({universalRebate_bonus:content}); }}/>
                            </View>
                            :null
                    }
                </View>
            </View>
        );
    }

    renderSpecificationView = () => {
        var arr = [];
        var length = this.state.skuArr.length;
        if (!this.state.showAllSpec && this.state.skuArr.length > 2) {
            length = 2;
        }

        for (var i = 0; i < length; i++) {
            var item = this.state.skuArr[i];
            arr.push(this.getSpecificationItemView(item, i));
        }
        return (
            <View>
                {
                    arr.length > 0 ?
                        <View style={{marginBottom:Display.w1(15)}}>
                            {arr}
                            {
                                this.state.skuArr.length > 2 ?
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

    renderContentView = () => {
        var rightView = <TouchableOpacity style={[styles.line,styles.middle, {marginRight:Display.w1(15)}]}
                                         onPress={press.onPress( ()=>{
                                             this.openView('HtmlContent',{content:{title:'说明',url:IndustryConstant.link_playIntroduce}});
                                         } )}>
            <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require("../img/icon/help.png")}/>
        </TouchableOpacity>;

        var pathwayStr = '';
        for (var i = 0; i < this.pathwayTypeArr.length; i++) {
            if (this.pathwayTypeArr[i] == this.state.pathway && this.pathwayStrArr[i]) {
                pathwayStr = this.pathwayStrArr[i];
            }
        }

        var bFreeShipp = true;
        if (this.state.pathway == 'logistics_service') {
            if (this.receiveAddressRdf) {
                var addressData = this.receiveAddressRdf.backAddress();
                if (addressData) {
                    var provinceCode = addressData.provinceCode;
                    bFreeShipp = this.canFreeShippFromLogistictemp(provinceCode);
                }
            }
        }

        var productCategoryListView = null;
        if (this.state.productCategoryList && this.state.productCategoryList.length > 0) {
            var arr = [];
            for (var i = 0; i < this.state.productCategoryList.length; i++) {
                if (i >= 2) {
                    arr.push(
                        <TextView key={'index'+i} style={{fontSize:12, color: "#202020"}}>…</TextView>
                    )
                    break;
                }
                arr.push(
                    <View key={'index'+i} style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingHorizontal:Display.w1(10), borderRadius:14, backgroundColor:'#f6f7f8'}]}>
                        <TextView style={{fontSize:12, color: "#202020"}}>{this.state.productCategoryList[i].name}</TextView>
                    </View>
                )
            }
            productCategoryListView = <View style={[styles.editLine]}>
                {arr}
            </View>
        }

        var categoryListView = null;
        if (this.state.categoryList && this.state.categoryList.length > 0) {
            var arr = [];
            for (var i = 0; i < this.state.categoryList.length; i++) {
                if (i >= 2) {
                    arr.push(
                        <TextView key={'index'+i} style={{fontSize:12, color: "#202020"}}>…</TextView>
                    )
                    break;
                }
                arr.push(
                    <View key={'index'+i} style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingHorizontal:Display.w1(10), borderRadius:14, backgroundColor:'#f6f7f8'}]}>
                        <TextView style={{fontSize:12, color: "#202020"}}>{this.state.categoryList[i].name}</TextView>
                    </View>
                )
            }
            categoryListView = <View style={[styles.editLine]}>
                {arr}
            </View>
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'商品发布'} rightView={rightView}/>
                <ScrollView keyboardShouldPersistTaps={'handled'}>
                    <TouchableOpacity onPress={press.onPress(this.btnSelectTag)} style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>行业分类</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:'#323232'}}>{this.state.tagName}</TextView>
                        <View style={{width:Display.w1(6)}}></View>
                        <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)}/>
                    </TouchableOpacity>
                    <Divider background={'#eeeeee'}/>
                    <TouchableOpacity onPress={press.onPress(this.btnSelectCategory, 'product')} style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>仓货分类</TextView>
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
                    <TouchableOpacity onPress={press.onPress(this.btnSelectCategory, 'event')} style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>商品分类</TextView>
                        <View style={styles.flex}/>
                        {
                            categoryListView ?
                                <View>
                                    {categoryListView}
                                </View>
                                :null
                        }
                        <View style={{width:Display.w1(6)}}></View>
                        <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)}/>
                    </TouchableOpacity>
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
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
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    <View style={[{marginTop:Display.w1(10),paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>视频图片</TextView>
                        <TextView style={{fontSize:12, color:'#a0a0a0',marginTop:Display.w1(6)}}>视频时长需要大于5秒小于1分钟,图片最多6张</TextView>
                    </View>
                    {/*活动配图*/}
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
                    {
                        this.renderSpecificationView()
                    }
                    {/*全民赚佣*/}
                    {/*{*/}
                        {/*this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate' ?*/}
                            {/*<View>*/}
                                {/*<View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>*/}
                                {/*<View style={{paddingLeft:Display.w1(15), paddingRight:Display.w1(15), paddingTop:Display.w1(15)}}>*/}
                                    {/*<TextView style={{fontSize:16, color:'#323232'}}>佣金金额</TextView>*/}
                                    {/*<View style={[styles.line, styles.middle]}>*/}
                                        {/*<TextView style={{fontSize:12, color:global_mainColor.mainColor}}>分享给他人，他人购买后分享人获得的佣金值</TextView>*/}
                                        {/*<TextView style={{fontSize:14, color:'#323232'}}>¥</TextView>*/}
                                        {/*<TextInput placeholder="请输入佣金金额" placeholderTextColor={"#a0a0a0"}*/}
                                                   {/*keyboardType="numeric"*/}
                                                   {/*underlineBottom={0}*/}
                                                   {/*value={this.state.universalRebate_bonus}*/}
                                                   {/*onChangeText={ (text) => { this.setState({universalRebate_bonus:text}); } }*/}
                                                   {/*style={[{flex:1, height:Display.w1(40), textAlign:'right', fontSize: 14, color:'#323232'}]}*/}
                                        {/*/>*/}
                                    {/*</View>*/}
                                {/*</View>*/}
                            {/*</View>*/}
                            {/*:*/}
                            {/*null*/}
                    {/*}*/}
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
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
                                        this.setState({switchDiscounts:1});
                                    }else{
                                        this.setState({switchDiscounts:0});
                                    }
                                }}
                            />
                        </View>
                        <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                    </View>
                    {
                        this.state.switchDiscounts == 1 ?
                            <View style={[styles.center, {marginTop:Display.w1(10), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                <TextView style={{fontSize:16, color:'#323232'}}>优惠金额</TextView>
                                <View style={[styles.line, styles.middle, {height:Display.w1(40), marginTop: Display.w1(10), marginBottom: Display.w1(10)}]}>
                                    <TextView style={{fontSize:14, color:'#a0a0a0'}}>用户分享商品后购买获得的优惠</TextView>
                                    <View style={styles.flex}/>
                                    <TextView style={{fontSize:14, color:'#323232'}}>¥</TextView>
                                    <TextInput placeholder="优惠金额" placeholderTextColor={"#a0a0a0"}
                                               keyboardType="numeric"
                                               underlineBottom={0}
                                               value={this.state.discountPrice}
                                               onChangeText={ (text) => { this.setState({discountPrice:text}); } }
                                               style={[{flex:1, textAlign:'center', fontSize: 14, color:'#323232'}]}
                                    />
                                </View>
                            </View>
                            :null
                    }
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>设置截止时间</TextView>
                        <View style={styles.flex}/>
                        {
                            this.state.warnShowIndex == 'endTime' ?
                                <Image style={{height:Display.w1(15), width:Display.w1(15), tintColor:'#f60b15'}} source={require("../img/task/Personaldetails_normal_report.png")}/>
                                :null
                        }
                        <DatePicker ref={(picker)=>{this.picker=picker}} format={"YYYY-MM-DD HH:mm"} color={'#323232'} fontSize={14} simple={false} onSelect={this.onSelectDate} time={this.state.endTime}/>
                        <View style={{width:Display.w1(15)}}/>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                    </View>
                    <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                    <TouchableOpacity style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}
                                      onPress={press.onPress(this.showPathwayLine)}
                    >
                        <TextView style={{fontSize:16, color:'#323232'}}>商品途径</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(10)}}>{pathwayStr}</TextView>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                    </TouchableOpacity>
                    {
                        this.state.pathway == 'service_service' && this.state.merchantData ?
                            <View>
                                <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                                <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>商品地址</TextView>
                                    <View style={styles.flex}/>
                                    <TextView style={{fontSize:14, color:'#323232', width:Display.w1(230), marginRight:Display.w1(15)}} ellipsizeMode={"tail"} numberOfLines={2}>{this.state.merchantData.addr}</TextView>
                                </View>
                            </View>
                            :null
                    }
                    {
                        this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics' ?
                            <View>
                                <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                                <TouchableOpacity style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}
                                                  onPress={press.onPress( ()=>{
                                                      this.openView('FreightList', {itemOnPress:this.selectLogisticstemple,merchantData:this.state.merchantData})
                                                  } )}
                                >
                                    <TextView style={{fontSize:16, color:'#ff130b'}}>选择运费模板</TextView>
                                    {
                                        this.state.logisticstempleData ?
                                            <TouchableOpacity style={{marginLeft:Display.w1(10)}} onPress={press.onPress(this.selectLogisticstemple, null)}>
                                                <TextView style={{fontSize:14, color:'#ff130b'}} ellipsizeMode={"tail"}>（删除）</TextView>
                                            </TouchableOpacity>
                                            :
                                            <TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(5)}}>暂无运费模板</TextView>
                                    }
                                    <View style={styles.flex}/>
                                    {
                                        this.state.logisticstempleData ?
                                            <TextView style={{fontSize:14, color:'#323232', textAlign:'right', width:Display.w1(150), marginRight:Display.w1(15)}}  ellipsizeMode={"tail"} numberOfLines={1}>{this.state.logisticstempleData.name}</TextView>
                                            :null
                                    }
                                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                                </TouchableOpacity>
                            </View>
                            :null
                    }
                    <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                    {
                        this.state.pathway == 'logistics_service' ?
                            <View>
                                <View style={[styles.line, styles.middle, {marginLeft:Display.w1(15), marginTop:Display.w1(10)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>提货地址</TextView>
                                    {
                                        !bFreeShipp ?
                                            <TextView style={{fontSize:12, color:'#FF130B', marginLeft:Display.w1(10)}}>当前提货地址不包邮或无法配送，无法发布到店商品</TextView>
                                            :null
                                    }
                                </View>
                                <SelectMineReceiveAddressView ref={(ref)=>{this.receiveAddressRdf = ref;}} addressCallBack={this.addressViewCallBack}/>
                                <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                            </View>
                            :
                            null
                    }
                    {
                        this.state.pathway == 'logistics_service' ?
                            <View>
                                <TouchableOpacity onPress={press.onPress( ()=>{this.openView('LocationSelect',{selectEvent:'locationSelect', location:this.state.location});} )}>
                                    <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                        <TextView style={{fontSize:16, color:'#323232'}}>到店导航定位</TextView>
                                        <View style={styles.flex}/>
                                        {
                                            this.state.location && this.state.location.addr ?
                                                <TextView style={{fontSize:12, color:'#a0a0a0', width:Display.w1(230)}} ellipsizeMode={"tail"} numberOfLines={2}>{this.state.location.addr}</TextView>
                                                :null
                                        }
                                        {/*<TextView style={{fontSize:12, color:'#a0a0a0'}}>{this.state.location && this.state.location.addr ? '（已定位）' : '（未定位）'}</TextView>*/}
                                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} backgroundColor={'#c7c7c7'}/>
                                    </View>
                                </TouchableOpacity>
                                <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                            </View>
                            :
                            null
                    }
                    <View>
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
                        <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                    </View>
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
                {
                    this.state.showPathwayLine ?
                        <PopupWindow visible={this.state.showPathwayLine} mOpacity={1}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width, bottom:0}]}>
                                <DropDownMenu callback={this.showPathLineOff} mText = {this.pathwayStrArr} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :null
                }
            </View>
        );
    }
    render () {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
export default ActivityAndProductNew;
