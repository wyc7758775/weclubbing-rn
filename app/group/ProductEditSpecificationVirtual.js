'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { View, TouchableOpacity, Modal, FlatList, Dimensions, DeviceEventEmitter, Platform, PixelRatio, Image } from 'react-native';

import Toast from "react-native-root-toast";
import RNMediaPicker from "react-native-media-picker";

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import util from "../core/util"
import ScrollView from "../component/scrollview/index";
import Display from "../core/Display";
import TextView from "../component/TextView";
import ActionX from "../component/ActionX";
import TitleBar from "../component/TitleBar";
import TextInput from "../component/textinput/index";
import SpecInputFrame from "./SpecInputFrame";
import MultiView from "../component/multiview";
import SpecificationMediaEditor from "./SpecificationMediaEditor";
//import AnalyticsUtil from "../AnalyticsUtil";

import { BatchSpeInputArr, CopartnerSpeInputArr, Dividing } from '../pages/goodsManage/components/ComponentByGoodManage'


const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
//最开始进入界面时显示的sku item数量
const BeginShowSpecificationItemCount = 9;

//仓储(货源)编辑规格
class ProductEditSpecificationVirtual extends NavView {

    constructor(props) {
        super(props)

        const navRouterParams = this.props.navigation.state.params
        const isLockInrewardBonus = navRouterParams && navRouterParams.isLockInrewardBonus
        //货源类型 agent:货源 self_sell仓储
        this.sourceType = 'self_sell';
        if (navRouterParams && navRouterParams.sourceType) {
            this.sourceType = navRouterParams.sourceType;
        }

        //货源配送途径
        this.productTypeCode = 'virtual';
        if (navRouterParams && navRouterParams.productTypeCode) {
            this.productTypeCode = navRouterParams.productTypeCode;
        }

        //是否可退换货
        this.returnAble = 0;
        if (navRouterParams && navRouterParams.returnAble) {
            this.returnAble = navRouterParams.returnAble;
        }

        var skuArr = [];
        try {
            if (navRouterParams && navRouterParams.skuArr) {
                skuArr = JSON.parse(JSON.stringify(navRouterParams.skuArr));
                for (var i = 0; i < skuArr.length; i++) {
                    skuArr[i].price = util.fen2yuan(skuArr[i].price, true);
                    skuArr[i].stock = "" + skuArr[i].stock;
                    if (this.sourceType == 'agent') {
                        skuArr[i].suggestedPrice = util.fen2yuan(skuArr[i].suggestedPrice, true);
                    }
                    if (this.productTypeCode == 'deposit') {
                        skuArr[i].damagePrice = util.fen2yuan(skuArr[i].damagePrice, true);
                    }
                    if (isLockInrewardBonus) {
                        skuArr[i].sharePartnerBonus = util.fen2yuan(skuArr[i].sharePartnerBonus, true)
                        skuArr[i].causePartnerBonus = util.fen2yuan(skuArr[i].causePartnerBonus, true)
                    }
                }
            }
        } catch (e) {

        }


        this.onPress = null;
        if (navRouterParams && navRouterParams.onPress) {
            this.onPress = navRouterParams.onPress;
        }

        this.productCode = null;
        if (navRouterParams && navRouterParams.productCode) {
            this.productCode = navRouterParams.productCode;
        }

        var productSpecList = [];
        if (navRouterParams && navRouterParams.productSpecList) {
            productSpecList = navRouterParams.productSpecList;
        }

        this.sourceTypeString = ''
        if (this.sourceType == 'self_sell') {
            this.sourceTypeString = '仓储'
        } else if (this.sourceType == 'agent') {
            this.sourceTypeString = '货源'
        }

        this.state = {
            status: 'content',
            bShowCusNameInput: false,
            inputCusName: '',
            refresh: false,
            bShowBatchInput: false,
            batchPrice: '',
            batchSuggestedPrice: '',
            batchStock: '',
            batchDamagePrice: '',
            batchImg: '',
            skuArr: skuArr,
            productSpecList: productSpecList,
            editCusNameMainIndex: null,
            editCusNameSubIndex: null,
            warnShowSkuIndex: -1,
            bShowSpecificationItemView: skuArr.length > BeginShowSpecificationItemCount ? false : true,   //sku条数大于30时延迟显示
            isLockInrewardBonus: isLockInrewardBonus,
            inrewardBatchManagerBonus: '', // 货源-锁定分佣的事业合伙人的价格
            inrewardBatchBonus: '', // 货源-锁定分佣的共享合伙人价格
        };
        this.refMap = {};
    }

