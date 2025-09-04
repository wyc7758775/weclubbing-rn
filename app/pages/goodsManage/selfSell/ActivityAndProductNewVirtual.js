'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import PropTypes from 'prop-types';
import React, {Component} from 'react';
import {
    View,
    TouchableOpacity,
    ListView,
    Dimensions,
    DeviceEventEmitter,
    Platform,
    PixelRatio,
    Image,
    Text
} from 'react-native';
import Toast from "react-native-root-toast";
import styles from "../../../core/styles";
import NavView from '../../../core/NavView';
import press from "../../../core/press";
import api from "../../../core/api"
import util from "../../../core/util"
import ScrollView from "../../../component/scrollview";
import constant from "../../../core/constant";
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";
import Divider from "../../../component/Divider";
import MediaView from "../../../component/MediaView";
import TitleBar from "../../../component/TitleBar";
import ArrowRight from "../../../component/ArrowRight";
import ArrowUp from "../../../component/ArrowUp"
import ArrowDown from "../../../component/ArrowDown"
import AutoExpandingInput from "../../../component/AutoExpandingInput";
import MediaEditor from "../../../component/MediaEditor";
import TextInput from "../../../component/textinput";
import ImageEditor from "../../../component/ImageEditor";
import MySwtich from "../../../component/MySwtich"
import DatePicker from "../../../component/DatePicker"
import PopupWindow from "../../../component/PopupWindow";
import DropDownMenu from "../../../component/DropDownMenu";
import MultiView from "../../../component/multiview";
import ActivityNewMedia from "../../../group/ActivityNewMedia";
import SpecInputFrame from "../../../group/SpecInputFrame";
//import AnalyticsUtil from "../../../AnalyticsUtil";

import pageStyles from '../styles/activityAndProductNewStyles'
import IndustryConstant from "../../../industry/IndustryConstant";
import standard from "../../../core/UploadStandard";
import {checkNumber} from "../../../group/config/util";

import {checkStock, comVerifyEmpty, comVerifyPrice} from './core'
import {CopartnerSpeInputArr} from "../components/ComponentByGoodManage";
import { NoOrOff } from '../components/NoOrOff';
import TextTip from '../components/textTip';

// 发布自卖活动并新增仓储(虚拟货源)
export default class ActivityAndProductNewVirtual extends NavView {

    constructor(props) {
        super(props)
        let merchantData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantData) {
            merchantData = this.props.navigation.state.params.merchantData;
        }

