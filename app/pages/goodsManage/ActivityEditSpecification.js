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
} from 'react-native';

import Toast from "react-native-root-toast";
import RNMediaPicker from "react-native-media-picker";

import styles from "../../core/styles";
import NavView from '../../core/NavView';
import press from "../../core/press";
import api from "../../core/api"
import util from "../../core/util"
import ScrollView from "../../component/scrollview";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import ActionX from "../../component/ActionX";
import TitleBar from "../../component/TitleBar";
import TextInput from "../../component/textinput";
import SpecInputFrame from "../../group/SpecInputFrame";
import MultiView from "../../component/multiview";
import SpecificationMediaEditor from "../../group/SpecificationMediaEditor";
import { BatchSpeInputArr, CopartnerSpeInputArr, Dividing } from "./components/ComponentByGoodManage";
import { has365 } from './assets/util';

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//最开始进入界面时显示的sku item数量
const BeginShowSpecificationItemCount = 9;

//活动编辑规格
class ActivityEditSpecification extends NavView {

    constructor(props) {
        super(props);
        const navRouterParams = this.props.navigation.state.params
        //活动类型 discount 分享打折 reward 分享佣金 inreward 名片商城 original 零售价 universalRebate 全民赚佣
        this.activityType = 'original';
        if (navRouterParams && navRouterParams.activityType) {
            this.activityType = navRouterParams.activityType;
        }

        this.discountPrice = null;
        if (navRouterParams && navRouterParams.discountPrice) {
            this.discountPrice = navRouterParams.discountPrice;
        }

        //全民赚佣-佣金金额
        var universalRebate_bonus = '';
        var skuArr = [];
        try {
            if (navRouterParams && navRouterParams.skuArr) {
                skuArr = JSON.parse(JSON.stringify(navRouterParams.skuArr));
                for (var i = 0; i < skuArr.length; i++) {
                    skuArr[i].price = skuArr[i].price;
                    skuArr[i].channelPrice = skuArr[i].channelPrice;
                    skuArr[i].stock = "" + skuArr[i].stock;
                    skuArr[i].weight = skuArr[i].weight || 1;
                    if (this.activityType == 'inreward') {
                        skuArr[i].bonus = skuArr[i].bonus;
                        skuArr[i].managerBonus = skuArr[i].managerBonus;
                    } else if (this.activityType == 'universalRebate') {
                        universalRebate_bonus = skuArr[i].bonus ? skuArr[i].bonus : 0;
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
        this.typeCode = '';
        this.returnAble = 0;
        let isLockInrewardBonus = 0
        if (navRouterParams && navRouterParams.productData) {
            this.productCode = navRouterParams.productData.code;
            this.typeCode = navRouterParams.productData.typeCode;
            this.returnAble = navRouterParams.productData.returnAble;
            isLockInrewardBonus = navRouterParams.isLockInrewardBonus
        }
        console.warn('锁不锁分佣：', navRouterParams.isLockInrewardBonus)

        var productSpecList = [];
        if (navRouterParams && navRouterParams.productSpecList) {
            productSpecList = navRouterParams.productSpecList;
        }
        const { editeType = '自卖商品', isShowWeight = false } = navRouterParams
        let isLockSku = navRouterParams.isLockSku
        let bIsSelf_Sell = navRouterParams.bIsSelf_Sell
        this.isBranchStore = api.d.user && (api.d.user.merchantType === 'branchStore')
        this.state = {
            editeType: editeType,
            status: 'content',
            bShowCusNameInput: false,
            inputCusName: '',
            refresh: false,
            bShowBatchInput: false,
            batchPrice: '',
            batchManagerBonus: '',
            batchBonus: '',
            batchStock: '',
            batchImg: '',
            batchWeight: '',
            batchReferencePrice: '',
            universalRebate_bonus: universalRebate_bonus,//佣金金额
            skuArr: skuArr,
            productSpecList: productSpecList,
            editCusNameMainIndex: null,
            editCusNameSubIndex: null,
            warnShowSkuIndex: -1,
            bShowSpecificationItemView: skuArr.length > BeginShowSpecificationItemCount ? false : true,   //sku条数大于30时延迟显示
            isShowWeight: isShowWeight,
            isEditable: !(!bIsSelf_Sell && isLockSku) || (!isLockInrewardBonus && this.isBranchStore && this.activityType === 'inreward'), // 如果是代理商的的商品 还有isLockSku为1 就不能编辑
            isLockInrewardBonus: isLockInrewardBonus && this.isBranchStore && this.activityType === 'inreward'
        };

        this.priceStr = '零售价';
        if (this.activityType == 'inreward') {
            this.priceStr = '零售价';
        }

        this.refMap = {};
        this.ref_universalRebate_bonus = null;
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
        if (yuan > 100000000) {
            Toast.show(tipsStr + "不能大于1亿！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return null;
        }
        return yuan;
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
        if (priceFen > maxFen) {
            Toast.show(this.priceStr + '不能超过' + util.fen2yuan(maxFen, true), {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
            return { result: false, type: 'price' };
        }

        if ((this.activityType == 'universalRebate') && !isBatchSet) {
            if (this.state.universalRebate_bonus.length == 0) {
                Toast.show('请填写佣金金额', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return { result: false, type: 'universalRebate_bonus' };
            }
            if (!util.checkYuan(this.state.universalRebate_bonus)) {
                return {result: false, type: 'universalRebate_bonus'};
            }
        }

        if (this.activityType == 'inreward' && !has365()) {
            if (data.bonus.length == 0) {
                Toast.show('请填写共享合伙人', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return { result: false, type: 'bonus' };
            }
            // if (!util.checkYuan(data.bonus)) {
            //     return { result: false, type: 'bonus' };
            // }
            if (data.managerBonus.length == 0 || data.managerBonus.length == 0) {
                Toast.show('请填写事业合伙人', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return { result: false, type: 'managerBonus' };
            }
            // if (!util.checkYuan(data.managerBonus)) {
            //     return { result: false, type: 'managerBonus' };
            // }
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
        if (this.activityType == 'original' || this.activityType == 'universalRebate' || this.activityType == 'inreward') {
            //新增自卖活动-四种玩法
            //计算收益
            var earningsFen = this.getEarnings(data).earningsFen;        //三种活动玩法的收益
            // if (earningsFen <= 0) {
            //     Toast.show('收益必须大于0', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            //     return {result:false, type:'price'};
            // }
        }

        return { result: true, type: '' };
    }

    //修改sku名称
    showCusNameInput = (data) => {
        if (this.state.bShowCusNameInput) {
            this.setState({
                bShowCusNameInput: false,
                editCusNameMainIndex: null,
                editCusNameSubIndex: null,
                inputCusName: ''
            });
        } else {
            if (data && this.state.productSpecList[data.mIndex]) {
                var inputName = this.state.productSpecList[data.mIndex].productSpecs[data.sIndex].value;
                this.setState({
                    bShowCusNameInput: true,
                    editCusNameMainIndex: data.mIndex,
                    editCusNameSubIndex: data.sIndex,
                    inputCusName: inputName
                });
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
        // 设置sku
        for (var i = 0; i < this.state.skuArr.length; i++) {
            // var batchData = {price:this.state.batchPrice, stock:this.state.batchStock};
            // if (this.activityType == 'inreward') {
            //     batchData.bonus = this.state.batchBonus;
            //     batchData.managerBonus = this.state.batchManagerBonus;
            // }
            //
            // var checkData = this.checkPrice(batchData, true);
            // if (checkData.result == false) {
            //     return;
            // }

            var item = this.state.skuArr[i];
            if (this.state.batchPrice && this.state.batchPrice.length > 0) {
                item.price = this.state.batchPrice;
            }
            if (this.state.batchStock && this.state.batchStock.length > 0) {
                console.log(this.state.batchStock)
                item.stock = this.state.batchStock;
            }
            if (this.state.batchWeight && this.state.batchWeight.length > 0) {
                item.weight = this.state.batchWeight
            }
            if (this.state.batchReferencePrice && this.state.batchReferencePrice.length > 0) {
                item.referencePrice = this.state.batchReferencePrice
            }
            if (this.state.batchDamagePrice && this.state.batchDamagePrice.length > 0) {
                if (this.state.batchDamagePrice > item.price) {
                    Toast.show('违约金不能大于零售价', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                }
                item.damagePrice = this.state.batchDamagePrice
            }
            if (this.state.batchImg && this.state.batchImg.length > 0) {
                item.url = this.state.batchImg;
            }
            if (this.state.batchBonus && this.state.batchBonus.length > 0 && this.activityType == 'inreward') {
                // if (this.state.batchBonus > item.price) {
                //     Toast.show('全民赚佣不能大于零售价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                // }
                item.bonus = this.state.batchBonus;
            }
            if (this.state.batchManagerBonus && this.state.batchManagerBonus.length > 0 && this.activityType == 'inreward') {
                item.managerBonus = this.state.batchManagerBonus;
            }

        }

        this.showBatchInput();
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

    chooseSkuImg = (index) => {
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
                        this.editMediaSuccess(data, index)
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

    showBatchInput = () => {
        this.setState({
            bShowBatchInput: !this.state.bShowBatchInput,
            batchPrice: '',
            batchStock: '',
            batchBonus: '',
            batchManagerBonus: '',
            batchImg: ''
        });
    }

    // 计算收益(传入单位元)
    getEarnings = (data) => {
        let earningsFen = 0 // 三种活动玩法的收益

        if (this.activityType == 'universalRebate') {
            var universalRebate_bonusFen = parseFloat(this.state.universalRebate_bonus)
            universalRebate_bonusFen = isNaN(universalRebate_bonusFen) ? 0 : util.yuan2fen(universalRebate_bonusFen)
            earningsFen -= universalRebate_bonusFen
        }
        if (this.activityType == 'inreward') {
            // 名片商城
            let managerBonusFen = parseFloat(data.managerBonus)
            managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen)
            earningsFen -= managerBonusFen
            let bonusFen = parseFloat(data.bonus)
            bonusFen = isNaN(bonusFen) ? 0 : util.yuan2fen(bonusFen)
            earningsFen -= bonusFen
        }
        // 收益扣除优惠金额
        if (this.discountPrice) {
            let discountPriceFen = parseFloat(this.discountPrice)
            discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen)
            earningsFen -= discountPriceFen
        }
        return { earningsFen: earningsFen }
    }

    render() {
        return (
            <View style={{ flex: 1 }}>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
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
        var pricePlaceholder = "输入零售价";
        var priceTypeText = "零售价";
        if (this.activityType == 'inreward') {
            pricePlaceholder = "输入零售价";
            priceTypeText = "零售价";
        }

        return (
            <View style={[styles.container, { backgroundColor: '#f4f4f4' }]}>
                <TitleBar leftView={this.getBackView()} titleView={'编辑规格'} />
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
                        <TextView style={{ fontSize: 16, color: '#323232' }}>规格和库存</TextView>
                        <View style={styles.flex} />
                        <TouchableOpacity onPress={press.onPress(this.showBatchInput)}>
                            <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>批量设置</TextView>
                        </TouchableOpacity>
                    </View>
                    {
                        /*全民赚佣*/
                        this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate' ?
                            <View>
                                <View style={{
                                    paddingLeft: Display.w1(15),
                                    paddingRight: Display.w1(15),
                                    paddingTop: Display.w1(15),
                                    backgroundColor: 'white'
                                }}>
                                    <TextView style={{ fontSize: 16, color: '#323232' }}>全民赚佣</TextView>
                                    <View style={[styles.line, styles.middle]}>
                                        <TextView style={{ fontSize: 10, color: global_mainColor.mainColor }}>他人购买后分享人获得的佣金值</TextView>
                                        <View style={styles.flex} />
                                        <TextView style={{ fontSize: 14, color: '#323232', marginRight: Display.w1(4) }}>¥</TextView>
                                        <TextInput placeholder="全民赚佣" placeholderTextColor={"#a0a0a0"}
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
                                <View style={{ height: 1, backgroundColor: "#f4f4f4" }} />
                            </View>
                            :
                            null
                    }
                    {
                        this.renderSpecificationView()
                    }
                </ScrollView>
                <View style={[styles.middle]}>
                    <TouchableOpacity
                        style={[styles.centerView, {
                            width: Display.w1(345),
                            height: Display.w1(44),
                            marginTop: Display.w1(10),
                            marginBottom: Display.w1(10),
                            borderRadius: Display.w1(22),
                            backgroundColor: global_mainColor.mainColor
                        }]}
                        onPress={press.onPress(this.btnSave)}>
                        <TextView style={{ fontSize: 18, color: '#ffffff', fontWeight: '600' }}>确认修改</TextView>
                    </TouchableOpacity>
                </View>
                {/*自定义输入框*/}
                {
                    this.state.bShowCusNameInput ?
                        <TouchableOpacity style={[styles.absolute, styles.centerView, {
                            width: '100%',
                            height: '100%',
                            backgroundColor: '#8F8F8F70'
                        }]} activeOpacity={1}
                        >
                            <View style={[styles.centerView, {
                                width: Display.w1(300),
                                height: Display.w1(200),
                                borderRadius: 6,
                                backgroundColor: '#fff'
                            }]}>
                                <View style={[styles.centerView, { width: '100%' }]}>
                                    <TextView style={{ fontSize: 16, color: '#323232' }}>自定义</TextView>
                                    <TouchableOpacity style={[styles.absolute, { right: Display.w1(10) }]}
                                        onPress={press.onPress(this.showCusNameInput)}>
                                        <TextView style={{ fontSize: 12, color: '#323232' }}>关闭</TextView>
                                    </TouchableOpacity>
                                </View>
                                <View style={{
                                    borderWidth: 1,
                                    borderRadius: 6,
                                    borderColor: '#a0a0a0',
                                    marginTop: Display.w1(20)
                                }}>
                                    <TextInput underlineBottom={5} placeholder={"请输入"} placeholderTextColor={"#a0a0a0"}
                                        value={this.state.inputCusName}
                                        onChangeText={(context) => {
                                            this.setState({ inputCusName: context });
                                        }}
                                        style={[{
                                            fontSize: 14,
                                            color: '#999999',
                                            width: Display.w1(200),
                                            height: Display.w1(40)
                                        }]}
                                        autoFocus={true}
                                    />
                                </View>
                                <View style={[styles.line, styles.centerView, { marginTop: Display.w1(20) }]}>
                                    <TouchableOpacity style={[styles.centerView, {
                                        backgroundColor: global_mainColor.mainColor,
                                        width: '60%',
                                        height: Display.w1(40),
                                        borderRadius: 6
                                    }]} onPress={this.btnCusType}>
                                        <TextView style={{ color: '#fff', fontSize: 16 }}>确定</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableOpacity>
                        : null
                }
                {
                    this.state.bShowBatchInput ?
                        <View style={[styles.absolute, styles.centerView, {
                            backgroundColor: 'rgba(10, 10, 10, 0.8)',
                            top: 0,
                            bottom: 0,
                            left: 0,
                            right: 0,
                        }]} activeOpacity={1}>
                            <View style={{
                                width: Display.w1(280),
                                borderRadius: 3,
                                backgroundColor: '#fff',
                                marginBottom: Display.w1(40),
                                height: Display.w1(400)
                            }}>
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
                                        <TextView style={{
                                            fontSize: 14,
                                            color: '#323232',
                                            marginRight: Display.w1(4)
                                        }}>¥</TextView>
                                        <TextInput
                                            onChangeText={(content) => {
                                                this.setState({ batchPrice: content });
                                            }}
                                            editable={this.state.isBranchStore ? this.state.isEditable : !this.state.isLockInrewardBonus}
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
                                    <View style={{ height: 1, backgroundColor: '#eee' }} />
                                    {
                                        this.state.editeType === '自卖商品' ?
                                            <View style={[styles.line, styles.middle, { height: Display.w1(45) }]}>
                                                <TextView style={{
                                                    fontSize: 14,
                                                    color: '#323232',
                                                    marginLeft: Display.w1(15)
                                                }}>库存</TextView>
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
                                                    placeholder={'输入现有库存'} underlineColor='#32323200'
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
                                        <TextView style={{
                                            fontSize: 14,
                                            color: '#323232',
                                            marginRight: Display.w1(4)
                                        }}>¥</TextView>
                                        <TextInput onChangeText={(content) => {
                                            this.setState({ batchReferencePrice: content });
                                        }}
                                            keyboardType="numeric"
                                            placeholder={'（选填）'} underlineColor='#32323200'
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
                                        this.state.editeType === '自卖商品' && this.state.isShowWeight ?
                                            <View style={[styles.line, styles.middle, { height: Display.w1(45) }]}>
                                                <TextView style={{
                                                    fontSize: 14,
                                                    color: '#323232',
                                                    marginLeft: Display.w1(15)
                                                }}>重量</TextView>
                                                <View style={{
                                                    height: Display.w1(15),
                                                    marginLeft: Display.w1(15),
                                                    width: 1,
                                                    marginRight: Display.w1(15),
                                                    backgroundColor: '#eee'
                                                }} />
                                                <TextView style={{
                                                    fontSize: 14,
                                                    color: '#323232',
                                                    marginRight: Display.w1(4)
                                                }}>¥</TextView>
                                                <TextInput onChangeText={(content) => {
                                                    this.setState({ batchWeight: content });
                                                }}
                                                    keyboardType="numeric"
                                                    placeholder={'kg/份'} underlineColor='#32323200'
                                                    placeholderTextColor={"#a0a0a0"}
                                                    value={this.state.batchWeight}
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
                                        this.typeCode === 'deposit' && this.returnAble === 1 ?
                                            <View style={[styles.line, styles.middle, { height: Display.w1(45) }]}>
                                                <TextView style={{
                                                    fontSize: 14,
                                                    color: '#323232',
                                                    marginLeft: Display.w1(15)
                                                }}>{'违约金'}</TextView>
                                                <View style={{
                                                    height: Display.w1(15),
                                                    marginLeft: Display.w1(15),
                                                    width: 1,
                                                    marginRight: Display.w1(15),
                                                    backgroundColor: '#eee'
                                                }} />
                                                <TextView style={{
                                                    fontSize: 14,
                                                    color: '#323232',
                                                    marginRight: Display.w1(4)
                                                }}>¥</TextView>
                                                <TextInput onChangeText={(content) => {
                                                    this.setState({ batchDamagePrice: content });
                                                }}
                                                    keyboardType="numeric"
                                                    placeholder={'请输入违约金'} underlineColor='#32323200'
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
                                            </View> : null
                                    }
                                    {
                                        this.activityType == 'inreward' && !has365() ?
                                            <View>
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
                                            </View> : null
                                    }
                                    <View style={{
                                        height: 1,
                                        backgroundColor: '#eee',
                                        marginLeft: Display.w1(15),
                                        marginRight: Display.w1(15)
                                    }} />
                                    <View style={[styles.line, styles.middle, {
                                        height: Display.w1(45),
                                        paddingRight: Display.w1(15)
                                    }]}>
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
                                    </View>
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

                        </View> : null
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
            <View style={{ backgroundColor: 'white', width: '94%', marginLeft: '3%', borderRadius: Display.w1(10) }}>
                {
                    arr
                }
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
                <View style={[styles.middle, styles.line, {
                    height: Display.w1(62),
                    paddingLeft: Display.w1(15),
                    paddingRight: Display.w1(15)
                }]}>
                    <View style={styles.centerView}>
                        <SpecificationMediaEditor
                            key={"" + 0}
                            isCompress={true}
                            borderColor={"#a0a0a0"}
                            textIntro={''}
                            width={Display.w1(35)} height={Display.w1(35)} mediaType={'image'} showAdd={true}
                            showDelete={true}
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
                    <TextView style={{ fontSize: 14, color: '#323232', width: Display.w1(290) }}>{data.name}</TextView>
                    {
                        bWarn ?
                            <Image style={{
                                height: Display.w1(15),
                                width: Display.w1(15),
                                marginLeft: Display.w1(10),
                                tintColor: '#f60b15'
                            }} source={require("../../img/task/Personaldetails_normal_report.png")} /> : null
                    }
                    <View style={styles.flex} />

                </View>
                <View style={{ height: 1, marginLeft: Display.w1(15), backgroundColor: "#eeeeee" }} />
                <View style={[styles.line, styles.middle, {
                    marginTop: Display.w1(5),
                    paddingLeft: Display.w1(15),
                    flexWrap: 'wrap'
                }]}>
                    <TextView style={{
                        fontSize: 12,
                        color: '#323232',
                        marginRight: Display.w1(15)
                    }}>{this.priceStr + '：¥' + data.price}</TextView>
                    {/*<TextView style={{fontSize:12, color:'#323232', marginRight:Display.w1(15)}}>{'出厂价：¥'+data.channelPrice}</TextView>*/}
                    {
                        this.state.editeType !== '自卖商品' ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#323232',
                                marginRight: Display.w1(15)
                            }}>{'出厂价：¥' + (data.channelPrice ? data.channelPrice : 0)}</TextView> : null
                    }
                    {
                        this.state.editeType === '自卖商品' ?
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
                            }}>{'建议零售价：¥' + data.suggestedPrice}</TextView>
                            : null
                    }
                    <TextView style={{
                        fontSize: 12,
                        color: '#323232',
                        marginRight: Display.w1(15)
                    }}>{'库存：' + data.stock}</TextView>
                    {
                        this.state.isShowWeight ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#323232',
                                marginRight: Display.w1(15)
                            }}>{'重量：' + (data.weight && data.weight !== undefined ? data.weight : '1') + ' kg/份'}</TextView> : null
                    }

                    {
                        this.typeCode == 'deposit' && this.returnAble == 1 ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#323232',
                                marginRight: Display.w1(15)
                            }}>{'违约金：' + data.damagePrice}</TextView>
                            : null
                    }
                    {/*优惠金额view*/}
                    {
                        this.discountPrice ?
                            <TextView style={{
                                fontSize: 12,
                                color: global_mainColor.mainColor,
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
                {
                    this.getSpecificationItemView(this.state.skuArr[index], index)
                }
            </View>
        );
    }
    getSpecificationItemView = (data, index) => {
        if (!data) {
            return null;
        }
        let bonusSpeInputArr = [];

        if (this.activityType == 'inreward' && !has365()) {
            bonusSpeInputArr.push(
                <View key={0}>
                    <CopartnerSpeInputArr
                        editable={this.isBranchStore ? !this.state.isLockInrewardBonus : true}
                        name={'共享合伙人'}
                        placeholderval={'佣金金额'}
                        value={data.bonus}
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
                        editable={this.isBranchStore ? !this.state.isLockInrewardBonus : true}
                        name={'事业合伙人'}
                        placeholderval={'佣金金额'}
                        value={data.managerBonus}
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

        // 计算收益
        var earningsFen = this.getEarnings(data).earningsFen // 三种活动玩法的收益

        var pricePlaceholder = "输入零售价";
        var priceTypeText = "零售价";
        if (this.activityType == 'inreward') {
            pricePlaceholder = "输入零售价";
            priceTypeText = "零售价";
        }
        let { weight = 1 } = data
        return (
            <View style={{
                paddingLeft: Display.w1(15),
                paddingRight: Display.w1(15),
                marginTop: Display.w1(15),
                marginBottom: Display.w1(15)
            }}>
                <View style={[styles.line, styles.middle, { flexWrap: 'wrap', justifyContent: 'space-between' }]}>
                    <View style={{ height: Display.w1(55) }}>
                        <SpecInputFrame
                            isEditable={this.state.isBranchStore ? this.state.isEditable : !this.state.isLockInrewardBonus}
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
                    </View>
                    {
                        this.state.editeType === '自卖商品' ?
                            <View style={{ height: Display.w1(55) }}>
                                <SpecInputFrame data={data.stock} placeholder={'库存数'} typeText={'库存数'}
                                    onChangeTextOnPress={(content) => {
                                        data.stock = content;
                                        this.setState({ refresh: true, warnShowSkuIndex: -1 });
                                    }}
                                    ref={(ref) => {
                                        if (this.refMap[index]) {
                                            this.refMap[index]['stock'] = ref;
                                        } else {
                                            this.refMap[index] = { 'stock': ref };
                                        }
                                    }}
                                />
                            </View> : null
                    }
                    {
                        this.state.editeType === '自卖商品' ?
                            <View style={{ height: Display.w1(55) }}>
                                <SpecInputFrame data={data.referencePrice} placeholder={'输入参考价'} typeText={'参考价'}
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
                        this.typeCode === 'deposit' && this.returnAble === 1 ? <View style={{ height: Display.w1(55) }}>
                            <SpecInputFrame data={data.damagePrice} placeholder={'输入违约金'} typeText={'违约金'}
                                onChangeTextOnPress={(content) => {
                                    data.damagePrice = content;
                                    this.setState({ refresh: true, warnShowSkuIndex: -1 });
                                }}
                                ref={(ref) => {
                                    if (this.refMap[index]) {
                                        this.refMap[index]['damagePrice'] = ref
                                    } else {
                                        this.refMap[index] = { 'damagePrice': ref }
                                    }
                                }} />
                        </View> : null
                    }
                    {
                        this.state.isShowWeight ? <View style={{ height: Display.w1(55) }}>
                            <SpecInputFrame data={weight ? weight.toString() : ''} placeholder={'kg/份'} typeText={'重量'}
                                onChangeTextOnPress={(content) => {
                                    data.weight = content;
                                    this.setState({ refresh: true, warnShowSkuIndex: -1 });
                                }}
                                ref={(ref) => {
                                    if (this.refMap[index]) {
                                        this.refMap[index]['weight'] = ref
                                    } else {
                                        this.refMap[index] = { 'weight': ref }
                                    }
                                }} />
                        </View> : null
                    }
                    <View
                        style={[styles.line, styles.middle, {
                            width: '100%',
                            marginTop: Display.w1(15),
                            flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'
                        }]}>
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
    getSpecificationTypeView = (data, index) => {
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
                        height: Display.w1(30),
                        backgroundColor: '#E0EFFF',
                        borderRadius: Display.w1(15)
                    }]}>
                        <TextView
                            style={{ fontSize: 12, width: Display.w1(90), color: global_mainColor.mainColor, textAlign: 'center' }}
                            ellipsizeMode={"tail"}
                            numberOfLines={1}>{arr[i].value}</TextView>
                    </View>
                );
                i++;
            }
            var lineView = <View
                key={i}
                style={[styles.line, {
                    marginBottom: Display.w1(20),
                    marginLeft: Display.w1(15),
                    backgroundColor: 'white'
                }]}>
                {
                    textView
                }
            </View>
            ViewObj.push(lineView);
        }

        return (
            <View key={index}>
                <View style={[styles.middle, styles.line, {
                    height: Display.w1(45),
                    paddingLeft: Display.w1(15),
                    paddingRight: Display.w1(15),
                }]}>
                    <TextView style={{ color: '#323232', fontSize: 16 }}>{data.name}</TextView>
                </View>
                {
                    ViewObj
                }
            </View>
        );
    }
    btnSave = () => {
        if (this.onPress) {
            var skuArr = [];
            for (var i = 0; i < this.state.skuArr.length; i++) {
                var checkData = this.check(this.state.skuArr[i]);
                if (checkData.result == false) {
                    if (checkData.type == 'universalRebate_bonus' && this.ref_universalRebate_bonus) {
                        this.ref_universalRebate_bonus.setFocus();
                    } else if (this.refMap[i] && this.refMap[i][checkData.type]) {
                        this.refMap[i][checkData.type].setFocus();
                    }
                    this.setState({ warnShowSkuIndex: i });
                    return;
                }

                let item = {}
                item.url = this.state.skuArr[i].url;
                item.stock = this.state.skuArr[i].stock;
                item.price = this.state.skuArr[i].price;
                item.channelPrice = this.state.skuArr[i].channelPrice;
                item.referencePrice = this.state.skuArr[i].referencePrice
                item.name = this.state.skuArr[i].name;
                item.properties = this.state.skuArr[i].properties;
                if (this.activityType === 'inreward') {
                    item.bonus = this.state.skuArr[i].bonus;
                    item.managerBonus = this.state.skuArr[i].managerBonus;
                }
                if (this.activityType === 'universalRebate') {
                    item.bonus = this.state.universalRebate_bonus;
                }
                if (this.typeCode === 'deposit') {
                    item.damagePrice = this.state.skuArr[i].damagePrice;
                }
                if (this.state.isShowWeight) {
                    console.warn('进得来咩')
                    if (!this.state.skuArr[i].weight || !("" + this.state.skuArr[i].weight).trim()) {
                        Toast.show('请填写重量！', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                        return;
                    }
                    // item.weight = this.state.skuArr[i].weight || 1
                }

                // todo: 看半天没看出来为什么要不传进来，要在根据isShowWeight来判断
                item.weight = this.state.skuArr[i].weight || 1
                skuArr.push(item);
            }
            var data = {
                skuArr: skuArr, // 接口sku数组
            };
            console.warn(skuArr)
            //深拷贝
            data = JSON.parse(JSON.stringify(data));
            this.onPress(data);
        }
        this.exitView();
    }
}

export default ActivityEditSpecification;