    componentDidMount() {
        this.info();
        if (!this.state.bShowSpecificationItemView) {
            this.timer = setTimeout(() => {
                this.setState({ bShowSpecificationItemView: true });
                this.timer && clearTimeout(this.timer);
                this.timer = null;
            }, 1500);
        }
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer);
        this.timer = null;
    }

    info = () => {
        if (this.productCode && this.state.productSpecList.length == 0) {
            api.productSpecList(this.productCode, this.productSpecListSuccess, this.productSpecListError);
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
    };

    check = (data) => {
        //检查金额，库存是否填写
        if (data.price.length == 0) {
            Toast.show('请填写出厂价', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return { result: false, type: 'price' };
        }
        if (!util.checkYuan(data.price)) {
            return { result: false, type: 'price' };
        }

        if (data.stock.length == 0) {
            Toast.show('请填写库存数量', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return { result: false, type: 'stock' };
        }
        if (this.checkStock(data.stock) === null) {
            return { result: false, type: 'stock' };
        }

        if (this.sourceType == 'agent') {
            if (data.suggestedPrice.length == 0) {
                Toast.show('请填写建议零售价', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return { result: false, type: 'suggestedPrice' };
            }
            if (!util.checkYuan(data.suggestedPrice)) {
                return { result: false, type: 'suggestedPrice' };
            }
            var priceFen = util.yuan2fen(data.price);
            priceFen = parseInt(priceFen);
            var suggestedPriceFen = util.yuan2fen(data.suggestedPrice);
            suggestedPriceFen = parseInt(suggestedPriceFen);
            if (priceFen >= suggestedPriceFen) {
                Toast.show('建议零售价必须大于出厂价', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return { result: false, type: 'suggestedPrice' };
            }
        }

        if (this.productTypeCode == 'deposit' && this.returnAble == 1) {
            if (data.damagePrice.length == 0) {
                Toast.show('请填写违约金', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return { result: false, type: 'damagePrice' };
            }
            if (util.checkYuan(data.damagePrice, false) === null) {
                return { result: false, type: 'damagePrice' };
            }
            var damangePriceFen = util.yuan2fen(data.damagePrice);
            damangePriceFen = parseInt(damangePriceFen);
            var priceFen = util.yuan2fen(data.price);
            priceFen = parseInt(priceFen);
            if (damangePriceFen > priceFen) {
                Toast.show('违约金不能超过出厂价', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return { result: false, type: 'damagePrice' };
            }
        }

        return { result: true, type: '' };
    }

    showCusNameInput = (data) => {
        if (this.state.bShowCusNameInput) {
            this.setState({ bShowCusNameInput: false, editCusNameMainIndex: null, editCusNameSubIndex: null, inputCusName: '' });
        } else {
            if (data && this.state.productSpecList[data.mIndex]) {
                var inputName = this.state.productSpecList[data.mIndex].productSpecs[data.sIndex].value;
                this.setState({ bShowCusNameInput: true, editCusNameMainIndex: data.mIndex, editCusNameSubIndex: data.sIndex, inputCusName: inputName });
            }
        }
    }

    btnCusType = () => {
        if (this.state.inputCusName.length == 0) {
            Toast.show('请填写名称', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
        }

        var productSpecs = [];
        if (this.state.editCusNameMainIndex == 0 && this.state.productSpecList[0]) {
            productSpecs = this.state.productSpecList[0].productSpecs;
        } else if (this.state.editCusNameMainIndex == 1 && this.state.productSpecList[1]) {
            productSpecs = this.state.productSpecList[1].productSpecs;
        }
        for (var i = 0; i < productSpecs.length; i++) {
            if (this.state.inputCusName == productSpecs[i].value) {
                Toast.show('不能添加重名', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return;
            }
        }

        productSpecs[this.state.editCusNameSubIndex].value = this.state.inputCusName;
        var productSpecsArr1 = this.state.productSpecList[0] ? this.state.productSpecList[0].productSpecs : [];
        var productSpecsArr2 = this.state.productSpecList[1] ? this.state.productSpecList[1].productSpecs : [];
        for (var i = 0; i < productSpecsArr1.length; i++) {
            if (productSpecsArr2.length > 0) {
                for (var j = 0; j < productSpecsArr2.length; j++) {
                    var name = productSpecsArr1[i].value + '-' + productSpecsArr2[j].value;
                    var skuArrIndex = i * productSpecsArr1.length + j;
                    if (this.state.skuArr[skuArrIndex]) {
                        this.state.skuArr[skuArrIndex].name = name;
                    }
                }
            } else {
                var name = productSpecsArr1[i].value;
                if (this.state.skuArr[i]) {
                    this.state.skuArr[i].name = name;
                }
            }
        }

        this.showCusNameInput();
    }

    btnBatchSet = () => {
        //设置sku
        for (var i = 0; i < this.state.skuArr.length; i++) {
            var item = this.state.skuArr[i];
            if (this.state.batchPrice && this.state.batchPrice.length > 0) {
                item.price = this.state.batchPrice;
            }
            if (this.state.batchStock && this.state.batchStock.length > 0) {
                item.stock = this.state.batchStock;
            }
            if (this.state.batchImg && this.state.batchImg.length > 0) {
                item.url = this.state.batchImg;
            }
            if (this.state.batchSuggestedPrice && this.state.batchSuggestedPrice.length > 0 && this.sourceType == 'agent') {
                item.suggestedPrice = this.state.batchSuggestedPrice;
            }
            if (this.state.batchDamagePrice && this.state.batchDamagePrice.length > 0 && this.productTypeCode == 'deposit' && this.returnAble == 1) {
                item.damagePrice = this.state.batchDamagePrice;
            }
            if (this.state.isLockInrewardBonus) {
                item.managerBonus = this.state.inrewardBatchManagerBonus
                item.bonus = this.state.inrewardBatchBonus
            }
        }

        this.showBatchInput();
    }

    btnSaveProduct = () => {
        if (!this.state.bShowSpecificationItemView) {
            return;
        }

        for (var i = 0; i < this.state.skuArr.length; i++) {
            var data = { price: this.state.skuArr[i].price, stock: this.state.skuArr[i].stock };
            if (this.sourceType == 'agent') {
                data.suggestedPrice = this.state.skuArr[i].suggestedPrice;
            }
            if (this.productTypeCode == 'deposit' && this.returnAble == 1) {
                data.damagePrice = this.state.skuArr[i].damagePrice;
            }
            var checkData = this.check(data);
            if (checkData.result == false) {
                if (this.refMap[i] && this.refMap[i][checkData.type]) {
                    this.refMap[i][checkData.type].setFocus();
                }
                this.setState({ warnShowSkuIndex: i });
                return;
            }
        }

        //操作埋点
        //AnalyticsUtil.eventCount('productMgr_edit_skusave');

        try {
            if (this.onPress) {
                var skuArr = [];
                for (var i = 0; i < this.state.skuArr.length; i++) {
                    var item = {};
                    item.url = this.state.skuArr[i].url;
                    item.stock = this.state.skuArr[i].stock;
                    item.price = util.yuan2fen(this.state.skuArr[i].price);
                    item.name = this.state.skuArr[i].name;
                    item.properties = this.state.skuArr[i].properties;
                    if (this.sourceType == 'agent') {
                        item.suggestedPrice = util.yuan2fen(this.state.skuArr[i].suggestedPrice);
                        if (item.suggestedPrice > util.getMaxPriceFen()) {
                            Toast.show('建议价不能大于' + util.fen2yuan(util.getMaxPriceFen(), true), {
                                duration: Toast.durations.SHORT,
                                position: Toast.positions.BOTTOM
                            })
                            return
                        }
                    }
                    if (this.productTypeCode == 'deposit') {
                        if (this.returnAble == 1) {
                            item.damagePrice = util.yuan2fen(this.state.skuArr[i].damagePrice);
                        } else if (this.returnAble == 0) {
                            item.damagePrice = '0';
                        }
                    }
                    if (this.state.isLockInrewardBonus) {
                        item.sharePartnerBonus = util.yuan2fen(this.state.skuArr[i].sharePartnerBonus)
                        item.causePartnerBonus = util.yuan2fen(this.state.skuArr[i].causePartnerBonus)
                    }
                    if (item.price > util.getMaxPriceFen()) {
                        Toast.show('价格不能大于' + util.fen2yuan(util.getMaxPriceFen(), true), {
                            duration: Toast.durations.SHORT,
                            position: Toast.positions.BOTTOM
                        })
                        return
                    }
                    skuArr.push(item);
                }
                var data = {
                    skuArr: skuArr,
                };
                //深拷贝
                data = JSON.parse(JSON.stringify(data));
                this.onPress(data);
            }
        } catch (e) {
        }

        this.exitView();
    }

    showBatchInput = () => {
        if (!this.state.bShowBatchInput) {
            //操作埋点
            //AnalyticsUtil.eventCount('productMgr_edit_skuallset');
        }

        this.setState({ bShowBatchInput: !this.state.bShowBatchInput, batchPrice: '', batchStock: '', batchSuggestedPrice: '', batchDamagePrice: '', batchImg: '' });
    }

    getSpecificationTypeView = (data, mainIndex) => {
        if (!data) {
            return null;
        }

        var ViewObj = [];

        var arr = [];
        arr = arr.concat(data.productSpecs);
        for (var i = 0; i < arr.length;) {
            var textView = [];
            for (var j = 0; j < 3; j++) {
                if (!arr[i]) {
                    i++;
                    break;
                }
                var marginLeft = (i % 3 == 0) ? 0 : Display.w1(10);
                textView.push(
                    <View key={j} style={[styles.centerView, { marginLeft: marginLeft, width: Display.w1(100), height: Display.w1(30), backgroundColor: '#E0EFFF', borderRadius: Display.w1(15) }]}
                    // onPress={press.onPress(this.showCusNameInput, {mIndex:mainIndex, sIndex:i})}
                    >
                        <TextView style={{ fontSize: 12, width: Display.w1(90), color: global_mainColor.mainColor, textAlign: 'center' }} ellipsizeMode={"tail"} numberOfLines={1}>{arr[i].value}</TextView>
                    </View>
                );
                i++;
            }
            var lineView = <View key={i} style={[styles.line, { marginBottom: Display.w1(20), marginLeft: Display.w1(15) }]}>
                {
                    textView
                }
            </View>
            ViewObj.push(lineView);
        }

        return (
            <View key={mainIndex}>
                <View style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
                    <TextView style={{ color: '#323232', fontSize: 16 }}>{data.name}</TextView>
                </View>
                {
                    ViewObj
                }
            </View>
        );
    }

    getSpecificationItemView = (data, index) => {
        if (!data) {
            return null;
        }

        // 事业合伙提成，共享合伙提成
        this.bonusSpeInputArr = []

        if (this.state.isLockInrewardBonus) {
            this.bonusSpeInputArr.push(
                <View key={0}>
                    <CopartnerSpeInputArr
                        name={'共享合伙人'}
                        placeholderval={'佣金金额'}
                        value={data.sharePartnerBonus + ''}
                        pressOnChangeText={(content) => {
                            data.sharePartnerBonus = content;
                            this.setState({ refresh: true, warnShowSkuIndex: -1 })
                        }}
                        pressOnRef={(ref) => {
                            if (this.refMap[index]) {
                                this.refMap[index]['sharePartnerBonus'] = ref
                            } else {
                                this.refMap[index] = { 'sharePartnerBonus': ref }
                            }
                        }}
                        index={index}
                        status={'ref'}
                    />
                </View>
            )
            this.bonusSpeInputArr.push(
                <View key={1}>
                    <CopartnerSpeInputArr
                        name={'事业合伙人'}
                        placeholderval={'佣金金额'}
                        value={data.causePartnerBonus + ''}
                        pressOnChangeText={(content) => {
                            data.causePartnerBonus = content;
                            this.setState({ refresh: true, warnShowSkuIndex: -1 })
                        }}
                        pressOnRef={(ref) => {
                            if (this.refMap[index]) {
                                this.refMap[index]['causePartnerBonus'] = ref
                            } else {
                                this.refMap[index] = { 'causePartnerBonus': ref }
                            }
                        }}
                        index={index}
                        status={'ref'}
                    />
                </View>
            )
        }

        return (
            <View style={{ paddingLeft: Display.w1(15), marginBottom: Display.w1(20) }}>
                <View style={[styles.line, styles.middle, { flexWrap: 'wrap' }]}>
                    <View style={{ marginRight: Display.w1(15), marginTop: Display.w1(15) }}>
                        <SpecInputFrame data={data.price} placeholder={'请输入出厂价'} typeText={'出厂价'} onChangeTextOnPress={(content) => { data.price = content; this.setState({ refresh: true, warnShowSkuIndex: -1 }); }}
                            ref={(ref) => {
                                if (this.refMap[index]) {
                                    this.refMap[index]['price'] = ref;
                                } else {
                                    this.refMap[index] = { 'price': ref };
                                }
                            }}
                        />
                    </View>
                    <View style={{ marginRight: Display.w1(15), marginTop: Display.w1(15) }}>
                        <SpecInputFrame data={data.stock} placeholder={"请输入库存"} typeText={"库存"} onChangeTextOnPress={(content) => { data.stock = content; this.setState({ refresh: true, warnShowSkuIndex: -1 }); }}
                            ref={(ref) => {
                                if (this.refMap[index]) {
                                    this.refMap[index]['stock'] = ref;
                                } else {
                                    this.refMap[index] = { 'stock': ref };
                                }
                            }}
                        />
                    </View>
                    {
                        this.sourceType == 'agent' ?
                            <View style={{ marginRight: Display.w1(15), marginTop: Display.w1(15) }}>
                                <SpecInputFrame data={data.suggestedPrice} placeholder={"请输入建议零售价"} typeText={"建议零售价"} onChangeTextOnPress={(content) => { data.suggestedPrice = content; this.setState({ refresh: true, warnShowSkuIndex: -1 }); }}
                                    ref={(ref) => {
                                        if (this.refMap[index]) {
                                            this.refMap[index]['suggestedPrice'] = ref;
                                        } else {
                                            this.refMap[index] = { 'suggestedPrice': ref };
                                        }
                                    }}
                                />
                            </View>
                            : null
                    }
                    {
                        this.productTypeCode == 'deposit' && this.returnAble == 1 ?
                            <View style={{ marginRight: Display.w1(15), marginTop: Display.w1(15) }}>
                                <SpecInputFrame data={data.damagePrice} placeholder={'请输入违约金'} typeText={'违约金'} onChangeTextOnPress={(content) => { data.damagePrice = content; this.setState({ refresh: true, warnShowSkuIndex: -1 }); }}
                                    ref={(ref) => {
                                        if (this.refMap[index]) {
                                            this.refMap[index]['damagePrice'] = ref;
                                        } else {
                                            this.refMap[index] = { 'damagePrice': ref };
                                        }
                                    }}
                                />
                            </View>
                            : null
                    }
                    <View style={{ width: '100%', paddingHorizontal: Display.w1(10), marginTop: Display.w1(15), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' }}>
                        {
                            this.bonusSpeInputArr && this.bonusSpeInputArr.length > 0 ?
                                this.bonusSpeInputArr
                                : null
                        }
                    </View>
                </View>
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

        var bWarn = false;
        if (this.state.warnShowSkuIndex == index) {
            bWarn = true;
        }

        return (
            <View key={index}>
                <View style={{ height: Display.w1(5), backgroundColor: "#f4f4f4" }} />
                <View style={[styles.middle, styles.line, { height: Display.w1(62), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
                    <TextView style={{ fontSize: 14, color: '#323232' }}>{data.name}</TextView>
                    {
                        bWarn ?
                            <Image style={{ height: Display.w1(15), width: Display.w1(15), marginLeft: Display.w1(10), tintColor: '#f60b15' }} source={require("../img/task/Personaldetails_normal_report.png")} />
                            : null
                    }
                    <View style={styles.flex} />
                    <View style={styles.centerView}>
                        <SpecificationMediaEditor key={"" + 0}
                            isCompress={true}
                            borderColor={"#a0a0a0"}
                            textIntro={''}
                            width={Display.w1(35)} height={Display.w1(35)} mediaType={'image'} showAdd={true} showDelete={true}
                            source={{ uri: data.url }} data={0}
                            count={1}
                            onSave={
                                (index, url) => {
                                    data.url = url; this.setState({ refresh: true });
                                }
                            } upload={api.uploadFile} uploads={api.uploadFiles}
                            uploadPath={'merchant/event'} />
                        {
                            data.url && data.url.length > 0 ?
                                null
                                :
                                <TextView style={{ fontSize: 10, color: '#a0a0a0' }}>添加图片</TextView>
                        }
                    </View>
                </View>
                <View style={{ height: 1, marginLeft: Display.w1(15), backgroundColor: "#eeeeee" }} />
                {
                    this.getSpecificationItemView(this.state.skuArr[index], index)
                }
            </View>
        );
    }

    renderSpecificationView = () => {
        var arr = [];

        for (var i = 0; i < this.state.skuArr.length; i++) {
            if (!this.state.bShowSpecificationItemView && i > BeginShowSpecificationItemCount - 1) {
                break;
            }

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

    renderContentView = () => {
        var speArr = [];
        if (this.state.productSpecList[0]) {
            speArr.push(this.getSpecificationTypeView(this.state.productSpecList[0], 0));
        }
        if (this.state.productSpecList[1]) {
            speArr.push(<View style={{ height: 1, backgroundColor: '#eee' }} key={'i'} />);
            speArr.push(this.getSpecificationTypeView(this.state.productSpecList[1], 1));
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={this.sourceTypeString + '价格'} />
                <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps={'handled'}>
                    {
                        speArr
                    }
                    <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                    <View style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
                        <TextView style={{ fontSize: 16, color: '#323232' }}>规格和库存</TextView>
                        <View style={styles.flex} />
                        <TouchableOpacity onPress={press.onPress(this.showBatchInput)}>
                            <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>批量设置</TextView>
                        </TouchableOpacity>
                    </View>
                    {
                        this.renderSpecificationView()
                    }
                </ScrollView>
                <View style={[styles.middle]}>
                    <TouchableOpacity style={[styles.centerView, { width: Display.w1(345), height: Display.w1(44), marginTop: Display.w1(35), marginBottom: Display.w1(35), borderRadius: Display.w1(22), backgroundColor: global_mainColor.mainColor }]}
                        onPress={press.onPress(this.btnSaveProduct)}
                    >
                        <TextView style={{ fontSize: 18, color: '#ffffff', fontWeight: '600' }}>保存修改</TextView>
                    </TouchableOpacity>
                </View>
                {/*自定义输入框*/}
                {
                    this.state.bShowCusNameInput ?
                        <TouchableOpacity style={[styles.absolute, styles.centerView, { width: '100%', height: '100%', backgroundColor: '#8F8F8F70' }]} activeOpacity={1}
                        >
                            <View style={[styles.centerView, { width: Display.w1(300), height: Display.w1(200), borderRadius: 6, backgroundColor: '#fff' }]}>
                                <View style={[styles.centerView, { width: '100%' }]}>
                                    <TextView style={{ fontSize: 16, color: '#323232' }}>自定义</TextView>
                                    <TouchableOpacity style={[styles.absolute, { right: Display.w1(10) }]} onPress={press.onPress(this.showCusNameInput)}>
                                        <TextView style={{ fontSize: 12, color: '#323232' }}>关闭</TextView>
                                    </TouchableOpacity>
                                </View>
                                <View style={{ borderWidth: 1, borderRadius: 6, borderColor: '#a0a0a0', marginTop: Display.w1(20) }}>
                                    <TextInput underlineBottom={5} placeholder={"请输入"} placeholderTextColor={"#a0a0a0"}
                                        value={this.state.inputCusName}
                                        onChangeText={(context) => { this.setState({ inputCusName: context }); }}
                                        style={[{ fontSize: 14, color: '#999999', width: Display.w1(200), height: Display.w1(40) }]}
                                        autoFocus={true}
                                    />
                                </View>
                                <View style={[styles.line, styles.centerView, { marginTop: Display.w1(20) }]}>
                                    <TouchableOpacity style={[styles.centerView, { backgroundColor: global_mainColor.mainColor, width: '60%', height: Display.w1(40), borderRadius: 6 }]} onPress={this.btnCusType}>
                                        <TextView style={{ color: '#fff', fontSize: 16 }}>确定</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableOpacity>
                        : null
                }
                {
                    this.state.bShowBatchInput ?
                        <View style={[styles.absolute, styles.centerView, { width: '100%', height: '100%', backgroundColor: '#8F8F8F70' }]} activeOpacity={1}>
                            <View style={[{ width: Display.w1(280), paddingBottom: Display.w1(20), borderRadius: 3, backgroundColor: '#fff' }]}>
                                <View style={[styles.line, styles.centerView, { height: Display.w1(50) }]}>
                                    <TextView style={{ fontSize: 16, color: '#323232' }}>批量设置</TextView>
                                    <TouchableOpacity style={[styles.absolute, styles.centerView, { right: 0, width: Display.w1(40), height: '100%' }]} onPress={press.onPress(this.showBatchInput)}>
                                        <ActionX stroke={'#808080'} width={Display.w1(10)} height={Display.w1(10)} onPress={this.showBatchInput} />
                                    </TouchableOpacity>
                                </View>
                                <View style={{ height: 1, backgroundColor: '#eee' }} />
                                <View style={[styles.line, styles.middle, { height: Display.w1(45) }]}>
                                    <TextView style={{ fontSize: 14, color: '#323232', marginLeft: Display.w1(15) }}>出厂价</TextView>
                                    <View style={{ height: Display.w1(15), marginLeft: Display.w1(15), width: 1, marginRight: Display.w1(15), backgroundColor: '#eee' }} />
                                    <TextView style={{ fontSize: 14, color: '#323232' }}>¥</TextView>
                                    <TextInput onChangeText={(content) => { this.setState({ batchPrice: content }); }}
                                        keyboardType="numeric"
                                        placeholder={'输入出厂价'} underlineColor='#32323200'
                                        placeholderTextColor={"#a0a0a0"}
                                        value={this.state.batchPrice}
                                        style={[{
                                            flex: 1,
                                            width: Display.w1(150),
                                            height: Display.w1(40),
                                            fontSize: 14,
                                            color: '#323232'
                                        }]}
                                    />
                                </View>
                                <View style={{ height: 1, backgroundColor: '#eee', marginLeft: Display.w1(15), marginRight: Display.w1(15) }} />
                                <View style={[styles.line, styles.middle, { height: Display.w1(45) }]}>
                                    <TextView style={{ fontSize: 14, color: '#323232', marginLeft: Display.w1(15) }}>库存</TextView>
                                    <View style={{ height: Display.w1(15), marginLeft: Display.w1(15), width: 1, marginRight: Display.w1(15), backgroundColor: '#eee' }} />
                                    <TextInput onChangeText={(content) => { this.setState({ batchStock: content }); }}
                                        keyboardType="numeric"
                                        placeholder={'输入库存'} underlineColor='#32323200'
                                        placeholderTextColor={"#a0a0a0"}
                                        value={this.state.batchStock}
                                        style={[{
                                            flex: 1,
                                            width: Display.w1(150),
                                            height: Display.w1(40),
                                            fontSize: 14,
                                            color: '#323232'
                                        }]}
                                    />
                                </View>
                                {
                                    this.sourceType == 'agent' ?
                                        <View>
                                            <View style={{ height: 1, backgroundColor: '#eee', marginLeft: Display.w1(15), marginRight: Display.w1(15) }} />
                                            <View style={[styles.line, styles.middle, { height: Display.w1(45) }]}>
                                                <TextView style={{ fontSize: 14, color: '#323232', marginLeft: Display.w1(15) }}>建议零售价</TextView>
                                                <View style={{ height: Display.w1(15), marginLeft: Display.w1(15), width: 1, marginRight: Display.w1(15), backgroundColor: '#eee' }} />
                                                <TextView style={{ fontSize: 14, color: '#323232' }}>¥</TextView>
                                                <TextInput onChangeText={(content) => { this.setState({ batchSuggestedPrice: content }); }}
                                                    keyboardType="numeric"
                                                    placeholder={'输入建议零售价'} underlineColor='#32323200'
                                                    placeholderTextColor={"#a0a0a0"}
                                                    value={this.state.batchSuggestedPrice}
                                                    style={[{
                                                        flex: 1,
                                                        width: Display.w1(150),
                                                        height: Display.w1(40),
                                                        fontSize: 14,
                                                        color: '#323232'
                                                    }]}
                                                />
                                            </View>
                                        </View>
                                        :
                                        null
                                }
                                {
                                    this.productTypeCode == 'deposit' && this.returnAble == 1 ?
                                        <View>
                                            <View style={{ height: 1, backgroundColor: '#eee', marginLeft: Display.w1(15), marginRight: Display.w1(15) }} />
                                            <View style={[styles.line, styles.middle, { height: Display.w1(45) }]}>
                                                <TextView style={{ fontSize: 14, color: '#323232', marginLeft: Display.w1(15) }}>{'违约金'}</TextView>
                                                <View style={{ height: Display.w1(15), marginLeft: Display.w1(15), width: 1, marginRight: Display.w1(15), backgroundColor: '#eee' }} />
                                                <TextView style={{ fontSize: 14, color: '#323232' }}>¥</TextView>
                                                <TextInput onChangeText={(content) => { this.setState({ batchDamagePrice: content }); }}
                                                    keyboardType="numeric"
                                                    placeholder={'输入违约金'} underlineColor='#32323200'
                                                    placeholderTextColor={"#a0a0a0"}
                                                    value={this.state.batchDamagePrice}
                                                    style={[{
                                                        flex: 1,
                                                        width: Display.w1(150),
                                                        height: Display.w1(40),
                                                        fontSize: 14,
                                                        color: '#323232'
                                                    }]}
                                                />
                                            </View>
                                        </View>
                                        :
                                        null
                                }
                                <View style={{ height: 1, marginLeft: Display.w1(15), marginRight: Display.w1(15), backgroundColor: '#eee' }} />
                                {
                                    this.state.isLockInrewardBonus ?
                                        <React.Fragment>
                                            <BatchSpeInputArr
                                                name={'事业合伙人'}
                                                value={this.state.inrewardBatchManagerBonus}
                                                placeholder={'佣金金额'}
                                                pressOnChangeText={(content) => {
                                                    this.setState({ inrewardBatchManagerBonus: content })
                                                }}
                                            />
                                            <BatchSpeInputArr
                                                name={'共享合伙人'}
                                                value={this.state.inrewardBatchBonus}
                                                placeholder={'佣金金额'}
                                                pressOnChangeText={(content) => {
                                                    this.setState({ inrewardBatchBonus: content })
                                                }}
                                            />
                                        </React.Fragment> : null
                                }
                                <View style={{ height: 1, marginLeft: Display.w1(15), marginRight: Display.w1(15), backgroundColor: '#eee' }} />
                                <View style={[styles.line, styles.middle, { height: Display.w1(45), paddingRight: Display.w1(15) }]}>
                                    <TextView style={{ fontSize: 14, color: '#323232', marginLeft: Display.w1(15) }}>上传图片</TextView>
                                    <View style={styles.flex} />
                                    <View style={styles.centerView}>
                                        <SpecificationMediaEditor key={"" + 0}
                                            isCompress={true}
                                            borderColor={"#a0a0a0"}
                                            textIntro={''}
                                            width={Display.w1(35)} height={Display.w1(35)} mediaType={'image'} showAdd={true} showDelete={true}
                                            source={{ uri: this.state.batchImg }} data={0}
                                            count={1}
                                            onSave={
                                                (index, url) => {
                                                    this.setState({ batchImg: url });
                                                }
                                            } upload={api.uploadFile} uploads={api.uploadFiles}
                                            uploadPath={'merchant/event'} />
                                    </View>
                                </View>
                                <View style={[styles.line, styles.centerView, { marginTop: Display.w1(30) }]}>
                                    <TouchableOpacity style={[styles.centerView, { backgroundColor: global_mainColor.mainColor, width: Display.w1(250), height: Display.w1(40), borderRadius: 6 }]} onPress={this.btnBatchSet}>
                                        <TextView style={{ color: '#fff', fontSize: 16 }}>确定</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                        : null
                }
            </View>
        );
    }

    render() {
        return (
            <View style={{ flex: 1 }}>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    };
}
export default ProductEditSpecificationVirtual;
