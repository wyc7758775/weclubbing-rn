'use strict';
import React, { Component } from 'react';
import {
    View,
    TouchableOpacity,
    DeviceEventEmitter,
    Image,
} from 'react-native';
import Toast from "react-native-root-toast";
import styles from "../../core/styles";
import NavView from '../../core/NavView';
import press from "../../core/press";
import api from "../../core/api"
import util from "../../core/util"
import ScrollView from "../../component/scrollview";
import constant from "../../core/constant";
import Display from "../../core/Display";
import UserView from "../../core/UserView";

import TextView from "../../component/TextView";
import Divider from "../../component/Divider";
import TitleBar from "../../component/TitleBar";
import ArrowRight from "../../component/ArrowRight";
import ArrowUp from "../../component/ArrowUp"
import ArrowDown from "../../component/ArrowDown"
import AutoExpandingInput from "../../component/AutoExpandingInput";
import TextInput from "../../component/textinput";
import MySwtich from "../../component/MySwtich";
import MultiView from "../../component/multiview";

import SpecInputFrame from "../../group/SpecInputFrame";
import ActivityNewMedia from "../../group/ActivityNewMedia";
import PopupWindow from "../../component/PopupWindow";
import DropDownMenu from "../../component/DropDownMenu";
//import AnalyticsUtil from "../../AnalyticsUtil";
import IndustryConstant from "../../industry/IndustryConstant";
import pageStyles from "../../pages/goodsManage/styles/activityAndProductNewStyles";
import ChangeAffidavitTimerComponent from '../../pages/goodsManage/components/changeAffidavitTImer'
import { NoOrOff } from '../../pages/goodsManage/components/NoOrOff'

import LockPriceModel from './renders/LockPriceModel'
import { getProductType } from "../../pages/goodsManage/assets/util";
import { ableFinitshTime } from "../../pages/goodsManage/selfSell/core";

import { SwitchLockSubCommission } from './SwitchLockSubCommission'
import TextTip from '../../pages/goodsManage/components/textTip';

// 发布货源（新增仓储-自卖）(新增货源-代理)
class ProductSourceNew extends NavView {

