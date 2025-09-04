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
import MediaView from "../component/MediaView";
import TitleBar from "../component/TitleBar";
import ArrowRight from "../component/ArrowRight";
import ArrowUp from "../component/ArrowUp"
import ArrowDown from "../component/ArrowDown"
import AutoExpandingInput from "../component/AutoExpandingInput";
import MediaEditor from "../component/MediaEditor";
import TextInput from "../component/textinput/index";
import ImageEditor from "../component/ImageEditor";
import MySwtich from "../component/MySwtich"
import DatePicker from "../component/DatePicker"
import PopupWindow from "../component/PopupWindow";
import DropDownMenu from "../component/DropDownMenu";
import MultiView from "../component/multiview";
import ActivityNewMedia from "./ActivityNewMedia";
import SpecInputFrame from "./SpecInputFrame";
//import AnalyticsUtil from "../AnalyticsUtil";
import ProductEditBasics from "./ProductEditBasics";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//发布自卖活动并新增仓储(虚拟货源)
class ActivityAndProductNewVirtual extends NavView {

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
            detailPictureList:[],
            skuArr:[],          //sku
            showAllSpec:false,
            price:'',
            videoPath:'',
            internalPrice:'',           //零售价(原价与零售价同时存在时使用)
            discountPrice:'',        //折扣金额
            channelPrice:'',         //出厂价
            managerBonus:'',
            inreward_bonus:'',        //共享合伙提成
            universalRebate_bonus:'',//佣金金额
            damagePrice:'',          //违约金（定金玩法）
            stock:'',
            switchDiscounts:0,
            switchSalesReturn:1,//是否支持退货退款
            warnShowIndex:'',
            endTime:endTime,
            pathway:'virtual',//虚拟商品、定金
            showPathwayLine:false,
            location:merchantData ? {id:merchantData.merchantCityId, name:'请选择地点！', addr:merchantData.addr, lng:merchantData.lng, lat:merchantData.lat} : {id:-2, name:'请选择地点！', addr:'',lng:0,lat:0},
            priceStr:priceStr,
            internalPriceStr:'零售价',
            categoryList:[{code:0, name:'未分类'}],      //活动分类列表
            productCategoryList:[{code:0, name:'未分类'}],   //货源分类列表
        };

        //当前页面保留的sku数据
        this.specificationData = null;
        this.priceStr = '原价';
        if (this.activityType == 'inreward') {
            this.priceStr = "零售价";
        }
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
        var typeCode = this.state.pathway;
        var data = {onPressSave:this.saveSpecification, skuArrData:this.specificationData, speType:'onSelf-'+this.activityType, productTypeCode:typeCode, returnAble:this.state.switchSalesReturn};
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
        this.openView('ProductNewSpecificationVirtual', data)
    }

    showPathwayLine = () =>{
        this.setState({showPathwayLine:!this.state.showPathwayLine});
    }

    showPathLineOff = (line) =>{
        if(line<0){
            this.setState({showPathwayLine:false});
        }else{
            var pathwayStr = '';
            if (line == 0) {
                pathwayStr = 'virtual'
            }else if (line == 1) {
                pathwayStr = 'deposit';
                var nowTime = new Date().getTime();
                var endTime = new Date(nowTime + 60*24*60*60*1000);
                this.setState({endTime: endTime});
            }
            this.setState({showPathwayLine:false, pathway: pathwayStr});
        }
    }

    addressViewCallBack = (data) => {
        this.setState({refresh:true});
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
                return {result:false, type:'bonus'};
            }
            if (!data.managerBonus || data.managerBonus.length == 0) {
                Toast.show('请填写事业合伙提成', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return {result:false, type:'managerBonus'};
            }
            if (!util.checkYuan(data.managerBonus)) {
                return {result:false, type:'managerBonus'};
            }
            if (this.activityType == 'inneraddrebate') {
                if (!data.internalPrice || data.internalPrice.length == 0) {
                    Toast.show('请填写零售价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return {result:false, type:'internalPrice'};
                }
                if (!util.checkYuan(data.internalPrice)) {
                    return {result:false, type:'internalPrice'};
                }
                var priceFen = util.yuan2fen(data.internalPrice);
                priceFen = parseInt(priceFen);
                if (priceFen > maxFen) {
                    Toast.show('零售价不能超过'+util.fen2yuan(maxFen, true), {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return {result:false, type:'price'};
                }
            }
        }

        if (this.state.pathway == 'deposit' && this.state.switchSalesReturn == 1) {
            if (!data.damagePrice || data.damagePrice.length == 0) {
                Toast.show('请填写违约金', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return {result:false, type:'damagePrice'};
            }
            if (util.checkYuan(data.damagePrice, false) === null) {
                return {result:false, type:'damagePrice'};
            }
            var damangePriceFen = util.yuan2fen(data.damagePrice);
            damangePriceFen = parseInt(damangePriceFen);
            if (damangePriceFen > channelPriceFen) {
                Toast.show('违约金不能超过出厂价'+util.fen2yuan(channelPriceFen, true), {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return {result:false, type:'damagePrice'};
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
    CheckSku = (data) => {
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
        return true;
    }

    btnNewActivity = () => {
        if (!this.state.merchantData) {
            Toast.show('未获取到企业信息', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.pathway.length == 0) {
            Toast.show('请选择商品属性', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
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

        var fileUrls = {illustration:pictureList, longPicture:detailPictureList};

        var priceFen = this.SpecificationViewRef ? parseFloat(this.SpecificationViewRef.price) : '';
        priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen);
        var channelPriceFen = this.SpecificationViewRef ? parseFloat(this.SpecificationViewRef.channelPrice) : '';
        channelPriceFen = isNaN(channelPriceFen) ? 0 : util.yuan2fen(channelPriceFen);

        var stock = this.SpecificationViewRef ? parseInt(this.SpecificationViewRef.stock) : '';
        stock = isNaN(stock) ? 99999 : stock;

        var discountPriceFen = parseFloat(this.state.discountPrice);
        discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);

        var nowTime = new Date().getTime();
        var startTime = util.format(nowTime, "YYYY-MM-DD HH:mm") + ":00";
        var endTime = util.format(new Date(this.state.endTime), "YYYY-MM-DD HH:mm") + ":00";

        var productTypeCode = 'deposit';
        if (this.state.pathway == 'deposit') {
            productTypeCode = 'deposit';
        }else if (this.state.pathway == 'virtual') {
            productTypeCode = 'virtual';
        }
        var addressType = 'none';

        var skuInputData = this.SpecificationViewRef ? this.SpecificationViewRef.getSkuInputData() : {};
        var priceFen = skuInputData && skuInputData.price ? parseFloat(skuInputData.price) : '';
        priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen);
        var channelPriceFen = skuInputData && skuInputData.channelPrice ? parseFloat(skuInputData.channelPrice) : '';
        channelPriceFen = isNaN(channelPriceFen) ? 0 : util.yuan2fen(channelPriceFen);

        var stock = skuInputData && skuInputData.stock ? parseFloat(skuInputData.stock) : '';
        stock = isNaN(stock) ? 99999 : stock;

        var discountPriceFen = parseFloat(this.state.discountPrice);
        discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);

        var skuArr = this.SpecificationViewRef ? this.SpecificationViewRef.getSkuArr : [];
        if (skuArr.length == 0) {
            var checkData = this.SpecificationViewRef ? this.SpecificationViewRef.getSkuInputData() : {};
            var checkData = {price:this.state.price, stock:this.state.stock, discountPrice:this.state.discountPrice,
                universalRebate_bonus:this.state.universalRebate_bonus, managerBonus:this.state.managerBonus, bonus:this.state.inreward_bonus,
                internalPrice:this.state.internalPrice, channelPrice:this.state.channelPrice, damagePrice:this.state.damagePrice,
            };
            checkData.switchDiscounts = this.state.switchDiscounts;
            checkData.discountPrice = this.state.discountPrice;
            checkData.activityType = this.activityType;
            console.warn(JSON.stringify(checkData));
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
                checkData.damagePrice = item.damagePrice ? item.damagePrice : '';
                checkData.activityType = this.activityType;
                checkData.switchDiscounts = this.state.switchDiscounts;
                checkData.discountPrice = this.state.discountPrice;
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
                if (productTypeCode == 'deposit') {
                    if (this.state.switchSalesReturn == 0) {
                        itemInner.damagePrice = 0;
                        itemRebate.damagePrice = 0;
                    }else if (this.state.switchSalesReturn == 1) {
                        itemInner.damagePrice = util.yuan2fen(this.state.skuArr[i].damagePrice);
                        itemRebate.damagePrice = util.yuan2fen(this.state.skuArr[i].damagePrice);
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
                if (productTypeCode == 'deposit') {
                    if (this.state.switchSalesReturn == 0) {
                        item.damagePrice = 0;
                    }else if (this.state.switchSalesReturn == 1) {
                        item.damagePrice = util.yuan2fen(this.state.skuArr[i].damagePrice);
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
            if (productTypeCode == 'deposit') {
                if (this.state.switchSalesReturn == 0) {
                    innerskus[0].damagePrice = 0;
                    rebateskus[0].damagePrice = 0;
                } else if (this.state.switchSalesReturn == 1) {
                    var damagePrice = parseFloat(this.state.damagePrice);
                    innerskus[0].damagePrice = util.yuan2fen(damagePrice);
                    rebateskus[0].damagePrice = util.yuan2fen(damagePrice);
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
                if (productTypeCode == 'deposit') {
                    if (this.state.switchSalesReturn == 0) {
                        skuArr[0].damagePrice = 0;
                    } else if (this.state.switchSalesReturn == 1) {
                        var damagePrice = parseFloat(this.state.damagePrice);
                        skuArr[0].damagePrice = util.yuan2fen(damagePrice);
                    }
                }
            }
        }

        var params = {
            eventFileJson:JSON.stringify(fileUrls), productFileJson:JSON.stringify(fileUrls), title:this.state.title, description:this.state.description,
            tagCode:this.state.tagCode, tagName:this.state.tagName, startTime:startTime, endTime:endTime,
            returnAble:this.state.switchSalesReturn, autoDrawback:1, productTypeCode:productTypeCode, addressType:addressType,
            numPerUser:0, storeCode:this.state.merchantData.code,
        };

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

        // if (this.activityType == 'inreward') {
        //     params.skus = JSON.stringify(skuArr);
        //     api.newSkuInternalRewardEvent(params, this.activityNewSuccess, this.activityNewError);
        //     this.setState({status:'loading'});
        // }else if (this.activityType == 'original') {
        //     params.skus = JSON.stringify(skuArr);
        //     api.newSkuOriginalEvent(params, this.activityNewSuccess, this.activityNewError);
        //     this.setState({status:'loading'});
        // }else if (this.activityType == 'universalRebate') {
        //     params.skus = JSON.stringify(skuArr);
        //     api.newSkuRebateEvent(params, this.activityNewSuccess, this.activityNewError);
        //     this.setState({status:'loading'});
        // }else if (this.activityType == 'inneraddrebate') {
        //     params.innerskus = JSON.stringify(innerskus);
        //     params.rebateskus = JSON.stringify(rebateskus);
        //     api.newSkuInneraddrebateEvent(params, this.activityNewSuccess, this.activityNewError);
        //     this.setState({status:'loading'});
        // }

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
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'出厂价：¥'+data.channelPrice}</TextView>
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
                </View>
                <View style={[styles.line, styles.middle, {width:'100%'}]}>
                    {
                        this.activityType == 'inneraddrebate' ?
                            <View style={[styles.line]}>
                                <TextView style={{color:'#a0a0a0', fontSize:12}}>{'全民赚佣收益：¥' + util.fen2yuan(rebate_earningsFen, true)}</TextView>
                                <TextView style={{color:'#a0a0a0', fontSize:12, marginLeft:Display.w1(15)}}>{'名片商城收益：¥' + util.fen2yuan(inner_earningsFen, true)}</TextView>
                            </View>
                            :
                            <View style={[styles.line]}>
                                <TextView style={{color:'#a0a0a0', fontSize:12}}>{'收益：¥' + util.fen2yuan(earningsFen, true)}</TextView>
                            </View>
                    }
                    {
                        this.state.pathway == 'deposit' && this.state.switchSalesReturn == 1 ?
                            <TextView style={{color:'#a0a0a0', fontSize:12, marginLeft:Display.w1(15)}}>{'违约金：¥' + data.damagePrice}</TextView>
                            :null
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
                    {
                        this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate' ?
                            <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>
                                <SpecInputFrame data={this.state.universalRebate_bonus} placeholder={'佣金金额'} typeText={'佣金金额'} onChangeTextOnPress={(content) => { this.setState({universalRebate_bonus:content}); }}/>
                            </View>
                            :null
                    }
                    {
                        this.state.pathway == 'deposit' && this.state.switchSalesReturn == 1 ?
                            <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>
                                <SpecInputFrame data={this.state.damagePrice} placeholder={"输入违约金"} typeText={"违约金"} onChangeTextOnPress={(content) => { this.setState({damagePrice:content}); }}/>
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
                                             this.openView('HtmlContent',{content:{title:'说明',url:"https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/weclubbing/protocol/how_to_play.html"}});
                                         } )}>
            <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require("../img/icon/help.png")}/>
        </TouchableOpacity>;

        var pathwayStr1 = util.getProductTypeCodeName('virtual');
        var pathwayStr2 = util.getProductTypeCodeName('deposit');
        var pathwayStr = '';
        var pathwayStrColor = '#a0a0a0';
        if (this.state.pathway == 'virtual') {
            pathwayStr = util.getProductTypeCodeName(this.state.pathway);
            pathwayStrColor = '#323232';
        }else if(this.state.pathway == 'deposit') {
            pathwayStr = util.getProductTypeCodeName(this.state.pathway);
            pathwayStrColor = '#323232';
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

        var TitleAndDescriptionView = ProductEditBasics.TitleAndDescriptionView;
        var ActivityMediaView = ProductEditBasics.ActivityMediaView;
        var DiscountsView = ProductEditBasics.DiscountsView;
        var SalesReturnView = ProductEditBasics.SalesReturnView;
        var SpecificationView = ProductEditBasics.SpecificationView;

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'商品发布'} rightView={rightView}/>
                <ScrollView keyboardShouldPersistTaps={'handled'}>
                    <TouchableOpacity style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}
                                      onPress={press.onPress(this.showPathwayLine)}
                    >
                        <TextView style={{fontSize:16, color:'#323232'}}>商品属性</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:pathwayStrColor, marginRight:Display.w1(10)}}>{pathwayStr}</TextView>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                    </TouchableOpacity>
                    {ProductEditBasics.getSelectCategoryView({type:'product', categoryList:this.state.productCategoryList, onPressAllFunc:this.changeProductType})}
                    {ProductEditBasics.getSelectCategoryView({type:'event', categoryList:this.state.categoryList, onPressAllFunc:this.changeEventType})}
                    <Divider background={'#eeeeee'}/>
                    {ProductEditBasics.getSelectTagView({tagName:this.state.tagName, tagCode:this.state.tagCode, selectTagOnPress:this.selectTag})}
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
                    <SpecificationView skuArr={this.state.skuArr} activityType={this.activityType}
                                       productTypeCode={this.state.pathway} switchDiscounts={this.state.switchDiscounts}
                                       discountPrice={this.state.discountPrice}
                                       switchSalesReturn={this.state.switchSalesReturn}/>
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    {/*分享折扣*/}
                    <DiscountsView onChangeDiscounts={(discountPrice)=>{ this.setState({discountPrice:discountPrice}); }} onPressSwitchDiscounts={(text)=>{ this.setState({switchDiscounts:text}); }}/>
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    <View>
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
                        {
                            this.state.pathway == 'deposit' ?
                                <TextView style={{fontSize:12, color:'#ff130b', marginLeft:Display.w1(15)}}>截止时间到后将自动完成订单</TextView>
                                :null
                        }
                    </View>
                    <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                    {/*是否退款*/}
                    <SalesReturnView switchSalesReturn={this.state.switchSalesReturn} onPressSalesReturn={(salesReturn)=>{ this.setState({switchSalesReturn:salesReturn}); }}/>
                    <View style={[styles.middle]}>
                        <TouchableOpacity style={[styles.centerView, {width: Display.w1(345), height: Display.w1(44), marginTop:Display.w1(35), marginBottom:Display.w1(20), borderRadius: 3, backgroundColor: global_mainColor.mainColor}]}
                                          onPress={press.onPress(this.btnNewActivity)}
                        >
                            <TextView style={{fontSize:18, color:'#ffffff', fontWeight:'600'}}>发布商品</TextView>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={[styles.line,styles.centerView, {marginBottom:Display.w1(20),width:constant.WINDOW.width}]}
                                      onPress={press.onPress( ()=>{
                                          this.openView('HtmlContent',{content:{title:'说明',url:"https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/weclubbing/protocol/explain.html"}});
                                      } )}>
                        <Image style={{tintColor:global_mainColor.mainColor,width:Display.w1(12), height:Display.w1(12)}} source={require("../img/icon/help.png")}/>
                        <TextView style={[styles.fontBlue12,{marginLeft:Display.w1(6)}]}>商品发布规范</TextView>
                    </TouchableOpacity>

                </ScrollView>
                {
                    this.state.showPathwayLine ?
                        <PopupWindow visible={this.state.showPathwayLine} mOpacity={1} onClose={this.showPathwayLine}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, styles.line, {width:constant.WINDOW.width, height:Display.w1(150), backgroundColor:'#f4f4f4', bottom:0,
                                borderTopLeftRadius:3,
                                borderTopRightRadius:3,
                            }]}>
                                <View style={[styles.flex, styles.centerView]}>
                                    <TouchableOpacity style={[styles.centerView]} onPress={press.onPress( ()=>{
                                        this.showPathLineOff(0);
                                        this.showPathwayLine();
                                    } )}>
                                        <Image style={{width:Display.w1(44),height:Display.w1(44)}} source={require('../img/merchant/group/typeCodeVirtual.png')}/>
                                        <TextView style={{fontSize:12, color:'#323232', marginTop:Display.w1(10)}}>{pathwayStr1}</TextView>
                                    </TouchableOpacity>
                                </View>
                                <View style={[styles.flex, styles.centerView]}>
                                    <TouchableOpacity style={[styles.centerView]} onPress={press.onPress( ()=>{
                                        this.showPathLineOff(1);
                                        this.showPathwayLine();
                                    } )}>
                                        <Image style={{width:Display.w1(44), height:Display.w1(44)}} source={require('../img/merchant/group/typeCodeDeposit.png')}/>
                                        <TextView style={{fontSize:12, color:'#323232', marginTop:Display.w1(10)}}>{pathwayStr2}</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </PopupWindow>
                        :null
                }
                {/*{*/}
                    {/*this.state.showPathwayLine ?*/}
                        {/*<PopupWindow visible={this.state.showPathwayLine} mOpacity={1}*/}
                                     {/*backgroundColor="#40404030">*/}
                            {/*<View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>*/}
                                {/*<DropDownMenu callback={this.showPathLineOff} mText = {[pathwayStr1, pathwayStr2]} timeOut={300}>*/}
                                {/*</DropDownMenu>*/}
                            {/*</View>*/}
                        {/*</PopupWindow>*/}
                        {/*:null*/}
                {/*}*/}
            </View>
        );
    }
    render () {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
export default ActivityAndProductNewVirtual;
