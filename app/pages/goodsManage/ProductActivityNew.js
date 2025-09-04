
import React from 'react';
import {
    View,
    TouchableOpacity,
    DeviceEventEmitter,
    Image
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
import TextView from "../../component/TextView";
import Divider from "../../component/Divider";
import TitleBar from "../../component/TitleBar";
import ArrowRight from "../../component/ArrowRight";
import ArrowUp from "../../component/ArrowUp"
import ArrowDown from "../../component/ArrowDown"
import AutoExpandingInput from "../../component/AutoExpandingInput";
import MultiView from "../../component/multiview";
import TextInput from "../../component/textinput";
import MySwtich from "../../component/MySwtich"
import DatePicker from "../../component/DatePicker"
import PopupWindow from "../../component/PopupWindow";
import DropDownMenu from "../../component/DropDownMenu";
import ActivityNewMedia from "../../group/ActivityNewMedia";
import SelectMineReceiveAddressView from "../../group/SelectMineReceiveAddressView";
//import AnalyticsUtil from "../../AnalyticsUtil";
import standard from "../../core/UploadStandard";
import { ableFinitshTime, comVerifyEmpty } from "./selfSell/core";
import pageStyles from "./styles/activityAndProductNewStyles";
import { NoOrOff } from './components/NoOrOff';
import { getProductType } from "./assets/util";
import ChangeAffidavitTimerComponent from "./components/changeAffidavitTImer";
import TextTip from './components/textTip';

// 货源编辑-（货源发布活动）仓储发布自卖
class ProductActivityNew extends NavView {

    constructor(props) {
        super(props)
        this.goBackKey = null;
        const navRouterParams = this.props.navigation.state.params
        if (navRouterParams && navRouterParams.go_back_key) {
            this.goBackKey = navRouterParams.go_back_key;
        }
        this.sendSourGoodType = '自卖'
        if (navRouterParams && navRouterParams.sendSourGoodType) {
            this.sendSourGoodType = navRouterParams.sendSourGoodType
        }

        this.editType = navRouterParams && navRouterParams.editType

        this.currentHandle = navRouterParams.currentHandle || ''

        let description = ''
        let title = ''
        let fileJson = null
        let skus = []

        // 货源类型 "agent":代理（货源）,"self_sell":仓储（自卖）
        this.sourceType = 'agent'
        this.productData = null
        // 物流模板code
        this.logistictempCode = null
        if (navRouterParams && navRouterParams.productData) {
            // console.log('0、当前商品的获取的数据：', navRouterParams)
            this.productData = navRouterParams.productData
            this.sourceType = this.productData.sourceType; // "self_sell" - "agent"
            if (this.sourceType === 'hide') {
                this.sourceType = 'agent'
            }
            description = this.productData.description || ''
            title = this.productData.name || ''
            fileJson = this.productData.fileJson
            skus = JSON.parse(JSON.stringify(this.productData.skus))

            let onshelSkus = navRouterParams.onshelf ? JSON.parse(JSON.stringify(navRouterParams.onshelf.onshelfSkus)) : []
            let referenceSku = []
            if (navRouterParams.originalEventProducts) {
                referenceSku = JSON.parse(JSON.stringify(navRouterParams.originalEventProducts)) || []
            } else if (navRouterParams.inRewardEventProduct) {
                referenceSku = JSON.parse(JSON.stringify(navRouterParams.inRewardEventProduct)) || []
            }

            try {
                skus.forEach((item, index) => {
                    if (this.sourceType === 'agent' && item.suggestedPrice) {
                        item.price = item.suggestedPrice
                    } else {
                        item.price = onshelSkus[index].price
                        item.referencePrice = referenceSku[index] && referenceSku[index].referencePrice
                    }
                })
            } catch (e) {
                console.log(e)
            }

            this.logistictempCode = this.productData.orderLogisticsTemple ? this.productData.orderLogisticsTemple.code : null
        }
        var merchantData = null
        if (navRouterParams && navRouterParams.merchantData) {
            merchantData = navRouterParams.merchantData
        }
        this.bIsSelf_Sell = false;  // 代理商是否是自己（自卖）
        if (this.productData && this.productData.storeCode) {
            if (merchantData && merchantData.code) {
                if (this.productData.storeCode == merchantData.code) {
                    this.bIsSelf_Sell = true;
                }
            } else if (api.d.user) {
                if (this.productData.storeCode == api.d.user.merchantCode) {
                    this.bIsSelf_Sell = true;
                }
            }
        }
        //活动类型 discount 分享打折 reward 分享佣金 inreward 名片商城 original 原价 universalRebate 全民赚佣 inneraddrebate 多玩法活动
        this.activityType = 'original';
        if (navRouterParams && navRouterParams.activityType) {
            this.activityType = navRouterParams.activityType;
        }

        var pictureList = [];
        var detailPictureList = [];
        if (fileJson && fileJson.length > 0) {
            var file = null;
            try {
                file = JSON.parse(fileJson)
                pictureList = file.illustration;
                detailPictureList = file.longPicture;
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

        var nowTime = new Date().getTime();
        var endTime = this.productData ? new Date(this.productData.endTime) : new Date(nowTime);

        var location = { addr: '', lng: 0, lat: 0 };
        if (this.productData) {
            //渠道商或者代理商的定位
            if (this.productData.typeCode == 'service') {
                location = {
                    addr: this.productData.store.addr,
                    lng: this.productData.store.lng,
                    lat: this.productData.store.lat
                };
            } else if (this.productData.typeCode == 'logistics' && merchantData) {
                location = { addr: merchantData.addr, lng: merchantData.lng, lat: merchantData.lat };
            }
        }
        // 渠道商设置到店
        let isChannelService = navRouterParams && navRouterParams.addressType && navRouterParams.addressType === 'user'

        if (this.sendSourGoodType === '代理') {
            isChannelService = navRouterParams && navRouterParams.productData && navRouterParams.productData.typeCode === 'logistics'
        }
        this.isBranchStore = api.d.user && (api.d.user.merchantType === 'branchStore')
        this.state = {
            refresh: false,
            title: title,
            description: description,
            merchantData: merchantData,
            tagName: this.productData && this.productData.tagName ? this.productData.tagName : '',
            tagCode: this.productData && this.productData.tagCode ? this.productData.tagCode : '',
            location: location,
            pictureList: pictureList,
            videoList: videos,
            detailPictureList: detailPictureList,
            skuArr: skus, // sku
            showAllSpec: false,
            warnShowIndex: '',
            videoPath: '',
            endTime: endTime,
            universalRebate_bonus: '',
            switchDiscounts: 0,
            discountPrice: '', // 折扣金额
            pathway: isChannelService ? 1 : 0, // 线上线下途径
            showPathwayLine: false,
            productSpecList: [],
            receiveAddress: null,
            phone: '', // 活动途径选择到店时填的物流电话
            linkman: '', // 活动途径选择到店时填的收货人姓名
            bSkuEditTips: false,
            freeShipAreaList: [], // 物流模板中的包邮区域列表（省）
            categoryList: [{ code: 0, name: '未分类' }], // 活动分类列表
            selfSkuArr: [], // 自卖商品用的sku
            logisticstempleData: '',
            switchSalesReturn: this.productData && this.productData.returnAble !== undefined ? this.productData.returnAble : 1, // 之前注释了, 暂时加上
            currentHandle: null,
            originActiveType: null,
            isLockSku: this.productData.isLockSku, // 锁零售价
            isLockInrewardBonus: this.productData.isLockInrewardBonus && this.isBranchStore && this.activityType === 'inreward', // 锁分佣
            autoFinishTime: (this.productData && this.productData.autoFinishTime + '') || '',
        }

        // 当前页面保留的sku数据
        this.specificationData = null;
        this.priceStr = '零售价';
        if (this.activityType == 'inreward') {
            this.priceStr = "零售价";
        }

        this.showImageAdd = true;
        if (this.sourceType == 'agent' || this.sourceType === 'hide') {
            if (this.productData && this.productData.store && api.d.user && this.productData.store.userId != api.d.user.id) {
                this.showImageAdd = false;
            }
        }
    }

    componentDidMount() {
        const navParams = this.props.navigation.state.params
        if (navParams) {
            this.setState({
                currentHandle: navParams.currentHandle,
                originActiveType: navParams.originActiveType
            })
        }
        if (api.d.user && !this.state.merchantData) {
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
        this.listenerLocationSelect = DeviceEventEmitter.addListener('locationSelect', this.locationSelectEvent);

        this.info();
    }

    componentWillUnmount() {
        this.listenerLocationSelect.remove();
        api.save('ableEditeEndTime', true)
    }

    // 是否可以包邮（根据物流模板）
    canFreeShippFromLogistictemp = (provinceCode) => {
        if (this.state.freeShipAreaList) {
            for (var i = 0; i < this.state.freeShipAreaList.length; i++) {
                if (provinceCode == this.state.freeShipAreaList[i].provinceCode) {
                    return true
                }
            }
        }
        return false
    }

    info = () => {
        if (this.productData) {
            api.productSpecList(this.productData.code, this.productSpecListSuccess, this.productSpecListError);
            this.setState({ status: 'loading' });
            if (this.logistictempCode) {
                //物流模板中的包邮区域列表（省） 当代理商选择到店商品时，需要代理商填收货地址，收货地址中的省份code在包邮区域列表中（freeShippAreaList）则可以发活动，反之不能发活动
                //旧数据没有物流模板的都是包邮，可以发活动
                api.logisics_detail_info(this.logistictempCode,
                    (status, resultCode, message, data) => {
                        if (data) {
                            this.setState({ freeShipAreaList: data.freeShippAreaList, logisticstempleData: data });
                        }
                    },
                    (status, resultCode, message, data) => {
                        Toast.show('获取物流模板失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    },
                )
            }
        }
    }

    productSpecListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({ productSpecList: data });
        }
        this.setState({ status: 'content' });
    }

    productSpecListError = (status, resultCode, message, data) => {
        Toast.show('获取规格清单失败,' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({ status: 'content' });
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            var location = { id: data.merchantCityId, name: '请选择地点！', addr: data.addr, lng: data.lng, lat: data.lat };
            if (this.productData.typeCode != 'service') {
                this.setState({ location: location });
            }
            this.setState({ merchantData: data });

            // 判断是不是自卖
            if (this.productData && this.productData.storeCode && data && data.code) {
                if (this.productData.storeCode == data.code) {
                    this.bIsSelf_Sell = true;
                }
            }
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
        console.log(message)
    }

    changeEventType = (list) => {
        this.setState({ categoryList: list })
    }

    btnSelectCategory = () => {
        if (api.d.user) {
            var params = {};
            params.storeCode = api.d.user.merchantCode;
            params.countEvent = 0;
            params.excludeEmpty = 0;
            params.statuses = JSON.stringify([1, 2, 4]);
            this.openView('MerchantCardCategorySelectPage', {
                merchantCode: api.d.user.merchantCode,
                onPressAllFunc: this.changeEventType,
                categorySelectsList: this.state.categoryList,
                eventTypeParams: params,
                bSelects: true
            })
        }
    }

    locationSelectEvent = (e) => {
        this.setState({ location: e })
    };

    showPathwayLine = () => {
        if (this.sendSourGoodType === '代理') return
        this.setState({ showPathwayLine: true })
    }

    showPathLineOff = (line) => {
        if (line < 0) {
            this.setState({ showPathwayLine: false })
        } else {
            this.setState({ showPathwayLine: false, pathway: line })
        }
    }

    addressViewCallBack = (data) => {
        this.setState({ refresh: true })
    }

    // 还原库存图片
    resetPriture = () => {
        if (this.productData) {
            var fileJson = this.productData.fileJson
            var pictureList = []
            var detailPictureList = []
            if (fileJson && fileJson.length > 0) {
                var file = null;
                try {
                    file = JSON.parse(fileJson)
                    pictureList = file.illustration;
                    detailPictureList = file.longPicture
                } catch (e) {
                }
            }
            var video = null;
            var videos = [];
            if (pictureList.length > 0 && util.isVideo(pictureList[pictureList.length - 1])) {
                video = pictureList[pictureList.length - 1]
                pictureList.splice(pictureList.length - 1, 1)
                videos.push(video);
            }
            this.setState({ pictureList: pictureList, videoList: videos, detailPictureList: detailPictureList })
        }
    }

    checkDiscountPrice = () => {
        //优惠金额检查
        if (this.state.switchDiscounts) {
            if (this.state.discountPrice.length == 0) {
                Toast.show('请填写优惠金额', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return false;
            }
            if (!util.checkYuan(this.state.discountPrice)) {
                return false;
            }
            var discountPriceFen = parseFloat(this.state.discountPrice);
            discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);
            discountPriceFen = parseInt(discountPriceFen);
            if (discountPriceFen < 1) {
                Toast.show('优惠金额不能小于0.01元', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return false;
            }
        }
        return true;
    }

    // 编辑规格
    selectSkus = () => {
        if (this.productData) {
            if (!this.checkDiscountPrice()) {
                return
            }

            let pageData = {
                onPress: this.saveSpecification,
                activityType: this.activityType,
                skuArr: this.state.skuArr,
                sourceType: this.sourceType,
                productCode: this.productData.code,
                productSpecList: this.state.productSpecList,
                bIsSelf_Sell: this.bIsSelf_Sell,
                isSelfSellCopy: !!this.props.navigation.state.params.isSelfSellCopy,
                isLockSku: this.state.isLockSku,
                isLockInrewardBonus: this.state.isLockInrewardBonus
            }
            if (this.state.switchDiscounts) {
                pageData.discountPrice = this.state.discountPrice;
            }
            this.openView('ProductActivityNewSpecification', pageData)
        }
    }

    onSelectDate = (data) => {
        this.setState({ endTime: data, warnShowIndex: '' });
    }


    checkPrice = (data, isBatchSet) => {
        if (!data.price || data.price.length == 0) {
            Toast.show(this.priceStr + '未填写，请编辑商品规格及价格', {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
            return { result: false, type: 'price' }
        }
        if (!util.checkYuan('' + data.price)) {
            return { result: false, type: 'price' }
        }
        let maxFen = util.getMaxPriceFen()
        var priceFen = parseInt(data.price)
        if (priceFen > maxFen) {
            Toast.show(this.priceStr + '不能超过' + util.fen2yuan(maxFen, true), {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
            return { result: false, type: 'price' }
        }
        if (!this.checkDiscountPrice()) {
            return { result: false, type: '' }
        }

        if ((this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate') && !isBatchSet) {
            if (!data.universalRebate_bonus || data.universalRebate_bonus.length == 0) {
                Toast.show('佣金金额未填写，请编辑商品规格及价格', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                return { result: false, type: '' }
            }
            if (!util.checkYuan('' + data.universalRebate_bonus)) {
                return { result: false, type: '' }
            }
        }

        if (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') {
            // if ((!data.bonus || data.bonus.length == 0) && !this.state.isLockInrewardBonus) {
            //     Toast.show('共享合伙提成未填写，请编辑商品规格及价格', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            //     return { result: false, type: 'bonus' }
            // }
            // if ((!data.managerBonus || data.managerBonus.length == 0) && !this.state.isLockInrewardBonus) {
            //     Toast.show('事业合伙提成未填写，请编辑商品规格及价格', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            //     return { result: false, type: 'managerBonus' }
            // }
            // if (this.state.isLockInrewardBonus) {
            //     if (!util.checkYuan('' + data.sharePartnerBonus)) {
            //         return { result: false, type: '' }
            //     }
            //     if (!util.checkYuan('' + data.causePartnerBonus)) {
            //         return { result: false, type: '' }
            //     }
            // } else {
            //     if (!util.checkYuan('' + data.bonus)) {
            //         return { result: false, type: '' }
            //     }
            //     if (!util.checkYuan('' + data.managerBonus)) {
            //         return { result: false, type: '' }
            //     }
            // }

            if (this.activityType == 'inneraddrebate') {
                if (!data.internalPrice || data.internalPrice.length == 0) {
                    Toast.show('零售价未填写，请编辑商品规格及价格', {
                        duration: Toast.durations.SHORT,
                        position: Toast.positions.BOTTOM
                    });
                    return { result: false, type: 'internalPrice' }
                }
                if (!util.checkYuan('' + data.internalPrice)) {
                    return { result: false, type: '' }
                }
                var priceFen = parseInt(data.internalPrice)
                if (priceFen > maxFen) {
                    Toast.show('零售价不能超过' + util.fen2yuan(maxFen, true), {
                        duration: Toast.durations.SHORT,
                        position: Toast.positions.BOTTOM
                    });
                    return { result: false, type: 'price' }
                }
            }
        }

        return { result: true, type: '' };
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
        this.setState({ skuArr: skuArrTemp, bSkuEditTips: false, selfSkuArr: skuArr })
    }

    getSpecificationItemView = (data, index) => {
        // 计算收益
        var earningsData = this.verifyEarnings(data);
        var earningsFen = earningsData.earningsFen;        //三种活动玩法的收益
        var inner_earningsFen = earningsData.inner_earningsFen;  //多玩法-名片商城收益
        var rebate_earningsFen = earningsData.rebate_earningsFen; //多玩法-全民赚佣收益

        //是否显示收益
        var bShowEarnings = true;
        if (this.activityType == 'inneraddrebate' && (!data.internalPrice || !data.universalRebate_bonus || !data.managerBonus || !data.bonus)) {
            bShowEarnings = false;
        } else if (this.activityType == 'universalRebate' && (!data.universalRebate_bonus)) {
            bShowEarnings = false;
        } else if (this.activityType == 'inreward' && (!data.managerBonus || !data.bonus)) {
            bShowEarnings = false;
        }
        const isShowInreac = this.isShowInreward(data)
        return (
            <View style={{ paddingLeft: Display.w1(15), marginTop: index > 0 ? Display.w1(10) : 0 }} key={index}>
                <TextView style={{ fontSize: 12, color: '#a0a0a0' }}>{data.name}</TextView>
                <View style={[styles.line, styles.middle, { marginTop: Display.w1(5), flexWrap: 'wrap' }]}>
                    {
                        this.sourceType === 'self_sell' ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(15)
                            }}>{'零售价' + '：¥' + util.fen2yuan(data.price, true)}</TextView> : null
                    }
                    {
                        this.sourceType === 'agent' ? <TextView style={{
                            fontSize: 12,
                            color: '#a0a0a0',
                            marginRight: Display.w1(15)
                        }}>{this.priceStr + '：¥' + util.fen2yuan(data.price, true)}</TextView> : null
                    }
                    {
                        this.sourceType === 'agent' && data.priceYuan ? <TextView style={{
                            fontSize: 12,
                            color: '#a5a0a0',
                            marginRight: Display.w1(15)
                        }}>{'出厂价' + '：¥' + data.priceYuan}</TextView> : null
                    }
                    {
                        this.sourceType == 'agent' && data.suggestedPrice !== null && data.suggestedPrice !== undefined ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(15)
                            }}>{'建议零售价：¥' + util.fen2yuan(data.suggestedPrice, true)}</TextView>
                            : null
                    }
                    {
                        data.referencePrice ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(15)
                            }}>{'参考价：¥' + (data.referencePrice ? util.fen2yuan(data.referencePrice, true) : 0)}</TextView> : null
                    }
                    <TextView style={{
                        fontSize: 12,
                        color: '#a0a0a0',
                        marginRight: Display.w1(15)
                    }}>{'库存：' + data.stock}</TextView>
                    {
                        (this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate') && data.universalRebate_bonus ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{'全民赚佣：' + util.fen2yuan(data.universalRebate_bonus, true)}</TextView>
                            : null
                    }
                    {
                        isShowInreac ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{'事业合伙人佣金：¥' + util.fen2yuan(data.causePartnerBonus)}</TextView>
                            : null
                    }
                    {
                        isShowInreac ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{'共享合伙人佣金：¥' + util.fen2yuan(data.sharePartnerBonus)}</TextView>
                            : null
                    }
                    {
                        (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') && data.managerBonus && !isShowInreac ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{'事业合伙人佣金：' + util.fen2yuan(data.managerBonus, true)}</TextView>
                            : null
                    }
                    {
                        (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') && data.bonus && !isShowInreac ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{'共享合伙人佣金：' + util.fen2yuan(data.bonus, true)}</TextView>
                            : null
                    }
                </View>
            </View>
        );
    }
    isShowInreward = (data) => {
        return (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') && data.causePartnerBonus && data.sharePartnerBonus && this.state.isLockInrewardBonus && this.isBranchStore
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
                        <View style={{ marginBottom: Display.w1(10) }}>
                            {arr}
                            {
                                this.state.skuArr.length > 2 ?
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
        if (!this.productData) {
            return <View />
        }

        var pathwayStr = '';
        if (util.getTypeCodeType(this.productData.typeCode) == 'VirtualProduct') {
            pathwayStr = util.getProductTypeCodeName(this.productData.typeCode);
        } else if (util.getTypeCodeType(this.productData.typeCode) == 'EntityProduct') {
            if (this.state.pathway == 0) {
                pathwayStr = '到店商品';
            } else if (this.state.pathway == 1) {
                pathwayStr = '物流商品';
            }
        }

        let titleStr = "货源代理编辑"
        let sourceTypeStr = this.props.navigation.state.params.isSelfSellCopy && this.props.navigation.state.params.isSelfSellCopy === true ? '复制' : '货源'
        if (this.bIsSelf_Sell) {
            titleStr = sourceTypeStr + "发布自卖"
        }

        var bFreeShipp = true;
        if (util.getTypeCodeType(this.productData.typeCode) == 'EntityProduct') {
            // 到店 并且 不是到渠道商到店
            if (this.state.pathway == 0 && !(this.productData.typeCode == 'service' && !this.bIsSelf_Sell)) {
                if (this.logistictempCode && this.receiveAddressRdf) {
                    var addressData = this.receiveAddressRdf.backAddress()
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
                <TitleBar leftView={this.getBackView()} titleView={titleStr} />
                <ScrollView keyboardShouldPersistTaps={'handled'}>
                    {
                        util.getTypeCodeType(this.productData.typeCode) == 'VirtualProduct' ?
                            <View>
                                <View style={[styles.middle, styles.line, {
                                    height: Display.w1(45),
                                    paddingLeft: Display.w1(15),
                                    paddingRight: Display.w1(15)
                                }]}>
                                    <TextView style={{ fontSize: 16, color: '#323232' }}>货源属性</TextView>
                                    <View style={styles.flex} />
                                    <TextView style={{
                                        fontSize: 14,
                                        color: '#323232',
                                        marginRight: Display.w1(10)
                                    }}>{pathwayStr}</TextView>
                                </View>
                                <Divider background={'#eeeeee'} />
                            </View>
                            : null
                    }
                    <View style={[styles.middle, styles.line, {
                        height: Display.w1(45),
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15)
                    }]}>
                        <TextView style={{ fontSize: 16, color: '#323232' }}>行业分类</TextView>
                        <View style={styles.flex} />
                        <TextView style={{ fontSize: 14, color: '#323232' }}>{this.state.tagName}</TextView>
                    </View>
                    <Divider background={'#eeeeee'} />
                    <TouchableOpacity onPress={press.onPress(this.btnSelectCategory)}
                        style={[styles.middle, styles.line, {
                            height: Display.w1(45),
                            paddingLeft: Display.w1(15),
                            paddingRight: Display.w1(15)
                        }]}>
                        <TextView style={{ fontSize: 16, color: '#323232' }}>商品分类</TextView>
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
                    <View style={[styles.middle, styles.line, { height: Display.w1(45), paddingLeft: Display.w1(15) }]}>
                        <TextView style={{ fontSize: 16, color: '#323232' }}>标题</TextView>
                    </View>
                    <View style={[styles.middle, styles.line, {
                        height: Display.w1(45),
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15)
                    }]}>
                        <TextInput placeholder="例如：韩版复古皮鞋，新潮时尚款" placeholderTextColor={"#a0a0a0"} maxLength={50}
                            value={this.state.title}
                            onChangeText={(text) => {
                                this.setState({ title: text });
                            }}
                            style={[{ flex: 1, fontSize: 14, color: '#323232' }]}
                        />
                        <TextView style={{
                            fontSize: 12,
                            color: '#a0a0a0',
                            marginLeft: Display.w1(15)
                        }}>{this.state.title.length + '/50'}</TextView>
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
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={{ fontSize: 16, color: '#323232' }}>视频图片</TextView>
                            <View style={styles.flex} />
                            <TouchableOpacity onPress={press.onPress(this.resetPriture)}>
                                <TextView style={{ fontSize: 14, color: global_mainColor.mainColor }}>还原删除</TextView>
                            </TouchableOpacity>
                        </View>
                        <TextView style={{
                            fontSize: 12,
                            color: '#a0a0a0',
                            marginTop: Display.w1(6)
                        }}>{standard.IMAGE_DETAIL}</TextView>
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
                            showImageAdd={this.showImageAdd}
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
                        <TextView style={{ fontSize: 12, color: '#a0a0a0' }}>{standard.IMAGE_DEFAULT}</TextView>
                    </View>
                    <View
                        style={[{ marginLeft: Display.w1(15), marginTop: Display.w1(10), marginBottom: Display.w1(15) }]}>
                        <ActivityNewMedia
                            data={this.state.detailPictureList}
                            size={18}
                            imageText={"详情长图"}
                            showImageAdd={this.showImageAdd}
                            onSave={(arr) => {
                                this.setState({ detailPictureList: arr })
                            }
                            }
                            parentWidth={Display.w1(345)}
                            video={false}
                            upload={api.uploadFile} uploads={api.uploadFiles}
                            uploadPath="merchant/event" />
                    </View>
                    <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                    {/*商品规格*/}
                    <TouchableOpacity style={[styles.middle, styles.line, {
                        height: Display.w1(45),
                        paddingBottom: Display.w1(10),
                        paddingHorizontal: Display.w1(15)
                    }]}
                        onPress={press.onPress(this.selectSkus)}
                    >
                        <TextView style={{ fontSize: 16, color: '#323232' }}>规格及库存</TextView>
                        <View style={styles.flex} />
                        {
                            this.state.bSkuEditTips ?
                                <TextView style={{ fontSize: 12, color: '#ff130b' }}>!</TextView>
                                :
                                null
                        }
                        <TextView
                            style={{ fontSize: 12, color: '#ff130b', marginRight: Display.w1(10) }}>更多规格和库存</TextView>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#ff130b'} />
                    </TouchableOpacity>
                    <TextTip />
                    {
                        this.renderSpecificationView()
                    }
                    <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
                    <View>
                        <View style={[styles.middle, styles.line, {
                            height: Display.w1(45),
                            paddingLeft: Display.w1(15),
                            paddingRight: Display.w1(15)
                        }]}>
                            <TextView style={{ fontSize: 16, color: '#323232' }}>分享优惠</TextView>
                            <View style={styles.flex} />
                            <NoOrOff data={this.state.switchDiscounts} />
                            <MySwtich
                                checkedColor={global_mainColor.mainColor}
                                unCheckColor={'#c7c7c7'}
                                buttonWidth={Display.w1(48)}
                                buttonHeight={Display.w1(14) * 2}
                                borderRadius={Display.w1(14)}
                                borderWidth={0}
                                marginLeft={5}
                                state={this.state.switchDiscounts}
                                onCheckChangeListener={(isCheck) => {
                                    if (isCheck) {
                                        this.setState({ switchDiscounts: 1 });
                                    } else {
                                        this.setState({ switchDiscounts: 0 });
                                    }
                                }}
                            />
                        </View>
                        <View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
                    </View>
                    {
                        this.state.switchDiscounts == 1 ?
                            <View style={[styles.center, {
                                marginTop: Display.w1(10),
                                paddingLeft: Display.w1(15),
                                paddingRight: Display.w1(15),
                                paddingBottom: Display.w1(8)
                            }]}>
                                <TextView style={{ fontSize: 16, color: '#323232' }}>优惠金额</TextView>
                                <View style={[styles.line, styles.middle]}>
                                    <TextView style={{ fontSize: 14, color: '#a0a0a0' }}>用户分享商品后购买获得的优惠</TextView>
                                    <View style={styles.flex} />
                                    <TextView style={{ fontSize: 14, color: '#323232' }}>¥</TextView>
                                    <TextInput placeholder="优惠金额" placeholderTextColor={"#a0a0a0"}
                                        keyboardType="numeric"
                                        underlineBottom={0}
                                        value={this.state.discountPrice}
                                        onChangeText={(text) => {
                                            this.setState({ discountPrice: text });
                                        }}
                                        style={[{ flex: 1, textAlign: 'center', fontSize: 14, color: '#323232' }]}
                                    />
                                </View>
                            </View>
                            : null
                    }
                    {/* <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} /> */}
                    {
                        this.productData.typeCode == 'deposit' ?
                            <View style={{
                                paddingTop: Display.w1(5),
                                paddingBottom: Display.w1(5),
                                paddingLeft: Display.w1(15),
                                paddingRight: Display.w1(15)
                            }}>
                                <View style={[styles.line, styles.middle]}>
                                    <TextView style={{ fontSize: 16, color: '#323232' }}>截止时间</TextView>
                                    <View style={styles.flex} />
                                    <TextView style={{
                                        fontSize: 14,
                                        color: '#323232',
                                        marginTop: 5
                                    }}>{util.format(this.productData.endTime, "YYYY-MM-DD HH:mm")}</TextView>
                                </View>
                                <TextView style={{ fontSize: 14, color: '#f60b15' }}>截止时间到后将自动完成订单</TextView>
                            </View>
                            :
                            <View style={[styles.middle, styles.line, {
                                height: Display.w1(45),
                                paddingLeft: Display.w1(15),
                                paddingRight: Display.w1(15)
                            }]}>
                                <TextView style={{ fontSize: 16, color: '#323232' }}>设置截止时间</TextView>
                                <View style={styles.flex} />
                                {
                                    this.state.warnShowIndex == 'endTime' ?
                                        <Image style={{
                                            height: Display.w1(15),
                                            width: Display.w1(15),
                                            tintColor: '#f60b15'
                                        }} source={require("../../img/task/Personaldetails_normal_report.png")} />
                                        : null
                                }
                                <DatePicker ref={(picker) => {
                                    this.picker = picker
                                }} format={"YYYY-MM-DD HH:mm"} color={'#323232'} fontSize={14} simple={false}
                                    onSelect={this.onSelectDate} time={this.state.endTime} />
                                <View style={{ width: Display.w1(15) }} />
                                <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'} />
                            </View>
                    }
                    {
                        util.getTypeCodeType(this.productData.typeCode) == 'EntityProduct' ?
                            <React.Fragment>
                                <View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
                                {/*到渠道商到店*/}
                                {
                                    this.productData.typeCode == 'service' ?
                                        <React.Fragment>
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
                                                }}>{'到店商品'}</TextView>
                                            </View>
                                            <View style={{
                                                marginLeft: Display.w1(15),
                                                height: 1,
                                                backgroundColor: "#eeeeee"
                                            }} />
                                            <View style={[styles.middle, styles.line, {
                                                height: Display.w1(45),
                                                paddingLeft: Display.w1(15),
                                                paddingRight: Display.w1(15)
                                            }]}>
                                                <TextView style={{ fontSize: 16, color: '#323232' }}>提货地址</TextView>
                                                <View style={styles.flex} />
                                                <TextView style={{
                                                    fontSize: 14,
                                                    color: '#323232',
                                                    width: Display.w1(230),
                                                    marginRight: Display.w1(15)
                                                }} ellipsizeMode={"tail"}
                                                    numberOfLines={2}>{this.state.location.addr}</TextView>
                                            </View>
                                        </React.Fragment>
                                        :
                                        <React.Fragment>
                                            <TouchableOpacity style={[styles.middle, styles.line, {
                                                height: Display.w1(45),
                                                paddingLeft: Display.w1(15),
                                                paddingRight: Display.w1(15)
                                            }]}
                                                onPress={press.onPress(this.showPathwayLine)}
                                            >
                                                <TextView style={{ fontSize: 16, color: '#323232' }}>配送途径</TextView>
                                                <View style={styles.flex} />
                                                <TextView style={{
                                                    fontSize: 12,
                                                    color: '#a0a0a0',
                                                    marginRight: Display.w1(10)
                                                }}>{pathwayStr}</TextView>
                                                <ArrowRight width={Display.w1(8)} height={Display.w1(12)}
                                                    stroke={'#c7c7c7'} />
                                            </TouchableOpacity>
                                            {
                                                this.state.pathway == 0 ?
                                                    <View style={{
                                                        height: 0,
                                                        overflow: 'hidden'
                                                    }}>
                                                        {/* <View style={[styles.line, styles.middle, {
                                                           marginLeft: Display.w1(15),
                                                          marginTop: Display.w1(10),
                                                    
                                                       }]}>
                                                           <TextView
                                                               style={{ fontSize: 16, color: '#323232' }}>提货地址</TextView>
                                                           {
                                                               !bFreeShipp ?
                                                                   <TextView style={{
                                                                       fontSize: 12,
                                                                       color: '#FF130B',
                                                                       marginLeft: Display.w1(10)
                                                                   }}>当前提货地址不包邮或无法配送，无法发布到店商品</TextView>
                                                                   : null
                                                           }
                                                       </View> */}
                                                        {/*物流到店*/}
                                                        <SelectMineReceiveAddressView ref={(ref) => {
                                                            this.receiveAddressRdf = ref;
                                                        }} addressCallBack={this.addressViewCallBack} />
                                                    </View>
                                                    : null
                                            }
                                            {
                                                this.state.pathway == 0 ?
                                                    <React.Fragment>
                                                        <View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
                                                        <TouchableOpacity onPress={press.onPress(() => {
                                                            return
                                                            this.openView('LocationSelect', {
                                                                selectEvent: 'locationSelect',
                                                                location: this.state.location
                                                            })
                                                        })}>
                                                            <View style={[styles.middle, styles.line, {
                                                                height: Display.w1(45),
                                                                paddingLeft: Display.w1(15),
                                                                paddingRight: Display.w1(15)
                                                            }]}>
                                                                <TextView style={{
                                                                    fontSize: 16,
                                                                    color: '#323232'
                                                                }}>提货地址</TextView>
                                                                <View style={styles.flex} />
                                                                {
                                                                    this.state.location && this.state.location.addr ?
                                                                        <TextView style={{
                                                                            fontSize: 12,
                                                                            color: '#a0a0a0',
                                                                            width: Display.w1(230)
                                                                        }} ellipsizeMode={"tail"}
                                                                            numberOfLines={2}>{this.state.location.addr}</TextView>
                                                                        : null
                                                                }
                                                                {/*<TextView style={{fontSize:12, color:'#a0a0a0'}}>{this.state.location && this.state.location.addr ? '（已定位）' : '（未定位）'}</TextView>*/}
                                                                <ArrowRight width={Display.w1(8)}
                                                                    height={Display.w1(12)}
                                                                    backgroundColor={'#c7c7c7'} />
                                                            </View>
                                                        </TouchableOpacity>
                                                        <View style={{
                                                            marginLeft: Display.w1(15),
                                                            height: 1,
                                                            backgroundColor: "#eeeeee"
                                                        }} />
                                                    </React.Fragment>
                                                    :
                                                    null
                                            }

                                        </React.Fragment>
                                }
                                {this.changeAffidavitTimer()}
                            </React.Fragment>
                            : null
                    }
                    {
                        this.state.pathway == 1 && !(pathwayStr === '定金') && !(pathwayStr === '虚拟商品') && this.currentHandle !== '一键发布' ?
                            this.freightTemplateView()
                            : null
                    }
                    {this.refundView()}
                    <View style={[styles.middle]}>
                        <TouchableOpacity style={[styles.centerView, {
                            width: Display.w1(345),
                            height: Display.w1(44),
                            marginTop: Display.w1(35),
                            marginBottom: Display.w1(35),
                            borderRadius: Display.w1(22),
                            backgroundColor: global_mainColor.mainColor
                        }]}
                            onPress={press.onPress(this.btnNewProduct)}>
                            <TextView style={{ fontSize: 18, color: '#ffffff', fontWeight: '600' }}>发布商品</TextView>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
                {/* {
                    this.state.showPathwayLine ?

                        : null
                } */}
                <PopupWindow visible={this.state.showPathwayLine} mOpacity={1}
                    backgroundColor="#40404030">
                    <View style={[styles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
                        <DropDownMenu callback={this.showPathLineOff} mText={['到店商品', '物流商品']} timeOut={300}>
                        </DropDownMenu>
                    </View>
                </PopupWindow>
            </View>
        )
    }

    // 7.7 核销时间
    changeAffidavitTimer = () => {
        const { pathway, autoFinishTime } = this.state
        if (pathway !== 0) return

        return (
            <React.Fragment>
                <ChangeAffidavitTimerComponent
                    {...{
                        getValue: (content) => {
                            this.setState({
                                autoFinishTime: content
                            })
                        },
                        initValue: autoFinishTime,
                        isAbleInput: (this.bIsSelf_Sell && api.d.ableEditeEndTime)
                    }}
                />
            </React.Fragment>
        )
    }

    render() {
        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} renderContentView={this.renderContentView} />
            </View>
        );
    }
    // 9. 运费模版
    freightTemplateView = () => {
        return (
            <View>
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
                                <TextView style={{ fontSize: 14, color: '#ff130b' }}
                                    ellipsizeMode={"tail"}>（删除）</TextView>
                            </TouchableOpacity> :
                            <TextView
                                style={{ fontSize: 12, color: '#a0a0a0', width: Display.w1(235), marginLeft: Display.w1(5), textAlign: 'right' }}>默认包邮</TextView>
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
                            }} ellipsizeMode={"tail"} numberOfLines={1}>{this.state.logisticstempleData.name}</TextView>
                            : null
                    }
                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'} />
                </TouchableOpacity>
            </View>
        )
    }
    // 10. 支持退款
    refundView = () => {
        return (
            <View>
                <View style={[styles.middle, styles.line, pageStyles.tagBox]}>
                    <TextView style={{ fontSize: 16, color: '#323232' }}>支持退款(不可修改)</TextView>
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
                        lock={true}
                        state={this.state.switchSalesReturn}
                        onCheckChangeListener={(isCheck) => {
                            // if (isCheck) {
                            //     this.setState({ switchSalesReturn: 1 });
                            // } else {
                            //     this.setState({ switchSalesReturn: 0 });
                            // }
                        }}
                    />
                </View>
                <View style={{ marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee" }} />
            </View>
        )
    }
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
                    for (var i = 0; i < this.state.skuArr.length; i++) {
                        this.state.skuArr[i].weight = '1';
                    }
                    this.setState({ weight: '1' });
                } else if (data.chargeType == 1) {
                    for (var i = 0; i < this.state.skuArr.length; i++) {
                        this.state.skuArr[i].weight = null;
                    }
                    this.setState({ weight: '' });
                }
            }
            this.setState({ logisticstempleData: data }, () => {
                if (this.weightSpecRef) {
                    this.weightSpecRef.setFocus();
                }
            });
            // 物流模板中的包邮区域列表（省） 当代理商选择到店商品时，需要代理商填收货地址，收货地址中的省份code在包邮区域列表中（freeShippAreaList）则可以发活动，反之不能发活动
            // 旧数据没有物流模板的都是包邮，可以发活动
            api.logisics_detail_info(data.code,
                (status, resultCode, message, data) => {
                    if (data) {
                        this.setState({ freeShipAreaList: data.freeShipAreaList });
                    }
                },
                (status, resultCode, message, data) => {
                    this.setState({ logisticstempleData: null, weight: '', freeShipAreaList: [] });
                    Toast.show('获取物流模板信息失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                },
            );
        } else {
            this.weightString = '';
            this.weightUnitString = '';
            for (var i = 0; i < this.state.skuArr.length; i++) {
                if (this.state.skuArr[i].weight) {
                    this.state.skuArr[i].weight = null;
                }
            }
            this.setState({ logisticstempleData: null, weight: '' });
        }
    }
    // apis
    verifyEmpty = () => {
        if (!this.productData) {
            Toast.show('出现异常，请联系管理员！', TOASTSTRING)
            return false
        }
        const TOASTSTRING = { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM }
        const { merchantData, title, description, pictureList, videoList, detailPictureList, endTime, pathway } = this.state
        let comVerifyEmptyStatus = comVerifyEmpty({
            merchantData: this.state.merchantData,
            tagCode: this.state.tagCode,
            title: this.state.title,
            description: this.state.description,
            pictureList: this.state.pictureList,
            videoList: this.state.videoList,
            detailPictureList: this.state.detailPictureList,
            pathway: this.state.pathway
        })
        if (!comVerifyEmptyStatus) return

        if (this.productData.typeCode !== 'deposit') {
            if (endTime) {
                let currentEndTime = new Date(endTime).getTime()
                let curTime = new Date().getTime()
                if (curTime >= currentEndTime) {
                    this.setState({ warnShowIndex: 'endTime' });
                    Toast.show('截止时间必须大于当前时间', TOASTSTRING)
                    return false
                }
                if (currentEndTime > this.productData.endTime) {
                    this.setState({ warnShowIndex: 'endTime' })
                    Toast.show('截止时间必须小于货源时间', TOASTSTRING)
                    return false
                }
            } else {
                this.setState({ warnShowIndex: 'endTime' });
                Toast.show('请设置截止时间', TOASTSTRING)
                return false
            }
        }
        if (util.getTypeCodeType(this.productData.typeCode) === 'EntityProduct') {
            if (pathway < 0) {
                Toast.show('请选择配送途径', TOASTSTRING)
                return false
            }
        }
        return true
    }
    // 计算收益（传入单位分）
    verifyEarnings = (data) => {
        let earningsFen = 0;        // 三种活动玩法的收益
        let inner_earningsFen = 0;  // 多玩法-名片商城收益
        var rebate_earningsFen = 0; // 多玩法-全民赚佣收益

        var priceFen = parseInt(data.price ? data.price : 0);
        earningsFen = priceFen;

        if (this.activityType == 'universalRebate') {
            var universalRebate_bonusFen = parseInt(data.universalRebate_bonus ? data.universalRebate_bonus : 0);
            earningsFen -= universalRebate_bonusFen;
        }

        if (this.activityType == 'inreward') {
            // 名片商城
            var managerBonusFen = parseInt(data.managerBonus ? data.managerBonus : 0)
            earningsFen -= managerBonusFen
            var bonusFen = parseInt(data.bonus ? data.bonus : 0)
            earningsFen -= bonusFen
        }

        // 收益扣除优惠金额
        if (this.state.switchDiscounts) {
            var discountPriceFen = parseFloat(this.state.discountPrice);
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
    verifySku = (data) => {
        // 单位分
        let checkData = this.checkPrice(data, false)
        if (!checkData.result) {
            this.setState({ bSkuEditTips: true })
            return
        }
        if (this.activityType == 'original' || this.activityType == 'universalRebate' || this.activityType == 'inneraddrebate' || this.activityType == 'inreward') {
            // 新增自卖活动-四种玩法
            // 计算收益
            let earningsData = this.verifyEarnings(data)
            let earningsFen = earningsData.earningsFen // 三种活动玩法的收益
            let inner_earningsFen = earningsData.inner_earningsFen // 多玩法-名片商城收益
            let rebate_earningsFen = earningsData.rebate_earningsFen // 多玩法-全民赚佣收益

            if (this.activityType == 'inneraddrebate') {
                if (inner_earningsFen <= 0) {
                    Toast.show('名片商城收益必须大于0', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                    this.setState({ bSkuEditTips: true })
                    return false;
                } else if (rebate_earningsFen <= 0) {
                    Toast.show('全民赚佣收益必须大于0', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
                    this.setState({ bSkuEditTips: true })
                    return false;
                }
            }
        }

        return true;
    }
    flitterSkuInfo = () => {
        const { skuArr, pathway, logisticstempleData } = this.state
        let discountPriceFen = parseFloat(this.state.discountPrice)
        discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen)
        let filleterSkuArr = []
        for (var i = 0; i < skuArr.length; i++) {
            if (!this.verifySku(skuArr[i])) {
                return false
            }
            // 多玩法活动
            let item = {
                price: skuArr[i].price,
                stock: skuArr[i].stock,
                properties: skuArr[i].properties,
                url: skuArr[i].url,
            }
            // inreward 名片商城
            if (this.activityType == 'inreward' && !this.state.isLockInrewardBonus) {
                item.bonus = skuArr[i].bonus || 0
                item.managerBonus = skuArr[i].managerBonus || 0
            }
            if (this.isBranchStore && this.state.isLockInrewardBonus) {
                item.bonus = skuArr[i].sharePartnerBonus || 0
                item.managerBonus = skuArr[i].causePartnerBonus || 0
            }
            // 全民赚佣
            if (this.activityType == 'universalRebate') {
                item.bonus = skuArr[i].universalRebate_bonus;
            }
            if ((skuArr[i].referencePrice)) {
                item.referencePrice = skuArr[i].referencePrice
            }
            if (this.state.switchDiscounts) {
                item.discountPrice = discountPriceFen;
            }
            // 运费模版相关
            if ((pathway == 1) && logisticstempleData) {
                if (logisticstempleData.chargeType == 1) {
                    item.weight = skuArr[i].weight ? util.kg2g(skuArr[i].weight) : '1'
                } else if (logisticstempleData.chargeType == 2) {
                    item.weight = '1'
                }
            }
            if (skuArr[i].damagePrice) {
                item.damagePrice = skuArr[i].damagePrice
            }
            filleterSkuArr.push(item)
        }
        return filleterSkuArr
    }
    verifyAbleFinitshTime = (data) => {
        let s = ableFinitshTime(data)
        if (!s) {
            return false
        }
        return true
    }
    btnNewProduct = () => {
        let verifyEmptyStatus = this.verifyEmpty()
        if (!verifyEmptyStatus) return
        if (this.state.pathway === 0 && util.getTypeCodeType(this.productData.typeCode) === 'EntityProduct') {
            let s = this.verifyAbleFinitshTime(this.state.autoFinishTime)
            if (!s) return
        }
        // 1. 轮播图 和 都详情长图
        let pictureList = []
        for (let i = 0; i < this.state.pictureList.length; i++) {
            if (this.state.pictureList[i].length > 0) {
                pictureList.push(this.state.pictureList[i])
            }
        }
        if (this.state.videoList.length > 0) {
            pictureList.push(this.state.videoList[0])
        }
        let fileUrls = { illustration: pictureList, longPicture: this.state.detailPictureList }
        // 2. 收货地址
        let addressStr = this.state.location.addr
        // 3. 收货地址参数数据 判断是否包邮
        let receiveAddressSubmitData = null

        if (util.getTypeCodeType(this.productData.typeCode) === 'EntityProduct') {
            // 自卖到店商品 代理到店
            if ((this.productData.typeCode == 'logistics' && this.state.pathway == 0 && this.editType !== 'copy')) {
                let bFreeShipp = true
                if (this.receiveAddressRdf) {
                    let addressData = this.receiveAddressRdf.backAddress();
                    if (addressData) {
                        addressStr = addressData.provinceName + addressData.cityName + addressData.areaName + addressData.street;
                        receiveAddressSubmitData = {
                            provinceName: addressData.provinceName,
                            provinceCode: addressData.provinceCode,
                            cityName: addressData.cityName,
                            cityCode: addressData.cityCode,
                            areaName: addressData.areaName,
                            areaCode: addressData.areaCode,
                            street: addressData.street,
                            linkman: addressData.linkman,
                            phone: addressData.phone,
                            lng: addressData.lng,
                            lat: addressData.lat
                        }
                    } else {
                        Toast.show('未获取到提货地址，请先添加', {
                            duration: Toast.durations.SHORT,
                            position: Toast.positions.BOTTOM
                        });
                        return;
                    }
                } else {
                    // Toast.show('未获取到提货地址，请先添加', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                    // return;
                }
                // 有物流模板的话，判断包不包邮
                if (this.logistictempCode) {
                    if (this.receiveAddressRdf) {
                        let addressData = this.receiveAddressRdf.backAddress()
                        if (addressData) {
                            var provinceCode = addressData.provinceCode;
                            bFreeShipp = this.canFreeShippFromLogistictemp(provinceCode);
                        }
                    }
                }
                if (!bFreeShipp) {
                    Toast.show('当前提货地址不包邮或不配送，无法发布到店商品', {
                        duration: Toast.durations.SHORT,
                        position: Toast.positions.BOTTOM
                    });
                    return;
                }
            }
        }

        let discountPriceFen = parseFloat(this.state.discountPrice)
        discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen)

        let nowTime = new Date().getTime()
        let startTime = util.format(nowTime, "YYYY-MM-DD HH:mm") + ":00"
        let endTime = util.format(this.state.endTime, "YYYY-MM-DD HH:mm") + ":00"
        // 定金玩法不能修改活动时间
        if (this.productData.typeCode === 'deposit') {
            endTime = util.format(new Date(this.productData.endTime), "YYYY-MM-DD HH:mm") + ":00"
        }



        let { addressType } = getProductType(this.state.pathway)

        if (util.getTypeCodeType(this.productData.typeCode) === 'VirtualProduct') {
            addressType = 'none'
        }

        let params = {
            eventFileJson: JSON.stringify(fileUrls),
            productFileJson: JSON.stringify(fileUrls),
            title: this.state.title,
            description: this.state.description,
            tagCode: this.state.tagCode,
            tagName: this.state.tagName,
            startTime: startTime,
            endTime: endTime,
            autoDrawback: 1,
            numPerUser: 0,
            storeCode: this.state.merchantData.code,
            autoAgent: 0,
            addressType,
            productCode: this.productData.code,
            returnAble: this.state.switchSalesReturn // 新增
        }
        if (this.state.pathway === 0) {
            params.autoFinishTime = Number(this.state.autoFinishTime) // 自动核销时间
        }
        if (this.state.logisticstempleData) {
            params.logistictempCode = this.state.logisticstempleData.code;
        }
        if (util.getTypeCodeType(this.productData.typeCode) === 'EntityProduct') {
            params.address = addressStr
            params.lng = this.state.location.lng
            params.lat = this.state.location.lat
        }
        // 收货地址参数
        if (receiveAddressSubmitData !== null) {
            const { provinceName, provinceCode, cityName, cityCode, areaName, areaCode, street, linkman, phone, lng, lat } = receiveAddressSubmitData
            let merchantAddrParams = {
                addressStr: addressStr,
                lng: lng || this.state.location.lng,
                lat: lat || this.state.location.lat,
                merchantCode: api.d.user.merchantCode,
                provinceName: provinceName,
                provinceCode: provinceCode,
                cityName: cityName,
                cityCode: cityCode,
                areaName: areaName,
                areaCode: areaCode,
                street: street,
                linkman: linkman,
                phone: phone
            }
            api.merchant_address_save(merchantAddrParams)
            params = Object.assign(params, {
                provinceName: provinceName,
                provinceCode: provinceCode,
                cityName: cityName,
                cityCode: cityCode,
                areaName: areaName,
                areaCode: areaCode,
                street: street,
                phone: phone,
                linkman: linkman,
                lng: lng || this.state.location.lng,
                lat: lat || this.state.location.lat,
            })
        }
        // 分类参数
        if (this.state.categoryList) {
            let categoryCodes = []
            let bIsNoneCategory = false
            for (var i = 0; i < this.state.categoryList.length; i++) {
                if (this.state.categoryList[i].code == 0) {
                    bIsNoneCategory = true
                    break
                }
                categoryCodes.push(this.state.categoryList[i].code)
            }
            if (!bIsNoneCategory) {
                params.categoryCodes = JSON.stringify(categoryCodes)
            }
        }
        let skuArr = this.flitterSkuInfo()
        if (!skuArr) return
        if (this.sendSourGoodType !== '自卖') {
            params.skus = JSON.stringify(skuArr)
            this.apiNewGood({ params: params, sendSourGoodType: this.sendSourGoodType })
        } else {
            let tempSkuArr = []
            if (this.state.selfSkuArr.length > 0) {
                this.state.selfSkuArr.map((item, index) => {
                    let tempItem = {}
                    tempItem.price = item.price
                    tempItem.stock = item.stock
                    tempItem.url = item.url
                    // todo: pres ⬇️ 待优化
                    tempItem.productSpecs = []
                    let b = item.properties.split('&')
                    b.map((item, index) => {
                        b[index] = item.split('=')
                        let tempPres = {
                            specCode: b[index][0],
                            value: b[index][1]
                        }
                        tempItem.productSpecs.push(tempPres)
                    })
                    // pre ⬆️
                    if (item.universalRebate_bonus) {
                        tempItem.bonus = item.universalRebate_bonus
                    }
                    if (item.referencePrice) {
                        tempItem.referencePrice = item.referencePrice
                    }
                    if (this.activityType == 'inreward') {
                        tempItem.bonus = item.bonus
                        tempItem.managerBonus = item.managerBonus
                    }
                    let discountPriceFen = parseFloat(this.state.discountPrice)
                    discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen)
                    if (this.state.switchDiscounts) {
                        tempItem.discountPrice = discountPriceFen
                    }
                    if ((this.state.pathway == 'logistics_service' || this.state.pathway == 'logistics_logistics') && this.state.logisticstempleData) {
                        if (this.state.logisticstempleData.chargeType == 1) {
                            tempItem.weight = this.state.selfSkuArr[i].weight ? util.kg2g(this.state.selfSkuArr[i].weight) : '1'
                        } else if (this.state.logisticstempleData.chargeType == 2) {
                            tempItem.weight = '1'
                        }
                    }
                    tempSkuArr.push(tempItem)
                })
                params.skus = JSON.stringify(tempSkuArr)
            } else {
                skuArr = []
                let currentSku = this.state.skuArr
                for (var i = 0; i < currentSku.length; i++) {
                    if (!this.verifySku(currentSku[i])) {
                        return
                    }
                    let item = {
                        price: currentSku[i].price,
                        stock: currentSku[i].stock,
                        url: currentSku[i].url,
                    }
                    if (this.activityType == 'inreward') {
                        item.bonus = currentSku[i].bonus;
                        item.managerBonus = currentSku[i].managerBonus;
                    }
                    if (this.activityType == 'universalRebate') {
                        item.bonus = currentSku[i].universalRebate_bonus;
                    }
                    if (this.state.switchDiscounts) {
                        item.discountPrice = discountPriceFen
                    }
                    if (item.referencePrice) {
                        item.referencePrice = item.referencePrice
                    }
                    // productSpecs ⬇️ 待优化
                    item.productSpecs = []
                    if (currentSku[i].properties.indexOf('&') !== -1) {
                        let tempProperties = currentSku[i].properties.split('&')
                        tempProperties.map((properItem, properIndex) => {
                            tempProperties[properIndex] = properItem.split('=')
                            let tempPres = {
                                specCode: tempProperties[properIndex][0],
                                value: tempProperties[properIndex][1]
                            }
                            item.productSpecs.push(tempPres)
                        })
                    } else {
                        let tempProperties = currentSku[i].properties.split('=')
                        let tempPres = {
                            specCode: tempProperties[0],
                            value: tempProperties[1]
                        }
                        item.productSpecs.push(tempPres)
                    }
                    // productSpecs ⬆️
                    skuArr.push(item)
                    params.skus = JSON.stringify(skuArr)
                }
            }
            params.productTypeCode = this.getProductTypeCode() 
            // console.log('2、自买取得的sku:', this.state.skuArr) // 这玩意儿就是最终获取的商品的sku
            // console.log('3、最终封装的params:', params)
            this.apiNewGood({ params: params, sendSourGoodType: this.sendSourGoodType })
        }
    }

    getProductTypeCode = () => {
       const {pathway} = this.state
       const {productTypeCode} = getProductType(pathway)
       const finaleProductTypeCode = this.editType === 'copy' ? productTypeCode : this.productData.typeCode

       return finaleProductTypeCode
    }

    apiNewGood = ({ params, sendSourGoodType }) => {
        this.setState({ status: 'loading' })
        if (sendSourGoodType !== '自卖') {
            if (this.activityType === 'inreward') {
                api.newAgentSkuInternalRewardEvent(params, this.activityNewSuccess, this.activityNewError)
            } else if (this.activityType === 'original') {
                api.newSkuAgentOriginalEvent(params, this.activityNewSuccess, this.activityNewError)
            } else if (this.activityType === 'universalRebate') {
                api.newSkuAgentRebateEvent(params, this.activityNewSuccess, this.activityNewError)
            }
        } else {
            switch (this.activityType) {
                case 'original':
                    api.newSkuOriginalEvent(params, this.activityNewSuccess, this.activityNewError)
                    break
                case 'universalRebate':
                    api.newSkuRebateEvent(params, this.activityNewSuccess, this.activityNewError)
                    break
                case 'inreward':
                    api.newSkuInternalRewardEvent(params, this.activityNewSuccess, this.activityNewError)
                    break
                default:
                    break
            }
        }
    }
    activityNewSuccess = (status, resultCode, message, data) => {
        this.setState({ status: 'content' })
        DeviceEventEmitter.emit('agentGoodEditeSuccess')
        Toast.show('发布商品成功', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        } else {
            this.exitView()
        }
    }
    activityNewError = (status, resultCode, message, data) => {
        this.setState({ status: 'content' });
        Toast.show('发布商品失败 ' + message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
    }
}

export default ProductActivityNew
