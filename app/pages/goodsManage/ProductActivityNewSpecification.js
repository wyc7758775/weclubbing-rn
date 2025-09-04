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
    Dimensions,
    DeviceEventEmitter,
    Platform,
    PixelRatio,
    Image,
    Text
} from 'react-native'

import Toast from "react-native-root-toast"
import RNMediaPicker from "react-native-media-picker"


import styles from "../../core/styles"
import NavView from '../../core/NavView'
import press from "../../core/press"
import api from "../../core/api"
import util from "../../core/util"
import ScrollView from "../../component/scrollview"
import Display from "../../core/Display"
import TextView from "../../component/TextView"
import ActionX from "../../component/ActionX"
import TitleBar from "../../component/TitleBar"
import TextInput from "../../component/textinput"
import SpecInputFrame from "../../group/SpecInputFrame"
import MultiView from "../../component/multiview"
import SpecificationMediaEditor from "../../group/SpecificationMediaEditor"
import constant from "../../core/constant"
//import AnalyticsUtil from "../../AnalyticsUtil"
import { BatchSpeInputArr, CopartnerSpeInputArr, Dividing } from "./components/ComponentByGoodManage"
import { has365 } from './assets/util';

const screenW = Dimensions.get('window').width
const screenH = Dimensions.get('window').height
const dismissKeyboard = require('dismissKeyboard')
// 最开始进入界面时显示的sku item数量
const BeginShowSpecificationItemCount = 9

// 货源代理编辑规格
class ProductActivityNewSpecification extends NavView {

    constructor(props) {
        super(props)
        const navRouterParams = this.props.navigation.state.params

        this.activityType = null  // 活动类型
        this.sourceType = null // 货源类型
        this.productCode = null
        this.bIsSelf_Sell = false // 是不是自卖
        let productSpecList = []
        let isLockSku = 0
        let isLockInrewardBonus = 0
        if (navRouterParams) {
            this.activityType = navRouterParams.activityType || null
            this.sourceType = navRouterParams.sourceType || null
            this.productCode = navRouterParams.productCode || null
            this.bIsSelf_Sell = navRouterParams.bIsSelf_Sell || null
            productSpecList = navRouterParams.productSpecList || []
            isLockSku = navRouterParams.isLockSku,
            isLockInrewardBonus = navRouterParams.isLockInrewardBonus
        }
        // 接收的单位是分
        let universalRebate_bonus = ''
        let skuArr = []
        if (navRouterParams && navRouterParams.skuArr) {
            console.log(navRouterParams)
            skuArr = JSON.parse(JSON.stringify(navRouterParams.skuArr))
            for (var i = 0; i < skuArr.length; i++) {
                skuArr[i].price = util.fen2yuan(skuArr[i].price, true)
                skuArr[i].url = skuArr[i].url
                if (skuArr[i].internalPrice) {
                    skuArr[i].internalPrice = util.fen2yuan(skuArr[i].internalPrice, true)
                }
                if (skuArr[i].bonus) {
                    skuArr[i].bonus = util.fen2yuan(skuArr[i].bonus, true)
                }
                if (skuArr[i].managerBonus) {
                    skuArr[i].managerBonus = util.fen2yuan(skuArr[i].managerBonus, true)
                }
                if (skuArr[i].channelPrice) {
                    skuArr[i].channelPrice = util.fen2yuan(skuArr[i].channelPrice, true)
                }
                if (skuArr[i].universalRebate_bonus) {
                    universalRebate_bonus = util.fen2yuan(skuArr[i].universalRebate_bonus, true)
                    skuArr[i].universalRebate_bonus = util.fen2yuan(skuArr[i].universalRebate_bonus, true)
                }
                if (skuArr[i].referencePrice) {
                    skuArr[i].referencePrice = util.fen2yuan(skuArr[i].referencePrice, true)
                }
                if (this.sourceType == 'agent' && skuArr[i].suggestedPrice) {
                    skuArr[i].suggestedPrice = util.fen2yuan(skuArr[i].suggestedPrice, true)
                }
            }
        }

        this.onPress = null;
        if (navRouterParams && navRouterParams.onPress) {
            this.onPress = navRouterParams.onPress;
        }

        // 优惠金额(单位元)
        this.discountPrice = null
        if (navRouterParams && navRouterParams.discountPrice) {
            this.discountPrice = navRouterParams.discountPrice
        }
        this.isBranchStore = api.d.user && (api.d.user.merchantType === 'branchStore')
        this.state = {
            status: 'content',
            refresh: false,
            bShowBatchInput: false,
            batchPrice: '',
            batchBonus: '',
            batchManagerBonus: '',
            batchInternalPrice: '',
            batchReferencePrice: '',
            batchStock: '',
            skuArr: skuArr,
            productSpecList: productSpecList,
            universalRebate_bonus: universalRebate_bonus,//全民赚佣
            warnShowSkuIndex: -1,
            bShowSpecificationItemView: skuArr.length > BeginShowSpecificationItemCount ? false : true, // sku条数大于30时延迟显示
            isSelfSellCopy: navRouterParams.isSelfSellCopy,
            isEditable: !(!this.bIsSelf_Sell && isLockSku), // 如果是代理商的的商品 还有isLockSku为1 就不能编辑
            isLockInrewardBonus: isLockInrewardBonus
        }

        this.priceStr = '零售价'
        this.refMap = {}
        this.ref_universalRebate_bonus = null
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
        //保证只有出现一个.而没有多个
        s = s.replace(/\.{2,}/g, ".");
        //保证.只出现一次，而不能出现两次以上
        s = s.replace(".", "$#$").replace(/\./g, "").replace("$#$", ".");
        return s;
    }

