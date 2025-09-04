'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import PropTypes from 'prop-types';
import React, { Component } from 'react';
import {
    View,
    TouchableOpacity,
    Modal,
    FlatList,
    ListView,
    Dimensions,
    DeviceEventEmitter,
    Platform,
    PixelRatio,
    Image
} from 'react-native';

import Toast from "react-native-root-toast";
import RNMediaPicker from "react-native-media-picker";

import styles from "../../core/styles";
import NavView from '../../core/NavView';
import press from "../../core/press";
import api from "../../core/api"
import util from "../../core/util"
import ScrollView from "../../component/scrollview";
import constant from "../../core/constant";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import ArrowRight from "../../component/ArrowRight";
import TitleBar from "../../component/TitleBar";
import TextInput from "../../component/textinput";
import Divider from "../../component/Divider";
import MultiView from "../../component/multiview";
import ArrowUp from "../../component/ArrowUp";
import ArrowDown from "../../component/ArrowDown";
import AutoExpandingInput from "../../component/AutoExpandingInput";
import MySwtich from "../../component/MySwtich";
import PopupWindow from "../../component/PopupWindow";
import DropDownMenu from "../../component/DropDownMenu";
import ActivityNewMedia from "../../group/ActivityNewMedia";
//import AnalyticsUtil from "../../AnalyticsUtil";
import { NoOrOff } from '../../pages/goodsManage/components/NoOrOff'
import ChangeAffidavitTimerComponent from "../../pages/goodsManage/components/changeAffidavitTImer";
import {ableFinitshTime} from "../../pages/goodsManage/selfSell/core";

import { SwitchLockSubCommission } from './SwitchLockSubCommission'
import LockPriceModel from './renders/LockPriceModel'
import TextTip from '../../pages/goodsManage/components/textTip';

// 修改仓储（货源）信息
class ProductEdit extends NavView {

    constructor(props) {
        super(props);
        var description = '';
        var name = '';
        var fileJson = null;
        var skus = [];
        this.weightString = '';
        this.weightUnitString = '';

        this.productData = null;
        //货源类型 agent:货源 self_sell仓储
        this.sourceType = 'self_sell';
        var logisticstempleData = null;
        //分类数据 null不修改分类
        var categoryList = null;
        let hidden = 0
        this.isLockInrewardBonus = 0
        if (this.props.navigation.state.params && this.props.navigation.state.params.productData) {
            this.productData = this.props.navigation.state.params.productData;
            // console.log('编辑货源的原始数据：', this.productData)
            this.isLockInrewardBonus = this.productData.isLockInrewardBonus
            hidden = this.productData.hidden
            description = this.productData.description ? this.productData.description : '';
            name = this.productData.name ? this.productData.name : '';
            fileJson = this.productData.fileJson;
            skus = JSON.parse(JSON.stringify(this.productData.skus));
            for (var i = 0; i < skus.length; i++) {
                skus[i].channelPrice = skus[i].price;
            }
            this.sourceType = this.productData.sourceType;

            if (this.productData && this.productData.orderLogisticsTemple) {
                logisticstempleData = this.productData.orderLogisticsTemple;
                if (this.productData.orderLogisticsTemple.chargeType == 1) {
                    this.weightString = '重量';
                    this.weightUnitString = 'kg'
                } else if (this.productData.orderLogisticsTemple.chargeType == 2) {
                    this.weightString = '件数';
                    this.weightUnitString = '件';
                }
            }
            //货源分类
            if (this.productData && this.productData.categoryCodes) {
                for (var i = 0; i < this.productData.categoryCodes.length; i++) {
                    for (var i = 0; i < this.productData.categoryCodes.length; i++) {
                        if (this.productData.categoryCodes[i] && this.productData.categoryCodes[i].typeCode && this.productData.categoryCodes[i].name) {
                            if (categoryList === null) {
                                categoryList = [];

                            }
                            var item = {};
                            item.name = this.productData.categoryCodes[i].name;
                            item.code = this.productData.categoryCodes[i].typeCode;
                            categoryList.push(item);
                        }
                    }
                }
            }
        }

        this.sourceTypeString = '货源';

        var pictureList = [];
        var detailPictureList = [];
        if (fileJson && fileJson.length > 0) {
            var file = null;
            try {
                file = JSON.parse(fileJson)
                pictureList = file && file.illustration ? file.illustration : [];
                detailPictureList = file && file.longPicture ? file.longPicture : [];
            } catch (e) {
            }
        }
        var video = null;
        var videos = [];
        if (pictureList.length > 0 && util.isVideo(pictureList[pictureList.length - 1])) {
            video = pictureList[pictureList.length - 1];
            pictureList.splice(pictureList.length - 1, 1);
            videos.push(video);
        }
        this.isMainStore = api.d.user && api.d.user.merchantType === 'mainStore'
        this.state = {
            switchSecretlySource: hidden,
            status: 'content',
            name: name,
            description: description,
            tagName: this.productData && this.productData.tagName ? this.productData.tagName : '',
            tagCode: this.productData && this.productData.tagCode ? this.productData.tagCode : '',
            pictureList: pictureList,
            videoList: videos,
            detailPictureList: detailPictureList,
            cutomersSkus: skus,          //sku
            showAllSpec: false,
            videoPath: '',
            switchAutoAgent: this.productData ? this.productData.autoAgent : 0,
            pathway: this.productData && this.productData.typeCode == 'logistics' ? 1 : 0, // 线上线下途径
            switchSalesReturn: this.productData ? this.productData.returnAble : 0, // 退货
            showPathwayLine: false,
            location: { id: -2, name: '请选择地点！', addr: '', lng: 0, lat: 0 },
            logisticstempleData: logisticstempleData,
            categoryList: categoryList, // 活动分类列表
            autoFinishTime: this.productData.autoFinishTime + '' || '',
            isShowLockTip: false,
            isLockSku: this.productData.isLockSku, // 锁定零售价
            isLockInrewardBonus:  this.isLockInrewardBonus, // 是否锁定分佣金
        };

    }

