'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { View, TouchableOpacity, Modal, FlatList, ListView, Dimensions, DeviceEventEmitter, Platform, PixelRatio, Image, Text } from 'react-native';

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
import DatePicker from "../../component/DatePicker"
import ActivityNewMedia from "../../group/ActivityNewMedia";
//import AnalyticsUtil from "../../AnalyticsUtil";
import { NoOrOff } from '../../pages/goodsManage/components/NoOrOff'

import { SwitchLockSubCommission } from './SwitchLockSubCommission'
import LockPriceModel from './renders/LockPriceModel'
import TextTip from '../../pages/goodsManage/components/textTip';

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

var arrSpecification = ['尺寸', '型号', '款式', '器型', '材质', '口味', '色号', '适用人群', '颜色', '容量', '花型', '尺码', '地点', '香型', '货号', '组合',
    '成份', '版本', '度数', '运营商', '属性', '重量', '地区', '套餐', '类别', '适用年龄', '品类', '功效'];

//修改仓储（货源）信息
class ProductEditVirtual extends NavView {

    constructor(props) {
        super(props)

        const navRouterParams = this.props.navigation.state.params
        this.isL
        var description = '';
        var name = '';
        var fileJson = null;
        var skus = [];
        let hidden = 0
        this.productData = null;
        //货源类型 agent:货源 self_sell仓储
        this.sourceType = 'self_sell';
        //分类数据 null不修改分类
        var categoryList = null;
        if (navRouterParams && navRouterParams.productData) {
            this.productData = navRouterParams.productData
            hidden = this.productData.hidden
            this.isLockInrewardBonus = navRouterParams.productData.isLockInrewardBonus
            description = this.productData.description ? this.productData.description : '';
            name = this.productData.name ? this.productData.name : '';
            fileJson = this.productData.fileJson;
            skus = JSON.parse(JSON.stringify(this.productData.skus))
            for (var i = 0; i < skus.length; i++) {
                skus[i].channelPrice = skus[i].price;
            }
            this.sourceType = this.productData.sourceType;

            // 货源分类
            if (this.productData.categoryCodes) {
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

        this.sourceTypeString = '';
        if (this.sourceType == 'self_sell') {
            this.sourceTypeString = '仓储'
        } else if (this.sourceType == 'agent') {
            this.sourceTypeString = '货源'
        }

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
 
        var endTime = null;
        if (this.productData && this.productData.endTime) {
            endTime = new Date(this.productData.endTime);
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
            skuArr: skus,          //sku
            showAllSpec: false,
            videoPath: '',
            switchAutoAgent: this.productData ? this.productData.autoAgent : 0,
            pathway: this.productData ? this.productData.typeCode : '',//线上线下途径
            switchSalesReturn: this.productData ? this.productData.returnAble : 0,    //退货
            location: { id: -2, name: '请选择地点！', addr: '', lng: 0, lat: 0 },
            endTime: endTime,
            categoryList: categoryList,      //活动分类列表
            isShowLockTip: false,
            isLockSku: this.productData.isLockSku,
            isLockInrewardBonus: this.isLockInrewardBonus
        };
    }

    componentDidMount() {
        this.info();
        // if () {
        //
        // }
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

    productSpecListError = (status, resultCode, message, data) => {
        Toast.show('获取规格清单失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({ status: 'content' });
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

    btnSaveProduct = () => {
        if (!this.productData) {
            return;
        }
        if (this.state.tagCode.length == 0) {
            Toast.show('未获取到' + this.sourceTypeString + '分类，请选择', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }
        if (this.state.name.length == 0) {
            Toast.show('请填写' + this.sourceTypeString + '标题', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }
        if (this.state.name.length > 0 && util.isEmojiCharacter(this.state.name)) {
            Toast.show(this.sourceTypeString + '标题不能包含表情符', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }
        if (this.state.description.length > 0 && util.isEmojiCharacter(this.state.description)) {
            Toast.show('内容详情不能包含表情符', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }
        var pictureList = [];
        var video = null;

        for (var i = 0; i < this.state.pictureList.length; i++) {
            if (this.state.pictureList[i].length > 0) {
                pictureList.push(this.state.pictureList[i]);
            }
        }
        if (pictureList.length == 0) {
            Toast.show('请上传' + this.sourceTypeString + '轮播图', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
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
            Toast.show('请上传' + this.sourceTypeString + '详情图', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }

        if (this.state.pathway == 'deposit') {
            if (!this.state.endTime) {
                this.setState({ warnShowIndex: 'endTime' });
                Toast.show('请设置截止时间', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return;
            }
            if (this.state.endTime) {
                var endTime = new Date(this.state.endTime).getTime();
                var curTime = new Date().getTime();
                if (curTime >= endTime) {
                    this.setState({ warnShowIndex: 'endTime' });
                    Toast.show('截止时间必须大于当前时间', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    return;
                }
            }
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

        for (var i = 0; i < this.state.skuArr.length; i++) {
            var name = this.state.skuArr[i].name;
            var url = this.state.skuArr[i].url;
            var properties = this.state.skuArr[i].properties;
            var price = this.state.skuArr[i].price;
            var stock = this.state.skuArr[i].stock;
            var suggestedPrice = this.state.skuArr[i].suggestedPrice;
            var itemInfo = { name: name, url: url, properties: properties }
            if (this.state.isLockInrewardBonus) {
                itemInfo.price = price
                itemInfo.suggestedPrice = suggestedPrice
                itemInfo.sharePartnerBonus =  this.state.skuArr[i].sharePartnerBonus
                itemInfo.causePartnerBonus =  this.state.skuArr[i].causePartnerBonus
            }
            skusInfo.push(itemInfo);
            skusStock.push({ stock: stock, properties: properties })
            var dataPrice = { price: price, properties: properties };
            if (this.sourceType == 'agent') {
                dataPrice.suggestedPrice = suggestedPrice;
            }
            if (this.state.pathway == 'deposit') {
                var damagePrice = 0;
                if (this.state.switchSalesReturn == 1) {
                    damagePrice = this.state.skuArr[i].damagePrice;
                }
                dataPrice.damagePrice = damagePrice;
            }
            if (this.state.isLockInrewardBonus) {
                dataPrice.sharePartnerBonus =  this.state.skuArr[i].sharePartnerBonus
                dataPrice.causePartnerBonus =  this.state.skuArr[i].causePartnerBonus
            }
            skusPrice.push(dataPrice)
        }

        var paramsInfo = {
            productCode: this.productData.code, name: this.state.name, description: this.state.description, tagName: this.state.tagName, tagCode: this.state.tagCode, skus: JSON.stringify(skusInfo), fileJson: JSON.stringify(fileUrls), unit: this.productData.unit, delayHours: this.productData.delayHours,
            returnAble: this.state.switchSalesReturn, typeCode: this.productData.typeCode, autoAgent: this.state.switchAutoAgent,
            isLockSku: this.state.isLockSku,
            isLockInrewardBonus: this.state.isLockInrewardBonus,
            hidden: this.state.switchSecretlySource
        };
        //定金玩法可修改时间
        if (this.state.pathway == 'deposit') {
            paramsInfo.endTime = util.format(new Date(this.state.endTime), "YYYY-MM-DD HH:mm") + ":00";
        }

        //分类参数
        if (this.state.categoryList && this.state.categoryList.length > 0) {
            var categoryCodes = [];
            for (var i = 0; i < this.state.categoryList.length; i++) {
                categoryCodes.push(this.state.categoryList[i].code);
            }
            paramsInfo.categoryCodes = JSON.stringify(categoryCodes)
        }

        var paramsStock = { productCode: this.productData.code, skus: JSON.stringify(skusStock) }
        var paramsPrice = { productCode: this.productData.code, skus: JSON.stringify(skusPrice) }
        api.updateProductInfo(paramsInfo, this.updateProductSuccess, this.updateProductError)
        api.updateProductStock(paramsStock, this.updateProductSuccess, this.updateProductError)
        api.updateProductPrice(paramsPrice, this.updateProductSuccess, this.updateProductError)
        this.setState({ status: 'loading' });

        //操作埋点
        //AnalyticsUtil.eventCount('productMgr_edit_save');
    }

    updateProductSuccess = (status, resultCode, message, data) => {
        this.saveCount--;
        if (this.saveCount == 0) {
            this.exitView();
            Toast.show('保存成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        }
        this.setState({ status: 'content' });
    }

    updateProductError = (status, resultCode, message, data) => {
        Toast.show('保存失败' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({ status: 'content' });
    }

    btnSelectTag = () => {
        //复用新增活动的分类选择页面
        this.openView('MerchantActivityNewTagSelect', { select: this.selectTag, tagCode: this.state.tagCode, isShowTagCode: true });
    }

    onSelectDate = (data) => {
        var endTime = util.format(data, "YYYY-MM-DD HH:mm") + ":00"
        this.setState({ endTime: data, warnShowIndex: '' });
    }

    selectTag = (data) => {
        if (data) {
            this.setState({ tagCode: data.code, tagName: data.name });
        }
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
            this.openView('MerchantCardCategorySelectPage', { merchantCode: api.d.user.merchantCode, onPressAllFunc: this.changeProductType, categorySelectsList: this.state.categoryList, productTypeParams: params, bSelects: true })
        }
    }

    //编辑规格
    selectSkus = () => {
        if (this.productData) {
            //操作埋点
            //AnalyticsUtil.eventCount('productMgr_edit_sku');

            var pageData = {
                onPress: this.saveSpecification,
                skuArr: this.state.skuArr,
                productCode: this.productData.code,
                productSpecList: this.state.productSpecList,
                sourceType: this.sourceType,
                productTypeCode: this.state.pathway,
                returnAble: this.state.switchSalesReturn,
                isLockInrewardBonus: this.state.isLockInrewardBonus
            };
            this.openView('ProductEditSpecificationVirtual', pageData)
        }
    }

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
        this.setState({ skuArr: skuArrTemp });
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
                    <TextView style={{ fontSize: 12, color: '#a0a0a0', marginRight: Display.w1(15) }}>{'出厂价：¥' + util.fen2yuan(data.price, true)}</TextView>
                    {
                        this.sourceType == 'agent' && data.suggestedPrice ?
                            <TextView style={{ fontSize: 12, color: '#a0a0a0', marginRight: Display.w1(15) }}>{'建议零售价：' + util.fen2yuan(data.suggestedPrice, true)}</TextView>
                            : null
                    }
                    <TextView style={{ fontSize: 12, color: '#a0a0a0', marginRight: Display.w1(15) }}>{'库存：' + data.stock}</TextView>
                    {
                        this.state.pathway == 'deposit' && this.state.switchSalesReturn == 1 ?
                            <TextView style={{ color: '#a0a0a0', fontSize: 12, marginRight: Display.w1(15) }}>{'违约金：¥' + util.fen2yuan(data.damagePrice, true)}</TextView>
                            : null
                    }
                    {
                        this.state.isLockInrewardBonus ?
                            <React.Fragment>
                                <TextView style={fontStyles}>{`事业合伙人佣金：¥${util.fen2yuan(data.causePartnerBonus)}`}</TextView>
                                <TextView style={fontStyles}>{`共享合伙人佣金：¥${util.fen2yuan(data.sharePartnerBonus)}`}</TextView>
                            </React.Fragment> : null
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
                        <View>
                            {arr}
                            {
                                this.state.skuArr.length > 2 ?
                                    <View style={[styles.centerView, { width: '100%', marginTop: Display.w1(15) }]}>
                                        <TouchableOpacity style={[styles.line, styles.middle]} onPress={press.onPress(() => { this.setState({ showAllSpec: !this.state.showAllSpec }); })}>
                                            <TextView style={{ fontSize: 12, color: '#a0a0a0', marginRight: Display.w1(10) }}>{this.state.showAllSpec ? "收起隐藏" : "展开查看"}</TextView>
                                            {
                                                this.state.showAllSpec ?
                                                    <ArrowUp stroke={'#a0a0a0'} width={Display.w1(8)} height={Display.w1(6)} />
                                                    :
                                                    <ArrowDown stroke={'#a0a0a0'} width={Display.w1(8)} height={Display.w1(6)} />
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
        var pathwayStrColor = '#a0a0a0';
        if (this.state.pathway == 'virtual') {
            pathwayStr = util.getProductTypeCodeName(this.state.pathway);
        } else if (this.state.pathway == 'deposit') {
            pathwayStr = util.getProductTypeCodeName(this.state.pathway);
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
                    <View key={'index' + i} style={[styles.centerView, { height: Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight: Display.w1(12), paddingHorizontal: Display.w1(10), borderRadius: 14, backgroundColor: '#f6f7f8' }]}>
                        <TextView style={{ fontSize: 12, color: "#202020" }}>{this.state.categoryList[i].name}</TextView>
                    </View>
                )
            }
            categoryListView = <View style={[styles.editLine]}>
                {arr}
            </View>
        } else {
            categoryListView = <View style={[styles.editLine]}>
                <View key={'index' + i} style={[styles.centerView, { height: Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight: Display.w1(12), paddingHorizontal: Display.w1(10), borderRadius: 14, backgroundColor: '#f6f7f8' }]}>
                    <TextView style={{ fontSize: 12, color: "#202020" }}>{'未分类'}</TextView>
                </View>
            </View>
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={this.sourceTypeString + '编辑'} />
                <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps={'handled'}>
                    {/*1. 是否私密货源*/}
                    <React.Fragment>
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
                                        this.setState({switchSecretlySource: 1})
                                    } else {
                                        this.setState({switchSecretlySource: 0})
                                    }
                                }}
                            />
                        </View>
                        <View style={{marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee"}}/>
                    </React.Fragment>
                    <View style={{ paddingBottom: Display.w1(70) }}>
                        <View style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
                            <TextView style={{ fontSize: 16, color: '#323232' }}>商品属性</TextView>
                            <View style={styles.flex} />
                            <TextView style={{ fontSize: 14, color: '#323232', marginRight: Display.w1(10) }}>{pathwayStr}</TextView>
                        </View>
                        <Divider background={'#eeeeee'} />
                        <TouchableOpacity onPress={press.onPress(this.btnSelectTag)} style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
                            <TextView style={{ fontSize: 16, color: '#323232' }}>{'行业分类'}</TextView>
                            <View style={styles.flex} />
                            <TextView style={{ fontSize: 14, color: '#323232' }}>{this.state.tagName}</TextView>
                            <View style={{ width: Display.w1(6) }}></View>
                            <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)} />
                        </TouchableOpacity>
                        <Divider background={'#eeeeee'} />
                        <TouchableOpacity onPress={press.onPress(this.btnSelectCategory)} style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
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
                        <View style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
                            <TextInput placeholder="例如：韩版复古皮鞋，新潮时尚款" placeholderTextColor={"#a0a0a0"} maxLength={50}
                                value={this.state.name}
                                onChangeText={(text) => { this.setState({ name: text }); }}
                                style={[{ flex: 1, fontSize: 14, color: '#323232' }]}
                            />
                            <TextView style={{ fontSize: 12, color: '#a0a0a0', marginLeft: Display.w1(15) }}>{this.state.name.length + '/50'}</TextView>
                        </View>
                        <Divider background={'#eeeeee'} />
                        <View style={[styles.middle, styles.line, { marginTop: Display.w1(10), paddingLeft: Display.w1(15) }]}>
                            <TextView style={{ fontSize: 16, color: '#323232' }}>描述</TextView>
                        </View>
                        <View style={{ paddingLeft: Display.w1(15), paddingRight: Display.w1(15), paddingTop: Display.w1(10), paddingBottom: Display.w1(10) }}>
                            <AutoExpandingInput onChangeText={(content) => { this.setState({ description: content }) }}
                                fontSize={14}
                                height={Display.w1(80)}
                                maxLength={600}
                                placeholder="例如：货源详情说明等(选填)"
                                multiline={true}
                                value={this.state.description} />
                            <View style={[styles.flex, styles.bottom]}>
                                <TextView style={{ fontSize: 12, color: '#a0a0a0' }}>{this.state.description.length + '/600'}</TextView>
                            </View>
                        </View>
                        <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                        <View style={[{ marginTop: Display.w1(10), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
                            <TextView style={{ fontSize: 16, color: '#323232' }}>视频图片</TextView>
                            <TextView style={{ fontSize: 12, color: '#a0a0a0', marginTop: Display.w1(6) }}>视频时长需要大于5秒小于1分钟,图片最多6张</TextView>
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

                        <View style={[{ marginTop: Display.w1(20), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
                            <TextView style={{ fontSize: 12, color: '#a0a0a0' }}>活动详情长图最多上传18张</TextView>
                        </View>
                        <View style={[{ marginLeft: Display.w1(15), marginTop: Display.w1(10), marginBottom: Display.w1(15) }]}>
                            <ActivityNewMedia
                                data={this.state.detailPictureList}
                                size={18}
                                imageText={"详情长图"}
                                onSave={(arr) => {
                                    this.setState({ detailPictureList: arr })
                                }
                                }
                                parentWidth={Display.w1(345)}
                                video={false}
                                upload={api.uploadFile} uploads={api.uploadFiles}
                                uploadPath="merchant/event" />
                        </View>
                        {/*暂定不可改时间*/}
                        {
                            this.state.pathway == 'deposit' && false ?
                                <View>
                                    <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                                    <View style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
                                        <TextView style={{ fontSize: 16, color: '#323232' }}>设置截止时间</TextView>
                                        <View style={styles.flex} />
                                        {
                                            this.state.warnShowIndex == 'endTime' ?
                                                <Image style={{ height: Display.w1(15), width: Display.w1(15), tintColor: '#f60b15' }} source={require("../../img/task/Personaldetails_normal_report.png")} />
                                                : null
                                        }
                                        <DatePicker ref={(picker) => { this.picker = picker }} format={"YYYY-MM-DD HH:mm"} color={'#323232'} fontSize={14} simple={false} onSelect={this.onSelectDate} time={this.state.endTime} />
                                        <View style={{ width: Display.w1(15) }} />
                                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'} />
                                    </View>
                                    <TextView style={{ fontSize: 12, color: '#ff130b', marginLeft: Display.w1(15) }}>截止时间到后将自动完成订单</TextView>
                                </View>
                                :
                                null
                        }
                        {/*显示截止时间*/}
                        {
                            this.state.pathway == 'deposit' ?
                                <View>
                                    <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                                    <View style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
                                        <TextView style={{ fontSize: 16, color: '#323232' }}>截止时间</TextView>
                                        <View style={styles.flex} />
                                        <TextView style={{ fontSize: 14, color: '#323232' }}>{util.format(this.state.endTime, "YYYY-MM-DD HH:mm") + ":00"}</TextView>
                                    </View>
                                    <TextView style={{ fontSize: 12, color: '#ff130b', marginLeft: Display.w1(15) }}>截止时间到后将自动完成订单(不可修改)</TextView>
                                </View>
                                :
                                null
                        }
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
                        <TouchableOpacity style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}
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
                                    <View style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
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
                        <View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
                        <View>
                            <View style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
                                <TextView style={{ fontSize: 16, color: '#323232' }}>支持退款</TextView>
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
export default ProductEditVirtual;