    chooseBatchImg = () => {
        if (this.state.status == "loading") return;
        let wi = 1080;
        let hi = 1080;

        let w = screenW;
        let h = Math.floor(w * hi / wi);
        RNMediaPicker.showImagePicker({
            count: 1,
            isCamera: true,
            isCrop: false,
            CropW: wi,
            CropH: hi,
            isGif: false,
            showCropCircle: false,
            circleCropRadius: 0,
            showCropFrame: true,
            showCropGrid: false,
            quality: 90
        }, (err, files) => {
            if (!err) {
                var list = [];
                for (var i = 0; i < files.length; i++) {
                    list.push(files[i].uri);
                }
                api.uploadImages(list, 'merchant/sku', wi, hi,
                    (status, resultCode, message, data) => {
                        if (data) {
                            var url = this.getUrl(data[0]);
                            this.setState({ batchImg: url });
                        }
                    },
                    this.editMediaError
                );
            }
        });
    }

    editMediaSuccess = (data, index) => {
        var arr = [];
        if (data) {
            var url = this.getUrl(data[0]);
            this.state.skuArr[index].url = url;
            this.setState({ refresh: true });
        }
    };

    getUrl = (data) => {
        if (data.oss) {
            return data.oss;
        } else {
            return data.url;
        }
    };

