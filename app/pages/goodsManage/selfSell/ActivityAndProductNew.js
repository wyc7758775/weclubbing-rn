'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    TouchableOpacity,
    DeviceEventEmitter,
    Image,
    FlatList
} from 'react-native';
import Toast from "react-native-root-toast";
import styles from "../../../core/styles";
import NavView from '../../../core/NavView';
import press from "../../../core/press";
import api from "../../../core/api"
import util from "../../../core/util"
import constant from "../../../core/constant";
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";
import Divider from "../../../component/Divider";
import TitleBar from "../../../component/TitleBar";
import ArrowRight from "../../../component/ArrowRight";
import ArrowUp from "../../../component/ArrowUp"
import ArrowDown from "../../../component/ArrowDown"
import AutoExpandingInput from "../../../component/AutoExpandingInput";
import TextInput from "../../../component/textinput";
import MySwtich from "../../../component/MySwtich"
import DatePicker from "../../../component/DatePicker"
import PopupWindow from "../../../component/PopupWindow";
import DropDownMenu from "../../../component/DropDownMenu";
import MultiView from "../../../component/multiview";
import ActivityNewMedia from "../../../group/ActivityNewMedia";
import SpecInputFrame from "../../../group/SpecInputFrame";
import TextTip from '../components/textTip';
import SelectMineReceiveAddressView from "../../../group/SelectMineReceiveAddressView";
//import AnalyticsUtil from "../../../AnalyticsUtil";
import IndustryConstant from "../../../industry/IndustryConstant";
// tool
import {checkNumber} from '../../../group/config/util'
import pageStyles from '../styles/activityAndProductNewStyles'
import standard from '../../../core/UploadStandard'
import {ableFinitshTime, comVerifyEmpty, comVerifyPrice, checkDiscountPrice} from './core'
import {CopartnerSpeInputArr} from '../components/ComponentByGoodManage'
import {NoOrOff} from '../components/NoOrOff';
import {getProductType} from "../assets/util";
import ChangeAffidavitTimerComponent from "../components/changeAffidavitTImer";
import service from "../assets/api";

// 发布自卖活动并新增仓储(实体)
export default class ActivityAndProductNew extends NavView {

    constructor(props) {
        super(props)
        let merchantData = null
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantData) {
            merchantData = this.props.navigation.state.params.merchantData
        }

        this.activityType = 'original'
        let priceStr = '零售价'
        if (this.props.navigation.state.params && this.props.navigation.state.params.activityType) {
            this.activityType = this.props.navigation.state.params.activityType
            if (this.activityType == 'inreward') {
                priceStr = '零售价'
            }
        }

