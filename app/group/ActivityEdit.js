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
import SelectMineReceiveAddressView from "./SelectMineReceiveAddressView";
import IndustryConstant from "../industry/IndustryConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//编辑活动（自卖，仓储）
class ActivityEdit extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }

        //活动类型 discount 分享打折 reward 分享佣金 inreward 名片商城 original 原价 universalRebate 全民赚佣
        this.activityType = 'original';
        if (this.data)
        {
            this.activityType = this.data.typeCode;
        }

        var nowTime = new Date().getTime();
        var endTime = new Date(nowTime + 10*365*24*60*60*1000);

        var pictureList =  [];
        var videos = [];
        var detailPictureList = [];
        var skus = [];
        var switchDiscounts = 0;
        var discountPrice = '';
        //全民赚佣-佣金金额
        var bonus = '';
        this.bIsSelf_Sell = false;  //代理商是否是自己（自卖）
        //物流模板code
        this.logistictempCode = null;
        //收货地址数据
        var addressData = null;
        //分类数据 null不修改分类
        var categoryList = null;
        if (this.data) {
            addressData = {};
            if (this.data.provinceName && this.data.provinceCode) {
                addressData.provinceName = this.data.provinceName;
                addressData.provinceCode = this.data.provinceCode;
            }
            if (this.data.cityName && this.data.cityCode) {
                addressData.cityName = this.data.cityName;
                addressData.cityCode = this.data.cityCode;
            }
            if (this.data.areaName && this.data.areaCode) {
                addressData.areaName = this.data.areaName;
                addressData.areaCode = this.data.areaCode;
            }
            if (this.data.street) {
                addressData.street = this.data.street;
            }
            if (this.data.phone) {
                addressData.phone = this.data.phone;
            }
            if (this.data.linkman) {
                addressData.linkman = this.data.linkman;
            }

            if (this.data.product && this.data.product.storeCode && this.data.merchant && this.data.merchant.code) {
                if (this.data.merchant.code == this.data.product.storeCode) {
                    this.bIsSelf_Sell = true;
                }
            }
            if(this.data && this.data.fileJson){
                var file = JSON.parse(this.data.fileJson)
                pictureList = file.illustration;
            }
            var video = null;
            if (pictureList.length > 0 && util.isVideo(pictureList[pictureList.length - 1])) {
                video = pictureList[pictureList.length - 1];
                pictureList.splice(pictureList.length - 1, 1);
                videos.push(video);
            }

            //长图
            if(this.data && this.data.fileJson){
                var file = JSON.parse(this.data.fileJson)
                detailPictureList = file.longPicture;
            }

            skus = this.data.onshelf && this.data.onshelf.onshelfSkus ? JSON.parse(JSON.stringify(this.data.onshelf.onshelfSkus)) : [];
            for (var i = 0; i < skus.length; i++) {
                skus[i].price = util.fen2yuan(skus[i].price, true);
            }

            if (this.data.product) {
                for (var i = 0; i < this.data.product.skus.length; i++) {
                    if (skus[i]) {
                        skus[i].channelPrice = util.fen2yuan(this.data.product.skus[i].price, true);
                        skus[i].stock = this.data.product.skus[i].stock;
                        skus[i].damagePrice = util.fen2yuan(this.data.product.skus[i].damagePrice, true);
                    }
                }
                this.logistictempCode = this.data.product.orderLogisticsTemple ? this.data.product.orderLogisticsTemple.code : null;
            }

            if (skus.length > 0) {
                if (this.activityType == 'universalRebate' && this.data.rebateEventProducts) {
                    //折后金额
                    if (this.data.rebateEventProducts[0].discountPrice) {
                        switchDiscounts = 1;
                        discountPrice = util.fen2yuan(this.data.rebateEventProducts[0].discountPrice, true);
                    }
                    for (var i = 0; i < this.data.rebateEventProducts.length; i++) {
                        if (skus[i]) {
                            skus[i].bonus = util.fen2yuan(this.data.rebateEventProducts[i].bonus, true);
                        }
                    }
                }else if (this.activityType == 'inreward' && this.data.inRewardEventProduct) {
                    //折后金额
                    if (this.data.inRewardEventProduct[0].discountPrice) {
                        switchDiscounts = 1;
                        discountPrice = util.fen2yuan(this.data.inRewardEventProduct[0].discountPrice, true);
                    }
                }else if (this.activityType == 'original' && this.data.originalEventProducts) {
                    //折后金额
                    if (this.data.originalEventProducts[0].discountPrice) {
                        switchDiscounts = 1;
                        discountPrice = util.fen2yuan(this.data.originalEventProducts[0].discountPrice, true);
                    }
                }
            }
            for (var i = 0; i < skus.length; i++) {
                if (this.activityType == 'inreward') {
                    skus[i].bonus = util.fen2yuan(this.data.inRewardEventProduct[0].bonus, true);
                    skus[i].managerBonus = util.fen2yuan(this.data.inRewardEventProduct[0].managerBonus, true);
                }
            }
            //商品分类
            if (this.data.categoryCodes) {
                for (var i = 0; i < this.data.categoryCodes.length; i++) {
                    if (this.data.categoryCodes[i] && this.data.categoryCodes[i].typeCode && this.data.categoryCodes[i].name) {
                        if (categoryList === null) {
                            categoryList = [];
                        }
                        var item = {};
                        item.name = this.data.categoryCodes[i].name;
                        item.code = this.data.categoryCodes[i].typeCode;
                        categoryList.push(item);
                    }
                }
            }
        }

        var location = {addr:'',lng:0,lat:0};
        if (this.data && this.data.product) {
            if (this.data.product.typeCode == 'service') {
                location = {addr:this.data.product.store.addr, lng:this.data.product.store.lng, lat:this.data.product.store.lat};
            }else if (this.data.product.typeCode == 'logistics') {
                if (this.data.address) {
                    location = {id:-2, name:'', addr:this.data.address ? this.data.address : '', lng:this.data.lng, lat:this.data.lat};
                }else {
                    var merchantData = this.data.merchant;
                    location = {id:merchantData.merchantCityId, name:'', addr:merchantData.addr, lng:merchantData.lng, lat:merchantData.lat};
                }
            }
        }

        this.state = {
            title:this.data && this.data.title ? this.data.title : '',
            description:this.data && this.data.description ? this.data.description : '',
            tagName:this.data && this.data.tagName ? this.data.tagName : '',
            tagCode:this.data && this.data.tagCode ? this.data.tagCode : '',
            pictureList:pictureList,
            videoList:videos,
            detailPictureList:detailPictureList,
            skuArr:skus,          //sku
            showAllSpec:false,
            price:'',
            discountPrice:discountPrice,        //折扣金额
            stock:'',
            videoPath:'',
            switchDiscounts:switchDiscounts,
            warnShowIndex:'',
            endTime:endTime,
            pathway:this.data && this.data.addressType == 'merchant' ? 0 : 1,//线上线下途径
            showPathwayLine:false,
            productSpecList:[],
            location:location,
            // switchSalesReturn:this.data && this.data.product && this.data.product.returnAble !== undefined ? this.data.product.returnAble : 1,
            phone:this.data && this.data.phone ? this.data.phone : '',       //活动途径选择到店时填的物流电话
            linkman:this.data && this.data.linkman ? this.data.linkman : '',     //活动途径选择到店时填的收货人姓名
            freeShippAreaList:[],   //物流模板中的包邮区域列表（省）
            addressData:addressData,
            categoryList:categoryList,      //活动分类列表
        };

        //当前页面保留的sku数据
        this.specificationData = null;

        this.showImageAdd = true;
        if (this.data && this.data.product && this.data.product.sourceType == 'agent') {
            if (this.data.product.store && api.d.user && this.data.product.storeCode != api.d.user.merchantCode) {
                this.showImageAdd = false;
            }
        }
    }

    componentDidMount() {
        this.listenerLocationSelect = DeviceEventEmitter.addListener('locationSelect',this.locationSelectEvent);
        this.info();
    }

    componentWillUnmount() {
        this.listenerLocationSelect.remove();
    }

    //是否可以包邮（根据物流模板）
    canFreeShippFromLogistictemp = (provinceCode) => {
        if (!this.logistictempCode) {
            return true;
        }

        for (var i = 0; i < this.state.freeShippAreaList.length; i++) {
            if (provinceCode == this.state.freeShippAreaList[i].provinceCode) {
                return true;
            }
        }
        return false;
    }

    info = () => {
        if (this.data) {
            api.productSpecList(this.data.product.code, this.productSpecListSuccess, this.productSpecListError);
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

    btnSelectTag = () => {
        //复用新增活动的分类选择页面
        this.openView('MerchantActivityNewTagSelect',{select:this.selectTag, tagCode:this.state.tagCode});
    }

    selectTag = (data) => {
        if (data) {
            this.setState({tagCode:data.code, tagName:data.name});
        }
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

    //编辑规格
    selectSkus = () => {
        if (!this.checkDiscountPrice()) {
            return;
        }
        var data = {onPress:this.saveSpecification, skuArr:this.state.skuArr, productData:this.data.product, productSpecList:this.state.productSpecList, activityType:this.activityType};
        if (this.state.switchDiscounts) {
            data.discountPrice = this.state.discountPrice;
        }
        this.openView('ActivityEditSpecification', data)
    }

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

    //单位元
    checkSku = (data) => {
        if (!this.checkDiscountPrice()) {
            return false;
        }

        if (this.activityType == 'original' || this.activityType == 'universalRebate' || this.activityType == 'inreward') {
            //新增自卖活动-四种玩法
            //计算收益
            var earningsFen = this.getEarnings(data).earningsFen;        //三种活动玩法的收益
            if (earningsFen <= 0) {
                Toast.show('收益必须大于0', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return false;
            }
        }

        return true;
    }

    btnNewActivity = () => {
        if (!this.data || (this.data && !this.data.product)) {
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

        // 定金玩法活动时间不能修改
        if (this.data.product.typeCode !== 'deposit') {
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
        }

        if (!this.checkDiscountPrice()) {
            return;
        }

        var fileUrls = {illustration:pictureList, longPicture:this.state.detailPictureList};

        var autoAgentParams = 0;
        var nowTime = new Date().getTime();
        var startTime = util.format(this.data.startTime, "YYYY-MM-DD HH:mm") + ":00";
        var endTime = util.format(new Date(this.state.endTime), "YYYY-MM-DD HH:mm") + ":00";
        //定金玩法不能修改活动时间
        if (this.data.product.typeCode == 'deposit') {
            endTime = util.format(new Date(this.data.product.endTime), "YYYY-MM-DD HH:mm") + ":00";
        }

        var addressType = null;
        if (this.data.product.typeCode == 'service') {
            addressType = 'merchant';
        }else if (this.data.product.typeCode == 'logistics') {
            if (this.state.pathway == 0) {
                addressType = 'merchant';
            }else if (this.state.pathway == 1) {
                addressType = 'user';
            }
        }else if (this.data.product.typeCode == 'virtual' || this.data.product.typeCode == 'deposit') {
            addressType = 'none';
        }

        var skuArr = [];
        for (var i = 0; i < this.state.skuArr.length; i++) {
            var item = {
                price:this.state.skuArr[i].price,
                stock:this.state.skuArr[i].stock,
                properties:this.state.skuArr[i].properties,
                url:this.state.skuArr[i].url,
            }
            if (this.activityType == 'inreward') {
                item.bonus = this.state.skuArr[i].bonus;
                item.managerBonus = this.state.skuArr[i].managerBonus;
            }
            //全民赚佣
            if (this.activityType == 'universalRebate') {
                item.bonus = this.state.skuArr[i].bonus;
            }

            var checkData = JSON.parse(JSON.stringify(item));
            checkData.channelPrice = this.state.skuArr[i].channelPrice;
            if (!this.checkSku(checkData)) {
                return;
            }

            if (this.state.switchDiscounts) {
                item.discountPrice = this.state.discountPrice;
            }
            skuArr.push(item);
        }

        var addressStr = this.state.location.addr;
        var linkman = '';
        var addressPhone = '';

        //收货地址参数数据
        var receiveAddressSubmitData = null;

        if (this.data.product.typeCode == 'logistics') {
            //自卖到店商品（有bug） 代理到店
            if ((this.bIsSelf_Sell && this.state.pathway == 0) || (this.data.product.typeCode == 'logistics' && this.state.pathway == 0)) {
                var bFreeShipp = true;
                if (this.receiveAddressRdf) {
                    var addressData = this.receiveAddressRdf.backAddress();
                    if (addressData) {
                        addressStr = addressData.provinceName + addressData.cityName + addressData.areaName + addressData.street;
                        linkman = addressData.linkman;
                        addressPhone = addressData.phone;
                        receiveAddressSubmitData = {
                            provinceName:addressData.provinceName,
                            provinceCode:addressData.provinceCode,
                            cityName:addressData.cityName,
                            cityCode:addressData.cityCode,
                            areaName:addressData.areaName,
                            areaCode:addressData.areaCode,
                            street:addressData.street,
                            phone:addressData.phone,
                            linkman:addressData.linkman,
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

        var paramsSkusPrice = [];
        var paramsInfo = {
            eventCode:this.data.code, title:this.state.title, description:this.state.description, typeCode:this.activityType, storeCode:api.d.user.merchantCode,
            tagName:this.state.tagName, tagCode:this.state.tagCode, fileJson:JSON.stringify(fileUrls), startTime:startTime, endTime:endTime, eventFileJson:JSON.stringify(fileUrls), productFileJson:JSON.stringify(fileUrls),
            addressType:addressType,
        };

        if (util.getTypeCodeType(this.data.product.typeCode) == 'EntityProduct') {
            paramsInfo.address = addressStr;
            paramsInfo.lng = this.state.location.lng;
            paramsInfo.lat = this.state.location.lat;
            paramsInfo.provinceName = this.data && this.data.provinceName ? this.data.provinceName : null;
            paramsInfo.provinceCode = this.data && this.data.provinceCode ? this.data.provinceCode : null;
            paramsInfo.cityName = this.data && this.data.cityName ? this.data.cityName : null;
            paramsInfo.cityCode = this.data && this.data.cityCode ? this.data.cityCode : null;
            paramsInfo.areaName = this.data && this.data.areaName ? this.data.areaName : null;
            paramsInfo.areaCode = this.data && this.data.areaCode ? this.data.areaCode : null;
            paramsInfo.street = this.data && this.data.street ? this.data.street : null;
            paramsInfo.phone = this.data && this.data.phone ? this.data.phone : null;
            paramsInfo.linkman = this.data && this.data.linkman ? this.data.linkman : null;
        }

        //收货地址参数
        if (util.getTypeCodeType(this.data.product.typeCode) == 'EntityProduct' && receiveAddressSubmitData !== null) {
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

            paramsInfo.provinceName = receiveAddressSubmitData.provinceName;
            paramsInfo.provinceCode = receiveAddressSubmitData.provinceCode;
            paramsInfo.cityName = receiveAddressSubmitData.cityName;
            paramsInfo.cityCode = receiveAddressSubmitData.cityCode;
            paramsInfo.areaName = receiveAddressSubmitData.areaName;
            paramsInfo.areaCode = receiveAddressSubmitData.areaCode;
            paramsInfo.street = receiveAddressSubmitData.street;
            paramsInfo.phone = receiveAddressSubmitData.phone;
            paramsInfo.linkman = receiveAddressSubmitData.linkman;
        }

        //分类参数
        if (this.state.categoryList && this.state.categoryList.length > 0) {
            var categoryCodes = [];
            for (var i = 0; i < this.state.categoryList.length; i++) {
                categoryCodes.push(this.state.categoryList[i].code);
            }
            paramsInfo.categoryCodes = JSON.stringify(categoryCodes);
        }

        for (var i = 0; i < skuArr.length; i++) {
            var item = {price:util.yuan2fen(skuArr[i].price), url:skuArr[i].url, properties:skuArr[i].properties};
            //优惠金额
            if (this.state.switchDiscounts) {
                item.discountPrice = util.yuan2fen(skuArr[i].discountPrice);
            }

            if (this.activityType == 'universalRebate') {
                item.bonus = util.yuan2fen(skuArr[i].bonus);

            }else if (this.activityType == 'original') {
            }else if (this.activityType == 'inreward') {
                item.bonus = util.yuan2fen(skuArr[i].bonus);
                item.managerBonus = util.yuan2fen(skuArr[i].managerBonus);
            }
            paramsSkusPrice.push(item);
        }
        var paramsPrice = {eventCode:this.data.code, skus:JSON.stringify(paramsSkusPrice)};

        if (this.activityType == 'inreward') {
            this.saveCount = 2;
            this.setState({status:'loading'});
            api.internalRewardUpdateInfo(paramsInfo, this.activityUpdateSuccess, this.activityUpdateError);
            api.internalRewardUpdatePrice(paramsPrice, this.activityUpdateSuccess, this.activityUpdateError);
        }else if (this.activityType == 'original') {
            this.saveCount = 2;
            api.originalEventUpdateInfo(paramsInfo, this.activityUpdateSuccess, this.activityUpdateError);
            api.originalEventUpdatePrice(paramsPrice, this.activityUpdateSuccess, this.activityUpdateError);
            this.setState({status:'loading'});
        }else if (this.activityType == 'universalRebate') {
            this.saveCount = 2;
            api.rebateEventUpdateInfo(paramsInfo, this.activityUpdateSuccess, this.activityUpdateError);
            api.rebateEventUpdatePrice(paramsPrice, this.activityUpdateSuccess, this.activityUpdateError);
            this.setState({status:'loading'});
        }
    }

    activityUpdateSuccess = (status, resultCode, message, data) => {
        this.saveCount--;
        if (this.saveCount == 0) {
            DeviceEventEmitter.emit('ActivityEditSuccess');
            this.setState({status:'content'});
            Toast.show('编辑成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            this.exitView();
        }
    };

    activityUpdateError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('编辑商品失败 '+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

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

    addressViewCallBack = (data) => {
        this.setState({addressData:data});
    }

    //计算收益（传入单位元）
    getEarnings = (data) => {
        var earningsFen = 0;        //三种活动玩法的收益
        var priceFen = data.price ? util.yuan2fen(data.price) : 0;
        priceFen = parseInt(priceFen);
        var channelPriceFen = data.channelPrice ? util.yuan2fen(data.channelPrice) : 0;
        channelPriceFen = parseInt(channelPriceFen);

        earningsFen = priceFen - channelPriceFen;
        if (this.activityType == 'universalRebate') {
            var bonusFen = data.bonus ? util.yuan2fen(data.bonus) : 0;
            bonusFen = parseInt(bonusFen);
            earningsFen -= bonusFen;
        }

        if (this.activityType == 'inreward') {
            //名片商城
            var managerBonusFen = data.managerBonus ? util.yuan2fen(data.managerBonus) : 0;
            managerBonusFen = parseInt(managerBonusFen);
            earningsFen -= managerBonusFen;

            var bonusFen = data.bonus ? util.yuan2fen(data.bonus) : 0;
            bonusFen = parseInt(bonusFen);
            earningsFen -= bonusFen;
        }

        //收益扣除优惠金额
        if (this.state.switchDiscounts) {
            var discountPriceFen = parseFloat(this.state.discountPrice);
            discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);
            discountPriceFen = parseInt(discountPriceFen);

            earningsFen -= discountPriceFen;
        }

        return {earningsFen:earningsFen};
    }

    getSpecificationItemView = (data, index) => {
        var priceTypeText = "原价";

        if (this.activityType == 'inreward') {
            priceTypeText = "零售价";
        }
        //计算收益
        var earningsFen = this.getEarnings(data).earningsFen;        //三种活动玩法的收益

        return (
            <View style={{paddingLeft:Display.w1(15), marginTop:index > 0 ? Display.w1(10) : 0}} key={index}>
                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{data.name}</TextView>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(5), flexWrap:'wrap'}]}>
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{priceTypeText + '：¥' + data.price}</TextView>
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'出厂价：'+ data.channelPrice}</TextView>
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'库存：'+data.stock}</TextView>
                    {
                        this.activityType == 'inreward' && data.managerBonus ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'事业合伙提成：' + data.managerBonus}</TextView>
                            :null
                    }
                    {
                        this.activityType == 'inreward' && data.bonus ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'共享合伙提成：' + data.bonus}</TextView>
                            :null
                    }
                    {
                        this.activityType == 'universalRebate' && data.bonus ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'佣金金额：' + data.bonus}</TextView>
                            :null
                    }
                </View>
                <View style={[styles.line, styles.middle, {width:'100%'}]}>
                    <TextView style={{color:'#a0a0a0', fontSize:12, marginRight:Display.w1(30)}}>{'收益：¥' + util.fen2yuan(earningsFen, true)}</TextView>
                    {
                        this.data && this.data.product && this.data.product.typeCode == 'deposit' ?
                            <TextView style={{color:'#a0a0a0', fontSize:12}}>{'违约金：¥' + data.damagePrice}</TextView>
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
            <View style={{paddingBottom:Display.w1(15)}}>
                <View>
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
        if (this.data && this.data.product) {
            if (util.getTypeCodeType(this.data.product.typeCode) == 'VirtualProduct') {
                pathwayStr = util.getProductTypeCodeName(this.data.product.typeCode);
            }else if (util.getTypeCodeType(this.data.product.typeCode) == 'EntityProduct') {
                if (this.state.pathway == 0) {
                    pathwayStr = '到店商品';
                }else if(this.state.pathway == 1) {
                    pathwayStr = '物流商品';
                }
            }
        }

        //到店 并且 不是到渠道商到店
        var bFreeShipp = true;
        if (this.data && this.data.product && util.getTypeCodeType(this.data.product.typeCode) == 'EntityProduct') {
            if (this.logistictempCode && this.state.pathway == 0 && !(this.data.product.typeCode == 'service' && !this.bIsSelf_Sell)) {
                if (this.receiveAddressRdf) {
                    var addressData = this.receiveAddressRdf.backAddress();
                    if (addressData && addressData.provinceCode) {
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
        }else {
            categoryListView = <View style={[styles.editLine]}>
                <View key={'index'+i} style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingHorizontal:Display.w1(10), borderRadius:14, backgroundColor:'#f6f7f8'}]}>
                    <TextView style={{fontSize:12, color: "#202020"}}>{'未分类'}</TextView>
                </View>
            </View>
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'商品编辑'} rightView={rightView}/>
                <ScrollView keyboardShouldPersistTaps={'handled'}>
                    {
                        this.data && this.data.product && util.getTypeCodeType(this.data.product.typeCode) == 'VirtualProduct' ?
                            <View>
                                <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>商品属性</TextView>
                                    <View style={styles.flex}/>
                                    <TextView style={{fontSize:14, color:'#323232', marginRight:Display.w1(10)}}>{pathwayStr}</TextView>
                                </View>
                                <Divider background={'#eeeeee'}/>
                            </View>
                            :null
                    }
                    <TouchableOpacity onPress={press.onPress(this.btnSelectTag)} style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>行业分类</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:'#323232'}}>{this.state.tagName}</TextView>
                        <View style={{width:Display.w1(6)}}></View>
                        <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)}/>
                    </TouchableOpacity>
                    <Divider background={'#eeeeee'}/>
                    <TouchableOpacity onPress={press.onPress(this.btnSelectCategory)} style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>商品分类</TextView>
                        <View style={styles.flex}/>
                        {categoryListView}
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
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>活动详情长图最多上传18张</TextView>
                    </View>
                    <View style={[{marginLeft:Display.w1(15), marginTop:Display.w1(10),marginBottom:Display.w1(15)}]}>
                        <ActivityNewMedia
                            data={this.state.detailPictureList}
                            size={18}
                            imageText={"详情长图"}
                            onSave={(arr) =>{
                                this.setState({detailPictureList:arr})}
                            }
                            showImageAdd={this.showImageAdd}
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
                        <TextView style={{fontSize:12, color:'#ff130b', marginRight:Display.w1(10)}}>编辑规格</TextView>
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
                    </View>
                    {
                        this.state.switchDiscounts == 1 ?
                            <View>
                                <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                                <View style={[styles.center, {marginTop:Display.w1(10), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>优惠金额</TextView>
                                    <View style={[styles.line, styles.middle, {marginTop: Display.w1(10), marginBottom: Display.w1(10)}]}>
                                        <TextView style={{fontSize:14, color:'#a0a0a0'}}>用户分享商品后购买获得的优惠</TextView>
                                        <View style={styles.flex}/>
                                        <TextView style={{fontSize:14, color:'#323232'}}>¥</TextView>
                                        <TextInput placeholder="优惠金额" placeholderTextColor={"#a0a0a0"}
                                                   keyboardType="numeric"
                                                   value={this.state.discountPrice}
                                                   onChangeText={ (text) => { this.setState({discountPrice:text}); } }
                                                   style={[{flex:1, textAlign:'center', fontSize: 14, color:'#323232'}]}
                                        />
                                    </View>
                                </View>
                            </View>
                            :null
                    }
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    {
                        // todo : 自卖商品给修改
                        this.data && this.data.product && this.data.product.typeCode == 'deposit' ?
                            <View style={{paddingTop:Display.w1(5), paddingBottom:Display.w1(5), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}}>
                                <View style={[styles.line, styles.middle]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>截止时间</TextView>
                                    <View style={styles.flex}/>
                                    <TextView style={{fontSize:14, color:'#323232', marginTop:5}}>{util.format(this.data.product.endTime, "YYYY-MM-DD HH:mm")}</TextView>
                                </View>
                                {/*<TextView style={{fontSize:14, color:'#f60b15'}}>定金商品请在仓储管理或货源管理里面修改截止时间</TextView>*/}
                                <TextView style={{fontSize:14, color:'#f60b15'}}>定金商品不可修改截止时间</TextView>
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
                        this.data && this.data.product && util.getTypeCodeType(this.data.product.typeCode) == 'EntityProduct' ?
                            <View>
                                <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                                {
                                    this.data.product.typeCode == 'service' ?
                                        <View>
                                            {/*到渠道商到店*/}
                                            <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                                <TextView style={{fontSize:16, color:'#323232'}}>商品途径</TextView>
                                                <View style={styles.flex}/>
                                                <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(10)}}>{'到店商品'}</TextView>
                                            </View>
                                            <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                                            <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                                <TextView style={{fontSize:16, color:'#323232'}}>商品地址</TextView>
                                                <View style={styles.flex}/>
                                                <TextView style={{fontSize:14, color:'#323232', width:Display.w1(230), marginRight:Display.w1(15)}}  ellipsizeMode={"tail"} numberOfLines={2}>{this.state.location.addr}</TextView>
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
                                                        <View>
                                                            <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                                                            <View style={[styles.line, styles.middle, {marginLeft:Display.w1(15), marginTop:Display.w1(10)}]}>
                                                                <TextView style={{fontSize:16, color:'#323232'}}>提货地址</TextView>
                                                                {
                                                                    !bFreeShipp ?
                                                                        <TextView style={{fontSize:12, color:'#FF130B', marginLeft:Display.w1(10)}}>当前提货地址不包邮或无法配送，无法发布到店商品</TextView>
                                                                        :null
                                                                }
                                                            </View>
                                                            <SelectMineReceiveAddressView address={this.state.addressData} addressCallBack={this.addressViewCallBack} ref={(ref)=>{this.receiveAddressRdf = ref;}}/>
                                                        </View>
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
                                          onPress={press.onPress(this.btnNewActivity)}
                        >
                            <TextView style={{fontSize:18, color:'#ffffff', fontWeight:'600'}}>保存</TextView>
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
    render () {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
export default ActivityEdit;