    constructor(props) {
        super(props);

        // 企业类型code
        var merchantData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantData) {
            merchantData = this.props.navigation.state.params.merchantData;
        }
        this.permissionCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.permissionCode) {
            this.permissionCode = this.props.navigation.state.params.permissionCode;
        }
        // agent:代理  , self_sell:'自卖
        this.sourceTypes = 'self_sell';
        if (this.props.navigation.state.params && this.props.navigation.state.params.sourceTypes) {
            this.sourceTypes = this.props.navigation.state.params.sourceTypes;
        }
        this.isMainStore =api.d.user &&  api.d.user.merchantType === 'mainStore'

        this.state = {
            switchSecretlySource: 0, // 0 非私密 1 私密
            name: '',
            description: '',
            merchantData: merchantData,
            tagName: merchantData ? merchantData.tagName : '',
            tagCode: merchantData ? merchantData.tagCode : '',
            pictureList: [],
            videoList: [],
            detailPictureList: [],
            customerSkus: [], // sku
            showAllSpec: true,
            price: '',
            videoPath: '',
            suggestedPrice: '',
            stock: '',
            weight: '', // 计费方式:重量/件数
            switchAutoAgent: 1,
            pathway: 1, // 线上线下途径
            switchSalesReturn: 1, // 退货
            switchLockSubCommission: 0, // 是否锁定分佣金
            showPathwayLine: false,
            logisticstempleData: null, // 物流模板
            location: merchantData ? {
                id: merchantData.merchantCityId,
                name: '请选择地点！',
                addr: merchantData.addr,
                lng: merchantData.lng,
                lat: merchantData.lat
            } : { id: -2, name: '请选择地点！', addr: '', lng: 0, lat: 0 },
            categoryList: [{ code: 0, name: '未分类' }], // 活动分类列表
            isLockSku: 0, // 是否锁定零售价
            isShowLockTip: false,
            autoFinishTime: '',
        }

        // 当前页面保留的sku数据
        this.specificationData = null
        this.sourceTypeString = '货源'
        this.weightString = ''
        this.weightUnitString = ''
        this.causePartnerBonus = 0
        this.sharePartnerBonus = 0
    }

    componentDidMount() {
        if (api.d.user && !this.state.merchantData) {
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
        this.listenerLocationSelect = DeviceEventEmitter.addListener('locationSelect', this.locationSelectEvent);
    }

    componentWillUnmount() {
        this.listenerLocationSelect.remove();
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            var location = { id: data.merchantCityId, name: '请选择地点！', addr: data.addr, lng: data.lng, lat: data.lat };
            this.setState({ merchantData: data, tagName: data.tagName, tagCode: data.tagCode, location: location });
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    locationSelectEvent = (e) => {
        this.setState({ location: e });
    };


    selectLogisticstemple = (data) => {
        if (data) {
            if (data && data.chargeType == 1) {
                this.weightString = '重量';
                this.weightUnitString = '份/kg';
            } else if (data && data.chargeType == 2) {
                this.weightString = '件数';
                this.weightUnitString = '件';
            }

            if (this.state.logisticstempleData && this.state.logisticstempleData.code !== data.code) {
                if (data.chargeType == 2) {
                    for (var i = 0; i < this.state.customerSkus.length; i++) {
                        this.state.customerSkus[i].weight = '1';
                    }
                    this.setState({ weight: '1' });
                } else if (data.chargeType == 1) {
                    for (var i = 0; i < this.state.customerSkus.length; i++) {
                        this.state.customerSkus[i].weight = null;
                    }
                    this.setState({ weight: '' });
                }
            }
            this.setState({ logisticstempleData: data }, () => {
                if (this.weightSpecRef) {
                    this.weightSpecRef.setFocus();
                }
            });
        } else {
            this.weightString = '';
            this.weightUnitString = '';
            for (var i = 0; i < this.state.customerSkus.length; i++) {
                if (this.state.customerSkus[i].weight) {
                    this.state.customerSkus[i].weight = null;
                }
            }
            this.setState({ logisticstempleData: null, weight: '' });
        }
    }

    //编辑规格
    selectSkus = () => {

        //AnalyticsUtil.eventCount('productMgr_add_sku');

        var speType = 'productSource_self_sell'
        if (this.sourceTypes == 'agent') {
            speType = 'productSource_agent'
        }
        var typeCode = null;
        if (this.state.pathway == 0) {
            typeCode = 'service'
        } else if (this.state.pathway == 1) {
            typeCode = 'logistics'
        }
        this.openView('ProductNewSpecification', {
            onPressSave: this.saveSpecification,
            skuArrData: this.specificationData,
            speType: speType,
            productTypeCode: typeCode,
            logisticstempleData: this.state.logisticstempleData,
            relatePath: '货源',
            isShowInrewardView: !!this.state.switchLockSubCommission
        })
    }

    showPathLineOff = (line) => {
        if (line < 0) {
            this.setState({ showPathwayLine: false });
        } else {
            this.setState({ showPathwayLine: false, pathway: line });
        }
    }

    showPathwayLine = () => {
        this.setState({ showPathwayLine: true });
    }

    changeProductType = (list) => {
        this.setState({ categoryList: list });
    }
    handleSwitchLockSubCommission = (isCheck) => {
        let tempIsCheck = isCheck ? 1 : 0
        // if (isCheck) {
        //     this.setState({
        //         isShowLockTip: true
        //     })
        // }
        this.setState({
            switchLockSubCommission: tempIsCheck
        })
    }
    getInrewardBouns = (content) => {
        this.causePartnerBonus = content
    }
    getManagerBouns = (content) => {
        this.sharePartnerBonus = content
    }

    btnSelectCategory = () => {
        if (api.d.user) {
            var params = {};
            params.storeCode = api.d.user.merchantCode;
            params.countProduct = 0;
            params.excludeEmpty = 0;
            params.statuses = JSON.stringify([1, 2, 4]);
            this.openView('MerchantCardCategorySelectPage', {
                merchantCode: api.d.user.merchantCode,
                onPressAllFunc: this.changeProductType,
                categorySelectsList: this.state.categoryList,
                productTypeParams: params,
                bSelects: true
            })
        }
    }

    /**
     * 数字型字符串
     * @param v
     * @returns {*}
     */
    number = (v) => {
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

    checkWeight = (str) => {
        if (!str) {
            return null;
        }
        if (typeof (str) !== 'string') {
            str = '' + str;
        }

        if (!this.state.logisticstempleData) {
            return '1';
        }
        //按件计费默认1，不输入
        if (this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 2) {
            return '1';
        }
        var cs = str.trim();
        var cv = this.number(str);

        var tipsStr = '重量';
        if (this.state.logisticstempleData.chargeType == 2) {
            cv = cv.replace(".", "");
            tipsStr = '件数';
        }
        if (cs != cv || cs.length == 0) {
            Toast.show("请填写正确的" + tipsStr + "！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return null;
        }
        var yuan = parseFloat(cv);
        if (yuan < 0) {
            Toast.show(tipsStr + "不能负数！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return null;
        } else if (yuan == 0) {
            Toast.show(tipsStr + "不能为0！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return null;
        }
        if (this.state.logisticstempleData.chargeType == 1) {
            var str = cv.split(".");
            if (str && str[1]) {
                var length = cv.split(".")[1].length
                if (length > 3) {
                    Toast.show(tipsStr + "单位不能小于1克！", {
                        duration: Toast.durations.SHORT,
                        position: Toast.positions.BOTTOM
                    });
                    return null;
                }
            }
        }
        if (yuan > 100000) {
            Toast.show(tipsStr + "不能大于10万kg", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return null;
        }
        return yuan;
    };

    checkStock = (str, tipsStr = '库存') => {
        var cs = str.trim();
        var cv = this.number(str);
        cv = cv.replace(".", "");
        if (cs != cv || cs.length == 0) {
            Toast.show("请填写正确的" + tipsStr + "！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return null;
        }
        var yuan = parseFloat(cv);
        if (yuan < 0) {
            Toast.show(tipsStr + "不能负数！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return null;
        }
        // else if(yuan == 0){
        //     Toast.show(tipsStr + "不能为0！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return null;
        // }
        if (yuan > 100000000) {
            Toast.show(tipsStr + "不能大于1亿！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return null;
        }
        return yuan;
    }

    verifyAbleFinitshTime = (data) => {
        let s = ableFinitshTime(data)
        if (!s) {
            return false
        }
        return true
    }

    btnNewProduct = (relateType) => {
        let draft = relateType === '发布新建' ? 0 : 1

        if (!this.state.merchantData) {
            Toast.show('未获取到企业信息', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }

        if (this.state.tagCode.length == 0) {
            Toast.show('未获取到' + this.sourceTypeString + '分类，请选择', {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
            return;
        }
        if (this.state.name.length == 0) {
            Toast.show('请填写' + this.sourceTypeString + '标题', {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
            return;
        }
        if (this.state.name.length > 0 && util.isEmojiCharacter(this.state.name)) {
            Toast.show(this.sourceTypeString + '标题不能包含表情符', {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
            return;
        }
        if (this.state.description.length > 0 && util.isEmojiCharacter(this.state.description)) {
            Toast.show('内容详情不能包含表情符', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }

        var pictureList = [];

        for (var i = 0; i < this.state.pictureList.length; i++) {
            if (this.state.pictureList[i].length > 0) {
                pictureList.push(this.state.pictureList[i]);
            }
        }
        if (pictureList.length == 0) {
            Toast.show('请上传' + this.sourceTypeString + '轮播图', {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
            return;
        }

        if (this.state.videoList.length > 0 && !util.isVideo(this.state.videoList[0])) {
            Toast.show('视频不能为图片', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }
        if (this.state.videoList.length > 0) {
            pictureList.push(this.state.videoList[0]);
        }

        if (this.state.detailPictureList.length == 0) {
            Toast.show('请上传' + this.sourceTypeString + '详情图', {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
            return;
        }

        if (this.state.pathway < 0) {
            Toast.show('请选择配送途径', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }

        const { customerSkus } = this.state

        // 没有自定义sku的item
        if (customerSkus.length == 0) {
            // 检查金额，库存是否填写
            if (this.state.price.length == 0) {
                Toast.show('请填写出厂价', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return;
            }
            if (!util.checkYuan(this.state.price)) {
                return;
            }

            if (this.state.stock.length == 0) {
                Toast.show('请填写库存数量', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return;
            }
            if (this.checkStock(this.state.stock) === null) {
                return;
            }
            const maxPrice = util.getMaxPriceFen();
            if (this.sourceTypes == 'agent') {
                if (this.state.suggestedPrice.length == 0) {
                    Toast.show('请填写建议零售价', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    return;
                }
                if (!util.checkYuan(this.state.suggestedPrice)) {
                    return;
                }
                if (util.yuan2fen(this.state.suggestedPrice) > maxPrice) {
                    Toast.show('零售价不能超过' + util.fen2yuan(maxPrice, true), {
                        duration: Toast.durations.SHORT,
                        position: Toast.positions.BOTTOM
                    });
                    return;
                }

                var priceFen = util.yuan2fen(this.state.price);
                priceFen = parseInt(priceFen);
                var suggestedPriceFen = util.yuan2fen(this.state.suggestedPrice);
                suggestedPriceFen = parseInt(suggestedPriceFen);
                if (priceFen >= suggestedPriceFen) {
                    Toast.show('建议零售价必须大于出厂价', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    return;
                }
            }
            // 已选物流模板
            if (this.state.pathway == 1 && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 1) {
                // 检查 重量/件数字段 是否填写
                if (this.state.weight.length == 0) {
                    Toast.show('规格未填写 ' + this.weightString + ' ,请重新编辑规格', {
                        duration: Toast.durations.SHORT,
                        position: Toast.positions.BOTTOM
                    });
                    return;
                }

                if (!this.checkWeight(this.state.weight)) {
                    return;
                }
            }
            // 判断金额是否正确
            var priceFen = util.yuan2fen(this.state.price);
            priceFen = parseInt(priceFen);
            if (priceFen > maxPrice) {
                Toast.show('出厂价不能超过' + util.fen2yuan(maxPrice, true), {
                    duration: Toast.durations.SHORT,
                    position: Toast.positions.BOTTOM
                });
                return;
            }
        }
        var fileUrls = { illustration: pictureList, longPicture: this.state.detailPictureList };

        var price = parseFloat(this.state.price);
        price = isNaN(price) ? 0 : util.yuan2fen(price);

        let stock = parseInt(this.state.stock);
        stock = isNaN(stock) ? 99999 : stock;

        let skuArr = [];
        // 如果自定义的sku有值，就走这里就好了
        for (var i = 0; i < customerSkus.length; i++) {
            let item = {
                price: util.yuan2fen(customerSkus[i].price),
                stock: customerSkus[i].stock,
                productSpecs: customerSkus[i].productSpecs,
                url: customerSkus[i].url,
            }
            if (this.isMainStore && this.state.switchLockSubCommission) { // todo:这里不用判断是否勾选了锁定分佣佣金了么？
                item.causePartnerBonus = util.yuan2fen(customerSkus[i].managerBonus) || 0
                item.sharePartnerBonus = util.yuan2fen(customerSkus[i].bonus) || 0
            }
            if (this.sourceTypes == 'agent') {
                item.suggestedPrice = util.yuan2fen(customerSkus[i].suggestedPrice);
            }
            // 已选物流模板
            if (this.state.pathway == 1 && this.state.logisticstempleData) {
                if (this.state.logisticstempleData.chargeType == 1) {
                    if (customerSkus[i].weight) {
                        if (!this.checkWeight(customerSkus[i].weight)) {
                            this.selectSkus();
                            return;
                        }
                        item.weight = util.kg2g(customerSkus[i].weight);
                    } else {
                        this.selectSkus();
                        Toast.show('规格未填写 ' + this.weightString + ' ,请重新编辑规格', {
                            duration: Toast.durations.SHORT,
                            position: Toast.positions.BOTTOM
                        });
                        return;
                    }
                } else if (this.state.logisticstempleData.chargeType == 2) {
                    item.weight = 1;
                }
            }

            skuArr.push(item);
        }

        if (skuArr.length == 0) {
            skuArr.push(
                { price: price, stock: stock, url: '', productSpecs: [{ specCode: 'default', value: '默认' }] }
            )
            if (this.sourceTypes == 'agent') {
                skuArr[0].suggestedPrice = util.yuan2fen(this.state.suggestedPrice);
            }
            if (this.isMainStore && this.state.switchLockSubCommission) {
                skuArr[0].causePartnerBonus = util.yuan2fen(this.causePartnerBonus) || 0
                skuArr[0].sharePartnerBonus = util.yuan2fen(this.sharePartnerBonus) || 0
            }
            if (this.state.pathway == 1 && this.state.logisticstempleData) {

                if (this.state.logisticstempleData.chargeType == 1) {
                    skuArr[0].weight = util.kg2g(this.state.weight);
                } else if (this.state.logisticstempleData.chargeType == 2) {
                    skuArr[0].weight = 1;
                }
            }
        }

        let nowTime = new Date().getTime()
        let startTime = util.format(new Date(nowTime), "YYYY-MM-DD HH:mm") + ":00"
        let endTime = util.format(new Date(nowTime + 10 * 365 * 24 * 60 * 60 * 1000), "YYYY-MM-DD HH:mm") + ":00"

        const { productTypeCode } = getProductType(this.state.pathway)
        let params = {
            fileJson: JSON.stringify(fileUrls),
            name: this.state.name,
            description: this.state.description,
            tagCode: this.state.tagCode,
            tagName: this.state.tagName,
            stock: stock,
            startTime: startTime,
            endTime: endTime,
            price: price,
            autoDrawback: 1,
            numPerUser: 0,
            skus: JSON.stringify(skuArr),
            // storeCode: this.state.merchantData.code,
            returnAble: this.state.switchSalesReturn,
            typeCode: productTypeCode,
            autoAgent: this.state.switchAutoAgent,
            draft: draft,
            hidden: this.state.switchSecretlySource,
            isLockSku: this.state.isLockSku,
            isLockInrewardBonus: this.state.switchLockSubCommission
        }

        if (this.state.pathway == 0) {
            params.autoFinishTime = Number(this.state.autoFinishTime)
            let s = this.verifyAbleFinitshTime(this.state.autoFinishTime)
            if (!s) return

            // if(!this.state.autoFinishTime || this.state.autoFinishTime == '0') {
            //     Toast.show('请正确填写核销时间!', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
            //     return;
            // }
        }
        if (this.state.logisticstempleData && this.state.pathway == 1) {
            params.logistictempCode = this.state.logisticstempleData.code;
        }
        // 分类参数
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

        this.setState({ status: 'loading' })
        // console.log('创建货源的数据：', params)
        api.NewAgentProduct(params, this.productNewSuccess, this.productNewError)

        //操作埋点
        if (this.sourceTypes == 'self_sell') {
            //AnalyticsUtil.eventCount('productMgr_add_send');
        }
    }

    productNewSuccess = (status, resultCode, message, data) => {
        this.setState({ status: 'content' });
        DeviceEventEmitter.emit('ProductSourceNew');
        if (resultCode === 'no_sp') {
            Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        } else {
            Toast.show('发布' + this.sourceTypeString + '成功', {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            })
        }
        this.exitView()
    }

    productNewError = (status, resultCode, message, data) => {
        this.setState({ status: 'content' });
        Toast.show('发布' + this.sourceTypeString + '失败,' + message, {
            duration: Toast.durations.SHORT,
            position: Toast.positions.BOTTOM
        });
    };

    saveSpecification = (data) => {
        if (!data) return

        this.specificationData = data
        // ! 不知道下面这一串啥玩意儿，可删除否
        // var skuArr = data.skuArr
        // var skuArrTemp = [];
        // for (var i = 0; i < skuArr.length; i++) {
        //     var data = skuArr[i]
        //     skuArrTemp.push(data)
        // }
        this.setState({ customerSkus: data.skuArr })
    }
    // 自定义sku回显在这里的操作
    getSpecificationItemView = (data, index) => {
        console.warn(data)
        var name = '';
        if (data.productSpecs && data.productSpecs.length > 0) {
            for (var j = 0; j < data.productSpecs.length; j++) {
                name += data.productSpecs[j].value;
                if (j != data.productSpecs.length - 1) {
                    name += '-';
                }
            }
        }

        return (
            <View style={{ paddingLeft: Display.w1(15), marginTop: index > 0 ? Display.w1(10) : 0 }} key={index}>
                <TextView style={{ fontSize: 12, color: '#a0a0a0' }}>{name}</TextView>
                <View style={[styles.line, styles.middle, { marginTop: Display.w1(5), flexWrap: 'wrap' }]}>
                    <TextView style={{
                        fontSize: 12,
                        color: '#a0a0a0',
                        marginRight: Display.w1(30)
                    }}>{'出厂价：¥' + data.price}</TextView>
                    <TextView style={{
                        fontSize: 12,
                        color: '#a0a0a0',
                        marginRight: Display.w1(30)
                    }}>{'库存：' + data.stock}</TextView>
                    {
                        this.sourceTypes == 'agent' && data.suggestedPrice ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{'建议零售价：' + data.suggestedPrice}</TextView>
                            : null
                    }
                    {
                        this.state.pathway == 1 && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 2 ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{this.weightString + '：1'}</TextView>
                            : null
                    }
                    {
                        this.state.pathway == 1 && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 1 && data.weight && this.weightString.length > 0 ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{this.weightString + '：' + data.weight}</TextView>
                            : null
                    }
                    {
                        this.isMainStore && !!this.state.switchLockSubCommission ?
                            <React.Fragment>
                                <TextView style={{
                                    fontSize: 12,
                                    color: '#a0a0a0',
                                    marginRight: Display.w1(30)
                                }}>{`事业合伙人：${data.managerBonus}`}</TextView>
                                <TextView style={{
                                    fontSize: 12,
                                    color: '#a0a0a0',
                                    marginRight: Display.w1(30)
                                }}>{`共享合伙人：${data.bonus}`}</TextView>
                            </React.Fragment> : null
                    }
                </View>
            </View>
        );
    }

    getSpecificationInputView = () => {
        const retailPricePlaceHolder = this.state.isLockSku ? '固定零售价' : '建议零售价'
        return (
            <View style={[styles.line, { flexWrap: 'wrap' }]}>
                <View style={{ marginLeft: Display.w1(15), height: Display.w1(55) }}>
                    <SpecInputFrame data={this.state.price} placeholder={'输入出厂价'} width={Display.w1(160)}
                        typeText={'出厂价'} onChangeTextOnPress={(content) => {
                            this.setState({ price: content });
                        }} />
                </View>
                {
                    this.sourceTypes == 'agent' ?
                        <View style={{ marginLeft: Display.w1(15), height: Display.w1(55) }}>
                            <SpecInputFrame
                                data={this.state.suggestedPrice}
                                placeholder={retailPricePlaceHolder}
                                typeText={'零售价'}
                                width={Display.w1(170)}
                                onChangeTextOnPress={(content) => {
                                    this.setState({ suggestedPrice: content });
                                }} />
                        </View>
                        : null
                }
                <View style={{ marginLeft: Display.w1(15), height: Display.w1(55) }}>
                    <SpecInputFrame data={this.state.stock} placeholder={'输入库存'} typeText={'库存'} width={Display.w1(160)}
                        onChangeTextOnPress={(content) => {
                            this.setState({ stock: content });
                        }} />
                </View>
                {/*物流 计费方式*/}
                {
                    this.state.pathway == 1 && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 1 ?
                        <View style={{ marginLeft: Display.w1(15), height: Display.w1(55) }}>
                            <SpecInputFrame ref={(ref) => {
                                this.weightSpecRef = ref
                            }} width={Display.w1(160)} data={this.state.weight} placeholder={this.weightUnitString}
                                typeText={this.weightString} onChangeTextOnPress={(content) => {
                                    this.setState({ weight: content });
                                }} />
                        </View>
                        : null
                }
            </View>
        );
    }

    renderSpecificationView = () => {
        var arr = [];
        var length = this.state.customerSkus.length;
        if (!this.state.showAllSpec && this.state.customerSkus.length > 2) {
            length = 2;
        }

        for (var i = 0; i < length; i++) {
            var item = this.state.customerSkus[i];
            arr.push(this.getSpecificationItemView(item, i));
        }
        return (
            <View>
                {
                    arr.length > 0 ?
                        <View>
                            {arr}
                            {
                                this.state.customerSkus.length > 2 ?
                                    <View style={[styles.centerView, { width: '100%', marginTop: Display.w1(15) }]}>
                                        <TouchableOpacity style={[styles.line, styles.middle]}
                                            onPress={press.onPress(() => {
                                                this.setState({ showAllSpec: !this.state.showAllSpec });
                                            })}>
                                            <TextView style={{
                                                fontSize: 12,
                                                color: '#a0a0a0',
                                                marginRight: Display.w1(10)
                                            }}>{this.state.showAllSpec ? "收起隐藏" : "展开查看"}</TextView>
                                            {
                                                this.state.showAllSpec ?
                                                    <ArrowUp stroke={'#a0a0a0'} width={Display.w1(8)}
                                                        height={Display.w1(6)} />
                                                    :
                                                    <ArrowDown stroke={'#a0a0a0'} width={Display.w1(8)}
                                                        height={Display.w1(6)} />
                                            }
                                        </TouchableOpacity>
                                    </View>
                                    :
                                    null
                            }
                            <View style={{
                                height: Display.w1(10),
                                backgroundColor: "#f4f4f4",
                                marginTop: Display.w1(10)
                            }} />
                        </View>
                        :
                        this.getSpecificationInputView()
                }
            </View>
        );
    }

    renderContentView = () => {
        var rightView = <TouchableOpacity style={[styles.line, styles.middle, { marginRight: Display.w1(15) }]}
            onPress={press.onPress(() => {
                this.openView('HtmlContent', {
                    content: {
                        title: '说明',
                        url: IndustryConstant.link_sourceIntroduce
                    }
                });
            })}>
            <Image style={{ width: Display.w1(20), height: Display.w1(20) }} source={require("../../img/icon/help.png")} />
        </TouchableOpacity>;

        var pathwayStr = '';
        if (this.state.pathway == 0) {
            pathwayStr = '到店商品';
        } else if (this.state.pathway == 1) {
            pathwayStr = '物流商品';
        }

        var categoryListView = null;
        if (this.state.categoryList && this.state.categoryList.length > 0) {
            var arr = [];
            for (var i = 0; i < this.state.categoryList.length; i++) {
                if (i >= 2) {
                    arr.push(
                        <TextView key={'index' + i} style={{ fontSize: 12, color: "#202020" }}>…</TextView>
                    )
                    break;
                }
                arr.push(
                    <View key={'index' + i} style={[styles.centerView, {
                        height: Display.w1(28),
                        maxWidth: Display.w1(150),
                        minWidth: Display.w1(72),
                        marginRight: Display.w1(12),
                        paddingHorizontal: Display.w1(10),
                        borderRadius: 14,
                        backgroundColor: '#f6f7f8'
                    }]}>
                        <TextView style={{ fontSize: 12, color: "#202020" }}>{this.state.categoryList[i].name}</TextView>
                    </View>
                )
            }
            categoryListView = <View style={[styles.editLine]}>
                {arr}
            </View>
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'新增' + this.sourceTypeString} rightView={rightView} />
                <ScrollView keyboardShouldPersistTaps={'handled'}>
                    {/*1. 是否私密货源*/}
                    <View>
                        <View style={[styles.middle, styles.line, {
                            height: Display.w1(45),
                            paddingLeft: Display.w1(15),
                            paddingRight: Display.w1(15)
                        }]}>
                            <TextView style={{ fontSize: 16, color: '#323232' }}>设为私密货源</TextView>
                            <View style={styles.flex} />
                            <MySwtich
                                checkedColor={global_mainColor.mainColor}
                                unCheckColor={'#c7c7c7'}
                                buttonWidth={Display.w1(48)}
                                buttonHeight={Display.w1(14) * 2}
                                borderRadius={Display.w1(14)}
                                borderWidth={0}
                                marginLeft={0}
                                state={this.state.switchSecretlySource}
                                onCheckChangeListener={(isCheck) => {
                                    if (isCheck) {
                                        this.setState({ switchSecretlySource: 1 });
                                    } else {
                                        this.setState({ switchSecretlySource: 0 });
                                    }
                                }}
                            />
                        </View>
                        <View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
                    </View>
                    {/*// 2. 分类选择*/}
                    <TouchableOpacity onPress={press.onPress(this.btnSelectTag)} style={[styles.middle, styles.line, {
                        height: Display.w1(45),
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15)
                    }]}>
                        <TextView style={{ fontSize: 16, color: '#323232' }}>行业分类</TextView>
                        <View style={styles.flex} />
                        <TextView style={{ fontSize: 14, color: '#323232' }}>{this.state.tagName}</TextView>
                        <View style={{ width: Display.w1(6) }}></View>
                        <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)} />
                    </TouchableOpacity>
                    <Divider background={'#eeeeee'} />
                    <TouchableOpacity onPress={press.onPress(this.btnSelectCategory, 'product')}
                        style={[styles.middle, styles.line, {
                            height: Display.w1(45),
                            paddingLeft: Display.w1(15),
                            paddingRight: Display.w1(15)
                        }]}>
                        <TextView style={{ fontSize: 16, color: '#323232' }}>{this.sourceTypeString}分类</TextView>
                        <View style={styles.flex} />
                        {
                            categoryListView ?
                                <View>
                                    {categoryListView}
                                </View>
                                : null
                        }
                        <View style={{ width: Display.w1(6) }}></View>
                        <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)} />
                    </TouchableOpacity>
                    <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                    {/*// 3. 标题/描述*/}
                    <View style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15) }]}>
                        <TextView style={{ fontSize: 17, color: '#323232', fontWeight: '600' }}>货源标题</TextView>
                    </View>
                    <View style={[styles.middle, styles.line, {
                        height: Display.w1(45),
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15)
                    }]}>
                        <TextInput placeholder="例如：韩版复古皮鞋，新潮时尚款" placeholderTextColor={"#a0a0a0"} maxLength={50}
                            value={this.state.name}
                            onChangeText={(text) => {
                                this.setState({ name: text });
                            }}
                            style={[{ flex: 1, fontSize: 14, color: '#323232' }]}
                        />
                        <TextView style={{
                            fontSize: 12,
                            color: '#a0a0a0',
                            marginLeft: Display.w1(15)
                        }}>{this.state.name.length + '/50'}</TextView>
                    </View>
                    <Divider background={'#eeeeee'} />
                    <View
                        style={[styles.middle, styles.line, { marginTop: Display.w1(10), paddingLeft: Display.w1(15) }]}>
                        <TextView style={{ fontSize: 17, color: '#323232', fontWeight: '600' }}>描述</TextView>
                    </View>
                    <View style={{
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15),
                        paddingTop: Display.w1(10),
                        paddingBottom: Display.w1(10)
                    }}>
                        <AutoExpandingInput onChangeText={(content) => {
                            this.setState({ description: content })
                        }}
                            fontSize={14}
                            height={Display.w1(80)}
                            maxLength={600}
                            placeholder="例如：货源详情说明等(选填)"
                            multiline={true}
                            value={this.state.description} />
                        <View style={[styles.flex, styles.bottom]}>
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0'
                            }}>{this.state.description.length + '/600'}</TextView>
                        </View>
                    </View>
                    <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                    <View style={[{
                        marginTop: Display.w1(10),
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15)
                    }]}>
                        <TextView style={{ fontSize: 16, color: '#323232' }}>视频图片</TextView>
                        <TextView style={{
                            fontSize: 12,
                            color: '#a0a0a0',
                            marginTop: Display.w1(6)
                        }}>视频时长需要大于5秒小于1分钟,图片最多6张</TextView>
                    </View>
                    {/*活动配图*/}
                    <View style={[{ marginLeft: Display.w1(15), marginTop: Display.w1(10) }]}>
                        <ActivityNewMedia
                            data={this.state.pictureList}
                            size={6}
                            width={1000}
                            height={1000}
                            videoText={"视频(选填)"}
                            imageText={"轮播图"}
                            onSave={(arr) => {
                                this.setState({ pictureList: arr })
                            }}
                            parentWidth={Display.w1(345)}
                            video={true}
                            dataVideo={this.state.videoList}
                            videoPath={this.state.videoPath}
                            onSaveVideo={(arr, Path) => {
                                this.setState({ videoList: arr, videoPath: Path })
                            }
                            }
                            upload={api.uploadFile} uploads={api.uploadFiles}
                            uploadPath="merchant/event" />
                    </View>
                    <View style={[{
                        marginTop: Display.w1(20),
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15)
                    }]}>
                        <TextView style={{ fontSize: 12, color: '#a0a0a0' }}>活动详情长图最多上传18张</TextView>
                    </View>
                    <View
                        style={[{ marginLeft: Display.w1(15), marginTop: Display.w1(10), marginBottom: Display.w1(15) }]}>
                        <ActivityNewMedia
                            data={this.state.detailPictureList}
                            size={18}
                            imageText={"详情长图"}
                            onSave={(arr) => {
                                this.setState({ detailPictureList: arr })
                            }}
                            parentWidth={Display.w1(345)}
                            video={false}
                            longFigure={true}
                            upload={api.uploadFile} uploads={api.uploadFiles}
                            uploadPath="merchant/event" />
                    </View>
                    <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                    {/*商品规格*/}
                    <TouchableOpacity style={[styles.middle, styles.line, {
                        height: Display.w1(45),
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15)
                    }]}
                        onPress={press.onPress(this.selectSkus)}
                    >
                        <TextView style={{ fontSize: 16, color: '#323232' }}>规格及库存</TextView>
                        <View style={styles.flex} />
                        <TextView
                            style={{ fontSize: 12, color: '#ff130b', marginRight: Display.w1(10) }}>更多规格和库存</TextView>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#ff130b'} />
                    </TouchableOpacity>
                    <View style={[styles.middle, styles.line, {
                        height: Display.w1(45),
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15)
                    }]}>
                        <TextView style={{ fontSize: 16, color: '#323232' }}>锁定零售价</TextView>
                        <View style={styles.flex} />
                        <NoOrOff value={['不锁定', '锁定']} />
                        <MySwtich
                            checkedColor={global_mainColor.mainColor}
                            unCheckColor={'#c7c7c7'}
                            buttonWidth={Display.w1(48)}
                            buttonHeight={Display.w1(14) * 2}
                            borderRadius={Display.w1(14)}
                            borderWidth={0}
                            marginLeft={5}
                            state={this.state.isLockSku}
                            onCheckChangeListener={(isCheck) => {
                                if (isCheck) {
                                    this.setState({ isShowLockTip: true })
                                } else {
                                    this.setState({
                                        isLockSku: 1
                                    })
                                }
                            }}
                        />
                    </View>
                    <TextTip />
                    {
                        this.renderSpecificationView()
                    }
                    <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                    {
                        this.isMainStore ?
                            <SwitchLockSubCommission
                                inreward_bonus={0}
                                manager_bonus={0}
                                isShowBottom={!this.state.customerSkus.length && this.state.switchLockSubCommission}
                                getInrewardBouns={this.getInrewardBouns}
                                getManagerBouns={this.getManagerBouns}
                                value={this.state.switchLockSubCommission}
                                onCheckChangeListener={this.handleSwitchLockSubCommission}
                            /> : null
                    }
                    {
                        this.isMainStore && <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                    }
                    {
                        this.sourceTypes == 'agent' ?
                            <View>
                                <View style={[styles.middle, styles.line, {
                                    height: Display.w1(45),
                                    paddingLeft: Display.w1(15),
                                    paddingRight: Display.w1(15)
                                }]}>
                                    <TextView style={{ fontSize: 16, color: '#323232' }}>允许企业一键代理</TextView>
                                    <View style={styles.flex} />
                                    <NoOrOff data={this.state.switchAutoAgent} value={['不允许', '允许']} />
                                    <MySwtich
                                        checkedColor={global_mainColor.mainColor}
                                        unCheckColor={'#c7c7c7'}
                                        buttonWidth={Display.w1(48)}
                                        buttonHeight={Display.w1(14) * 2}
                                        borderRadius={Display.w1(14)}
                                        borderWidth={0}
                                        marginLeft={5}
                                        state={this.state.switchAutoAgent}
                                        onCheckChangeListener={(isCheck) => {
                                            if (isCheck) {
                                                this.setState({ switchAutoAgent: 1 });
                                            } else {
                                                this.setState({ switchAutoAgent: 0 });
                                            }
                                        }}
                                    />
                                </View>
                                <View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
                            </View>
                            : null
                    }
                    {/*<View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>*/}
                    <TouchableOpacity style={[styles.middle, styles.line, {
                        height: Display.w1(45),
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15)
                    }]}
                        onPress={press.onPress(this.showPathwayLine)}>
                        <TextView style={{ fontSize: 16, color: '#323232' }}>配送途径</TextView>
                        <View style={styles.flex} />
                        <TextView style={{
                            fontSize: 12,
                            color: '#a0a0a0',
                            marginRight: Display.w1(10)
                        }}>{pathwayStr}</TextView>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'} />
                    </TouchableOpacity>
                    {
                        this.state.pathway == 1 ?
                            <React.Fragment>
                                <View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
                                <TouchableOpacity style={[styles.middle, styles.line, {
                                    height: Display.w1(45),
                                    paddingLeft: Display.w1(15),
                                    paddingRight: Display.w1(15)
                                }]}
                                    onPress={press.onPress(() => {
                                        this.openView('FreightList', {
                                            itemOnPress: this.selectLogisticstemple,
                                            merchantData: this.state.merchantData
                                        })
                                    })}
                                >
                                    <TextView style={{ fontSize: 16, color: '#ff130b' }}>选择运费模板</TextView>
                                    {
                                        this.state.logisticstempleData ?
                                            <TouchableOpacity style={{ marginLeft: Display.w1(10) }}
                                                onPress={press.onPress(this.selectLogisticstemple, null)}>
                                                <TextView style={{ fontSize: 14, color: '#ff130b' }}>（删除）</TextView>
                                            </TouchableOpacity>
                                            :
                                            <TextView style={{
                                                fontSize: 12,
                                                color: '#a0a0a0',
                                                marginLeft: Display.w1(5)
                                            }}>暂无运费模板</TextView>
                                    }
                                    <View style={styles.flex} />
                                    {
                                        this.state.logisticstempleData ?
                                            <TextView style={{
                                                fontSize: 14,
                                                color: '#323232',
                                                textAlign: 'right',
                                                width: Display.w1(150),
                                                marginRight: Display.w1(15)
                                            }} ellipsizeMode={"tail"}
                                                numberOfLines={1}>{this.state.logisticstempleData.name}</TextView>
                                            : null
                                    }
                                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'} />
                                </TouchableOpacity>
                            </React.Fragment>
                            : null
                    }
                    {/*上门暂定不可改地址*/}
                    {
                        this.state.pathway == 0 ?
                            <View>
                                <View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
                                <View onPress={press.onPress(() => {
                                    this.openView('LocationSelect', {
                                        selectEvent: 'locationSelect',
                                        location: this.state.location
                                    });
                                })}>
                                    <View style={[styles.middle, styles.line, {
                                        height: Display.w1(45),
                                        paddingLeft: Display.w1(15),
                                        paddingRight: Display.w1(15)
                                    }]}>
                                        <TextView style={{ fontSize: 16, color: '#323232' }}>厂家地址</TextView>
                                        <View style={styles.flex} />
                                        <TextView style={{ fontSize: 14, color: '#323232', width: Display.w1(230) }}
                                            ellipsizeMode={"tail"}
                                            numberOfLines={2}>{this.state.location.addr}</TextView>
                                    </View>
                                </View>
                            </View>
                            :
                            null
                    }
                    {
                        this.state.pathway == 0 ? <ChangeAffidavitTimerComponent {...{
                            getValue: (content) => {
                                this.setState({
                                    autoFinishTime: content
                                })
                            }, initValue: this.state.autoFinishTime, isAbleInput: true
                        }}
                        />
                            : null
                    }
                    <View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
                    <View>
                        <View style={[styles.middle, styles.line, {
                            height: Display.w1(45),
                            paddingLeft: Display.w1(15),
                            paddingRight: Display.w1(15)
                        }]}>
                            <TextView style={{ fontSize: 16, color: '#323232' }}>支持售后退货退款</TextView>
                            <View style={styles.flex} />
                            <NoOrOff data={this.state.switchSalesReturn} value={['不支持', '支持']} />
                            <MySwtich
                                checkedColor={global_mainColor.mainColor}
                                unCheckColor={'#c7c7c7'}
                                buttonWidth={Display.w1(48)}
                                buttonHeight={Display.w1(14) * 2}
                                borderRadius={Display.w1(14)}
                                borderWidth={0}
                                marginLeft={5}
                                state={this.state.switchSalesReturn}
                                onCheckChangeListener={(isCheck) => {
                                    if (isCheck) {
                                        this.setState({ switchSalesReturn: 1 });
                                    } else {
                                        this.setState({ switchSalesReturn: 0 });
                                    }
                                }}
                            />
                        </View>
                        <View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
                    </View>
                    {this.releaseProductButtonView()}
                </ScrollView>
                {
                    this.state.showPathwayLine ?
                        <PopupWindow visible={this.state.showPathwayLine} mOpacity={1}
                            backgroundColor="#40404030">
                            <View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                                <DropDownMenu callback={this.showPathLineOff} mText={['到店商品', '物流商品']} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        : null
                }
                {this.LockPriceModelView()}
            </View>
        )
    }
    LockPriceModelView = () => {
        return (
            <LockPriceModel isShow={this.state.isShowLockTip} close={this.handleCloseTipPop} confirm={this.handleConfirm} />
        )
    }
    handleConfirm = () => {
        this.setState({ isLockSku: 1, isShowLockTip: false })
    }
    handleCloseTipPop = () => {
        if (this.state.switchLockSubCommission) {
            this.setState({
                switchLockSubCommission: 0
            })
        }
        this.setState({
            isShowLockTip: false
        })
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        )
    }

    // 11. 新建/草稿箱功能 和 商品发布规范
    releaseProductButtonView = () => {
        return (
            <View>
                <View style={[styles.middle, pageStyles.buttonCard]}>
                    <TouchableOpacity style={[styles.centerView, pageStyles.buttonBox, pageStyles.relateButtonBox]}
                        onPress={press.onPress(this.btnNewProduct, '发布新建')}>
                        <TextView style={[pageStyles.relateButtonFont]}>发布新建</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, pageStyles.buttonBox, pageStyles.draftButtonBox]}
                        onPress={press.onPress(this.btnNewProduct, '保存草稿箱')}>
                        <TextView style={[pageStyles.draftButtonFont]}>保存草稿箱</TextView>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={[styles.line, styles.centerView, {
                    marginBottom: Display.w1(20),
                    width: constant.WINDOW.width
                }]}
                    onPress={press.onPress(() => {
                        this.openView('HtmlContent', {
                            content: {
                                title: '说明',
                                url: IndustryConstant.link_publicIntroduce
                            }
                        });
                    })}>
                    <Image style={{ tintColor: global_mainColor.mainColor, width: Display.w1(12), height: Display.w1(12) }}
                        source={require("../../img/icon/help.png")} />
                    <TextView style={[styles.fontBlue12, { marginLeft: Display.w1(6) }]}>商品发布规范</TextView>
                </TouchableOpacity>
            </View>
        )
    }
    // routers
    btnSelectTag = () => {
        //复用新增活动的分类选择页面
        this.openView('MerchantActivityNewTagSelect', {
            select: this.selectTag,
            tagCode: this.state.tagCode,
            isShowTagCode: true
        });
    }
    selectTag = (data) => {
        if (data) {
            this.setState({ tagCode: data.code, tagName: data.name });
        }
    }
}

export default ProductSourceNew;