    editMediaError = (status, resultCode, message, data) => {
        Toast.show('编辑错误！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    };

    checkPrice = (data, isBatchSet) => {
        if (data.price.length == 0) {
            Toast.show('请填写' + this.priceStr, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return { result: false, type: 'price' };
        }
        if (!util.checkYuan(data.price)) {
            return { result: false, type: 'price' };
        }
        var maxFen = util.getMaxPriceFen();
        var priceFen = util.yuan2fen(data.price);
        priceFen = parseInt(priceFen);
        if (priceFen > maxFen) {
            Toast.show(this.priceStr + '不能超过' + util.fen2yuan(maxFen, true), {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
            return { result: false, type: 'price' };
        }
        if ((this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate') && !isBatchSet) {
            if (this.state.universalRebate_bonus.length == 0) {
                Toast.show('请填写全民赚佣', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return { result: false, type: 'universalRebate_bonus' };
            }
            if (!util.checkYuan(this.state.universalRebate_bonus)) {
                return { result: false, type: 'universalRebate_bonus' };
            }
        }
        if (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') {
            if (!this.state.isLockInrewardBonus && !has365()) {
                if (!data.bonus || data.bonus.length == 0 ) {
                    Toast.show('请填写共享合伙人佣金', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    return { result: false, type: 'bonus' };
                }
                // if (!util.checkYuan(data.bonus)) {
                //     return { result: false, type: 'bonus' }
                // }
    
                if (!data.managerBonus || data.managerBonus.length == 0 || data.managerBonus.length == 0 ) {
                    Toast.show('请填写事业合伙人佣金', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    return { result: false, type: 'managerBonus' };
                }
                // if (!util.checkYuan(data.managerBonus)) {
                //     return { result: false, type: 'managerBonus' }
                // }
            }
            
            if (this.activityType == 'inneraddrebate') {
                if (!data.internalPrice || data.internalPrice.length == 0) {
                    Toast.show('请填写零售价', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    return { result: false, type: 'internalPrice' };
                }
                if (!util.checkYuan(data.internalPrice)) {
                    return { result: false, type: 'internalPrice' };
                }
                var priceFen = util.yuan2fen(data.internalPrice);
                priceFen = parseInt(priceFen);
                if (priceFen > maxFen) {
                    Toast.show('零售价不能超过' + util.fen2yuan(maxFen, true), {
                        duration: Toast.durations.SHORT,
                        position: Toast.positions.BOTTOM
                    });
                    return { result: false, type: 'internalPrice' };
                }
            }
        }
        return { result: true, type: '' };
    }

    check = (data) => {
        //检查金额，佣金，库存是否填写
        var checkPriceData = this.checkPrice(data, false);
        if (!checkPriceData.result) {
            return { result: false, type: checkPriceData.type };
        }

        //判断金额是否正确
        //新增货源或仓储
        if (this.activityType == 'original' || this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate' || this.activityType == 'inreward') {
            //新增自卖活动-四种玩法
            //计算收益
            var earningsData = this.getEarnings(data);
            var earningsFen = earningsData.earningsFen;        //三种活动玩法的收益
            var inner_earningsFen = earningsData.inner_earningsFen;  //多玩法-名片商城收益
            var rebate_earningsFen = earningsData.rebate_earningsFen; //多玩法-全民赚佣收益
            if (this.activityType == 'inneraddrebate') {
                if (inner_earningsFen < 0) {
                    Toast.show('名片商城收益必须大于0', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    return { result: false, type: 'internalPrice' };
                } else if (rebate_earningsFen < 0) {
                    Toast.show('全民赚佣收益必须大于0', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    return { result: false, type: 'price' };
                }
            } else {
                if (earningsFen < 0) {
                    Toast.show('收益必须大于0', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    return { result: false, type: 'price' };
                }
            }
        }

        return { result: true, type: '' };
    }

    btnBatchSet = () => {
        // 操作埋点
        if (this.activityType == 'original') {
            //AnalyticsUtil.eventCount('example_setAllskuSave_or')
        } else if (this.activityType == 'universalRebate') {
            //AnalyticsUtil.eventCount('example_setAllskuSave_re')
        } else if (this.activityType == 'inreward') {
            //AnalyticsUtil.eventCount('example_setAllskuSave_in')
        } else if (this.activityType == 'inneraddrebate') {
            //AnalyticsUtil.eventCount('example_setAllskuSave_com')
        }

        // 设置sku
        for (let i = 0; i < this.state.skuArr.length; i++) {
            var item = this.state.skuArr[i];
            if (this.state.batchPrice && this.state.batchPrice.length > 0) {
                item.price = this.state.batchPrice;
            }
            if (this.state.batchReferencePrice && this.state.batchReferencePrice.length > 0) {
                item.referencePrice = this.state.batchReferencePrice
            }
            if (this.state.batchStock) {
                item.stock = this.state.batchStock
            }
            if (this.state.batchBonus && this.state.batchBonus.length > 0 && (this.activityType == 'inreward' || this.activityType == 'inneraddrebate')) {
                if (this.state.isLockInrewardBonus) {
                    item.sharePartnerBonus = this.state.batchBonus
                } else{
                    item.bonus = this.state.batchBonus;
                }
            }
            if (this.state.batchManagerBonus && this.state.batchManagerBonus.length > 0 && (this.activityType == 'inreward' || this.activityType == 'inneraddrebate')) {
                if (this.state.isLockInrewardBonus) {
                    item.causePartnerBonus = this.state.batchManagerBonus
                } else{
                    item.managerBonus = this.state.batchManagerBonus;
                }
            }
            if (this.state.batchInternalPrice && this.state.batchInternalPrice.length > 0 && this.activityType == 'inneraddrebate') {
                item.internalPrice = this.state.batchInternalPrice;
            }
            if (this.state.batchImg && this.state.batchImg.length > 0) {
                item.url = this.state.batchImg
            }
        }

        this.showBatchInput();
    }

    btnSaveProduct = () => {
        if (!this.state.bShowSpecificationItemView) {
            return
        }
        if (this.onPress) {
            let skuArr = []
            for (let i = 0; i < this.state.skuArr.length; i++) {
                let checkData = this.check(this.state.skuArr[i])
                if (checkData.result == false) {
                    if (checkData.type == 'universalRebate_bonus' && this.ref_universalRebate_bonus) {
                        this.ref_universalRebate_bonus.setFocus()
                    } else if (this.refMap[i] && this.refMap[i][checkData.type]) {
                        this.refMap[i][checkData.type].setFocus()
                    }
                    this.setState({ warnShowSkuIndex: i })
                    return;
                }

                let item = {
                    url: this.state.skuArr[i].url,
                    name: this.state.skuArr[i].name,
                    stock: this.state.skuArr[i].stock,
                    price: util.yuan2fen(this.state.skuArr[i].price),
                    properties: this.state.skuArr[i].properties,
                    referencePrice: this.state.skuArr[i].referencePrice,
                }

                if (this.sourceType == 'agent' && this.state.skuArr[i].suggestedPrice) {
                    item.suggestedPrice = util.yuan2fen(this.state.skuArr[i].suggestedPrice)
                }
                if ((this.activityType == 'inreward' || this.activityType == 'inneraddrebate') && this.state.skuArr[i].bonus && !this.state.isLockInrewardBonus) {
                    item.bonus = util.yuan2fen(this.state.skuArr[i].bonus)
                }
                if ((this.activityType == 'inreward' || this.activityType == 'inneraddrebate') && this.state.skuArr[i].managerBonus && !this.state.isLockInrewardBonus) {
                    item.managerBonus = util.yuan2fen(this.state.skuArr[i].managerBonus)
                }
                if (this.state.isLockInrewardBonus) {
                    item.causePartnerBonus = this.state.skuArr[i].causePartnerBonus
                    item.sharePartnerBonus = this.state.skuArr[i].sharePartnerBonus
                }
                if (this.activityType == 'inneraddrebate') {
                    item.internalPrice = util.yuan2fen(this.state.skuArr[i].internalPrice)
                }
                if (this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate') {
                    item.universalRebate_bonus = util.yuan2fen(this.state.universalRebate_bonus)
                }

                if (this.state.skuArr[i].suggestedPriceYuan) {
                    item.suggestedPriceYuan = this.state.skuArr[i].suggestedPriceYuan
                }
                if (this.state.skuArr[i].priceYuan) {
                    item.priceYuan = this.state.skuArr[i].priceYuan
                }
                if (this.state.skuArr[i].referencePrice) {
                    item.referencePrice = util.yuan2fen(this.state.skuArr[i].referencePrice, true)
                }
                skuArr.push(item)
            }
            let data = {
                skuArr: skuArr, // 接口sku数组
            }
            // 深拷贝
            data = JSON.parse(JSON.stringify(data))
            this.onPress(data)
        }
        this.exitView()
    }

    showBatchInput = () => {
        // 操作埋点
        if (!this.state.bShowBatchInput) {
            if (this.activityType == 'original') {
                //AnalyticsUtil.eventCount('example_setAllsku_or')
            } else if (this.activityType == 'universalRebate') {
                //AnalyticsUtil.eventCount('example_setAllsku_re')
            } else if (this.activityType == 'inreward') {
                //AnalyticsUtil.eventCount('example_setAllsku_in')
            } else if (this.activityType == 'inneraddrebate') {
                //AnalyticsUtil.eventCount('example_setAllsku_com')
            }
        }

        this.setState({
            bShowBatchInput: !this.state.bShowBatchInput,
            batchPrice: '',
            batchBonus: '',
            batchManagerBonus: '',
            batchInternalPrice: '',
            batchImg: '',
        })
    }

    // 计算收益（传入单位元）
    getEarnings = (data) => {
        const { isSelfSellCopy } = this.state
        var earningsFen = 0 // 三种活动玩法的收益
        var inner_earningsFen = 0 // 多玩法-名片商城收益
        var rebate_earningsFen = 0 // 多玩法-全民赚佣收益

        var priceFen = parseFloat(data.price);
        priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen);
        priceFen = parseInt(priceFen);
        earningsFen = priceFen;
        // 先减出厂价
        var priceYuanFen = parseFloat(data.priceYuan)
        priceYuanFen = isNaN(priceYuanFen) ? 0 : util.yuan2fen(priceYuanFen);
        priceYuanFen = parseInt(priceYuanFen);
        if (!isSelfSellCopy) {
            earningsFen -= priceYuanFen; // !复制发布的情况下，不需要减掉原价的。一键发布、货源发布自卖还是需要减掉出厂价的
        }
        if (this.activityType == 'universalRebate') {
            var universalRebate_bonusFen = parseFloat(this.state.universalRebate_bonus);
            universalRebate_bonusFen = isNaN(universalRebate_bonusFen) ? 0 : util.yuan2fen(universalRebate_bonusFen);
            universalRebate_bonusFen = parseInt(universalRebate_bonusFen);
            earningsFen -= universalRebate_bonusFen;
        }

        if (this.activityType == 'inreward') {
            // 名片商城 -> 判断共享合伙人 + 事业合伙人 + 出厂价 < = 零售价
            let managerBonusFen = parseFloat(data.managerBonus)
            managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen)
            managerBonusFen = parseInt(managerBonusFen)
            earningsFen -= managerBonusFen
            // 名片商城 - 共享合伙人
            let bonusFen = parseFloat(data.bonus)
            bonusFen = isNaN(bonusFen) ? 0 : util.yuan2fen(bonusFen)
            bonusFen = parseInt(bonusFen)
            earningsFen -= bonusFen

        }

        // 收益扣除优惠金额
        if (this.discountPrice) {
            var discountPriceFen = parseFloat(this.discountPrice);
            discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);
            discountPriceFen = parseInt(discountPriceFen);

            if (this.activityType == 'inneraddrebate') {
                inner_earningsFen -= discountPriceFen;
                rebate_earningsFen -= discountPriceFen;
            } else {
                earningsFen -= discountPriceFen;
            }
        }

        return { earningsFen: earningsFen, inner_earningsFen: inner_earningsFen, rebate_earningsFen: rebate_earningsFen };
    }

    flatListItem = (data) => {
        var item = data.item;
        return this.getSpecificationItemView(item, data.index);
    }

    _keyExtractor = (item, index) => {
        return '' + index;
    }

    clickKeyboard = () => {
        dismissKeyboard();
    }

    getBatchInputView = () => {
        let pricePlaceholder = this.state.isEditable ? "输入零售价" : '零售价不能编辑'
        let priceTypeText = "零售价"

        let bonusInputView = <View></View>
        if ((this.activityType === 'inreward' || this.activityType === 'inneraddrebate') && !has365()) {
            bonusInputView = (
                <React.Fragment>
                    <Dividing />
                    <BatchSpeInputArr
                        editable={!this.state.isLockInrewardBonus}
                        name={'共享合伙人'}
                        value={this.state.batchBonus}
                        pressOnChangeText={(content) => {
                            this.setState({ batchBonus: content })
                        }}
                    />
                    <Dividing />
                    <BatchSpeInputArr
                        editable={!this.state.isLockInrewardBonus}
                        name={'事业合伙人'}
                        value={this.state.batchManagerBonus}
                        pressOnChangeText={(content) => {
                            this.setState({ batchManagerBonus: content })
                        }}
                    />
                </React.Fragment>)
        }

        return (
            <TouchableOpacity onPress={press.onPress(this.clickKeyboard)} style={[styles.absolute, styles.centerView, {
                width: '100%',
                height: '100%',
                backgroundColor: 'rgba(10, 10, 10, 0.8)'
            }]} activeOpacity={1}>
                <View style={[{
                    width: Display.w1(280),
                    borderRadius: 3,
                    backgroundColor: '#fff',
                    marginBottom: Display.w1(40),
                    height: Display.w1(400)
                }]}>
                    <View style={[styles.line, styles.centerView, { height: Display.w1(50) }]}>
                        <TextView style={{ fontSize: 16, color: '#323232' }}>批量设置</TextView>
                        <TouchableOpacity style={[styles.absolute, styles.centerView, {
                            right: 0,
                            width: Display.w1(40),
                            height: '100%'
                        }]} onPress={press.onPress(this.showBatchInput)}>
                            <ActionX stroke={'#808080'} width={Display.w1(10)} height={Display.w1(10)}
                                onPress={this.showBatchInput} />
                        </TouchableOpacity>
                    </View>
                    <ScrollView>
                        <View style={{ height: 1, backgroundColor: '#eee' }} />
                        <View style={[styles.line, styles.middle, { height: Display.w1(45) }]}>
                            <TextView style={{
                                fontSize: 14,
                                color: '#323232',
                                marginLeft: Display.w1(15)
                            }}>{priceTypeText}</TextView>
                            <View style={{
                                height: Display.w1(15),
                                marginLeft: Display.w1(15),
                                width: 1,
                                marginRight: Display.w1(15),
                                backgroundColor: '#eee'
                            }} />
                            <TextView style={{ fontSize: 14, color: '#323232' }}>¥</TextView>
                            <TextInput
                                onChangeText={(content) => {
                                    this.setState({ batchPrice: content });
                                }}
                                editable={this.isBranchStore? !this.state.isLockInrewardBonus : this.state.isEditable}
                                keyboardType="numeric"
                                placeholder={pricePlaceholder} underlineColor='#32323200'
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
                        <View style={[styles.line, styles.middle, { height: Display.w1(45) }]}>
                            <TextView style={{
                                fontSize: 14,
                                color: '#323232',
                                marginLeft: Display.w1(15)
                            }}>{'参考价'}</TextView>
                            <View style={{
                                height: Display.w1(15),
                                marginLeft: Display.w1(15),
                                width: 1,
                                marginRight: Display.w1(15),
                                backgroundColor: '#eee'
                            }} />
                            <TextView style={{ fontSize: 14, color: '#323232', marginRight: Display.w1(3) }}>¥</TextView>
                            <TextInput onChangeText={(content) => {
                                this.setState({ batchReferencePrice: content });
                            }}
                                keyboardType="numeric"
                                placeholder={'(选填)'} underlineColor='#32323200'
                                placeholderTextColor={"#a0a0a0"}
                                value={this.state.batchReferencePrice}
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
                            this.bIsSelf_Sell ?
                                <View style={[styles.line, styles.middle, { height: Display.w1(45) }]}>
                                    <TextView style={{
                                        fontSize: 14,
                                        color: '#323232',
                                        marginLeft: Display.w1(15)
                                    }}>{'库存'}</TextView>
                                    <View style={{
                                        height: Display.w1(15),
                                        marginLeft: Display.w1(15),
                                        width: 1,
                                        marginRight: Display.w1(15),
                                        backgroundColor: '#eee'
                                    }} />
                                    <TextInput onChangeText={(content) => {
                                        this.setState({ batchStock: content });
                                    }}
                                        keyboardType="numeric"
                                        placeholder={'(选填)'} underlineColor='#32323200'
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
                                </View> : null
                        }
                        {
                            this.activityType == 'inreward' ?
                                bonusInputView
                                :
                                null
                        }
                        {
                            this.bIsSelf_Sell ?
                                <View>
                                    <View style={{
                                        height: 1,
                                        marginLeft: Display.w1(15),
                                        marginRight: Display.w1(15),
                                        backgroundColor: '#eee'
                                    }} />
                                    <TouchableOpacity style={[styles.line, styles.middle, {
                                        height: Display.w1(45),
                                        paddingRight: Display.w1(15)
                                    }]} onPress={press.onPress(this.chooseBatchImg)}>
                                        <TextView style={{
                                            fontSize: 14,
                                            color: '#323232',
                                            marginLeft: Display.w1(15)
                                        }}>上传图片</TextView>
                                        <View style={styles.flex} />
                                        <View style={styles.centerView}>
                                            <SpecificationMediaEditor key={"" + 0}
                                                isCompress={true}
                                                borderColor={"#a0a0a0"}
                                                textIntro={''}
                                                width={Display.w1(35)} height={Display.w1(35)}
                                                mediaType={'image'} showAdd={true} showDelete={true}
                                                source={{ uri: this.state.batchImg }} data={0}
                                                count={1}
                                                onSave={
                                                    (index, url) => {
                                                        this.setState({ batchImg: url });
                                                    }
                                                } upload={api.uploadFile} uploads={api.uploadFiles}
                                                uploadPath={'merchant/event'} />
                                        </View>
                                    </TouchableOpacity>
                                </View>
                                : null
                        }
                        <View style={[styles.line, styles.centerView, { marginTop: Display.w1(30) }]}>
                            <TouchableOpacity style={[styles.centerView, {
                                backgroundColor: global_mainColor.mainColor,
                                width: Display.w1(250),
                                height: Display.w1(40),
                                borderRadius: 6,
                                marginBottom: Display.w1(80),
                            }]} onPress={this.btnBatchSet}>
                                <TextView style={{ color: '#fff', fontSize: 16 }}>确定</TextView>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </View>
            </TouchableOpacity>
        );
    }

    getSpecificationItemView = (data, index) => {
        const { isLockInrewardBonus } = this.state
        // 事业合伙人，共享合伙人
        let bonusSpeInputArr = []
        if ((this.activityType == 'inreward' || this.activityType == 'inneraddrebate') && !has365()) {
            bonusSpeInputArr.push(
                <View key={0}>
                    <CopartnerSpeInputArr
                        name={'共享合伙人'}
                        editable={!isLockInrewardBonus}
                        placeholderval={'佣金金额'}
                        value={ isLockInrewardBonus?  util.fen2yuan(data.sharePartnerBonus) + '' : data.bonus}
                        pressOnChangeText={(content) => {
                            data.bonus = content;
                            this.setState({ refresh: true, warnShowSkuIndex: -1 })
                        }}
                        pressOnRef={(ref) => {
                            if (this.refMap[index]) {
                                this.refMap[index]['bonus'] = ref
                            } else {
                                this.refMap[index] = { 'bonus': ref }
                            }
                        }}
                        index={index}
                        status={'ref'}
                    />
                </View>
            )
            bonusSpeInputArr.push(
                <View key={1}>
                    <CopartnerSpeInputArr
                        name={'事业合伙人'}
                        editable={!this.state.isLockInrewardBonus}
                        placeholderval={'佣金金额'}
                        value={isLockInrewardBonus ? util.fen2yuan(data.causePartnerBonus) + '': data.managerBonus}
                        pressOnChangeText={(content) => {
                            data.managerBonus = content;
                            this.setState({ refresh: true, warnShowSkuIndex: -1 })
                        }}
                        pressOnRef={(ref) => {
                            if (this.refMap[index]) {
                                this.refMap[index]['managerBonus'] = ref
                            } else {
                                this.refMap[index] = { 'managerBonus': ref }
                            }
                        }}
                        index={index}
                        status={'ref'}
                    />
                </View>
            )
        }

        let bWarn = false;
        if (this.state.warnShowSkuIndex == index) {
            bWarn = true;
        }

        // 计算收益
        let earningsData = this.getEarnings(data)
        let earningsFen = earningsData.earningsFen // 三种活动玩法的收益
        let inner_earningsFen = earningsData.inner_earningsFen  // 多玩法-名片商城收益
        let rebate_earningsFen = earningsData.rebate_earningsFen // 多玩法-全民赚佣收益
        let pricePlaceholder = "请输入零售价"
        let priceTypeText = "零售价"
        if (this.activityType == 'inreward') {
            pricePlaceholder = "请输入零售价"
            priceTypeText = "零售价"
        }
        return (
            <View style={{
                paddingLeft: Display.w1(15),
                paddingRight: Display.w1(15),
                marginTop: Display.w1(15),
                marginBottom: Display.w1(15)
            }}
                key={index}>
                {
                    index > 0 ?
                        <View style={{ height: 1, backgroundColor: '#eee' }} />
                        : null
                }
                <View style={[styles.middle, styles.line, { height: Display.w1(62), paddingRight: Display.w1(15) }]}>
                    {
                        this.bIsSelf_Sell ?
                            <View style={styles.centerView}>
                                <SpecificationMediaEditor
                                    key={"" + 0}
                                    isCompress={true}
                                    borderColor={"#a0a0a0"}
                                    textIntro={''}
                                    width={Display.w1(35)} height={Display.w1(35)}
                                    mediaType={'image'} showAdd={true} showDelete={true}
                                    source={{ uri: data.url }} data={0}
                                    count={1}
                                    onSave={
                                        (index, url) => {
                                            data.url = url;
                                            this.setState({ refresh: true });
                                        }
                                    } upload={api.uploadFile} uploads={api.uploadFiles}
                                    uploadPath={'merchant/event'} />
                                {
                                    data.url && data.url.length > 0 ?
                                        null
                                        :
                                        <TextView style={{ fontSize: 10, color: '#a0a0a0' }}>配图</TextView>
                                }
                            </View>
                            :
                            data.url && data.url.length > 0 ?
                                <Image style={{ width: Display.w1(30), height: Display.w1(30) }}
                                    source={api.toSource(data.url)} />
                                : null
                    }
                    {/* sku name */}
                    <TextView style={{ fontSize: 14, color: '#323232', maxWidth: Display.w1(265), paddingHorizontal: Display.w1(5) }}>{data.name}</TextView>
                    {
                        bWarn ?
                            <Image style={{
                                height: Display.w1(15),
                                width: Display.w1(15),
                                marginLeft: Display.w1(10),
                                tintColor: '#f60b15'
                            }} source={require("../../img/task/Personaldetails_normal_report.png")} />
                            : null
                    }
                </View>
                <View style={{ height: 1, backgroundColor: '#eee' }} />
                <View style={[styles.line, styles.middle, { marginTop: Display.w1(5), flexWrap: 'wrap' }]}>
                    {
                        data.referencePrice ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#323232',
                                marginRight: Display.w1(15)
                            }}>{'参考价：¥' + (data.referencePrice ? data.referencePrice : 0)}</TextView> : null
                    }
                    {
                        this.sourceType == 'agent' ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#323232',
                                marginRight: Display.w1(15)
                            }}>{'建议零售价：¥' + data.suggestedPrice}</TextView> : null
                    }
                    {
                        data.priceYuan ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#323232',
                                marginRight: Display.w1(15)
                            }}>
                                {(this.bIsSelf_Sell ? '原价：¥' : '出厂价：¥') + (data.priceYuan ? data.priceYuan : 0)}
                            </TextView> : null
                    }
                    <TextView style={{
                        fontSize: 12,
                        color: '#323232',
                        marginRight: Display.w1(15)
                    }}>{'库存：' + data.stock}</TextView>
                    {/*优惠金额view*/}
                    {
                        this.discountPrice ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#2E6DFF',
                                marginRight: Display.w1(15)
                            }}>分享优惠¥{this.discountPrice}</TextView>
                            : null
                    }
                    {
                        !this.state.isEditable ? <TextView style={{ marginTop: Display.w1(12), fontSize: 12, color: 'rgb(200, 20, 20)' }}>
                            零售价已经被厂家锁定，不可更改
                        </TextView> : null
                    }
                    {
                        this.state.isLockInrewardBonus ? <TextView style={{ marginTop: Display.w1(4), fontSize: 12, color: 'rgb(200, 20, 20)' }}>
                            总店已锁定分佣金额和零售价，如有疑问请联系总店
                        </TextView> : null
                    }
                </View>
                <View style={[styles.line, styles.middle, { flexWrap: 'wrap', justifyContent: 'space-between', marginTop: Display.w1(10) }]}>
                    <View style={{ height: Display.w1(55) }}>
                        <SpecInputFrame
                            isEditable={this.isBranchStore? !this.state.isLockInrewardBonus : this.state.isEditable}
                            data={data.price} placeholder={pricePlaceholder} typeText={priceTypeText}
                            onChangeTextOnPress={(content) => {
                                data.price = content;
                                this.setState({ refresh: true, warnShowSkuIndex: -1 });
                            }}
                            ref={(ref) => {
                                if (this.refMap[index]) {
                                    this.refMap[index]['price'] = ref;
                                } else {
                                    this.refMap[index] = { 'price': ref };
                                }
                            }}
                        />
                        {
                            this.activityType == 'inneraddrebate' ?
                                <View style={[styles.middle, { width: '100%' }]}>
                                    <TextView style={{
                                        color: '#5ABDFF',
                                        backgroundColor: '#F6F6F6',
                                        borderRadius: Display.w1(10),
                                        fontSize: 10,
                                        paddingHorizontal: Display.w1(5),
                                        marginTop: Display.w1(3),
                                        // overflow: 'hidden',
                                    }}>{'全民赚佣收益：¥' + util.fen2yuan(rebate_earningsFen, true)}</TextView>
                                </View> : null
                        }
                    </View>
                    {
                        this.bIsSelf_Sell ?
                            <View style={{ height: Display.w1(55) }}>
                                <SpecInputFrame data={data.referencePrice} placeholder={'（选填）'} typeText={'参考价'}
                                    onChangeTextOnPress={(content) => {
                                        data.referencePrice = content;
                                        this.setState({ refresh: true, warnShowSkuIndex: -1 });
                                    }}
                                    ref={(ref) => {
                                        if (this.refMap[index]) {
                                            this.refMap[index]['referencePrice'] = ref;
                                        } else {
                                            this.refMap[index] = { 'referencePrice': ref };
                                        }
                                    }}
                                />
                            </View> : null
                    }
                    {
                        this.bIsSelf_Sell ? <View style={{ height: Display.w1(55) }}>
                            <SpecInputFrame data={'' + data.stock} placeholder={'（库存）'} typeText={'库存'}
                                onChangeTextOnPress={(content) => {
                                    data.stock = content;
                                    this.setState({ refresh: true, warnShowSkuIndex: -1 })
                                }}
                                ref={(ref) => {
                                    if (this.refMap[index]) {
                                        this.refMap[index]['stock'] = ref
                                    } else {
                                        this.refMap[index] = { 'stock': ref }
                                    }
                                }}
                            />
                        </View> : null
                    }

                    <View
                        style={{
                            width: '98%',
                            marginLeft: '1%',
                            marginTop: Display.w1(15),
                            flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around'
                        }}>
                        {
                            bonusSpeInputArr.length > 0 ?
                                bonusSpeInputArr
                                : null
                        }
                    </View>
                </View>
            </View>
        );
    }

    renderSpecificationView = () => {
        var arr = [];

        for (var i = 0; i < this.state.skuArr.length; i++) {
            if (!this.state.bShowSpecificationItemView && i > BeginShowSpecificationItemCount - 1) {
                break;
            }
            arr.push(this.getSpecificationItemView(this.state.skuArr[i], i));
        }
        return (
            <View>
                {
                    arr.length > 0 ?
                        <View style={{
                            backgroundColor: 'white',
                            width: '94%',
                            marginLeft: '3%',
                            borderRadius: Display.w1(10)
                        }}>
                            {arr}
                        </View>
                        :
                        null
                }
            </View>
        );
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
                    <View key={j} style={[styles.centerView, {
                        marginLeft: marginLeft,
                        width: Display.w1(100),
                        minHeight: Display.w1(30),
                        backgroundColor: '#E0EFFF',
                        borderRadius: Display.w1(15)
                    }]}>
                        <TextView style={{ fontSize: 12, width: Display.w1(90), color: '#2E6DFF', textAlign: 'center' }}>
                                {arr[i].value}
                        </TextView>
                    </View>
                );
                i++;
            }
            var lineView = <View
                key={i}
                style={[styles.line, { marginBottom: Display.w1(20), marginLeft: Display.w1(15), backgroundColor: 'white' }]}>
                {
                    textView
                }
            </View>
            ViewObj.push(lineView);
        }

        return (
            <View key={mainIndex}>
                <View style={[styles.middle, styles.line, {
                    height: Display.w1(45),
                    paddingLeft: Display.w1(15),
                    paddingRight: Display.w1(15)
                }]}>
                    <TextView style={{ color: '#323232', fontSize: 16 }}>{data.name}</TextView>
                </View>
                {
                    ViewObj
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
            <View style={[styles.container, { backgroundColor: '#f4f4f4' }]}>
                <TitleBar leftView={this.getBackView()} titleView={'商品规格'} />
                <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps={'handled'}>
                    <View style={{ backgroundColor: 'white' }}>
                        {
                            speArr
                        }
                    </View>
                    <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />

                    <View style={[styles.middle, styles.line, {
                        height: Display.w1(45),
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15)
                    }]}>
                        <TextView style={{ fontSize: 16, color: '#323232' }}>价格和库存</TextView>
                        <View style={styles.flex} />
                        <TouchableOpacity onPress={press.onPress(this.showBatchInput)}>
                            <TextView style={{ fontSize: 12, color: "#2E6DFF" }}>批量设置</TextView>
                        </TouchableOpacity>
                    </View>
                    {
                        /* 全民赚佣 */
                        this.activityType == 'universalRebate' ? this.onSelfUniversalRebateView() : null
                    }
                    <View style={{ height: 1, backgroundColor: "#f4f4f4" }} />
                    {
                        this.renderSpecificationView()
                    }
                </ScrollView>
                <View style={[styles.middle]}>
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
                        <TextView style={{ fontSize: 18, color: '#ffffff', fontWeight: '600' }}>确认修改</TextView>
                    </TouchableOpacity>
                </View>
                {
                    this.state.bShowBatchInput ?
                        this.getBatchInputView()
                        : null
                }
            </View>
        );
    }
    // 6.2 全民赚佣输入框
    onSelfUniversalRebateView = () => {
        return (
            <View>
                <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                <View style={{
                    paddingLeft: Display.w1(15),
                    paddingRight: Display.w1(15),
                    paddingTop: Display.w1(15),
                    marginLeft: '2.5%',
                    backgroundColor: 'white', width: '95%', borderRadius: Display.w1(15)
                }}>
                    <TextView style={{ fontSize: 16, color: '#323232' }}>全民赚佣</TextView>
                    <View style={[styles.line, styles.middle]}>
                        <TextView style={{ fontSize: 10, color: '#2E6DFF' }}>他人购买后分享人获得的佣金值</TextView>
                        <View style={styles.flex} />
                        <TextView style={{ fontSize: 14, color: '#323232', marginRight: Display.w1(4) }}>¥</TextView>
                        <TextInput
                            placeholder="佣金金额" placeholderTextColor={"#a0a0a0"}
                            ref={(ref) => {
                                this.ref_universalRebate_bonus = ref;
                            }}
                            keyboardType="numeric"
                            underlineBottom={0}
                            value={this.state.universalRebate_bonus}
                            onChangeText={(text) => {
                                this.setState({ universalRebate_bonus: text });
                            }}
                            style={[{
                                flex: 1,
                                height: Display.w1(40),
                                textAlign: 'left',
                                fontSize: 14,
                                color: '#323232'
                            }]}
                        />
                    </View>
                </View>
            </View>
        )
    }

    render() {
        return (
            <View style={{ flex: 1 }}>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    };
}

export default ProductActivityNewSpecification;