    componentDidMount() {
        this.info();
    }

    componentWillUnmount() {
    }

    info = () => {
        if (this.productData) {
            api.productSpecList(this.productData.code, this.productSpecListSuccess, this.productSpecListError);
            this.setState({ status: 'loading' });
        }
    }

    productSpecListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ productSpecList: data });
        }
        this.setState({ status: 'content' });
    }

    productSpecListError = () => {
        Toast.show('获取规格清单失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({ status: 'content' });
    }

    showPathLineOff = (line) => {
        if (line < 0) {
            this.setState({ showPathwayLine: false, pathway: line });
        } else {
            this.setState({ showPathwayLine: false, pathway: line });
        }
    }

    showPathwayLine = () => {
        this.setState({ showPathwayLine: true });
    }  

    handleSwitchLockSubCommission = (isCheck) => {
        let tempIsCheck = isCheck ? 1 : 0
        // if (isCheck) {
        //     this.setState({
        //         isShowLockTip: true
        //     })
        // }
        this.setState({
            isLockInrewardBonus: tempIsCheck
        })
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
    }

    verifyAbleFinitshTime = (data) => {
        let s = ableFinitshTime(data)
        if (!s) {
            return false
        }
        return true
    }

    btnSaveProduct = () => {
        if (!this.productData) {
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

        if (this.state.pathway == 0) {
            let s = this.verifyAbleFinitshTime(this.state.autoFinishTime)
            if (!s) return
        }

        var pictureList = [];
        var video = null;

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

        this.saveCount = 3;
        var skusInfo = [];
        var skusStock = [];
        var skusPrice = [];

        var pictureList = [];
        pictureList = pictureList.concat(this.state.pictureList)
        if (this.state.videoList.length > 0) {
            pictureList.push(this.state.videoList[0]);
        }
        var fileUrls = { illustration: pictureList, longPicture: this.state.detailPictureList };

        const { cutomersSkus } = this.state
        for (var i = 0; i < cutomersSkus.length; i++) {
            var name = cutomersSkus[i].name;
            var url = cutomersSkus[i].url;
            var properties = cutomersSkus[i].properties;
            var price = cutomersSkus[i].price;
            var stock = cutomersSkus[i].stock;
            var suggestedPrice = cutomersSkus[i].suggestedPrice;
            var itemInfo = { name: name, url: url, properties: properties }
            //已选物流模板
            if (this.state.pathway == 1 && this.state.logisticstempleData) {
                //检查 重量/件数字段 是否填写
                var weight = cutomersSkus[i].weight;
                if (!weight) {
                    this.selectSkus();
                    Toast.show('规格未填写 ' + this.weightString + ' ,请重新编辑规格', {
                        duration: Toast.durations.SHORT,
                        position: Toast.positions.BOTTOM
                    });
                    return;
                }
                if (!this.checkWeight(weight)) {
                    this.selectSkus();
                    return;
                }
                if (this.state.logisticstempleData.checkinType == 1) {
                    itemInfo.weight = weight;
                }else if (this.state.logisticstempleData.checkinType == 2) {
                    itemInfo.weight = '1';
                }
            }
            if (this.state.isLockInrewardBonus) {
                itemInfo.price = price
                itemInfo.suggestedPrice = suggestedPrice
                itemInfo.sharePartnerBonus = cutomersSkus[i].sharePartnerBonus
                itemInfo.causePartnerBonus = cutomersSkus[i].causePartnerBonus
            }

            skusInfo.push(itemInfo);
            // console.warn('当前处理的sku:', cutomersSkus)
            // console.warn('处理完之后sku:', skusInfo)
            skusStock.push({ stock: stock, properties: properties })
            if (this.sourceType == 'agent') {
                skusPrice.push({ price: price, suggestedPrice: suggestedPrice, properties: properties })
            } else if (this.sourceType == 'self_sell') {
                skusPrice.push({ price: price, properties: properties })
            }
            if (this.state.isLockInrewardBonus) {
                skusPrice[0].sharePartnerBonus = cutomersSkus[i].sharePartnerBonus
                skusPrice[0].causePartnerBonus = cutomersSkus[i].causePartnerBonus
            }
        }

        let paramsInfo = {
            productCode: this.productData.code,
            name: this.state.name,
            description: this.state.description,
            tagName: this.state.tagName,
            tagCode: this.state.tagCode,
            skus: JSON.stringify(skusInfo),
            fileJson: JSON.stringify(fileUrls),
            unit: this.productData.unit,
            delayHours: this.productData.delayHours,
            returnAble: this.state.switchSalesReturn,
            typeCode: this.productData.typeCode,
            autoAgent: this.state.switchAutoAgent,
            isLockSku: this.state.isLockSku,
            hidden: this.state.switchSecretlySource,
            isLockInrewardBonus: this.state.isLockInrewardBonus
        };
        // 已选物流模板
        if (this.state.pathway == 1 && this.state.logisticstempleData) {
            // 检查 重量/件数字段 是否填写
            paramsInfo.logistictempCode = this.state.logisticstempleData.code;
        } else {
            paramsInfo.logistictempCode = null;
        }

        if (this.state.pathway !== 1) {
            paramsInfo.autoFinishTime = Number(this.state.autoFinishTime)
        }
        //分类参数
        if (this.state.categoryList && this.state.categoryList.length > 0) {
            var categoryCodes = [];
            for (var i = 0; i < this.state.categoryList.length; i++) {
                categoryCodes.push(this.state.categoryList[i].code);
            }
            paramsInfo.categoryCodes = JSON.stringify(categoryCodes);
        }

        var paramsStock = { productCode: this.productData.code, skus: JSON.stringify(skusStock) }
        var paramsPrice = { productCode: this.productData.code, skus: JSON.stringify(skusPrice) }

        
        api.updateProductInfo(paramsInfo, this.updateProductSuccess, this.updateProductError)
        api.updateProductStock(paramsStock, this.updateProductSuccess, this.updateProductError)
        api.updateProductPrice(paramsPrice, this.updateProductSuccess, this.updateProductError)
        this.setState({ status: 'loading' })
    }

    updateProductSuccess = (status, resultCode, message, data) => {
        this.saveCount--;
        if (this.saveCount == 0) {
            // productUpdateAgent
            DeviceEventEmitter.emit('productUpdateAgent')
            this.exitView()
            Toast.show('保存成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        }
        this.setState({ status: 'content' });
    }

    updateProductError = (status, resultCode, message, data) => {
        Toast.show('保存失败' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({ status: 'content' });
    }

    changeProductType = (list) => {
        this.setState({ categoryList: list });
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

    btnSelectTag = () => {
        //复用新增活动的分类选择页面
        this.openView('MerchantActivityNewTagSelect', { select: this.selectTag, tagCode: this.state.tagCode, isShowTagCode: true });
    }

    selectLogisticstemple = (data) => {
        if (data) {
            if (data && data.chargeType == 1) {
                this.weightString = '重量';
                this.weightUnitString = 'kg';
            } else if (data && data.chargeType == 2) {
                this.weightString = '件数';
                this.weightUnitString = '件';
            }

            if (this.state.logisticstempleData && this.state.logisticstempleData.code !== data.code) {
                if (data.chargeType == 2) {
                    for (var i = 0; i < this.state.cutomersSkus.length; i++) {
                        this.state.cutomersSkus[i].weight = '1';
                    }
                } else if (data.chargeType == 1) {
                    for (var i = 0; i < this.state.cutomersSkus.length; i++) {
                        this.state.cutomersSkus[i].weight = null;
                    }
                }
            }
            this.setState({ logisticstempleData: data });
        } else {
            this.weightString = '';
            this.weightUnitString = '';
            for (var i = 0; i < this.state.cutomersSkus.length; i++) {
                if (this.state.cutomersSkus[i].weight) {
                    this.state.cutomersSkus[i].weight = null;
                }
            }
            this.setState({ logisticstempleData: null });
        }
    }

    selectTag = (data) => {
        if (data) {
            this.setState({ tagCode: data.code, tagName: data.name });
        }
    }

    //编辑规格
    selectSkus = () => {
        if (this.productData) {
            //操作埋点
            //AnalyticsUtil.eventCount('productMgr_edit_sku');

            var typeCode = null;
            if (this.state.pathway == 0) {
                typeCode = 'service'
            } else if (this.state.pathway == 1) {
                typeCode = 'logistics'
            }
            // console.warn(this.state.cutomersSkus)
            var pageData = {
                onPress: this.saveSpecification,
                skuArr: this.state.cutomersSkus,
                productCode: this.productData.code,
                productSpecList: this.state.productSpecList,
                sourceType: this.sourceType,
                productTypeCode: typeCode,
                isLockInrewardBonus: this.state.isLockInrewardBonus
            }
            if (this.state.logisticstempleData) {
                pageData.logisticstempleData = this.state.logisticstempleData;
            }
            this.openView('ProductEditSpecification', pageData)
        }
    }

    saveSpecification = (data) => {
        if (!data) {
            return
        }
        // console.warn('点击回来的：', data.skuArr)
        this.setState({ cutomersSkus: data.skuArr })
    }

    getSpecificationItemView = (data, index) => {
        const fontStyles = {
            fontSize: 12,
            color: '#a0a0a0',
            marginRight: Display.w1(15)
        }
        return (
            <View style={{ paddingLeft: Display.w1(15), marginTop: index > 0 ? Display.w1(10) : 0 }} key={index}>
                <TextView style={{ fontSize: 12, color: '#a0a0a0' }}>{data.name}</TextView>
                <View style={[styles.line, styles.middle, { marginTop: Display.w1(5), flexWrap: 'wrap' }]}>
                    <TextView style={fontStyles}>{'出厂价：¥' + util.fen2yuan(data.price, true)}</TextView>
                    {
                        this.sourceType == 'agent' && data.suggestedPrice ?
                            <TextView style={fontStyles}>{'建议零售价：¥' + util.fen2yuan(data.suggestedPrice, true)}</TextView>
                            : null
                    }
                    <TextView style={fontStyles}>{'库存：' + data.stock}</TextView>
                    {
                        this.state.pathway == 1 && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 1 && data.weight && this.weightString.length > 0 ?
                            <TextView style={fontStyles}>{this.weightString + '：' + util.g2kg(data.weight, true)}</TextView> : null
                    }
                    {
                        this.state.pathway == 1 && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 2 && this.weightString.length > 0 ?
                            <TextView style={fontStyles}>{this.weightString + '：1'}</TextView>
                            : null
                    }
                    {
                        this.state.isLockInrewardBonus?
                            <React.Fragment>
                                <TextView style={fontStyles}>{`事业合伙人佣金：¥${util.fen2yuan(data.causePartnerBonus)}`}</TextView>
                                <TextView style={fontStyles}>{`共享合伙人佣金：¥${util.fen2yuan(data.sharePartnerBonus)}`}</TextView>
                            </React.Fragment>
                            : null
                    }
                </View>
            </View>
        )
    }

    renderSpecificationView = () => {
        var arr = [];
        var length = this.state.cutomersSkus.length;
        if (!this.state.showAllSpec && this.state.cutomersSkus.length > 2) {
            length = 2;
        }

        for (var i = 0; i < length; i++) {
            var item = this.state.cutomersSkus[i];
            arr.push(this.getSpecificationItemView(item, i));
        }
        return (
            <View>
                {
                    arr.length > 0 ?
                        <View>
                            {arr}
                            {
                                this.state.cutomersSkus.length > 2 ?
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
                        </View>
                        :
                        null
                }
            </View>
        );
    }

    renderContentView = () => {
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
        } else {
            categoryListView = <View style={[styles.editLine]}>
                <View key={'index' + i} style={[styles.centerView, {
                    height: Display.w1(28),
                    maxWidth: Display.w1(150),
                    minWidth: Display.w1(72),
                    marginRight: Display.w1(12),
                    paddingHorizontal: Display.w1(10),
                    borderRadius: 14,
                    backgroundColor: '#f6f7f8'
                }]}>
                    <TextView style={{ fontSize: 12, color: "#202020" }}>{'未分类'}</TextView>
                </View>
            </View>
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={this.sourceTypeString + '编辑'} />
                <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps={'handled'}>
                    <View style={{ paddingBottom: Display.w1(70) }}>
                        {/*1. 是否私密货源*/}
                        <View>
                            <View style={[styles.middle, styles.line, {
                                height: Display.w1(45),
                                paddingLeft: Display.w1(15),
                                paddingRight: Display.w1(15)
                            }]}>
                                <TextView style={{fontSize: 16, color: '#323232'}}>设为私密货源</TextView>
                                <View style={styles.flex}/>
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
                                            this.setState({switchSecretlySource: 1});
                                        } else {
                                            this.setState({switchSecretlySource: 0});
                                        }
                                    }}
                                />
                            </View>
                            <View style={{marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee"}}/>
                        </View>
                        <TouchableOpacity onPress={press.onPress(this.btnSelectTag)} style={[styles.middle, styles.line, {
                            height: Display.w1(45),
                            paddingLeft: Display.w1(15),
                            paddingRight: Display.w1(15)
                        }]}>
                            <TextView style={{ fontSize: 16, color: '#323232' }}>{'行业分类'}</TextView>
                            <View style={styles.flex} />
                            <TextView style={{ fontSize: 14, color: '#323232' }}>{this.state.tagName}</TextView>
                            <View style={{ width: Display.w1(6) }}></View>
                            <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)} />
                        </TouchableOpacity>
                        <Divider background={'#eeeeee'} />
                        <TouchableOpacity onPress={press.onPress(this.btnSelectCategory)}
                            style={[styles.middle, styles.line, {
                                height: Display.w1(45),
                                paddingLeft: Display.w1(15),
                                paddingRight: Display.w1(15)
                            }]}>
                            <TextView style={{ fontSize: 16, color: '#323232' }}>{this.sourceTypeString + '分类'}</TextView>
                            <View style={styles.flex} />
                            {categoryListView}
                            <View style={{ width: Display.w1(6) }}></View>
                            <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)} />
                        </TouchableOpacity>
                        <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                        <View style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15) }]}>
                            <TextView style={{ fontSize: 16, color: '#323232' }}>标题</TextView>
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
                            <TextView style={{ fontSize: 16, color: '#323232' }}>描述</TextView>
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
                                }
                                }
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
                                upload={api.uploadFile} uploads={api.uploadFiles}
                                uploadPath="merchant/event" />
                        </View>
                        <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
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
                                        this.setState({ isShowLockTip: true });
                                    } else {
                                        this.setState({
                                            isLockSku: 1
                                        })
                                    }
                                }}
                            />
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
                            <TextView style={{ fontSize: 16, color: '#323232' }}>规格和库存</TextView>
                            <View style={styles.flex} />
                            <TextView style={{ fontSize: 12, color: '#ff130b', marginRight: Display.w1(10) }}>修改规格</TextView>
                            <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#ff130b'} />
                        </TouchableOpacity>
                        <TextTip />
                       
                        {
                            this.renderSpecificationView()
                        }
                        <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                        {
                            this.isMainStore ?
                                <SwitchLockSubCommission
                                    isShowBottom={false}
                                    value={this.state.isLockInrewardBonus}
                                    onCheckChangeListener={this.handleSwitchLockSubCommission}
                                /> : null
                        }
                        <View style={{ height: Display.w1(10), marginTop: Display.w1(15), backgroundColor: "#f4f4f4" }} />
                        {
                            this.sourceType == 'agent' ?
                                <View>
                                    <View style={[styles.middle, styles.line, {
                                        height: Display.w1(45),
                                        paddingLeft: Display.w1(15),
                                        paddingRight: Display.w1(15)
                                    }]}>
                                        <TextView style={{ fontSize: 16, color: '#323232' }}>允许企业一键代理</TextView>
                                        <View style={styles.flex} />
                                        <NoOrOff data={this.state.switchAutoAgent} />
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
                        {/*暂定不可改途径*/}
                        <View style={[styles.middle, styles.line, {
                            height: Display.w1(45),
                            paddingLeft: Display.w1(15),
                            paddingRight: Display.w1(15)
                        }]}>
                            <TextView style={{ fontSize: 16, color: '#323232' }}>配送途径</TextView>
                            <View style={styles.flex} />
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(10)
                            }}>{pathwayStr}</TextView>
                        </View>
                        {
                            this.state.pathway == 1 ?
                                <View>
                                    <View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
                                    <TouchableOpacity style={[styles.middle, styles.line, {
                                        height: Display.w1(45),
                                        paddingLeft: Display.w1(15),
                                        paddingRight: Display.w1(15)
                                    }]}
                                        onPress={press.onPress(() => {
                                            this.openView('FreightList', { itemOnPress: this.selectLogisticstemple })
                                        })}
                                    >
                                        <TextView style={{ fontSize: 16, color: '#ff130b' }}>选择运费模板</TextView>
                                        {
                                            this.state.logisticstempleData ?
                                                <TouchableOpacity style={{ marginLeft: Display.w1(10) }}
                                                    onPress={press.onPress(this.selectLogisticstemple, null)}>
                                                    <TextView style={{ fontSize: 14, color: '#ff130b' }}
                                                        ellipsizeMode={"tail"}>（删除）</TextView>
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
                                </View>
                                :
                                <React.Fragment>
                                    <ChangeAffidavitTimerComponent
                                        {...{getValue : (content) => {
                                        this.setState({
                                            autoFinishTime: content
                                        })}, initValue: this.state.autoFinishTime, isAbleInput: true}}
                                    />
                                </React.Fragment>
                        }
                        <View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
                        <View>
                            <View style={[styles.middle, styles.line, {
                                height: Display.w1(45),
                                paddingLeft: Display.w1(15),
                                paddingRight: Display.w1(15),
                            }]}>
                                <TextView style={{ fontSize: 16, color: '#323232' }}>支持退货退款</TextView>
                                <View style={styles.flex} />
                                <NoOrOff data={this.state.switchSalesReturn} />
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
                    </View>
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
                <View style={[styles.middle, { backgroundColor: 'rgba(240, 240, 240, 0.6)', position: 'absolute', bottom: 0, left: 0, width: '100%' }]}>
                    <TouchableOpacity
                        style={[styles.centerView, {
                            width: Display.w1(345),
                            height: Display.w1(44),
                            marginTop: Display.w1(15),
                            marginBottom: Display.w1(15),
                            borderRadius: Display.w1(22),
                            backgroundColor: global_mainColor.mainColor
                        }]}
                        onPress={press.onPress(this.btnSaveProduct)}
                    >
                        <TextView style={{ fontSize: 18, color: '#ffffff', fontWeight: '600' }}>保存修改</TextView>
                    </TouchableOpacity>
                </View>
                { this.LockPriceModelView()}
            </View>
        );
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
                isLockInrewardBonus: 0
            })
        }
        this.setState({
            isShowLockTip: false
        })
    }

    render() {
        return (
            <View style={{ flex: 1 }}>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    };
}

export default ProductEdit;