        this.activityType = 'original'
        var priceStr = '零售价'
        if (this.props.navigation.state.params && this.props.navigation.state.params.activityType) {
            this.activityType = this.props.navigation.state.params.activityType
            if (this.activityType == 'inreward') {
                priceStr = '零售价';
            }
        }
        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key) {
            this.goBackKey = this.props.navigation.state.params.go_back_key
        }

        let nowTime = new Date().getTime()
        let endTime = new Date(nowTime + 10 * 365 * 24 * 60 * 60 * 1000)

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
            channelPrice: '', // 出厂价 - 删除
            referencePrice: '', // 参考价 - 新增

            managerBonus: '',
            inreward_bonus: '', // 共享合伙提成
            universalRebate_bonus: '', // 佣金金额
            damagePrice: '', // 违约金（定金玩法）

            stock: '',
            switchDiscounts: 0,
            switchSalesReturn: 1, // 是否支持退货退款
            warnShowIndex: '',
            endTime: endTime,

            pathway: 'virtual', // 虚拟商品、定金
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
            categoryList: [{code: 0, name: '未分类'}],      //活动分类列表
            productCategoryList: [{code: 0, name: '未分类'}],   //货源分类列表
        };

        // 当前页面保留的sku数据
        this.specificationData = null;
        this.priceStr = '零售价'
        if (this.activityType == 'inreward') {
            this.priceStr = "零售价"
        }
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
        if (!this.checkDiscountPrice()) {
            return;
        }
        var typeCode = this.state.pathway;
        var data = {
            onPressSave: this.saveSpecification,
            skuArrData: this.specificationData,
            speType: 'onSelf-' + this.activityType,
            productTypeCode: typeCode,
            returnAble: this.state.switchSalesReturn
        };
        if (this.state.switchDiscounts) {
            data.discountPrice = this.state.discountPrice;
        }

        //操作埋点
        if (this.activityType == 'original') {
            //AnalyticsUtil.eventCount('example_setsku_or');
        } else if (this.activityType == 'universalRebate') {
            //AnalyticsUtil.eventCount('example_setsku_re');
        } else if (this.activityType == 'inreward') {
            //AnalyticsUtil.eventCount('example_setsku_in');
        }
        this.openView('ProductNewSpecificationVirtual', data)
    }

    showPathwayLine = () => {
        this.setState({showPathwayLine: !this.state.showPathwayLine});
    }

    showPathLineOff = (line) => {
        if (line < 0) {
            this.setState({showPathwayLine: false});
        } else {
            var pathwayStr = '';
            if (line == 0) {
                pathwayStr = 'virtual'
            } else if (line == 1) {
                pathwayStr = 'deposit';
                var nowTime = new Date().getTime();
                var endTime = new Date(nowTime + 60 * 24 * 60 * 60 * 1000);
                this.setState({endTime: endTime});
            }
            this.setState({showPathwayLine: false, pathway: pathwayStr});
        }
    }

    addressViewCallBack = (data) => {
        this.setState({refresh: true});
    }

    changeEventType = (list) => {
        this.setState({categoryList: list});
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


    // 计算收益（传入单位元）
    getEarnings = (data) => {
        var earningsFen = 0;        //三种活动玩法的收益
        var inner_earningsFen = 0;  //多玩法-名片商城收益
        var rebate_earningsFen = 0; //多玩法-全民赚佣收益
        var priceFen = parseFloat(data.price);
        priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen);
        earningsFen = priceFen;

        // var channelPriceFen = parseFloat(data.channelPrice);
        // channelPriceFen = isNaN(channelPriceFen) ? 0 : util.yuan2fen(channelPriceFen);
        // earningsFen -= channelPriceFen;
        // 全民赚佣
        if (this.activityType == 'universalRebate') {
            var universalRebate_bonusFen = parseFloat(data.universalRebate_bonus);
            universalRebate_bonusFen = isNaN(universalRebate_bonusFen) ? 0 : util.yuan2fen(universalRebate_bonusFen);
            earningsFen -= universalRebate_bonusFen;
        }

        if (this.activityType == 'inreward' || this.activityType == 'inneraddrebate') {
            if (this.activityType == 'inneraddrebate') {
                var internalPriceFen = parseFloat(data.internalPrice);
                internalPriceFen = isNaN(internalPriceFen) ? 0 : util.yuan2fen(internalPriceFen);
                // inner_earningsFen = internalPriceFen - channelPriceFen;
                // rebate_earningsFen = priceFen - channelPriceFen;

                //全民赚佣
                var universalRebate_bonusFen = parseFloat(data.universalRebate_bonus);
                universalRebate_bonusFen = isNaN(universalRebate_bonusFen) ? 0 : util.yuan2fen(universalRebate_bonusFen);
                rebate_earningsFen -= universalRebate_bonusFen;

                //名片商城
                var managerBonusFen = parseFloat(data.managerBonus);
                managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen);
                inner_earningsFen -= managerBonusFen;

                var bonusFen = parseFloat(data.bonus);
                bonusFen = isNaN(bonusFen) ? 0 : util.yuan2fen(bonusFen);
                inner_earningsFen -= bonusFen;
            } else {
                // 名片商城
                var managerBonusFen = parseFloat(data.managerBonus);
                managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen);
                earningsFen -= managerBonusFen;

                var bonusFen = parseFloat(data.bonus);
                bonusFen = isNaN(bonusFen) ? 0 : util.yuan2fen(bonusFen);
                earningsFen -= bonusFen;
            }
        }

        //收益扣除优惠金额
        if (this.state.switchDiscounts) {
            var discountPriceFen = parseFloat(this.state.discountPrice);
            discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);

            if (this.activityType == 'inneraddrebate') {
                inner_earningsFen -= discountPriceFen;
                rebate_earningsFen -= discountPriceFen;
            } else {
                earningsFen -= discountPriceFen;
            }
        }

        return {earningsFen: earningsFen, inner_earningsFen: inner_earningsFen, rebate_earningsFen: rebate_earningsFen};
    }


    activityNewSuccess = (status, resultCode, message, data) => {
        this.setState({status: 'content'});
        DeviceEventEmitter.emit('ActivityNewSuccess');
        if (resultCode === 'no_sp') {
            Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        } else {
            Toast.show('发布商品成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
        if (this.goBackKey) {
            this.props.navigation.goBack(this.goBackKey);
        } else {
            this.exitView();
        }
    };

    activityNewError = (status, resultCode, message, data) => {
        this.setState({status: 'content'});
        Toast.show('发布商品失败 ' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    // 保存规格回调
    saveSpecification = (data) => {
        if (!data) {
            return;
        }
        this.specificationData = data;
        var skuArrTemp = [];
        for (var i = 0; i < data.skuArr.length; i++) {
            skuArrTemp.push(data.skuArr[i])
        }
        this.setState({skuArr: skuArrTemp});
    }

    onSelectDate = (data) => {
        var endTime = util.format(data, "YYYY-MM-DD HH:mm") + ":00"
        this.setState({endTime: data, warnShowIndex: ''});
    }


    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    }

    renderContentView = () => {
        let rightView = <TouchableOpacity style={[styles.line, styles.middle, {marginRight: Display.w1(15)}]}
                                          onPress={press.onPress(() => {
                                              this.openView('HtmlContent', {
                                                  content: {
                                                      title: '说明',
                                                      url: IndustryConstant.link_playIntroduce
                                                  }
                                              })
                                          })}>
            <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                   source={require("../../../img/icon/help.png")}/>
        </TouchableOpacity>

        var pathwayStr1 = util.getProductTypeCodeName('virtual');
        var pathwayStr2 = util.getProductTypeCodeName('deposit');
        var pathwayStr = '';
        var pathwayStrColor = '#a0a0a0';
        if (this.state.pathway == 'virtual') {
            pathwayStr = util.getProductTypeCodeName(this.state.pathway);
            pathwayStrColor = '#323232';
        } else if (this.state.pathway == 'deposit') {
            pathwayStr = util.getProductTypeCodeName(this.state.pathway);
            pathwayStrColor = '#323232';
        }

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
        // 标题文本内容的判断 - 2020.8.05
        let titleString =  this.activityType === 'original'? '原价商品': this.activityType === 'inreward'? '名片商城': '全民赚佣'
        let titleTypeString = this.activityType !== 'inreward'? '公域流量': '私域流量+直播'
        const titelView = <View style={{justifyContent: 'center'}}>
            <TextView style={{fontSize: 18, color: '#37424d', textAlign: 'center'}}>{titleString}</TextView>
            <TextView style={{fontSize: 10, color: '#FF6F00', textAlign: 'center', marginTop: Display.w1(2)}}>{titleTypeString}</TextView>
        </View>
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={titelView} rightView={rightView}/>
                <ScrollView keyboardShouldPersistTaps={'handled'}>
                    {this.switchGoodStatusView({pathwayStrColor: pathwayStrColor, pathwayStr: pathwayStr})}

                    <Divider background={'#eeeeee'}/>
                    {this.tagSelectView({categoryListView: categoryListView})}

                    <View style={pageStyles.deLine}/>
                    {this.titleAndDecView()}

                    <View style={pageStyles.deLine}/>
                    {this.uploadVideoAndImgView()}

                    <View style={pageStyles.deLine}/>
                    {this.skuAndPriceView()}

                    <View style={pageStyles.deLine}/>
                    {this.switchFavoredView()}

                    <View style={{height: Display.w1(10), backgroundColor: "#f4f4f4"}}/>
                    <View>
                        {this.switchDateView()}
                        {
                            this.state.pathway == 'deposit' ?
                                <TextView style={{
                                    fontSize: 12,
                                    color: '#ff130b',
                                    marginLeft: Display.w1(15)
                                }}>截止时间到后将自动完成订单</TextView> : null
                        }
                    </View>
                    <View style={{marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee"}}/>
                    {this.refundView()}

                    {this.releaseProductButtonView()}
                </ScrollView>
                {
                    this.state.showPathwayLine ? this.popProductValueView(pathwayStr1, pathwayStr2) : null
                }
            </View>
        )
    }
    // -1. 选择商品属性的弹框
    popProductValueView = (pathwayStr1, pathwayStr2) => {
        return (
            <PopupWindow visible={this.state.showPathwayLine} mOpacity={1} onClose={this.showPathwayLine}
                         backgroundColor="#40404030">
                <View style={[styles.absolute, styles.line, {
                    width: '95%', height: Display.w1(150), backgroundColor: '#ffffff', bottom: Display.w1(20),
                    borderRadius: Display.w1(15), marginLeft: '2.5%'
                }]}>
                    <View style={[styles.flex, styles.centerView]}>
                        <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {
                            this.showPathLineOff(0);
                            this.showPathwayLine();
                        })}>
                            <Image style={{width: Display.w1(44), height: Display.w1(44)}}
                                   source={require('../../../img/merchant/group/typeCodeVirtual.png')}/>
                            <TextView style={{
                                fontSize: 12,
                                color: '#323232',
                                marginTop: Display.w1(10)
                            }}>{pathwayStr1}</TextView>
                        </TouchableOpacity>
                    </View>
                    <View style={[styles.flex, styles.centerView]}>
                        <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(() => {
                            this.showPathLineOff(1);
                            this.showPathwayLine();
                        })}>
                            <Image style={{width: Display.w1(44), height: Display.w1(44)}}
                                   source={require('../../../img/merchant/group/typeCodeDeposit.png')}/>
                            <TextView style={{
                                fontSize: 12,
                                color: '#323232',
                                marginTop: Display.w1(10)
                            }}>{pathwayStr2}</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
            </PopupWindow>
        )
    }
    // 0. 商品属性选择
    switchGoodStatusView = ({pathwayStrColor, pathwayStr}) => {
        return (
            <TouchableOpacity style={[styles.middle, styles.line, {
                height: Display.w1(45),
                paddingLeft: Display.w1(15),
                paddingRight: Display.w1(15)
            }]}
                              onPress={press.onPress(this.showPathwayLine)}
            >
                <TextView style={{fontSize: 16, color: '#323232'}}>商品属性</TextView>
                <View style={styles.flex}/>
                <TextView
                    style={{fontSize: 14, color: pathwayStrColor, marginRight: Display.w1(10)}}>{pathwayStr}</TextView>
                <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
            </TouchableOpacity>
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
                        }
                        }
                        parentWidth={Display.w1(345)}
                        video={true}
                        dataVideo={this.state.videoList}
                        videoPath={this.state.videoPath}
                        onSaveVideo={(arr, Path) => {
                            // path解决ios无法播放本地录制视频
                            this.setState({videoList: arr, videoPath: Path})
                        }
                        }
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
                        }
                        }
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
                {
                    this.renderSpecificationView()
                }
            </View>
        )
    }
    // 4.1 当前页面默认sku填写
    getSpecificationInputView = () => {
        let pricePlaceholder = "售卖价格";
        let priceTypeText = "零售价";

        // 事业合伙人，共享合伙人
        let otherSpeInputArr = [];

        if (this.activityType == 'inreward' && api.d.user.merchantType !== '365') {
            if (this.activityType == 'inreward') {
                pricePlaceholder = "输入零售价"
                priceTypeText = "零售价"
            }
            otherSpeInputArr.push(
                <View key={'共享合伙人'}>
                    <CopartnerSpeInputArr
                        name={'共享合伙人'}
                        placeholderval={'佣金金额'}
                        value={this.state.inreward_bonus}
                        pressOnChangeText={(content) => {
                            this.setState({inreward_bonus: content})
                        }}
                    ></CopartnerSpeInputArr>
                </View>

            )
            otherSpeInputArr.push(
                <View key={'事业合伙人'}>
                    <CopartnerSpeInputArr
                        name={'事业合伙人'}
                        placeholderval={'佣金金额'}
                        value={this.state.managerBonus}
                        pressOnChangeText={(content) => {
                            this.setState({managerBonus: content})
                        }}
                    ></CopartnerSpeInputArr>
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
        var earningsData = this.getEarnings(tempData);
        var earningsFen = earningsData.earningsFen;        //三种活动玩法的收益
        var inner_earningsFen = earningsData.inner_earningsFen;  //多玩法-名片商城收益
        var rebate_earningsFen = earningsData.rebate_earningsFen; //多玩法-全民赚佣收益

        return (
            <View>
                <View style={[styles.line, pageStyles.skuCard]}>
                    {
                        this.activityType == 'universalRebate' ?
                            <View style={[{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: Display.w1(10)
                            }]}>
                                <View>
                                    <TextView>全民赚佣</TextView>
                                    <TextView style={{
                                        fontSize: 11,
                                        color: '#5ABDFF',
                                        marginTop: Display.w1(8)
                                    }}>他人购买后分享人获得佣金</TextView>
                                </View>
                                <View style={[styles.line, styles.middle, {marginLeft: Display.w1(140)}]}>
                                    <TextView style={{marginRight: Display.w1(8)}}>¥</TextView>
                                    <TextInput onChangeText={(content) => {
                                        this.setState({universalRebate_bonus: content});
                                    }}
                                               keyboardType="numeric"
                                               placeholder={'佣金金额'} underlineColor='#32323200'
                                               placeholderTextColor={"#a0a0a0"}
                                               value={this.state.universalRebate_bonus}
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

                            : null
                    }
                    <View style={pageStyles.skuInpBox}>
                        <SpecInputFrame
                            data={this.state.price} placeholder={pricePlaceholder} typeText={priceTypeText}
                            width={Display.w1(160)}
                            onChangeTextOnPress={(content) => {
                                this.setState({price: content})
                            }}/>
                        <View style={{
                            flexDirection: 'row',
                            width: Display.w1(160),
                            height: Display.w1(14),
                            justifyContent: 'center',
                            alignItems: 'center'
                        }}>
                            {
                                this.activityType === 'original' ? null : <View style={{
                                    backgroundColor: '#F4FAFF',
                                    height: Display.w1(14),
                                    borderRadius: Display.w1(7),
                                    marginTop: Display.w1(5),
                                    minWidth: Display.w1(60),
                                    paddingHorizontal: Display.w1(3)
                                }}>
                                    <TextView style={{
                                        fontSize: 11,
                                        color: '#5ABDFF',
                                        textAlign: 'center'
                                    }}> {this.activityType === 'universalRebate' ? '全民赚佣' : '名片商城'}收益 {util.fen2yuan(earningsFen)} </TextView>
                                </View>
                            }
                        </View>
                    </View>
                    <View style={pageStyles.skuInpBox}>
                        <SpecInputFrame
                            data={this.state.stock} placeholder={"输入库存"} typeText={"库存"}
                            width={Display.w1(160)}
                            onChangeTextOnPress={(content) => {
                                this.setState({stock: content})
                            }}/>
                        <View style={{
                            flexDirection: 'row',
                            width: Display.w1(160),
                            height: Display.w1(14),
                            justifyContent: 'center',
                            alignItems: 'center'
                        }}>
                        </View>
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
                        this.state.pathway == 'deposit' && this.state.switchSalesReturn == 1 ?
                            <View style={pageStyles.skuInpBox}>
                                <SpecInputFrame
                                    data={this.state.damagePrice} placeholder={"输入违约金"} typeText={"违约金"}
                                    width={Display.w1(160)}
                                    onChangeTextOnPress={(content) => {
                                        this.setState({damagePrice: content})
                                    }}/>
                            </View>
                            : null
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
        )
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
            <View>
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
            </View>
        )
    }
    getSpecificationItemView = (data, index) => {
        let priceTypeText = this.activityType === 'inreward' ? "零售价" : "零售价"

        let name = ''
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
            <View style={{paddingLeft: Display.w1(15), marginTop: index > 0 ? Display.w1(10) : 0}} key={index}>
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
                    {
                        data.internalPrice ?
                            <TextView style={{
                                fontSize: 12,
                                color: '#a0a0a0',
                                marginRight: Display.w1(30)
                            }}>{'零售价：' + data.internalPrice}</TextView>
                            : null
                    }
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
                            }}>{'佣金金额：' + data.universalRebate_bonus}</TextView>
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
                </View>
                <View style={[styles.line, styles.middle, {width: '100%'}]}>
                    {
                        this.state.pathway == 'deposit' && this.state.switchSalesReturn == 1 ?
                            <TextView style={{
                                color: '#a0a0a0',
                                fontSize: 12,
                                marginLeft: Display.w1(15)
                            }}>{'违约金：¥' + data.damagePrice}</TextView>: null
                    }
                </View>
            </View>
        );
    }
    // 5. 是否分享优惠
    switchFavoredView = () => {
        return (
            <View>
                <View>
                    <View style={[styles.middle, styles.line, {
                        height: Display.w1(45),
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15)
                    }]}>
                        <TextView style={{fontSize: 16, color: '#323232'}}>分享优惠</TextView>
                        <View style={styles.flex}/>
                        <NoOrOff data={this.state.switchDiscounts} />
                        <MySwtich
                            checkedColor={global_mainColor.mainColor}
                            unCheckColor={'#c7c7c7'}
                            buttonWidth={Display.w1(48)}
                            buttonHeight={Display.w1(14) * 2}
                            borderRadius={Display.w1(14)}
                            borderWidth={0}
                            marginLeft={0}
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
                </View>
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
    // 10. 支持退款
    refundView = () => {
        return (
            <View>
                <View style={[styles.middle, styles.line, pageStyles.tagBox]}>
                    <TextView style={{fontSize: 16, color: '#323232'}}>支持退款</TextView>
                    <View style={styles.flex}/>
                    <NoOrOff data={this.state.switchSalesReturn} />
                    <MySwtich
                        checkedColor={global_mainColor.mainColor}
                        unCheckColor={'#c7c7c7'}
                        buttonWidth={Display.w1(48)}
                        buttonHeight={Display.w1(14) * 2}
                        borderRadius={Display.w1(14)}
                        borderWidth={0}
                        marginLeft={0}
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
            </View>
        )
    }
    // 11. 新建/草稿箱功能 和 商品发布规范
    releaseProductButtonView = () => {
        return (
            <View>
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
            </View>
        )
    }
    // verify
    verifyEmpty = () => {
        let comVerifyEmptyStatus =  comVerifyEmpty({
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
            discountPrice: this.state.discountPrice,
            pathway: this.state.pathway,
            switchSalesReturn: this.state.switchSalesReturn
        })
        if (!checkPriceData.result) {
            return false;
        }

        if (this.activityType == 'original' || this.activityType == 'universalRebate' || this.activityType == 'inreward') {
            // 新增自卖活动-四种玩法
            // 计算收益
            var earningsData = this.getEarnings(data);
            var earningsFen = earningsData.earningsFen;        //三种活动玩法的收益
            var inner_earningsFen = earningsData.inner_earningsFen;  //多玩法-名片商城收益
            var rebate_earningsFen = earningsData.rebate_earningsFen; //多玩法-全民赚佣收益
            if (this.activityType == 'inneraddrebate') {
                if (inner_earningsFen <= 0) {
                    Toast.show('名片商城收益必须大于0', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return false;
                } else if (rebate_earningsFen <= 0) {
                    Toast.show('全民赚佣收益必须大于0', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return false;
                }
            } else {
                if (earningsFen <= 0) {
                    Toast.show('收益必须大于0', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return false;
                }
            }
        }
        return true
    }
    // data active
    btnNewActivity = (relateType) => {
        let draft = relateType === '发布新建' ? 0 : 1

        let verifyEmptyStatus = this.verifyEmpty()
        if (!verifyEmptyStatus) return

        let pictureList = [];
        for (let i = 0; i < this.state.pictureList.length; i++) {
            if (this.state.pictureList[i].length > 0) {
                pictureList.push(this.state.pictureList[i]);
            }
        }
        if (this.state.videoList.length > 0) {
            pictureList.push(this.state.videoList[0])
        }

        let fileUrls = {illustration: pictureList, longPicture: this.state.detailPictureList};

        let priceFen = parseFloat(this.state.price)
        priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen)

        // var channelPriceFen = parseFloat(this.state.channelPrice)
        // channelPriceFen = isNaN(channelPriceFen) ? 0 : util.yuan2fen(channelPriceFen)

        let stock = isNaN(this.state.stock) ? 99999 : parseInt(this.state.stock)

        var discountPriceFen = parseFloat(this.state.discountPrice);
        discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);

        var nowTime = new Date().getTime();
        var startTime = util.format(nowTime, "YYYY-MM-DD HH:mm") + ":00";
        var endTime = util.format(new Date(this.state.endTime), "YYYY-MM-DD HH:mm") + ":00";

        var productTypeCode = 'deposit';
        if (this.state.pathway == 'deposit') {
            productTypeCode = 'deposit';
        } else if (this.state.pathway == 'virtual') {
            productTypeCode = 'virtual';
        }
        var addressType = 'none';

        if (this.state.skuArr.length == 0) {
            var checkData = {
                price: this.state.price,
                stock: this.state.stock,
                discountPrice: this.state.discountPrice,
                universalRebate_bonus: this.state.universalRebate_bonus,
                managerBonus: this.state.managerBonus,
                bonus: this.state.inreward_bonus,
                internalPrice: this.state.internalPrice,
                // channelPrice: this.state.channelPrice,
                damagePrice: this.state.damagePrice,
            };

            if (!this.verifySku(checkData)) {
                return;
            }
        } else {
            for (var i = 0; i < this.state.skuArr.length; i++) {
                var item = this.state.skuArr[i];

                var checkData = {price: item.price, stock: item.stock, discountPrice: this.state.discountPrice};
                checkData.universalRebate_bonus = item.universalRebate_bonus ? item.universalRebate_bonus : '';
                checkData.managerBonus = item.managerBonus ? item.managerBonus : '';
                checkData.bonus = item.bonus ? item.bonus : '';
                checkData.internalPrice = item.internalPrice ? item.internalPrice : '';
                // checkData.channelPrice = item.channelPrice ? item.channelPrice : '';
                checkData.damagePrice = item.damagePrice ? item.damagePrice : '';
                if (!this.verifySku(checkData)) {
                    this.selectSku();
                    return;
                }
            }
        }

        let skuArr = [];
        // 多玩法活动（分开两个sku）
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
                item.bonus = util.yuan2fen(this.state.skuArr[i].bonus);
                item.managerBonus = util.yuan2fen(this.state.skuArr[i].managerBonus);
            }
            // 全民赚佣
            if (this.activityType == 'universalRebate') {
                item.bonus = util.yuan2fen(this.state.skuArr[i].universalRebate_bonus);
            }
            if (this.state.switchDiscounts) {
                item.discountPrice = discountPriceFen;
            }
            if (productTypeCode == 'deposit') {
                if (this.state.switchSalesReturn == 0) {
                    item.damagePrice = 0;
                } else if (this.state.switchSalesReturn == 1) {
                    item.damagePrice = util.yuan2fen(this.state.skuArr[i].damagePrice);
                }
            }
            skuArr.push(item)
        }

        let managerBonusFen = parseFloat(this.state.managerBonus);
        managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen);
        managerBonusFen = parseInt(managerBonusFen);
        // 在本页面填的sku
        if (skuArr.length == 0) {
            skuArr.push(
                {
                    price: priceFen,
                    stock: stock,
                    url: '',
                    productSpecs: [{specCode: 'default', value: '默认'}]
                }
            )
            if (this.state.switchDiscounts) {
                skuArr[0].discountPrice = discountPriceFen;
            }

            if (this.activityType == 'inreward') {
                var bonus = parseFloat(this.state.inreward_bonus);
                bonus = isNaN(bonus) ? 0 : util.yuan2fen(bonus);
                skuArr[0].bonus = bonus;
                skuArr[0].managerBonus = managerBonusFen;
            }
            //全民赚佣
            if (this.activityType == 'universalRebate') {
                var bonus = parseFloat(this.state.universalRebate_bonus);
                bonus = isNaN(bonus) ? 0 : util.yuan2fen(bonus);
                skuArr[0].bonus = bonus;
            }
            if (productTypeCode == 'deposit') {
                if (this.state.switchSalesReturn == 0) {
                    skuArr[0].damagePrice = 0;
                } else if (this.state.switchSalesReturn == 1) {
                    var damagePrice = parseFloat(this.state.damagePrice);
                    skuArr[0].damagePrice = util.yuan2fen(damagePrice);
                }
            }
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
            returnAble: this.state.switchSalesReturn,
            autoDrawback: 1,
            productTypeCode: productTypeCode,
            addressType: addressType,
            numPerUser: 0,
            storeCode: this.state.merchantData.code,
            draft: draft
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

        if (this.state.productCategoryList) {
            let categoryCodes = [];
            let bIsNoneCategory = false;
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

        params.skus = JSON.stringify(skuArr)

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
        this.setState({status: 'loading'})

        // 操作埋点
        if (this.activityType == 'original') {
            //AnalyticsUtil.eventCount('example_or_publish');
        } else if (this.activityType == 'universalRebate') {
            //AnalyticsUtil.eventCount('example_re_publish');
        } else if (this.activityType == 'inreward') {
            //AnalyticsUtil.eventCount('example_in_publish');
        }
    }
}
