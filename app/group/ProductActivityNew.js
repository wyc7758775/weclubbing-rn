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
import MultiView from "../component/multiview";
import TextInput from "../component/textinput";
import MediaEditor from "../component/MediaEditor";
import ImageEditor from "../component/ImageEditor";
import MySwtich from "../component/MySwtich"
import DatePicker from "../component/DatePicker"
import PopupWindow from "../component/PopupWindow";
import DropDownMenu from "../component/DropDownMenu";
import ProductActivityNewSpecification from "../pages/goodsManage/ProductActivityNewSpecification";
import ActivityNewMedia from "./ActivityNewMedia";
import SelectMineReceiveAddressView from "./SelectMineReceiveAddressView";
//import AnalyticsUtil from "../AnalyticsUtil";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//货源编辑-（货源发布活动）仓储发布自卖
class ProductActivityNew extends NavView {

    constructor(props) {
        super(props);

        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key) {
            this.goBackKey = this.props.navigation.state.params.go_back_key;
        }

        var description = '';
        var title = '';
        var fileJson = null;
        var skus = [];

        //货源类型 "agent":代理（货源）,"self_sell":仓储（自卖）
        this.sourceType = 'agent';
        this.productData = null;
        //物流模板code
        this.logistictempCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.productData)
        {
            this.productData = this.props.navigation.state.params.productData;
            this.sourceType = this.productData.sourceType;
            description = this.productData.description ? this.productData.description : '' ;
            title = this.productData.name ? this.productData.name : '' ;
            fileJson = this.productData.fileJson;
            skus = JSON.parse(JSON.stringify(this.productData.skus));

            for (var i = 0; i < skus.length; i++) {
                skus[i].channelPrice = skus[i].price;
                if (this.sourceType == 'agent' && skus[i].suggestedPrice) {
                    skus[i].price = skus[i].suggestedPrice;
                }
            }
            this.logistictempCode = this.productData.orderLogisticsTemple ? this.productData.orderLogisticsTemple.code : null;
        }
        var merchantData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantData) {
            merchantData = this.props.navigation.state.params.merchantData;
        }
        this.bIsSelf_Sell = false;  //代理商是否是自己（自卖）
        if (this.productData && this.productData.storeCode) {
            if (merchantData && merchantData.code) {
                if (this.productData.storeCode == merchantData.code) {
                    this.bIsSelf_Sell = true;
                }
            }else if (api.d.user) {
                if (this.productData.storeCode == api.d.user.merchantCode) {
                    this.bIsSelf_Sell = true;
                }
            }
        }
        //活动类型 discount 分享打折 reward 分享佣金 inreward 名片商城 original 原价 universalRebate 全民赚佣 inneraddrebate 多玩法活动
        this.activityType = 'original';
        if (this.props.navigation.state.params && this.props.navigation.state.params.activityType)
        {
            this.activityType = this.props.navigation.state.params.activityType;
        }

        var pictureList =  [];
        var detailPictureList = [];
        if(fileJson && fileJson.length > 0){
            var file = null;
            try{
                file = JSON.parse(fileJson)
                pictureList = file.illustration;
                detailPictureList = file.longPicture;
            }catch (e) {
            }
        }
        var video = null;
        var videos = [];
        if (pictureList.length > 0 && util.isVideo(pictureList[pictureList.length - 1])) {
            video = pictureList[pictureList.length - 1];
            pictureList.splice(pictureList.length - 1, 1);
            videos.push(video);
        }

        var nowTime = new Date().getTime();
        var endTime = this.productData ? new Date(this.productData.endTime) : new Date(nowTime);

        var location = {addr:'',lng:0,lat:0};
        if (this.productData) {
            //渠道商或者代理商的定位
            if (this.productData.typeCode == 'service') {
                location = {addr:this.productData.store.addr, lng:this.productData.store.lng, lat:this.productData.store.lat};
            }else if (this.productData.typeCode == 'logistics' && merchantData) {
                location = {addr:merchantData.addr, lng:merchantData.lng, lat:merchantData.lat};
            }
        }

        //渠道商设置到店
        var isChannelService = false;
        if (this.productData && this.productData.typeCode == 'service' && !this.bIsSelf_Sell) {
            isChannelService = true;
        }

        this.state = {
            refresh:false,
            title:title,
            description:description,
            merchantData:merchantData,
            tagName:this.productData && this.productData.tagName ? this.productData.tagName : '',
            tagCode:this.productData && this.productData.tagCode ? this.productData.tagCode : '',
            location:location,
            pictureList:pictureList,
            videoList:videos,
            detailPictureList:detailPictureList,
            skuArr:skus,          //sku
            showAllSpec:false,
            warnShowIndex:'',
            videoPath:'',
            endTime:endTime,
            universalRebate_bonus:'',
            switchDiscounts:0,
            discountPrice:'',        //折扣金额
            pathway:isChannelService ? 0 : 1,//线上线下途径
            showPathwayLine:false,
            // switchSalesReturn:1,
            productSpecList:[],
            receiveAddress:null,
            phone:'',       //活动途径选择到店时填的物流电话
            linkman:'',     //活动途径选择到店时填的收货人姓名
            bSkuEditTips:false,
            freeShippAreaList:[],   //物流模板中的包邮区域列表（省）
            categoryList:[{code:0, name:'未分类'}],      //活动分类列表
        };

        //当前页面保留的sku数据
        this.specificationData = null;
        this.priceStr = '原价';
        if (this.activityType == 'inreward') {
            this.priceStr = "内部价";
        }

        this.showImageAdd = true;
        if (this.sourceType == 'agent') {
            if (this.productData && this.productData.store && api.d.user && this.productData.store.userId != api.d.user.id) {
                this.showImageAdd = false;
            }
        }
    }

    componentDidMount() {
        if (api.d.user && !this.state.merchantData) {
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
        this.listenerLocationSelect = DeviceEventEmitter.addListener('locationSelect',this.locationSelectEvent);
        this.info();
    }

    componentWillUnmount() {
        this.listenerLocationSelect.remove();
    }

    //是否可以包邮（根据物流模板）
    canFreeShippFromLogistictemp = (provinceCode) => {
        for (var i = 0; i < this.state.freeShippAreaList.length; i++) {
            if (provinceCode == this.state.freeShippAreaList[i].provinceCode) {
                return true;
            }
        }
        return false;
    }

    info = () => {
        if (this.productData) {
            api.productSpecList(this.productData.code, this.productSpecListSuccess, this.productSpecListError);
            this.setState({status:'loading'});
            if (this.logistictempCode) {
                //物流模板中的包邮区域列表（省） 当代理商选择到店商品时，需要代理商填收货地址，收货地址中的省份code在包邮区域列表中（freeShippAreaList）则可以发活动，反之不能发活动
                //旧数据没有物流模板的都是包邮，可以发活动
                api.logisics_detail_info(this.logistictempCode,
                    (status, resultCode, message, data)=>{
                        if (data) {
                            this.setState({freeShippAreaList:data.freeShippAreaList});
                        }
                    },
                    (status, resultCode, message, data)=>{
                        Toast.show('获取物流模板失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    },
                );
            }
        }
    }

    productSpecListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({productSpecList:data});
        }
        this.setState({status:'content'});
    }

    productSpecListError = (status, resultCode, message, data) => {
        Toast.show('获取规格清单失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            var location = {id:data.merchantCityId, name:'请选择地点！', addr:data.addr, lng:data.lng, lat:data.lat};
            if (this.productData.typeCode != 'service') {
                this.setState({location:location});
            }
            this.setState({merchantData:data});

            //判断是不是自卖
            if (this.productData && this.productData.storeCode && data && data.code) {
                if (this.productData.storeCode == data.code) {
                    this.bIsSelf_Sell = true;
                }
            }
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    changeEventType = (list) => {
        this.setState({categoryList:list});
    }

    btnSelectCategory = () => {
        if (api.d.user) {
            var params = {};
            params.storeCode = api.d.user.merchantCode;
            params.countEvent = 0;
            params.excludeEmpty = 0;
            params.statuses = JSON.stringify([1, 2, 4]);
            this.openView('MerchantCardCategorySelectPage', {merchantCode:api.d.user.merchantCode, onPressAllFunc:this.changeEventType, categorySelectsList:this.state.categoryList, eventTypeParams:params, bSelects:true})
        }
    }

    locationSelectEvent = (e) => {
        this.setState({location : e});
    };

    showPathwayLine = () =>{
        this.setState({showPathwayLine:true});
    }

    showPathLineOff = (line) =>{
        if(line<0){
            this.setState({showPathwayLine:false});
        }else{
            this.setState({showPathwayLine:false, pathway: line});
        }
    }

    addressViewCallBack = (data) => {
        this.setState({refresh:true});
    }

    //还原库存图片
    resetPriture = () => {
        if (this.productData) {
            var fileJson = this.productData.fileJson;
            var pictureList =  [];
            var detailPictureList = [];
            if(fileJson && fileJson.length > 0){
                var file = null;
                try{
                    file = JSON.parse(fileJson)
                    pictureList = file.illustration;
                    detailPictureList = file.longPicture;
                }catch (e) {
                }
            }
            var video = null;
            var videos = [];
            if (pictureList.length > 0 && util.isVideo(pictureList[pictureList.length - 1])) {
                video = pictureList[pictureList.length - 1];
                pictureList.splice(pictureList.length - 1, 1);
                videos.push(video);
            }
            this.setState({pictureList:pictureList, videoList:videos, detailPictureList:detailPictureList});
        }
    }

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

    //编辑规格
    selectSkus = () => {
        if (this.productData) {
            if (!this.checkDiscountPrice()) {
                return;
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

            var pageData = {
                onPress:this.saveSpecification,
                activityType:this.activityType,
                skuArr:this.state.skuArr,
                sourceType:this.sourceType,
                productCode:this.productData.code,
                productSpecList:this.state.productSpecList,
                bIsSelf_Sell:this.bIsSelf_Sell,
            };
            if (this.state.switchDiscounts) {
                pageData.discountPrice = this.state.discountPrice;
            }
            this.openView('ProductActivityNewSpecification', pageData)
        }
    }

    onSelectDate = (data) => {
        this.setState({endTime:data, warnShowIndex:''});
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

    checkPrice = (data, isBatchSet) => {
        if (!data.price || data.price.length == 0) {
            Toast.show(this.priceStr + '未填写，请编辑商品规格及价格', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'price'};
        }
        if (!util.checkYuan('' + data.price)) {
            return {result:false, type:'price'};
        }
        var maxFen = util.getMaxPriceFen();
        var priceFen = parseInt(data.price);
        if (priceFen > maxFen) {
            Toast.show(this.priceStr + '不能超过'+util.fen2yuan(maxFen, true), {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return {result:false, type:'price'};
        }

        if (!this.checkDiscountPrice()) {
            return {result:false, type:''};
        }

        if ((this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate') && !isBatchSet) {
            if (!data.universalRebate_bonus || data.universalRebate_bonus.length == 0) {
                Toast.show('佣金金额未填写，请编辑商品规格及价格', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return {result:false, type:''};
            }
            if (!util.checkYuan('' + data.universalRebate_bonus)) {
                return {result:false, type:''};
            }
        }

        if (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') {
            if (!data.bonus || data.bonus.length == 0) {
                Toast.show('共享合伙提成未填写，请编辑商品规格及价格', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return {result:false, type:'bonus'};
            }
            if (!util.checkYuan('' + data.bonus)) {
                return {result:false, type:''};
            }
            if (!data.managerBonus || data.managerBonus.length == 0) {
                Toast.show('事业合伙提成未填写，请编辑商品规格及价格', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return {result:false, type:'managerBonus'};
            }
            if (!util.checkYuan('' + data.managerBonus)) {
                return {result:false, type:''};
            }
            if (this.activityType == 'inneraddrebate') {
                if (!data.internalPrice || data.internalPrice.length == 0) {
                    Toast.show('内部价未填写，请编辑商品规格及价格', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return {result:false, type:'internalPrice'};
                }
                if (!util.checkYuan('' + data.internalPrice)) {
                    return {result:false, type:''};
                }
                var priceFen = parseInt(data.internalPrice);
                if (priceFen > maxFen) {
                    Toast.show('内部价不能超过'+util.fen2yuan(maxFen, true), {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return {result:false, type:'price'};
                }
            }
        }

        return {result:true, type:''};
    }

    //单位分
    checkSku = (data) => {
        var checkData = this.checkPrice(data, false);
        if (!checkData.result) {
            this.setState({bSkuEditTips:true});
            return;
        }
        // //检查优惠金额
        // if (!this.checkDiscountPrice()){
        //     return false;
        // }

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
                    this.setState({bSkuEditTips:true});
                    return false;
                }else if (rebate_earningsFen <= 0) {
                    Toast.show('全民赚佣收益必须大于0', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    this.setState({bSkuEditTips:true});
                    return false;
                }
            }else {
                if (earningsFen <= 0) {
                    Toast.show('收益必须大于0', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    this.setState({bSkuEditTips:true});
                    return false;
                }
            }
        }

        return true;
    }

    btnNewProduct = () => {
        if (!this.productData) {
            return;
        }

        if (!this.state.merchantData) {
            Toast.show('未获取到企业信息', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        // if (this.state.tagCode.length == 0) {
        //     Toast.show('未获取到商品分类，请选择', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return;
        // }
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

        if (this.productData.typeCode !== 'deposit') {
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
                if (endTime > this.productData.endTime) {
                    var sourceTypeStr = '仓储';
                    if (this.sourceType == 'agent') {
                        sourceTypeStr = '货源';
                    }
                    this.setState({warnShowIndex:'endTime'});
                    Toast.show('截止时间必须小于' + sourceTypeStr + '时间', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
            }
        }

        if (util.getTypeCodeType(this.productData.typeCode) == 'EntityProduct') {
            if (this.state.pathway < 0) {
                Toast.show('请选择商品途径', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }

        var addressStr = this.state.location.addr;

        //收货地址参数数据
        var receiveAddressSubmitData = null;

        if (util.getTypeCodeType(this.productData.typeCode) == 'EntityProduct') {
            //自卖到店商品 代理到店
            if ((this.bIsSelf_Sell && this.state.pathway == 0) || (this.productData.typeCode == 'logistics' && this.state.pathway == 0)) {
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
                if (this.logistictempCode) {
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
        }

        var fileUrls = {illustration:pictureList, longPicture:this.state.detailPictureList};

        var discountPriceFen = parseFloat(this.state.discountPrice);
        discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);

        var skuArr = [];
        //多玩法活动（分开两个sku）
        var innerskus = [];
        var rebateskus = [];
        for (var i = 0; i < this.state.skuArr.length; i++) {
            if (!this.checkSku(this.state.skuArr[i])) {
                return;
            }

            //多玩法活动
            if (this.activityType == 'inneraddrebate') {
                var itemInner = {
                    price:this.state.skuArr[i].internalPrice,
                    stock:this.state.skuArr[i].stock,
                    properties:this.state.skuArr[i].properties,
                    url:this.state.skuArr[i].url,
                    bonus:this.state.skuArr[i].bonus,
                    managerBonus:this.state.skuArr[i].managerBonus,
                }
                var itemRebate = {
                    price:this.state.skuArr[i].price,
                    stock:this.state.skuArr[i].stock,
                    properties:this.state.skuArr[i].properties,
                    url:this.state.skuArr[i].url,
                    bonus:this.state.skuArr[i].universalRebate_bonus,
                }
                if (this.state.switchDiscounts) {
                    itemInner.discountPrice = discountPriceFen;
                    itemRebate.discountPrice = discountPriceFen;
                }
                innerskus.push(itemInner);
                rebateskus.push(itemRebate);
            }else {
                var item = {
                    price: this.state.skuArr[i].price,
                    stock: this.state.skuArr[i].stock,
                    properties: this.state.skuArr[i].properties,
                    url: this.state.skuArr[i].url,
                }
                //inreward 名片商城
                if (this.activityType == 'inreward') {
                    item.bonus = this.state.skuArr[i].bonus;
                    item.managerBonus = this.state.skuArr[i].managerBonus;
                }
                //全民赚佣
                if (this.activityType == 'universalRebate') {
                    // item.bonus = util.yuan2fen(this.state.universalRebate_bonus);
                    item.bonus = this.state.skuArr[i].universalRebate_bonus;
                }
                if (this.state.switchDiscounts) {
                    item.discountPrice = discountPriceFen;
                }
                skuArr.push(item);
            }
        }

        var autoAgentParams = 0;
        var nowTime = new Date().getTime();
        var startTime = util.format(nowTime, "YYYY-MM-DD HH:mm") + ":00";
        var endTime = util.format(this.state.endTime, "YYYY-MM-DD HH:mm") + ":00";
        //定金玩法不能修改活动时间
        if (this.productData.typeCode == 'deposit') {
            endTime = util.format(new Date(this.productData.endTime), "YYYY-MM-DD HH:mm") + ":00";
        }

        var addressType = null;
        if (this.productData.typeCode == 'service') {
            addressType = 'merchant'
        }else if (this.productData.typeCode == 'logistics') {
            if (this.state.pathway == 0) {
                addressType = 'merchant'
            }else if (this.state.pathway == 1) {
                addressType = 'user'
            }
        }else if (util.getTypeCodeType(this.productData.typeCode) == 'VirtualProduct') {
            addressType = 'none'
        }

        var params = {
            eventFileJson:JSON.stringify(fileUrls), title:this.state.title, description:this.state.description,
            tagCode:this.state.tagCode, tagName:this.state.tagName, startTime:startTime, endTime:endTime, autoDrawback:1,
            numPerUser:0, storeCode:this.state.merchantData.code, autoAgent:autoAgentParams, addressType:addressType,
            productCode:this.productData.code,
        };

        if (util.getTypeCodeType(this.productData.typeCode) == 'EntityProduct') {
            params.address = addressStr;
            params.lng = this.state.location.lng;
            params.lat = this.state.location.lat;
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
            merchantAddrParams.linkman = receiveAddressSubmitData.linkman;
            merchantAddrParams.phone = receiveAddressSubmitData.phone;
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

        //product, skus, fileJson, productCode
        if (this.activityType == 'inreward') {
            params.skus = JSON.stringify(skuArr);
            api.newAgentSkuInternalRewardEvent(params, this.activityNewSuccess, this.activityNewError);
            this.setState({status:'loading'});
        }else if (this.activityType == 'original') {
            params.skus = JSON.stringify(skuArr);
            api.newSkuAgentOriginalEvent(params, this.activityNewSuccess, this.activityNewError);
            this.setState({status:'loading'});
        }else if (this.activityType == 'universalRebate') {
            params.skus = JSON.stringify(skuArr);
            api.newSkuAgentRebateEvent(params, this.activityNewSuccess, this.activityNewError);
            this.setState({status:'loading'});
        }else if (this.activityType == 'inneraddrebate') {
            params.innerskus = JSON.stringify(innerskus);
            params.rebateskus = JSON.stringify(rebateskus);
            api.newSkuAgentInneraddrebateEvent(params, this.activityNewSuccess, this.activityNewError);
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
        // DeviceEventEmitter.emit('ProductSourceNew');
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

    saveSpecification = (data) => {
        if (!data) {
            return;
        }
        var skuArr = data.skuArr;
        var skuArrTemp = [];
        for (var i = 0; i < skuArr.length; i++) {
            var data = skuArr[i];
            skuArrTemp.push(data);
        }
        this.setState({skuArr:skuArrTemp, bSkuEditTips:false});
    }

    //计算收益（传入单位分）
    getEarnings = (data) => {
        var earningsFen = 0;        //三种活动玩法的收益
        var inner_earningsFen = 0;  //多玩法-名片商城收益
        var rebate_earningsFen = 0; //多玩法-全民赚佣收益

        var priceFen = parseInt(data.price ? data.price : 0);
        earningsFen = priceFen;

        var channelPriceFen = parseInt(data.channelPrice ? data.channelPrice : 0);
        earningsFen -= channelPriceFen;

        if (this.activityType == 'universalRebate') {
            var universalRebate_bonusFen = parseInt(data.universalRebate_bonus ? data.universalRebate_bonus : 0);
            earningsFen -= universalRebate_bonusFen;
        }

        if (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') {
            if (this.activityType == 'inneraddrebate') {
                var internalPriceFen = parseInt(data.internalPrice ? data.internalPrice : 0);
                inner_earningsFen = internalPriceFen - channelPriceFen;
                rebate_earningsFen = priceFen - channelPriceFen;

                //全民赚佣
                var universalRebate_bonusFen = parseInt(data.universalRebate_bonus ? data.universalRebate_bonus : 0);
                rebate_earningsFen -= universalRebate_bonusFen;

                //名片商城
                var managerBonusFen = parseInt(data.managerBonus ? data.managerBonus : 0);
                inner_earningsFen -= managerBonusFen;

                var bonusFen = parseInt(data.bonus ? data.bonus : 0);
                inner_earningsFen -= bonusFen;
            }else {
                //名片商城
                var managerBonusFen = parseInt(data.managerBonus ? data.managerBonus : 0);
                earningsFen -= managerBonusFen;

                var bonusFen = parseInt(data.bonus ? data.bonus : 0);
                earningsFen -= bonusFen;
            }
        }

        //收益扣除优惠金额
        if (this.state.switchDiscounts) {
            var discountPriceFen = parseFloat(this.state.discountPrice);
            discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);
            discountPriceFen = parseInt(discountPriceFen);
            if (this.activityType == 'inneraddrebate') {
                inner_earningsFen -= discountPriceFen;
                rebate_earningsFen -= discountPriceFen;
            }else {
                earningsFen -= discountPriceFen;
            }
        }

        return {earningsFen:earningsFen, inner_earningsFen:inner_earningsFen, rebate_earningsFen:rebate_earningsFen};
    }

    getSpecificationItemView = (data, index) => {
        //计算收益
        var earningsData = this.getEarnings(data);
        var earningsFen = earningsData.earningsFen;        //三种活动玩法的收益
        var inner_earningsFen = earningsData.inner_earningsFen;  //多玩法-名片商城收益
        var rebate_earningsFen = earningsData.rebate_earningsFen; //多玩法-全民赚佣收益

        //是否显示收益
        var bShowEarnings = true;
        if (this.activityType == 'inneraddrebate' && (!data.internalPrice || !data.universalRebate_bonus || !data.managerBonus || !data.bonus)) {
            bShowEarnings = false;
        }else if (this.activityType == 'universalRebate' && (!data.universalRebate_bonus)) {
            bShowEarnings = false;
        }else if (this.activityType == 'inreward' && (!data.managerBonus || !data.bonus)) {
            bShowEarnings = false;
        }

        return (
            <View style={{paddingLeft:Display.w1(15), marginTop:index > 0 ? Display.w1(10) : 0}} key={index}>
                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{data.name}</TextView>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(5), flexWrap:'wrap'}]}>
                    {
                        data.channelPrice !== null && data.channelPrice !== undefined ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(15)}}>{'出厂价：¥' + util.fen2yuan(data.channelPrice, true)}</TextView>
                            :null
                    }
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(15)}}>{this.priceStr+'：¥' + util.fen2yuan(data.price, true)}</TextView>
                    {
                        this.activityType == 'inneraddrebate' && data.internalPrice ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'内部价：'+util.fen2yuan(data.internalPrice, true)}</TextView>
                            :null
                    }
                    {
                        this.sourceType == 'agent' && data.suggestedPrice !== null && data.suggestedPrice !== undefined ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(15)}}>{'建议价：' + util.fen2yuan(data.suggestedPrice, true)}</TextView>
                            :null
                    }
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(15)}}>{'库存：' + data.stock}</TextView>
                    {
                        (this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate') && data.universalRebate_bonus ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'佣金金额：'+util.fen2yuan(data.universalRebate_bonus, true)}</TextView>
                            :null
                    }
                    {
                        (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') && data.managerBonus ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'事业合伙提成：'+util.fen2yuan(data.managerBonus, true)}</TextView>
                            :null
                    }
                    {
                        (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') && data.bonus ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'共享合伙提成：'+util.fen2yuan(data.bonus, true)}</TextView>
                            :null
                    }
                </View>
                {
                    bShowEarnings ?
                        <View style={[styles.line, styles.middle, {marginBottom:Display.w1(10), width:'100%'}]}>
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
                        :
                        null
                }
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
                        <View style={{marginBottom:Display.w1(10)}}>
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
                        null
                }
            </View>
        );
    }

    renderContentView = () => {
        if (!this.productData) {
            return <View/>
        }

        var pathwayStr = '';
        if (util.getTypeCodeType(this.productData.typeCode) == 'VirtualProduct') {
            pathwayStr = util.getProductTypeCodeName(this.productData.typeCode);
        }else if (util.getTypeCodeType(this.productData.typeCode) == 'EntityProduct') {
            if (this.state.pathway == 0) {
                pathwayStr = '到店商品';
            }else if(this.state.pathway == 1) {
                pathwayStr = '物流商品';
            }
        }

        var titleStr = "货源代理编辑";
        var sourceTypeStr = '仓储';
        if (this.sourceType == 'agent') {
            sourceTypeStr = '货源';
        }
        if (this.bIsSelf_Sell) {
            titleStr = sourceTypeStr + "发布自卖";
        }

        var bFreeShipp = true;
        if (util.getTypeCodeType(this.productData.typeCode) == 'EntityProduct') {
            //到店 并且 不是到渠道商到店
            if (this.state.pathway == 0 && !(this.productData.typeCode == 'service' && !this.bIsSelf_Sell)) {
                if (this.logistictempCode && this.receiveAddressRdf) {
                    var addressData = this.receiveAddressRdf.backAddress();
                    if (addressData) {
                        var provinceCode = addressData.provinceCode;
                        bFreeShipp = this.canFreeShippFromLogistictemp(provinceCode);
                    }
                }
            }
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
                <TitleBar leftView={this.getBackView()} titleView={titleStr}/>
                <ScrollView keyboardShouldPersistTaps={'handled'}>
                    {
                        util.getTypeCodeType(this.productData.typeCode) == 'VirtualProduct' ?
                            <View>
                                <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>货源属性</TextView>
                                    <View style={styles.flex}/>
                                    <TextView style={{fontSize:14, color:'#323232', marginRight:Display.w1(10)}}>{pathwayStr}</TextView>
                                </View>
                                <Divider background={'#eeeeee'}/>
                            </View>
                            :null
                    }
                    <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>行业分类</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:'#323232'}}>{this.state.tagName}</TextView>
                    </View>
                    <Divider background={'#eeeeee'}/>
                    <TouchableOpacity onPress={press.onPress(this.btnSelectCategory)} style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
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
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={{fontSize:16, color:'#323232'}}>视频图片</TextView>
                            <View style={styles.flex}/>
                            <TouchableOpacity onPress={press.onPress(this.resetPriture)}>
                                <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>还原删除</TextView>
                            </TouchableOpacity>
                        </View>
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
                            showImageAdd={this.showImageAdd}
                            parentWidth={Display.w1(345)}
                            video={true}
                            dataVideo={this.state.videoList}
                            videoPath={this.state.videoPath}
                            onSaveVideo={(arr,Path) =>{
                                this.setState({videoList:arr,videoPath:Path})}
                            }
                            upload={api.uploadFile} uploads={api.uploadFiles}
                            uploadPath="merchant/event"/>
                    </View>

                    <View style={[{marginTop:Display.w1(20),paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>商品详情长最多上传18张</TextView>
                    </View>
                    <View style={[{marginLeft:Display.w1(15), marginTop:Display.w1(10),marginBottom:Display.w1(15)}]}>
                        <ActivityNewMedia
                            data={this.state.detailPictureList}
                            size={18}
                            imageText={"详情长图"}
                            showImageAdd={this.showImageAdd}
                            onSave={(arr) =>{
                                this.setState({detailPictureList:arr})}
                            }
                            parentWidth={Display.w1(345)}
                            video={false}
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
                        {
                            this.state.bSkuEditTips ?
                                <TextView style={{fontSize:12, color:'#ff130b'}}>!</TextView>
                                :
                                null
                        }
                        <TextView style={{fontSize:12, color:'#ff130b', marginRight:Display.w1(10)}}>修改规格和价格</TextView>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#ff130b'}/>
                    </TouchableOpacity>
                    {
                        this.renderSpecificationView()
                    }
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
                                 <View style={[styles.line, styles.middle, { marginTop: Display.w1(10), marginBottom: Display.w1(10) }]}>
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
                    {
                        this.productData.typeCode == 'deposit' ?
                            <View style={{paddingTop:Display.w1(5), paddingBottom:Display.w1(5), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}}>
                                <View style={[styles.line, styles.middle]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>截止时间</TextView>
                                    <View style={styles.flex}/>
                                    <TextView style={{fontSize:14, color:'#323232', marginTop:5}}>{util.format(this.productData.endTime, "YYYY-MM-DD HH:mm")}</TextView>
                                </View>
                                <TextView style={{fontSize:14, color:'#f60b15'}}>截止时间到后将自动完成订单</TextView>
                            </View>
                            :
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
                    }
                    {
                        util.getTypeCodeType(this.productData.typeCode) == 'EntityProduct' ?
                            <View>
                                <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                                {/*到渠道商到店*/}
                                {
                                    this.productData.typeCode == 'service' ?
                                        <View>
                                            <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                                <TextView style={{fontSize:16, color:'#323232'}}>商品途径</TextView>
                                                <View style={styles.flex}/>
                                                <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(10)}}>{'到店商品'}</TextView>
                                            </View>
                                            <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                                            <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                                <TextView style={{fontSize:16, color:'#323232'}}>商品地址</TextView>
                                                <View style={styles.flex}/>
                                                <TextView style={{fontSize:14, color:'#323232', width:Display.w1(230), marginRight:Display.w1(15)}} ellipsizeMode={"tail"} numberOfLines={2}>{this.state.location.addr}</TextView>
                                            </View>
                                        </View>
                                        :
                                        <View>
                                            <TouchableOpacity style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}
                                                              onPress={press.onPress(this.showPathwayLine)}
                                            >
                                                <TextView style={{fontSize:16, color:'#323232'}}>商品途径</TextView>
                                                <View style={styles.flex}/>
                                                <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(10)}}>{pathwayStr}</TextView>
                                                <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                                            </TouchableOpacity>
                                            {
                                                this.state.pathway == 0 ?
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
                                                    </View>
                                                    :null
                                            }
                                            {
                                                this.state.pathway == 0 ?
                                                    <View>
                                                        <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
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

                                        </View>
                                }
                            </View>
                            :null
                    }
                    <View style={[styles.middle]}>
                        <TouchableOpacity style={[styles.centerView, {width: Display.w1(345), height: Display.w1(44), marginTop:Display.w1(35), marginBottom:Display.w1(35), borderRadius: 3, backgroundColor: global_mainColor.mainColor}]}
                                          onPress={press.onPress(this.btnNewProduct)}
                        >
                            <TextView style={{fontSize:18, color:'#ffffff', fontWeight:'600'}}>发布商品</TextView>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
                {
                    this.state.showPathwayLine ?
                        <PopupWindow visible={this.state.showPathwayLine} mOpacity={1}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <DropDownMenu callback={this.showPathLineOff} mText = {['到店商品', '物流商品']} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :null
                }
            </View>
        );
    }

    render() {
        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default ProductActivityNew;