        this.goBackKey = null
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key) {
            this.goBackKey = this.props.navigation.state.params.go_back_key
        }

        let nowTime = new Date().getTime()
        let endTime = new Date(nowTime + 10 * 365 * 24 * 60 * 60 * 1000)

        this.pathwayStrArr = ['到店商品', '物流商品']
        this.pathwayTypeArr = ['service_service', 'logistics_logistics']
        console.log('这里是是：ActivityAndProductNew')
        this.state = {
            refresh: false,
            title: '',
            description: '',
            merchantData: merchantData,
            tagName: merchantData ? merchantData.tagName : '',
            tagCode: merchantData ? merchantData.tagCode : '',
            pictureList: [],
            videoList: [],
            videoPath: '',
            detailPictureList: [],
            skuArr: [], // sku
            showAllSpec: false,

            price: '',
            internalPrice: '', // 零售价(原价与零售价同时存在时使用)
            discountPrice: '', // 折扣金额
            channelPrice: '', // 出厂价 - 即将删除
            referencePrice: '', // 参考价

            managerBonus: api.d.user.merchantType === '365' ? '0': '',
            inreward_bonus: api.d.user.merchantType === '365' ? '0': '', // 共享合伙人
            universalRebate_bonus: '', // 佣金金额

            stock: '',
            switchDiscounts: 0,
            switchPhone: 1,
            switchSalesReturn: 1, // 是否支持退货退款
            warnShowIndex: '',
            endTime: endTime,
            autoFinishTime: '',
            weight: '', // 计费方式:重量/件数 -> 实体物品

            pathway: this.pathwayTypeArr[0], // service_service:到店-到店 service_service 物流-到店 logistics_logistics 物流-物流
            showPathwayLine: false,
            location: merchantData ? {
                id: merchantData.merchantCityId,
                name: '请选择地点！',
                addr: merchantData.addr,
                lng: merchantData.lng,
                lat: merchantData.lat
            } : {id: -2, name: '请选择地点！', addr: '', lng: 0, lat: 0},
            priceStr: priceStr,
            internalPriceStr: '零售价',
            categoryList: [{code: 0, name: '未分类'}], // 活动分类列表
            productCategoryList: [{code: 0, name: '未分类'}], // 货源分类列表

            logisticstempleData: null,
            freeShippAreaList: []
        }

        // 当前页面保留的sku数据
        this.specificationData = null
        this.priceStr = '零售价'
        if (this.activityType == 'inreward') {
            this.priceStr = "零售价"
        }

        this.weightString = ''
        this.weightUnitString = ''
        this.currentWeightType = 1
    }

    componentDidMount() {
        if (api.d.user && !this.state.merchantData) {
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError)
        }
        this.listenerLocationSelect = DeviceEventEmitter.addListener('locationSelect', this.locationSelectEvent);
    }

    componentWillUnmount() {
        this.listenerLocationSelect.remove()
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            var location = {id: data.merchantCityId, name: '请选择地点！', addr: data.addr, lng: data.lng, lat: data.lat}
            this.setState({merchantData: data, tagName: data.tagName, tagCode: data.tagCode, location: location})
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    changeEventType = (list) => {
        this.setState({categoryList: list});
    }

    changeProductType = (list) => {
        this.setState({productCategoryList: list})
    }

    btnSelectCategory = (type) => {
        if (api.d.user) {
            let params = {
                storeCode: api.d.user.merchantCode,
                countEvent: 0,
                excludeEmpty: 0,
                statuses: JSON.stringify([1, 2, 4])
            }
            this.openView('MerchantCardCategorySelectPage', {
                merchantCode: api.d.user.merchantCode,
                onPressAllFunc: this.changeEventType,
                categorySelectsList: this.state.categoryList,
                eventTypeParams: params,
                bSelects: true
            })
        }
    }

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
            this.setState({tagCode: data.code, tagName: data.name});
        }
    }

    locationSelectEvent = (e) => {
        this.setState({location: e});
    };

    // 编辑规格
    selectSku = () => {
        if (!checkDiscountPrice({
            switchDiscounts: this.state.switchDiscounts,
            discountPrice: this.state.discountPrice
        })) {
            return;
        }
        let typeCode = 'logistics';
        if (this.state.pathway == 'service_service') {
            typeCode = 'service'
        } else if (this.state.pathway == 'service_service' || this.state.pathway == 'logistics_logistics') {
            typeCode = 'logistics'
        }
        let data = {
            onPressSave: this.saveSpecification,
            skuArrData: this.specificationData,
            speType: 'onSelf-' + this.activityType,
            productTypeCode: typeCode,
            logisticstempleData: this.state.logisticstempleData
        }
        if (this.state.switchDiscounts) {
            data.discountPrice = this.state.discountPrice;
        }

        //操作埋点
        if (this.activityType == 'original') {
            //AnalyticsUtil.eventCount('example_setsku_or')
        } else if (this.activityType == 'universalRebate') {
            //AnalyticsUtil.eventCount('example_setsku_re')
        } else if (this.activityType == 'inreward') {
            //AnalyticsUtil.eventCount('example_setsku_in')
        }
        this.openView('ProductNewSpecification', data)
    }
    // 保存规格回调
    saveSpecification = (data) => {
        if (!data) {
            return
        }
        this.specificationData = data;
        var skuArrTemp = [];
        for (var i = 0; i < data.skuArr.length; i++) {
            skuArrTemp.push(data.skuArr[i])
        }
        this.setState({skuArr: skuArrTemp});
    }

    selectLogisticstemple = (data) => {
        if (data) {
            if (data && data.chargeType == 1) {
                this.weightString = '重量'
                this.weightUnitString = '份/kg'
                this.currentWeightType = 1
            } else if (data && data.chargeType == 2) {
                this.weightString = '件数'
                this.weightUnitString = '件'
                this.currentWeightType = 2
            }

            if (this.state.logisticstempleData && this.state.logisticstempleData.code !== data.code) {
                if (data.chargeType == 2) {
                    for (var i = 0; i < this.state.skuArr.length; i++) {
                        this.state.skuArr[i].weight = '1'
                    }
                    this.setState({weight: '1'})
                } else if (data.chargeType == 1) {
                    for (var i = 0; i < this.state.skuArr.length; i++) {
                        this.state.skuArr[i].weight = null
                    }
                    this.setState({weight: ''})
                }
            }
            this.setState({logisticstempleData: data}, () => {
                if (this.weightSpecRef) {
                    this.weightSpecRef.setFocus()
                }
            })
            // 物流模板中的包邮区域列表（省） 当代理商选择到店商品时，需要代理商填收货地址，收货地址中的省份code在包邮区域列表中（freeShippAreaList）则可以发活动，反之不能发活动
            // 旧数据没有物流模板的都是包邮，可以发活动
            api.logisics_detail_info(data.code,
                (status, resultCode, message, data) => {
                    if (data) {
                        this.setState({freeShippAreaList: data.freeShippAreaList})
                    }
                },
                (status, resultCode, message, data) => {
                    this.setState({logisticstempleData: null, weight: '', freeShippAreaList: []})
                    Toast.show('获取物流模板信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                },
            )
        } else {
            this.weightString = ''
            this.weightUnitString = ''
            for (var i = 0; i < this.state.skuArr.length; i++) {
                if (this.state.skuArr[i].weight) {
                    this.state.skuArr[i].weight = null
                }
            }
            this.setState({logisticstempleData: null, weight: ''})
        }
    }

    showPathwayLine = () => {
        this.setState({showPathwayLine: true});
    }

    showPathLineOff = (line) => {
        if (line < 0) {
            this.setState({showPathwayLine: false});
        } else {
            // service_service:到店-到店 service_service 物流-到店 logistics_logistics 物流-物流

            var pathwayStr = '';

            if (this.pathwayTypeArr[line]) {
                pathwayStr = this.pathwayTypeArr[line];
            }

            this.setState({showPathwayLine: false, pathway: pathwayStr});
        }
    }

    addressViewCallBack = (data) => {
        this.setState({refresh: true})
    }

    // 是否可以包邮（根据物流模板）
    canFreeShippFromLogistictemp = (provinceCode) => {
        if (!this.state.logisticstempleData) {
            return true;
        }

        for (var i = 0; i < this.state.freeShippAreaList.length; i++) {
            if (provinceCode == this.state.freeShippAreaList[i].provinceCode) {
                return true;
            }
        }
        return false;
    }


    checkWeight = (str) => {
        if (!str) {
            return null;
        }
        if (typeof (str) !== 'string') {
            str = '' + str;
        }

        var cs = str.trim();
        var cv = checkNumber(str);

        if (!this.state.logisticstempleData) {
            return '1';
        }
        //按件计费默认1，不输入
        if (this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 2) {
            return '1';
        }
        var tipsStr = '重量';
        if (this.state.logisticstempleData.chargeType == 2) {
            cv = cv.replace(".", "");
            tipsStr = '件数';
        }
        if (cs != cv || cs.length == 0) {
            Toast.show("请填写正确的" + tipsStr + "！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return null;
        }
        var yuan = parseFloat(cv);
        if (yuan < 0) {
            Toast.show(tipsStr + "不能负数！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return null;
        } else if (yuan == 0) {
            Toast.show(tipsStr + "不能为0！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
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
            Toast.show(tipsStr + "不能大于10万", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return null;
        }
        return yuan;
    };

    // 计算收益（传入单位元）
    getEarnings = (data) => {
        let earningsFen = 0 // 三种活动玩法的收益
        let inner_earningsFen = 0 // 多玩法-名片商城收益
        let rebate_earningsFen = 0 // 多玩法-全民赚佣收益
        let priceFen = parseFloat(data.price)
        priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen)
        earningsFen = priceFen;

        // var channelPriceFen = parseFloat(data.channelPrice);
        // channelPriceFen = isNaN(channelPriceFen) ? 0 : util.yuan2fen(channelPriceFen)
        // earningsFen -= channelPriceFen
        // 全民赚佣
        if (this.activityType == 'universalRebate') {
            var universalRebate_bonusFen = parseFloat(data.universalRebate_bonus);
            universalRebate_bonusFen = isNaN(universalRebate_bonusFen) ? 0 : util.yuan2fen(universalRebate_bonusFen);
            earningsFen -= universalRebate_bonusFen;
        }
        // 名片商城
        if (this.activityType == 'inreward') {
            var managerBonusFen = parseFloat(data.managerBonus);
            managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen);
            earningsFen -= managerBonusFen;

            var bonusFen = parseFloat(data.bonus);
            bonusFen = isNaN(bonusFen) ? 0 : util.yuan2fen(bonusFen);
            earningsFen -= bonusFen;
        }
        // 收益扣除优惠金额
        if (this.state.switchDiscounts) {
            var discountPriceFen = parseFloat(this.state.discountPrice);
            discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);
            earningsFen -= discountPriceFen
        }

        return {earningsFen: earningsFen, inner_earningsFen: inner_earningsFen, rebate_earningsFen: rebate_earningsFen};
    }


    onSelectDate = (data) => {
        var endTime = util.format(data, "YYYY-MM-DD HH:mm") + ":00"
        this.setState({endTime: data, warnShowIndex: ''});
    }

    topView = () => {
        var categoryListView = null;
        if (this.state.categoryList && this.state.categoryList.length > 0) {
            var arr = [];
            for (var i = 0; i < this.state.categoryList.length; i++) {
                if (i >= 2) {
                    arr.push(
                        <TextView key={'index' + i} style={{fontSize: 12, color: "#202020"}}>…</TextView>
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
                        <TextView style={{fontSize: 12, color: "#202020"}}>{this.state.categoryList[i].name}</TextView>
                    </View>
                )
            }
            categoryListView = <View style={[styles.editLine]}>
                {arr}
            </View>
        }
        return <View>
            {this.tagSelectView({categoryListView: categoryListView})}
            <View style={pageStyles.deLine}/>
            {this.titleAndDecView()}

            <View style={pageStyles.deLine}/>
            {this.uploadVideoAndImgView()}

            <View style={pageStyles.deLine}/>
            {this.skuAndPriceView()}
            {this.getSpecificationInputView()}
            {/*<View style={{height:Display.w1(10)}}/>*/}
        </View>
    }

    footView = () => {
        var pathwayStr = '';
        for (var i = 0; i < this.pathwayTypeArr.length; i++) {
            if (this.pathwayTypeArr[i] == this.state.pathway && this.pathwayStrArr[i]) {
                pathwayStr = this.pathwayStrArr[i];
            }
        }

        var bFreeShipp = true;
        if (this.state.pathway == 'service_service') {
            if (this.receiveAddressRdf) {
                var addressData = this.receiveAddressRdf.backAddress();
                if (addressData) {
                    var provinceCode = addressData.provinceCode;
                    bFreeShipp = this.canFreeShippFromLogistictemp(provinceCode);
                }
            }
        }

        return <View>
            {
                this.state.skuArr.length > 2 ?
                    <View style={[styles.centerView, {width: '100%', marginTop: Display.w1(15)}]}>
                        <TouchableOpacity style={[styles.line, styles.middle]}
                                          onPress={press.onPress(() => {
                                              this.setState({showAllSpec: !this.state.showAllSpec});
                                          })}>
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(10)
                            }}>{this.state.showAllSpec ? "收起隐藏" : "展开查看"}</TextView>
                            {
                                this.state.showAllSpec ?
                                    <ArrowUp stroke={'#a0a0a0'} width={Display.w1(8)}
                                             height={Display.w1(6)}/>
                                    :
                                    <ArrowDown stroke={'#a0a0a0'} width={Display.w1(8)}
                                               height={Display.w1(6)}/>
                            }
                        </TouchableOpacity>
                    </View>
                    :
                    null
            }
            <View style={{height: this.state.skuArr.length ? Display.w1(15) : 0}}/>
            <View style={pageStyles.deLine}/>
            {this.switchFavoredView()}

            {this.switchDateView()}
            <View style={{marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee"}}/>

            {this.deliveryPathView({pathwayStr: pathwayStr})}
            {this.changeAffidavitTimer()}

            {/*{*/}
            {/*    this.state.pathway == 'service_service' && this.state.merchantData ?*/}
            {/*        <View>*/}
            {/*            <View style={{marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee"}}/>*/}
            {/*            <View style={[styles.middle, styles.line, {*/}
            {/*                height: Display.w1(45),*/}
            {/*                paddingLeft: Display.w1(15),*/}
            {/*                paddingRight: Display.w1(15)*/}
            {/*            }]}>*/}
            {/*                <TextView style={{fontSize: 16, color: '#323232'}}>商品地址</TextView>*/}
            {/*                <View style={styles.flex}/>*/}
            {/*                <TextView style={{*/}
            {/*                    fontSize: 14,*/}
            {/*                    color: '#323232',*/}
            {/*                    width: Display.w1(230),*/}
            {/*                    marginRight: Display.w1(15)*/}
            {/*                }} ellipsizeMode={"tail"}*/}
            {/*                          numberOfLines={2}>{this.state.merchantData.addr}</TextView>*/}
            {/*            </View>*/}
            {/*        </View>*/}
            {/*        : null*/}
            {/*}*/}
            {
                this.state.pathway == 'logistics_logistics' ?
                    this.freightTemplateView()
                    : null
            }
            <View style={{marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee"}}/>
            {this.pathwayAdrView({bFreeShipp: bFreeShipp})}
            {this.refundView()}
            {
                this.releaseProductButtonView()
            }
        </View>
    }

    _keyExtractor = (item, index) => {
        return "index" + index;
    }

    flatListItem = (data) => {
        if (data) {
            let item = data.item;
            let index = data.index;
            return this.getSpecificationItemView(item, index);
        }
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    }

    renderContentView = () => {
        var rightView = <TouchableOpacity style={[styles.line, styles.middle, {marginRight: Display.w1(15)}]}
                                          onPress={press.onPress(() => {
                                              this.openView('HtmlContent', {
                                                  content: {
                                                      title: '说明',
                                                      url: IndustryConstant.link_playIntroduce
                                                  }
                                              });
                                          })}>
            <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                   source={require("../../../img/icon/help.png")}/>
        </TouchableOpacity>

        // 标题文本内容的判断 - 2020.8.05 price price price price price price price price price price price price price price price price price price
        let titleString = this.activityType === 'original' ? '原价商品' : this.activityType === 'inreward' ? '名片商城' : '全民赚佣'
        let titleTypeString = this.activityType !== 'inreward' ? '公域流量' : '私域流量+直播'
        const titelView = <View style={{justifyContent: 'center'}}>
            <TextView style={{fontSize: 18, color: '#37424d', textAlign: 'center'}}>{titleString}</TextView>
            <TextView style={{
                fontSize: 10,
                color: '#FF6F00',
                textAlign: 'center',
                marginTop: Display.w1(2)
            }}>{titleTypeString}</TextView>
        </View>

        var arr = [];
        var length = this.state.skuArr.length;
        if (!this.state.showAllSpec && this.state.skuArr.length > 2) {
            length = 2;
        }
        for (var i = 0; i < length; i++) {
            var item = this.state.skuArr[i];
            arr.push(item);
        }
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={titelView} rightView={rightView}/>
                <FlatList
                    keyboardShouldPersistTaps={'handled'}
                    renderItem={this.flatListItem}
                    data={arr}
                    keyExtractor={this._keyExtractor}
                    ListHeaderComponent={this.topView}
                    ListFooterComponent={this.footView}
                    showsVerticalScrollIndicator={false}
                    scrollEventThrottle={50}
                />
            </View>
        )
    }
    // 1. 分类选择
    tagSelectView = ({productCategoryListView, categoryListView}) => {
        return (
            <View>
                <TouchableOpacity onPress={press.onPress(this.btnSelectTag)}
                                  style={[styles.middle, styles.line, pageStyles.tagBox]}>
                    <TextView style={{fontSize: 16, color: '#323232'}}>行业分类</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize: 14, color: '#323232'}}>{this.state.tagName}</TextView>
                    <View style={{width: Display.w1(6)}}></View>
                    <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)}/>
                </TouchableOpacity>
                <Divider background={'#eeeeee'}/>
                <TouchableOpacity onPress={press.onPress(this.btnSelectCategory, 'event')}
                                  style={[styles.middle, styles.line, {
                                      height: Display.w1(45),
                                      paddingLeft: Display.w1(15),
                                      paddingRight: Display.w1(15)
                                  }]}>
                    <TextView style={{fontSize: 16, color: '#323232'}}>商品分类</TextView>
                    <View style={styles.flex}/>
                    {
                        categoryListView ?
                            <View>
                                {categoryListView}
                            </View>
                            : null
                    }
                    <View style={{width: Display.w1(6)}}></View>
                    <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)}/>
                </TouchableOpacity>
            </View>
        )
    }
    // 2. 标题 和 描述
    titleAndDecView = () => {
        return (
            <View>
                <View style={[styles.middle, styles.line, {height: Display.w1(45), paddingLeft: Display.w1(15)}]}>
                    <TextView style={{fontSize: 16, color: '#323232'}}>标题</TextView>
                </View>
                <View style={[styles.middle, styles.line, {
                    height: Display.w1(45),
                    paddingLeft: Display.w1(15),
                    paddingRight: Display.w1(15)
                }]}>
                    <TextInput placeholder="例如：韩版复古皮鞋，新潮时尚款" placeholderTextColor={"#a0a0a0"} maxLength={50}
                               value={this.state.title}
                               onChangeText={(text) => {
                                   this.setState({title: text});
                               }}
                               style={[{flex: 1, fontSize: 14, color: '#323232'}]}
                    />
                    <TextView style={{
                        fontSize: 12,
                        color: '#a0a0a0',
                        marginLeft: Display.w1(15)
                    }}>{this.state.title.length + '/50'}</TextView>
                </View>
                <Divider background={'#eeeeee'}/>
                <View style={[styles.middle, styles.line, {marginTop: Display.w1(10), paddingLeft: Display.w1(15)}]}>
                    <TextView style={{fontSize: 16, color: '#323232'}}>描述</TextView>
                </View>
                <View style={{
                    paddingLeft: Display.w1(15),
                    paddingRight: Display.w1(15),
                    paddingTop: Display.w1(10),
                    paddingBottom: Display.w1(10)
                }}>
                    <AutoExpandingInput onChangeText={(content) => {
                        this.setState({description: content})
                    }}
                                        fontSize={14}
                                        height={Display.w1(80)}
                                        maxLength={600}
                                        placeholder="例如：货源详情说明等(选填)"
                                        multiline={true}
                                        value={this.state.description}/>
                    <View style={[styles.flex, styles.bottom]}>
                        <TextView
                            style={{fontSize: 12, color: '#a0a0a0'}}>{this.state.description.length + '/600'}</TextView>
                    </View>
                </View>
            </View>
        )
    }
    // 3. 视频 和 照片
    uploadVideoAndImgView = () => {
        return (
            <View>
                <View style={[{marginTop: Display.w1(10), paddingLeft: Display.w1(15), paddingRight: Display.w1(15)}]}>
                    <TextView style={{fontSize: 16, color: '#323232'}}>视频图片</TextView>
                    <TextView style={{
                        fontSize: 12,
                        color: '#a0a0a0',
                        marginTop: Display.w1(6)
                    }}>{standard.IMAGE_DEFAULT}</TextView>
                </View>
                {/*活动配图*/}
                <View style={[{marginLeft: Display.w1(15), marginTop: Display.w1(10)}]}>
                    <ActivityNewMedia
                        data={this.state.pictureList}
                        size={6}
                        width={1000}
                        height={1000}
                        videoText={"视频(选填)"}
                        imageText={"轮播图"}
                        onSave={(arr) => {
                            this.setState({pictureList: arr})
                        }}
                        parentWidth={Display.w1(345)}
                        video={true}
                        dataVideo={this.state.videoList}
                        videoPath={this.state.videoPath}
                        onSaveVideo={(arr, Path) => {
                            // path解决ios无法播放本地录制视频
                            this.setState({videoList: arr, videoPath: Path})
                        }}
                        upload={api.uploadFile} uploads={api.uploadFiles}
                        uploadPath="merchant/event"/>
                </View>
                <View style={[{marginTop: Display.w1(20), paddingLeft: Display.w1(15), paddingRight: Display.w1(15)}]}>
                    <TextView style={{fontSize: 12, color: '#a0a0a0'}}>{standard.IMAGE_DETAIL}</TextView>
                </View>
                <View style={[{marginLeft: Display.w1(15), marginTop: Display.w1(10), marginBottom: Display.w1(15)}]}>
                    <ActivityNewMedia
                        data={this.state.detailPictureList}
                        size={18}
                        imageText={"详情长图"}
                        onSave={(arr) => {
                            this.setState({detailPictureList: arr})
                        }}
                        parentWidth={Display.w1(345)}
                        video={false}
                        longFigure={true}
                        upload={api.uploadFile} uploads={api.uploadFiles}
                        uploadPath="merchant/event"/>
                </View>
            </View>
        )
    }
    // 4. 商品规格和价格
    skuAndPriceView = () => {
        return (
            <View>
                {/*商品规格*/}
                <TouchableOpacity style={[styles.middle, styles.line, pageStyles.tagBox]}
                                  onPress={press.onPress(this.selectSku)}>
                    <TextView style={{fontSize: 16, color: '#323232'}}>规格及库存</TextView>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize: 12, color: '#ff130b', marginRight: Display.w1(10)}}>更多规格和库存</TextView>
                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#ff130b'}/>
                </TouchableOpacity>
                <TextTip />
                {/*{*/}
                {/*this.renderSpecificationView()*/}
                {/*}*/}
            </View>
        )
    }
    // 4.1 当前页面默认sku填写
    getSpecificationInputView = () => {
        if (this.state.skuArr.length) {
            return null;
        }

        var pricePlaceholder = "售卖价格";
        var priceTypeText = "零售价";

        //事业合伙人，共享合伙人
        let otherSpeInputArr = [];

        if (this.activityType == 'inreward' && api.d.user.merchantType !== '365') {
            if (this.activityType == 'inreward') {
                pricePlaceholder = "输入零售价"
                priceTypeText = "零售价"
            }
            otherSpeInputArr.push(
                <View key={0}>
                    <CopartnerSpeInputArr
                        name={'共享合伙人'}
                        placeholderval={'佣金金额'}
                        value={this.state.inreward_bonus}
                        width={160}
                        pressOnChangeText={(content) => {
                            this.setState({inreward_bonus: content})
                        }}
                        index={0}
                    />
                </View>
            )
            otherSpeInputArr.push(
                <View key={1}>
                    <CopartnerSpeInputArr
                        name={'事业合伙人'}
                        index={1}
                        width={160}
                        placeholderval={'佣金金额'}
                        value={this.state.managerBonus}
                        pressOnChangeText={(content) => {
                            this.setState({managerBonus: content})
                        }}
                    />
                </View>
            )
        }

        let tempData = {
            price: this.state.price,
            internalPrice: this.state.internalPrice,
            managerBonus: this.state.managerBonus,
            bonus: this.state.inreward_bonus,
            universalRebate_bonus: this.state.universalRebate_bonus,
            // channelPrice: this.state.channelPrice
        }

        //计算收益
        var earningsData = this.getEarnings(tempData)
        var earningsFen = earningsData.earningsFen // 三种活动玩法的收益
        var inner_earningsFen = earningsData.inner_earningsFen // 多玩法-名片商城收益
        var rebate_earningsFen = earningsData.rebate_earningsFen // 多玩法-全民赚佣收益

        return (
            <View>
                <View style={[styles.line, pageStyles.skuCard]}>
                    {
                        this.activityType === 'universalRebate' ?
                            <View style={[pageStyles.universalRebateBox]}>
                                <View>
                                    <TextView>全民赚佣</TextView>
                                    <TextView style={pageStyles.universalRebateSubFont}>他人购买后分享人获得佣金</TextView>
                                </View>
                                <View style={[styles.line, styles.middle, {marginLeft: Display.w1(50)}]}>
                                    <TextView style={{marginRight: Display.w1(8)}}>¥</TextView>
                                    <TextInput
                                        onChangeText={(content) => {
                                            this.setState({universalRebate_bonus: content})
                                        }}
                                        keyboardType="numeric"
                                        placeholder={'佣金金额'} underlineColor='#32323200'
                                        placeholderTextColor={"#a0a0a0"}
                                        value={this.state.universalRebate_bonus}
                                        style={{
                                            width: Display.w1(120),
                                            height: Display.w1(40),
                                            fontSize: 14,
                                            color: '#323232',
                                            textAlign: 'center'
                                        }}
                                    />
                                </View>
                            </View> : null
                    }

                    <View style={pageStyles.skuInpBox}>
                        <SpecInputFrame
                            data={this.state.price} placeholder={pricePlaceholder} typeText={priceTypeText}
                            width={Display.w1(160)}
                            onChangeTextOnPress={(content) => {
                                this.setState({price: content});
                            }}/>
                        <View style={pageStyles.blankLine}>
                            {
                                this.activityType === 'original' ? null : <View style={pageStyles.incomeBox}>
                                    <TextView
                                        style={pageStyles.incomeFont}>
                                        {this.activityType === 'universalRebate' ? '全民赚佣' : '名片商城'}收益 {util.fen2yuan(earningsFen)}
                                    </TextView>
                                </View>
                            }
                        </View>
                    </View>

                    <View style={pageStyles.skuInpBox}>
                        <SpecInputFrame
                            data={this.state.stock} placeholder={"输入库存数"} typeText={"库存"}
                            width={Display.w1(160)}
                            onChangeTextOnPress={(content) => {
                                this.setState({stock: content})
                            }}/>
                        <View style={pageStyles.blankLine}/>
                    </View>

                    <View style={pageStyles.skuInpBox}>
                        <SpecInputFrame
                            data={this.state.referencePrice} placeholder={'（选填）'} typeText={'参考价'}
                            width={Display.w1(160)}
                            onChangeTextOnPress={(content) => {
                                this.setState({referencePrice: content});
                            }}/>
                    </View>
                    {
                        // 物流 计费方式
                        (this.state.pathway == 'service_service' || this.state.pathway == 'logistics_logistics') &&
                        this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 1 && this.weightString.length > 0 ?
                            <View style={pageStyles.skuInpBox}>
                                <SpecInputFrame
                                    ref={(ref) => {
                                        this.weightSpecRef = ref
                                    }
                                    }
                                    data={this.state.weight} placeholder={this.weightUnitString}
                                    width={Display.w1(160)}
                                    typeText={this.weightString} onChangeTextOnPress={(content) => {
                                    this.setState({weight: content});
                                }}/>
                            </View> : null
                    }
                    <View
                        style={{
                            width: '100%',
                            marginTop: Display.w1(12),
                            marginBottom: Display.w1(15),
                            flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'
                        }}>
                        {
                            otherSpeInputArr.length > 0 ?
                                otherSpeInputArr
                                : null
                        }
                    </View>
                </View>
            </View>
        );
    }
    // 4.2 跳转更多回显的sku内容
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
            <React.Fragment>
                {
                    arr.length > 0 ?
                        <View style={{marginBottom: Display.w1(15)}}>
                            {arr}
                            {
                                this.state.skuArr.length > 2 ?
                                    <View style={[styles.centerView, {width: '100%', marginTop: Display.w1(15)}]}>
                                        <TouchableOpacity style={[styles.line, styles.middle]}
                                                          onPress={press.onPress(() => {
                                                              this.setState({showAllSpec: !this.state.showAllSpec});
                                                          })}>
                                            <TextView style={{
                                                fontSize: 12,
                                                color: '#a0a0a0',
                                                marginRight: Display.w1(10)
                                            }}>{this.state.showAllSpec ? "收起隐藏" : "展开查看"}</TextView>
                                            {
                                                this.state.showAllSpec ?
                                                    <ArrowUp stroke={'#a0a0a0'} width={Display.w1(8)}
                                                             height={Display.w1(6)}/>
                                                    :
                                                    <ArrowDown stroke={'#a0a0a0'} width={Display.w1(8)}
                                                               height={Display.w1(6)}/>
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
            </React.Fragment>
        );
    }
    getSpecificationItemView = (data, index) => {
        let priceTypeText = this.activityType === 'inreward' ? "零售价" : "零售价"

        var name = ''
        if (data.productSpecs && data.productSpecs.length > 0) {
            for (var j = 0; j < data.productSpecs.length; j++) {
                name += data.productSpecs[j].value
                if (j != data.productSpecs.length - 1) {
                    name += '-'
                }
            }
        }

        //计算收益
        var earningsData = this.getEarnings(data);
        var earningsFen = earningsData.earningsFen;        //三种活动玩法的收益
        var inner_earningsFen = earningsData.inner_earningsFen;  //多玩法-名片商城收益
        var rebate_earningsFen = earningsData.rebate_earningsFen; //多玩法-全民赚佣收益
        return (
            <View style={{paddingLeft: Display.w1(15), marginTop: index > 0 ? Display.w1(10) : 0}}>
                <TextView style={{fontSize: 12, color: '#a0a0a0'}}>{name}</TextView>
                <View style={[styles.line, styles.middle, {marginTop: Display.w1(5), flexWrap: 'wrap'}]}>
                    <TextView style={{
                        fontSize: 12,
                        color: '#a0a0a0',
                        marginRight: Display.w1(30)
                    }}>{priceTypeText + '：¥' + data.price}</TextView>

                    <TextView style={{
                        fontSize: 12,
                        color: '#a0a0a0',
                        marginRight: Display.w1(30)
                    }}>参考价：¥ {data.referencePrice ? data.referencePrice : 0}</TextView>
                    <TextView style={{
                        fontSize: 12,
                        color: '#a0a0a0',
                        marginRight: Display.w1(30)
                    }}>{'库存：' + data.stock}</TextView>
                    {
                        (this.activityType == 'universalRebate') && data.universalRebate_bonus ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{'全民赚佣金额：' + data.universalRebate_bonus}</TextView>
                            : null
                    }
                    {
                        (this.activityType == 'inreward') && data.managerBonus ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{'事业合伙人：' + data.managerBonus}</TextView>
                            : null
                    }
                    {
                        (this.activityType == 'inreward') && data.bonus ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{'共享合伙人：' + data.bonus}</TextView>
                            : null
                    }
                    {
                        (this.state.pathway == 'service_service' || this.state.pathway == 'logistics_logistics') && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 2 ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{this.weightString + '：1'}</TextView>
                            : null
                    }
                    {
                        (this.state.pathway == 'service_service' || this.state.pathway == 'logistics_logistics') && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 1 && data.weight && this.weightString.length > 0 ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{this.weightString + '：' + data.weight}</TextView>
                            : null
                    }
                </View>
            </View>
        )
    }
    // 5. 是否分享优惠
    switchFavoredView = () => {
        return (
            <View>
                <View style={[styles.middle, styles.line, {
                    height: Display.w1(45),
                    paddingLeft: Display.w1(15),
                    paddingRight: Display.w1(15)
                }]}>
                    <TextView style={{fontSize: 16, color: '#323232'}}>分享优惠</TextView>
                    <View style={styles.flex}/>
                    <NoOrOff data={this.state.switchDiscounts}/>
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
                                this.setState({switchDiscounts: 1});
                            } else {
                                this.setState({switchDiscounts: 0});
                            }
                        }}
                    />
                </View>
                <View style={{marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee"}}/>
                {
                    this.state.switchDiscounts == 1 ?
                        <View style={[styles.center, {
                            marginTop: Display.w1(10),
                            paddingLeft: Display.w1(15),
                            paddingRight: Display.w1(15)
                        }]}>
                            <TextView style={{fontSize: 16, color: '#323232'}}>优惠金额</TextView>
                            <View style={[styles.line, styles.middle, {height: Display.w1(40)}]}>
                                <TextView style={{fontSize: 14, color: '#a0a0a0'}}>用户分享商品后购买获得的优惠</TextView>
                                <View style={styles.flex}/>
                                <TextView style={{fontSize: 14, color: '#323232'}}>¥</TextView>
                                <TextInput placeholder="优惠金额" placeholderTextColor={"#a0a0a0"}
                                           keyboardType="numeric"
                                           underlineBottom={0}
                                           value={this.state.discountPrice}
                                           onChangeText={(text) => {
                                               this.setState({discountPrice: text});
                                           }}
                                           style={[{flex: 1, textAlign: 'center', fontSize: 14, color: '#323232'}]}
                                />
                            </View>
                        </View>
                        : null
                }
            </View>
        )
    }
    // 6. 设置截止时间
    switchDateView = () => {
        return (
            <View style={[styles.middle, styles.line, pageStyles.tagBox]}>
                <TextView style={{fontSize: 16, color: '#323232'}}>设置截止时间</TextView>
                <View style={styles.flex}/>
                {
                    this.state.warnShowIndex == 'endTime' ?
                        <Image style={{height: Display.w1(15), width: Display.w1(15), tintColor: '#f60b15'}}
                               source={require("../../../img/task/Personaldetails_normal_report.png")}/>
                        : null
                }
                <DatePicker ref={(picker) => {
                    this.picker = picker
                }} format={"YYYY-MM-DD HH:mm"} color={'#323232'} fontSize={14} simple={false}
                            onSelect={this.onSelectDate} time={this.state.endTime}/>
                <View style={{width: Display.w1(15)}}/>
                <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
            </View>
        )
    }
    // 7. 配送途径
    deliveryPathView = ({pathwayStr}) => {
        return (
            <View>
                <TouchableOpacity style={[styles.middle, styles.line, pageStyles.tagBox]}
                                  onPress={press.onPress(this.showPathwayLine)}>
                    <TextView style={{fontSize: 16, color: '#323232'}}>商品途径</TextView>
                    <View style={styles.flex}/>
                    <TextView
                        style={{fontSize: 12, color: '#a0a0a0', marginRight: Display.w1(10)}}>{pathwayStr}</TextView>
                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                </TouchableOpacity>
                {
                    this.state.showPathwayLine ?
                        <PopupWindow visible={this.state.showPathwayLine} mOpacity={1}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                                <DropDownMenu callback={this.showPathLineOff} mText={this.pathwayStrArr} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        : null
                }
            </View>
        )
    }
    // 7.7 设置核销时间
    changeAffidavitTimer = () => {
        const {pathway, autoFinishTime} = this.state
        if (pathway !== 'service_service') return

        return (
            <React.Fragment>
                <ChangeAffidavitTimerComponent {...{
                    getValue: (content) => {
                        this.setState({
                            autoFinishTime: content
                        })
                    }, initValue: autoFinishTime, isAbleInput: true
                }
                                               }
                />
            </React.Fragment>
        )
    }

    // 8. 到店商品的地址 和 当前定为
    pathwayAdrView = ({bFreeShipp}) => {
        return (
            <React.Fragment>
                {
                    this.state.pathway == 'service_service' ?
                        <React.Fragment>
                            <TouchableOpacity onPress={press.onPress(() => {
                                return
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
                                    <TextView style={{fontSize: 16, color: '#323232'}}>提货地址</TextView>
                                    <View style={styles.flex}/>
                                    {
                                        this.state.location && this.state.location.addr ?
                                            <TextView style={{fontSize: 12, color: '#a0a0a0', width: Display.w1(230)}}
                                                      ellipsizeMode={"tail"}
                                                      numberOfLines={2}>{this.state.location.addr}</TextView>
                                            : null
                                    }
                                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)}
                                                backgroundColor={'#c7c7c7'}/>
                                </View>
                            </TouchableOpacity>
                            <View style={{marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee"}}/>
                        </React.Fragment>
                        :
                        null
                }
            </React.Fragment>
        )
    }
    // 9. 运费模版
    freightTemplateView = () => {
        return (
            <React.Fragment>
                <View style={{marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee"}}/>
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
                    <TextView style={{fontSize: 16, color: '#ff130b'}}>选择运费模板</TextView>
                    {
                        this.state.logisticstempleData ?
                            <TouchableOpacity style={{marginLeft: Display.w1(10)}}
                                              onPress={press.onPress(this.selectLogisticstemple, null)}>
                                <TextView style={{fontSize: 14, color: '#ff130b'}}
                                          ellipsizeMode={"tail"}>（删除）</TextView>
                            </TouchableOpacity>
                            :
                            <TextView
                                style={{
                                    fontSize: 12,
                                    color: '#a0a0a0',
                                    width: Display.w1(235),
                                    marginLeft: Display.w1(5),
                                    textAlign: 'right'
                                }}>默认包邮</TextView>
                    }
                    <View style={styles.flex}/>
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
                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                </TouchableOpacity>
            </React.Fragment>
        )
    }
    // 10. 支持退款
    refundView = () => {
        return (
            <React.Fragment>
                <View style={[styles.middle, styles.line, pageStyles.tagBox]}>
                    <TextView style={{fontSize: 16, color: '#323232'}}>支持退款</TextView>
                    <View style={styles.flex}/>
                    <NoOrOff data={this.state.switchSalesReturn}/>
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
                                this.setState({switchSalesReturn: 1});
                            } else {
                                this.setState({switchSalesReturn: 0});
                            }
                        }}
                    />
                </View>
                <View style={{marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee"}}/>
            </React.Fragment>
        )
    }
    // 11. 新建/草稿箱功能 和 商品发布规范
    releaseProductButtonView = () => {
        return (
            <React.Fragment>
                <View style={[styles.middle, pageStyles.buttonCard]}>
                    <TouchableOpacity style={[styles.centerView, pageStyles.buttonBox, pageStyles.relateButtonBox]}
                                      onPress={press.onPress(this.btnNewActivity, '发布新建')}>
                        <TextView style={[pageStyles.relateButtonFont]}>发布新建</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, pageStyles.buttonBox, pageStyles.draftButtonBox]}
                                      onPress={press.onPress(this.btnNewActivity, '保存草稿箱')}>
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
                    <Image style={{tintColor: global_mainColor.mainColor, width: Display.w1(12), height: Display.w1(12)}}
                           source={require("../../../img/icon/help.png")}/>
                    <TextView style={[styles.fontBlue12, {marginLeft: Display.w1(6)}]}>商品发布规范</TextView>
                </TouchableOpacity>
            </React.Fragment>
        )
    }
    // verify
    verifyEmpty = () => {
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
        let ToastArr = {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM}
        if (!this.state.endTime) {
            this.setState({warnShowIndex: 'endTime'})
            Toast.show('请设置截止时间', ToastArr)
            return false
        }
        if (this.state.endTime) {
            var endTime = new Date(this.state.endTime).getTime()
            var curTime = new Date().getTime()
            if (curTime >= endTime) {
                this.setState({warnShowIndex: 'endTime'})
                Toast.show('截止时间必须大于当前时间', ToastArr)
                return false
            }
        }
        return true
    }
    verifySku = (data) => {
        // 检查金额，佣金，库存是否填写
        let checkPriceData = comVerifyPrice({
            data: data,
            priceStr: this.priceStr,
            activityType: this.activityType,
            isBatchSet: false,
            switchDiscounts: this.state.switchDiscounts,
            discountPrice: this.state.discountPrice
        })
        if (!checkPriceData.result) {
            return false;
        }
        if (this.activityType == 'original' || this.activityType == 'universalRebate' || this.activityType == 'inreward') {
            // 新增自卖活动-四种玩法
            // 计算收益
            let earningsData = this.getEarnings(data)
            let earningsFen = earningsData.earningsFen // 三种活动玩法的收益
            let inner_earningsFen = earningsData.inner_earningsFen // 多玩法-名片商城收益
            let rebate_earningsFen = earningsData.rebate_earningsFen // 多玩法-全民赚佣收益
            if (earningsFen <= 0) {
                Toast.show('收益必须大于0', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                return false
            }
        }
        if ((this.state.pathway == 'service_service' || this.state.pathway == 'logistics_logistics') && this.state.logisticstempleData && this.state.logisticstempleData.chargeType == 1) {
            // 检查 重量 是否填写
            if (!data.weight || data.weight.length == 0) {
                Toast.show('规格未填写 ' + this.weightString + ' ,请重新编辑规格', {
                    duration: Toast.durations.SHORT,
                    position: Toast.positions.BOTTOM
                });
                return;
            }

            if (!this.checkWeight(data.weight)) {
                return;
            }
        }

        return true;
    }
    // verifyPrice = (data) => {
    //     for (let i = 0; i < data.length; i++) {
    //         if (Number(data[i].price) > 5000000) {
    //             Toast.show('sku价格不能超过50000！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    //             return false
    //         }
    //     }
    //     return true
    // }

    verifyAbleFinitshTime = (data) => {
        let s = ableFinitshTime(data)
        if (!s) {
            return false
        }
        return true
    }
    // data active
    btnNewActivity = async (relateType) => {
        if (api.d.user && api.d.user.merchantType === '365' && relateType === '发布新建' ) {
            const _result = await service.check365AllowPushEvent({storeCode: api.d.user.merchantCode})
            if (!_result) {
                Toast.show('当前已经超过可以上架的商品，请选择保存草稿箱或者下架其他商品。', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                return
            }
        }
        let draft = relateType === '发布新建' ? 0 : 1
        let verifyEmptyStatus = this.verifyEmpty()
        if (!verifyEmptyStatus) return
        if (this.state.pathway == 'service_service') {
            let s = this.verifyAbleFinitshTime(this.state.autoFinishTime)
            if (!s) return
        }

        let pictureList = [];
        for (let i = 0; i < this.state.pictureList.length; i++) {
            if (this.state.pictureList[i].length > 0) {
                pictureList.push(this.state.pictureList[i]);
            }
        }
        if (this.state.videoList.length > 0) {
            pictureList.push(this.state.videoList[0])
        }
        let fileUrls = {illustration: pictureList, longPicture: this.state.detailPictureList}

        // 收货地址参数数据
        let receiveAddressSubmitData = null
        let addressStr = this.state.location.addr
        let lng = this.state.location.lng
        let lat = this.state.location.lat
        if (this.state.pathway == 'service_service') {
            addressStr = this.state.merchantData.addr
            lng = this.state.merchantData.lng
            lat = this.state.merchantData.lat
        }
        // 到店 > 包括物流到店和到店到店
        if (this.state.pathway == 'service_service') {
            var bFreeShipp = true;
            if (this.receiveAddressRdf) {
                var addressData = this.receiveAddressRdf.backAddress();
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
                    lng = addressData.lng
                    lat = addressData.lat
                } else {
                    Toast.show('未获取到提货地址，请先添加', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
            }
            // 有物流模板的话，判断包不包邮
            if (this.state.logisticstempleData) {
                if (this.receiveAddressRdf) {
                    var addressData = this.receiveAddressRdf.backAddress();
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

        let priceFen = parseFloat(this.state.price)
        priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen)

        let stock = isNaN(this.state.stock) ? 99999 : parseInt(this.state.stock);
        let discountPriceFen = parseFloat(this.state.discountPrice);
        discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);

        let weightG = parseFloat(this.state.weight);
        weightG = isNaN(weightG) ? 0 : ((this.currentWeightType === 1 && util.kg2g(weightG)) || '1')

        let nowTime = new Date().getTime();
        let startTime = util.format(nowTime, "YYYY-MM-DD HH:mm") + ":00"
        let endTime = util.format(new Date(this.state.endTime), "YYYY-MM-DD HH:mm") + ":00"
        if (this.state.skuArr.length == 0) {
            let checkData = {
                price: this.state.price,
                stock: this.state.stock,
                discountPrice: this.state.discountPrice,
                weight: this.state.weight,
                universalRebate_bonus: this.state.universalRebate_bonus,
                managerBonus: api.d.user &&  api.d.user.merchantType === '365'? '0': this.state.managerBonus,
                bonus:  api.d.user &&  api.d.user.merchantType === '365'? '0': this.state.inreward_bonus,
                internalPrice: this.state.internalPrice,
            }
            if (!this.verifySku(checkData)) {
                return;
            }
        } else {
            for (var i = 0; i < this.state.skuArr.length; i++) {
                let item = this.state.skuArr[i];

                let checkData = {
                    price: item.price,
                    stock: item.stock,
                    discountPrice: this.state.discountPrice
                };
                checkData.universalRebate_bonus = item.universalRebate_bonus ? item.universalRebate_bonus : '';
                checkData.managerBonus = item.managerBonus ? item.managerBonus : '';
                checkData.bonus = item.bonus ? item.bonus : '';
                checkData.internalPrice = item.internalPrice ? item.internalPrice : '';
                checkData.weight = item.weight ? item.weight : '';
                if (!this.verifySku(checkData)) {
                    this.selectSku();
                    return;
                }
            }
        }
        // 跳转选择更多的规格 回显 
        let skuArr = []
        for (let i = 0; i < this.state.skuArr.length; i++) {
            let item = {
                price: util.yuan2fen(this.state.skuArr[i].price),
                stock: this.state.skuArr[i].stock,
                // channelPrice: util.yuan2fen(this.state.skuArr[i].channelPrice),
                productSpecs: this.state.skuArr[i].productSpecs,
                url: this.state.skuArr[i].url,
            }
            // 名片商城
            if (this.activityType == 'inreward') {
                item.bonus = api.d.user &&  api.d.user.merchantType === '365'? '0': util.yuan2fen(this.state.skuArr[i].bonus)
                item.managerBonus = api.d.user && api.d.user.merchantType === '365'? '0': util.yuan2fen(this.state.skuArr[i].managerBonus)
            }
            // 全民赚佣
            if (this.activityType == 'universalRebate') {
                item.bonus = util.yuan2fen(this.state.skuArr[i].universalRebate_bonus)
            }
            if (this.state.switchDiscounts) {
                item.discountPrice = discountPriceFen;
            }
            if ((this.state.pathway == 'service_service' || this.state.pathway == 'logistics_logistics') && this.state.logisticstempleData) {
                if (this.state.logisticstempleData.chargeType == 1) {
                    item.weight = util.kg2g(this.state.skuArr[i].weight);
                    console.log(this.state.skuArr[i].weight)
                } else if (this.state.logisticstempleData.chargeType == 2) {
                    item.weight = '1';
                }
            }
            if (this.state.skuArr[i].referencePrice) {
                item.referencePrice = util.yuan2fen(this.state.skuArr[i].referencePrice)
            }
            skuArr.push(item)
        }

        let managerBonusFen = parseFloat(this.state.managerBonus)
        managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen)
        managerBonusFen = parseInt(managerBonusFen)
        // 当前页面填写的sku
        if (skuArr.length === 0) {
            let tempSkuItem = {
                price: priceFen,
                stock: stock,
                url: '',
                productSpecs: [{specCode: 'default', value: '默认'}]
            }
            skuArr.push(tempSkuItem)
            if (this.state.switchDiscounts) {
                skuArr[0].discountPrice = discountPriceFen
            }
            if (this.state.pathway == 'service_service' || this.state.pathway == 'logistics_logistics') {
                skuArr[0].weight = weightG;
            }
            if (this.state.referencePrice) {
                skuArr[0].referencePrice = util.yuan2fen(this.state.referencePrice)
            }
            if (this.activityType == 'inreward') {
                let bonus = parseFloat(this.state.inreward_bonus);
                bonus = isNaN(bonus) ? 0 : util.yuan2fen(bonus);
                skuArr[0].bonus =  api.d.user &&  api.d.user.merchantType === '365'? '0': bonus;
                skuArr[0].managerBonus =  api.d.user &&  api.d.user.merchantType === '365'? '0': managerBonusFen;
            }
            // 全民赚佣
            if (this.activityType == 'universalRebate') {
                let bonus = parseFloat(this.state.universalRebate_bonus);
                bonus = isNaN(bonus) ? 0 : util.yuan2fen(bonus);
                skuArr[0].bonus = bonus;
            }
        }

        const {productTypeCode, addressType} = getProductType(this.state.pathway)
        let params = {
            eventFileJson: JSON.stringify(fileUrls),
            productFileJson: JSON.stringify(fileUrls),
            title: this.state.title,
            description: this.state.description,
            tagCode: this.state.tagCode,
            tagName: this.state.tagName,
            startTime,
            endTime,
            returnAble: this.state.switchSalesReturn,
            autoDrawback: 1,
            productTypeCode,
            addressType,
            address: addressStr,
            lng,
            lat,
            numPerUser: 0,
            draft
        }
        if (this.state.logisticstempleData) {
            params.logistictempCode = this.state.logisticstempleData.code;
        }
        if (this.state.pathway === 'service_service') {
            params.autoFinishTime = Number(this.state.autoFinishTime)
        }

        // 收货地址参数
        if (receiveAddressSubmitData !== null) {
            const {
                provinceName,
                provinceCode,
                cityName,
                cityCode,
                areaName,
                areaCode,
                street,
                linkman,
                phone,
                lng,
                lat
            } = receiveAddressSubmitData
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

            api.merchant_address_save(merchantAddrParams) // 缓存地址罢了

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

        // 分类参数的传入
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
        if (this.state.productCategoryList) { // 这一段可删除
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
        // 判断价格是否超过50000了, 不允许超过的哦
        // let verifyPrice = this.verifyPrice(skuArr)
        // if (!verifyPrice) return
        params.skus = JSON.stringify(skuArr)
        this.setState({status: 'loading'})
        // console.warn('最终生成商品的参数', params)
        // return
        switch (this.activityType) {
            case 'original':
                api.newSkuOriginalEvent(params, this.activityNewSuccess, this.activityNewError)
                break
            case 'universalRebate':
                api.newSkuRebateEvent(params, this.activityNewSuccess, this.activityNewError);
                break
            case 'inreward':
                api.newSkuInternalRewardEvent(params, this.activityNewSuccess, this.activityNewError)
                break
            default:
                break
        }

    }
    // 操作埋点
    HandleAnalyticsUtil = () => {
        if (this.activityType == 'original') {
            //AnalyticsUtil.eventCount('example_or_publish');
        } else if (this.activityType == 'universalRebate') {
            //AnalyticsUtil.eventCount('example_re_publish');
        } else if (this.activityType == 'inreward') {
            //AnalyticsUtil.eventCount('example_in_publish');
        }
    }
    activityNewSuccess = (status, resultCode, message, data) => {
        this.setState({status: 'content'});
        DeviceEventEmitter.emit('ActivityNewSuccess');
        if (resultCode === 'no_sp') {
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        } else {
            Toast.show('新建成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        } else {
            this.exitView();
        }
    };

    activityNewError = (status, resultCode, message, data) => {
        this.setState({status: 'content'});
        Toast.show('新建失败 ' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
}
