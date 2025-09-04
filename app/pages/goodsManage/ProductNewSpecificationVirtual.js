'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { View, TouchableOpacity, Modal, FlatList, Dimensions, DeviceEventEmitter, Text, Platform, PixelRatio, Image } from 'react-native';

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
import ActionX from "../../component/ActionX";
import TitleBar from "../../component/TitleBar";
import TextInput from "../../component/textinput";
import ActionAdd from "../../component/ActionAdd";
import MultiView from "../../component/multiview";
import SpecInputFrame from "../../group/SpecInputFrame";
import SpecificationMediaEditor from "../../group/SpecificationMediaEditor";
//import AnalyticsUtil from "../../AnalyticsUtil";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
const dismissKeyboard = require('dismissKeyboard')
// tools
import { checkNumber } from "../../group/config/util"
import { BatchSpeInputArr, CopartnerSpeInputArr, Dividing } from "./components/ComponentByGoodManage";
const { height, width } = Dimensions.get('window')


//最开始进入界面时显示的sku item数量
const BeginShowSpecificationItemCount = 9;

//发布活动并新建仓储规格, 发布仓储（货源）规格
class ProductNewSpecificationVirtual extends NavView {

  constructor(props) {
    super(props);

    const navRouterParams = this.props.navigation.state.params
    this.isLockInrewardBonus = navRouterParams && navRouterParams.isLockInrewardBonus
    this.onPressSave = null;
    if (this.props.navigation.state.params && this.props.navigation.state.params.onPressSave) {
      this.onPressSave = this.props.navigation.state.params.onPressSave;
    }

    //此页面选择并填写完sku数据，回传到别的页面，别的页面再回传回来
    var skuArrData = null;
    if (this.props.navigation.state.params && this.props.navigation.state.params.skuArrData) {
      //深拷贝
      skuArrData = JSON.parse(JSON.stringify(this.props.navigation.state.params.skuArrData));
    }

    //productSource_self_sell(货源仓储) productSource_agent(代理货源) onSelf-original(自卖原价)
    this.speType = 'productSource_self_sell';
    if (this.props.navigation.state.params && this.props.navigation.state.params.speType) {
      this.speType = this.props.navigation.state.params.speType;
    }

    //货源配送途径
    this.productTypeCode = 'virtual';
    if (this.props.navigation.state.params && this.props.navigation.state.params.productTypeCode) {
      this.productTypeCode = this.props.navigation.state.params.productTypeCode;
    }

    //是否可退换货
    this.returnAble = 0;
    if (this.props.navigation.state.params && this.props.navigation.state.params.returnAble) {
      this.returnAble = this.props.navigation.state.params.returnAble;
    }

    //优惠金额(单位元)
    this.discountPrice = null;
    if (this.props.navigation.state.params && this.props.navigation.state.params.discountPrice) {
      this.discountPrice = this.props.navigation.state.params.discountPrice;
    }
    this.state = {
      status: 'content',
      bShowSelectPop: true,
      bShowCusNameInput: false,
      bShowBatchInput: false,
      editCusNameMainIndex: null,
      editCusNameSubIndex: null, // 有值时为编辑子sku
      universalRebate_bonus: '', // 佣金金额
      inputCusName: '',
      batchPrice: '',
      batchStock: '',
      batchBonus: '',
      batchManagerBonus: '',
      batchSuggestedPrice: '',
      batchInternalPrice: '',
      batchChannelPrice: '', // 批量的出厂价 应该删除掉
      referencePrice: '', // 新增的参考价

      batchImg: '',
      batchDamangePrice: '',
      refresh: false,
      specList: skuArrData ? skuArrData.specList : [], // 规格清单
      selectSpecificationArr: skuArrData ? skuArrData.selectSpecificationArr : [], // 弹框选择规格类型数组  index
      specificationArr: skuArrData ? skuArrData.specificationArr : [], // 已选择的两种规格类型数组
      skuArr: skuArrData && skuArrData.skuArr ? skuArrData.skuArr : [], // 接口sku数组 （单位元）
      warnShowSkuIndex: -1,    //错误提示index
      bShowSpecificationItemView: skuArrData && skuArrData.skuArr && skuArrData.skuArr.length > BeginShowSpecificationItemCount ? false : true, // sku条数大于30时延迟显示
      defaultSku: [], // init 推荐的sku属性
      otherSku: [], // init 其他不常用的sku属性
      inrewardBatchManagerBonus: '', // 货源-锁定分佣的事业合伙人的价格
      inrewardBatchBonus: '', // 货源-锁定分佣的共享合伙人价格
    };
    this.priceStr = '原价';
    if (this.speType == 'onSelf-inreward') {
      this.priceStr = '零售价';
    }
    if (this.speType == 'productSource_self_sell' || this.speType == 'productSource_agent') {
      this.priceStr = '出厂价';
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

  IsSelfActivity = () => {
    if (this.speType == 'onSelf-universalRebate' || this.speType == 'onSelf-original' || this.speType == 'onSelf-inreward') {
      return true;
    }
    return false;
  }



  showCusNameInput = (indexData) => {
    if (!indexData) {
      this.setState({ bShowCusNameInput: false, editCusNameMainIndex: null, editCusNameSubIndex: null, inputCusName: '' });
    } else {
      var mIndex = indexData.indexMain;
      var sIndex = indexData.indexSub;
      if (sIndex === null) {
        //新增sku
        this.setState({ bShowCusNameInput: true, editCusNameMainIndex: mIndex, editCusNameSubIndex: null, inputCusName: '' });
      } else {
        //编辑sku
        var inputCusName = '';
        if (this.state.specificationArr[mIndex] && this.state.specificationArr[mIndex].textArr) {
          if (this.state.specificationArr[mIndex].textArr[sIndex]) {
            inputCusName = this.state.specificationArr[mIndex].textArr[sIndex].text;
          }
        }
        this.setState({ bShowCusNameInput: true, editCusNameMainIndex: mIndex, editCusNameSubIndex: sIndex, inputCusName: inputCusName });
      }
    }
  }

  showBatchInput = () => {
    //操作埋点
    if (!this.state.bShowBatchInput) {
      if (this.speType == 'onSelf-original') {
        //AnalyticsUtil.eventCount('example_setAllsku_or');
      } else if (this.speType == 'onSelf-universalRebate') {
        //AnalyticsUtil.eventCount('example_setAllsku_re');
      } else if (this.speType == 'onSelf-inreward') {
        //AnalyticsUtil.eventCount('example_setAllsku_in');
      } else if (this.speType == 'onSelf-inneraddrebate') {
        //AnalyticsUtil.eventCount('example_setAllsku_com');
      } else if (this.speType == 'productSource_self_sell') {
        //AnalyticsUtil.eventCount('productMgr_add_skuallset');
      } else if (this.speType == 'productSource_agent') {
        //AnalyticsUtil.eventCount('productMgr_add_skuallset');
      }
    }

    if (this.state.skuArr.length == 0) {
      Toast.show('请先添加规格', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
      return;
    }
    this.setState({
      bShowBatchInput: !this.state.bShowBatchInput, batchPrice: '', batchStock: '', batchImg: '',
      batchBonus: '',
      batchManagerBonus: '',
      batchSuggestedPrice: '',
      batchInternalPrice: '',
      batchChannelPrice: '',
      batchDamangePrice: '',
    });
  }

  showSelectPop = () => {
    this.setState({ bShowSelectPop: !this.state.bShowSelectPop });
  }

  selectSpecificationItem = (index) => {
    var bFindItemIndex = -1;
    for (var i = 0; i < this.state.selectSpecificationArr.length; i++) {
      if (this.state.selectSpecificationArr[i] == index) {
        bFindItemIndex = i;
        break;
      }
    }

    if (this.state.selectSpecificationArr[bFindItemIndex] !== undefined && this.state.selectSpecificationArr[bFindItemIndex] !== null) {
      this.state.selectSpecificationArr.splice(bFindItemIndex, 1);
      this.setState({ selectSpecificationArr: this.state.selectSpecificationArr });
    } else if ((this.state.selectSpecificationArr[bFindItemIndex] == undefined || this.state.selectSpecificationArr[bFindItemIndex] == null) && this.state.selectSpecificationArr.length < 2) {
      this.state.selectSpecificationArr.push(index);
      this.setState({ selectSpecificationArr: this.state.selectSpecificationArr });
    } else if (this.state.selectSpecificationArr.length >= 2) {
      return;
    }
  }

  btnCusType = () => {
    if (this.state.inputCusName.length == 0) {
      Toast.show('请填写名称', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
      return;
    }

    if (this.state.editCusNameSubIndex !== null) {
      //编辑
      var textArr = [];
      var mIndex = this.state.editCusNameMainIndex;
      var sIndex = this.state.editCusNameSubIndex;
      if (this.state.specificationArr[mIndex] && this.state.specificationArr[mIndex].textArr) {
        textArr = this.state.specificationArr[mIndex].textArr;
      }
      if (textArr[sIndex]) {
        for (var i = 0; i < textArr.length; i++) {
          if (this.state.inputCusName == textArr[i].text && i !== sIndex) {
            Toast.show('不能添加重名', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return;
          }
        }
        textArr[sIndex].text = this.state.inputCusName;
        this.showCusNameInput();
        this.setSpecificationDetail();
      }

    } else {
      //新增
      var textArr = [];
      if (this.state.editCusNameMainIndex == 0 && this.state.specificationArr[0]) {
        textArr = this.state.specificationArr[0].textArr;
      } else if (this.state.editCusNameMainIndex == 1 && this.state.specificationArr[1]) {
        textArr = this.state.specificationArr[1].textArr;
      }
      for (var i = 0; i < textArr.length; i++) {
        if (this.state.inputCusName == textArr[i].text) {
          Toast.show('不能添加重名', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
          return;
        }
      }
      textArr.push({ text: this.state.inputCusName });
      this.showCusNameInput();
      this.setSpecificationDetail();
    }
  }

  checkStock = (str, tipsStr = '库存') => {
    var cs = str.trim();
    var cv = checkNumber(str);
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
      Toast.show(this.priceStr + '不能超过' + util.fen2yuan(maxFen, true), { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
      return { result: false, type: 'price' };
    }

    if (data.stock.length == 0) {
      Toast.show('请填写库存数量', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
      return { result: false, type: 'stock' };
    }
    if (this.checkStock(data.stock) === null) {
      return { result: false, type: 'stock' };
    }

    if ((this.speType == 'onSelf-universalRebate' || this.speType == 'onSelf-inneraddrebate') && !isBatchSet) {
      if (this.state.universalRebate_bonus.length == 0) {
        Toast.show('请填写佣金金额', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        return { result: false, type: 'universalRebate_bonus' };
      }
      if (!util.checkYuan(this.state.universalRebate_bonus)) {
        return { result: false, type: 'universalRebate_bonus' };
      }
    }

    if (this.speType == 'onSelf-inreward' || this.speType == 'onSelf-inneraddrebate' || this.isLockInrewardBonus) {
      if (data.bonus.length == 0 && (api.d.user && api.d.user.merchantType !== '365')) {
        Toast.show('请填写共享合伙提成', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        return { result: false, type: 'bonus' };
      }
      // if ( api.d.user.merchantType !== '365' && !util.checkYuan(data.bonus) ) {
      //   return { result: false, type: 'bonus' };
      // }
      if ((data.managerBonus.length == 0 || data.managerBonus.length == 0) && (api.d.user && api.d.user.merchantType !== '365') ) {
        Toast.show('请填写事业合伙提成', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        return { result: false, type: 'managerBonus' };
      }
      // if (  api.d.user.merchantType !== '365' && !util.checkYuan(data.managerBonus)) {
      //   return { result: false, type: 'managerBonus' };
      // }
      if (this.speType == 'onSelf-inneraddrebate') {
        if (data.internalPrice.length == 0) {
          Toast.show('请填写零售价', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
          return { result: false, type: 'internalPrice' };
        }
        if (!util.checkYuan(data.internalPrice)) {
          return { result: false, type: 'internalPrice' };
        }
        var priceFen = util.yuan2fen(data.internalPrice);
        priceFen = parseInt(priceFen);
        if (priceFen > maxFen) {
          Toast.show('零售价不能超过' + util.fen2yuan(maxFen, true), { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
          return { result: false, type: 'internalPrice' };
        }
      }
    }

    if (this.speType == 'productSource_agent') {
      if (data.suggestedPrice.length == 0) {
        Toast.show('请填写建议零售价', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        return { result: false, type: 'suggestedPrice' };
      }
      if (!util.checkYuan(data.suggestedPrice)) {
        return { result: false, type: 'suggestedPrice' };
      }
      var suggestedPriceFen = util.yuan2fen(data.suggestedPrice);
      suggestedPriceFen = parseInt(suggestedPriceFen);
      if (priceFen >= suggestedPriceFen) {
        Toast.show('建议零售价必须大于' + this.priceStr, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        return { result: false, type: 'suggestedPrice' };
      }
      var priceFen = util.yuan2fen(data.suggestedPrice);
      priceFen = parseInt(priceFen);
      if (priceFen > maxFen) {
        Toast.show('建议零售价不能超过' + util.fen2yuan(maxFen, true), { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        return { result: false, type: 'suggestedPrice' };
      }
    }
    if (this.productTypeCode == 'deposit' && this.returnAble == 1) {
      if (!data.damagePrice || data.damagePrice.length == 0) {
        Toast.show('请填写违约金', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        return { result: false, type: 'damagePrice' };
      }
      if (util.checkYuan(data.damagePrice, false) === null) {
        return { result: false, type: 'damagePrice' };
      }
      var damangePriceFen = util.yuan2fen(data.damagePrice);
      damangePriceFen = parseInt(damangePriceFen);
      if (damangePriceFen > priceFen) {
        Toast.show('违约金不能超过' + this.priceStr, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        return { result: false, type: 'damagePrice' };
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
    if (this.speType == 'onSelf-original' || this.speType == 'onSelf-universalRebate' || this.speType == 'onSelf-inneraddrebate' || this.speType == 'onSelf-inreward') {
      //新增自卖活动-四种玩法
      //计算收益
      var earningsData = this.getEarnings(data);
      var earningsFen = earningsData.earningsFen;        //三种活动玩法的收益
      var inner_earningsFen = earningsData.inner_earningsFen;  //多玩法-名片商城收益
      var rebate_earningsFen = earningsData.rebate_earningsFen; //多玩法-全民赚佣收益
      if (this.speType == 'onSelf-inneraddrebate') {
        if (inner_earningsFen <= 0) {
          Toast.show('名片商城收益必须大于0', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
          return { result: false, type: 'internalPrice' };
        } else if (rebate_earningsFen <= 0) {
          Toast.show('全民赚佣收益必须大于0', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
          return { result: false, type: 'price' };
        }
      } else {
        if (earningsFen <= 0) {
          Toast.show('收益必须大于0', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
          return { result: false, type: 'price' };
        }
      }
    }

    return { result: true, type: '' };
  }

  //计算收益（传入单位元）
  getEarnings = (data) => {
    var earningsFen = 0;        //三种活动玩法的收益
    var inner_earningsFen = 0;  //多玩法-名片商城收益
    var rebate_earningsFen = 0; //多玩法-全民赚佣收益
    var priceFen = parseFloat(data.price);
    priceFen = isNaN(priceFen) ? 0 : util.yuan2fen(priceFen);
    earningsFen = priceFen;

    var channelPriceFen = parseFloat(data.channelPrice);
    channelPriceFen = isNaN(channelPriceFen) ? 0 : util.yuan2fen(channelPriceFen);
    earningsFen -= channelPriceFen;

    if (this.speType == 'onSelf-universalRebate') {
      var universalRebate_bonusFen = parseFloat(this.state.universalRebate_bonus);
      universalRebate_bonusFen = isNaN(universalRebate_bonusFen) ? 0 : util.yuan2fen(universalRebate_bonusFen);
      earningsFen -= universalRebate_bonusFen;
    }

    if (this.speType == 'onSelf-inreward' || this.speType == 'onSelf-inneraddrebate') {
      if (this.speType == 'onSelf-inneraddrebate') {
        var internalPriceFen = parseFloat(data.internalPrice);
        internalPriceFen = isNaN(internalPriceFen) ? 0 : util.yuan2fen(internalPriceFen);
        inner_earningsFen = internalPriceFen - channelPriceFen;
        rebate_earningsFen = priceFen - channelPriceFen;

        //全民赚佣
        var universalRebate_bonusFen = parseFloat(this.state.universalRebate_bonus);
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
        //名片商城
        var managerBonusFen = parseFloat(data.managerBonus);
        managerBonusFen = isNaN(managerBonusFen) ? 0 : util.yuan2fen(managerBonusFen);
        earningsFen -= managerBonusFen;

        var bonusFen = parseFloat(data.bonus);
        bonusFen = isNaN(bonusFen) ? 0 : util.yuan2fen(bonusFen);
        earningsFen -= bonusFen;
      }
    }

    //收益扣除优惠金额
    if (this.discountPrice) {
      var discountPriceFen = parseFloat(this.discountPrice);
      discountPriceFen = isNaN(discountPriceFen) ? 0 : util.yuan2fen(discountPriceFen);

      if (this.speType == 'onSelf-inneraddrebate') {
        inner_earningsFen -= discountPriceFen;
        rebate_earningsFen -= discountPriceFen;
      } else {
        earningsFen -= discountPriceFen;
      }
    }

    return { earningsFen: earningsFen, inner_earningsFen: inner_earningsFen, rebate_earningsFen: rebate_earningsFen };
  }



  // 保存规格
  btnSave = () => {
    for (var i = 0; i < this.state.skuArr.length; i++) {
      var data = this.state.skuArr[i];
      var checkData = this.check(data);
      if (checkData.result == false) {
        if (checkData.type == 'universalRebate_bonus' && this.ref_universalRebate_bonus) {
          this.ref_universalRebate_bonus.setFocus();
        } else if (this.refMap[i] && this.refMap[i][checkData.type]) {
          this.refMap[i][checkData.type].setFocus();
        }
        this.setState({ warnShowSkuIndex: i });
        return;
      }
      if (this.speType == 'onSelf-universalRebate' || this.speType == 'onSelf-inneraddrebate') {
        this.state.skuArr[i].universalRebate_bonus = this.state.universalRebate_bonus;
      }

      if (this.isLockInrewardBonus) {
        this.state.skuArr[i].causePartnerBonus = this.state.skuArr[i].managerBonus
        this.state.skuArr[i].sharePartnerBonus = this.state.skuArr[i].bonus
      }
    }

    //操作埋点
    if (this.speType == 'onSelf-inreward') {
      //AnalyticsUtil.eventCount('productMgr_add_save');
    } else if (this.speType == 'onSelf-inneraddrebate') {
      //AnalyticsUtil.eventCount('productMgr_add_save');
    }

    if (this.onPressSave) {
      let data = {
        specList: this.state.specList,                    //规格清单
        selectSpecificationArr: this.state.selectSpecificationArr,      //弹框选择规格类型数组  index
        specificationArr: this.state.specificationArr,            //已选择的两种规格类型数组
        skuArr: this.state.skuArr,                       //接口sku数组
      };
      //深拷贝
      data = JSON.parse(JSON.stringify(data));
      this.onPressSave(data);
    }
    this.exitView();
  }

  // 设置skuArr
  setSpecificationDetail = () => {
    var SpecsCodeMap = {};
    for (var i = 0; i < this.state.skuArr.length; i++) {
      var productSpecs = this.state.skuArr[i].productSpecs;
      if (productSpecs) {
        var key = '';
        for (var j = 0; j < productSpecs.length; j++) {
          key += productSpecs[j].value + '_';
        }

        if (key.length > 0) {
          SpecsCodeMap[key] = {
            price: this.state.skuArr[i].price,
            stock: this.state.skuArr[i].stock,
            priceDis: this.state.skuArr[i].priceDis,
            bonus: this.state.skuArr[i].bonus,
            managerBonus: this.state.skuArr[i].managerBonus,
            internalPrice: this.state.skuArr[i].internalPrice,
            suggestedPrice: this.state.skuArr[i].suggestedPrice,
            damagePrice: this.state.skuArr[i].damagePrice,
            url: this.state.skuArr[i].url,
          };
        }
      }
    }

    var arr = [];
    var textArr1 = this.state.specificationArr[0] ? this.state.specificationArr[0].textArr : [];
    var textArr2 = this.state.specificationArr[1] ? this.state.specificationArr[1].textArr : [];
    for (var i = 0; i < textArr1.length; i++) {
      if (textArr2.length > 0) {
        for (var j = 0; j < textArr2.length; j++) {
          var productSpecs = [];
          productSpecs.push({ specCode: this.state.specificationArr[0].code, value: textArr1[i].text });
          productSpecs.push({ specCode: this.state.specificationArr[1].code, value: textArr2[j].text });
          var key = textArr1[i].text + '_' + textArr2[j].text + '_';
          var price = '';
          var priceDis = '';
          var stock = '';
          var bonus = '';
          var managerBonus = '';
          var internalPrice = '';
          var suggestedPrice = '';
          var damagePrice = '';
          var url = '';
          if (SpecsCodeMap[key]) {
            price = SpecsCodeMap[key].price;
            priceDis = SpecsCodeMap[key].priceDis;
            stock = SpecsCodeMap[key].stock;
            bonus = SpecsCodeMap[key].bonus;
            managerBonus = SpecsCodeMap[key].managerBonus;
            internalPrice = SpecsCodeMap[key].internalPrice;
            suggestedPrice = SpecsCodeMap[key].suggestedPrice;
            damagePrice = SpecsCodeMap[key].damagePrice;
            url = SpecsCodeMap[key].url;
          }
          var data = {
            price: price,
            priceDis: priceDis,
            stock: stock,
            url: url,
            bonus: bonus,
            managerBonus: managerBonus,
            internalPrice: internalPrice,
            suggestedPrice: suggestedPrice,
            damagePrice: damagePrice,
            productSpecs: productSpecs,
          };
          arr.push(data);
        }
      } else {
        var productSpecs = [];
        productSpecs.push({ specCode: this.state.specificationArr[0].code, value: textArr1[i].text });
        var key = textArr1[i].text + '_';
        var price = '';
        var priceDis = '';
        var stock = '';
        var bonus = '';
        var managerBonus = '';
        var internalPrice = '';
        var suggestedPrice = '';
        var damagePrice = '';
        var url = '';
        if (SpecsCodeMap[key]) {
          price = SpecsCodeMap[key].price;
          priceDis = SpecsCodeMap[key].priceDis;
          stock = SpecsCodeMap[key].stock;
          bonus = SpecsCodeMap[key].bonus;
          managerBonus = SpecsCodeMap[key].managerBonus;
          internalPrice = SpecsCodeMap[key].internalPrice;
          suggestedPrice = SpecsCodeMap[key].suggestedPrice;
          damagePrice = SpecsCodeMap[key].damagePrice;
          url = SpecsCodeMap[key].url;
        }
        var data = {
          price: price,
          priceDis: priceDis,
          stock: stock,
          bonus: bonus,
          managerBonus: managerBonus,
          internalPrice: internalPrice,
          suggestedPrice: suggestedPrice,
          damagePrice: damagePrice,
          url: url,
          productSpecs: productSpecs,
        };
        arr.push(data);
      }
    }
    this.setState({ skuArr: arr });
  }

  btnSpecification = () => {
    this.showSelectPop();
    for (var i = 0; i < this.state.selectSpecificationArr.length; i++) {
      var selectIndex = this.state.selectSpecificationArr[i];
      if (!(this.state.specificationArr[i] && selectIndex == this.state.specificationArr[i].index)) {
        var selectSpecification = {
          index: selectIndex,
          code: this.state.specList[selectIndex].code,
          name: this.state.specList[selectIndex].name,
          textArr: [],
        };
        this.state.specificationArr.push(selectSpecification);
      }
    }
    this.setState({ refresh: true });
  }

  btnDelType = (index) => {
    if (index == 0) {
      this.state.selectSpecificationArr.splice(0, 1);
      this.state.specificationArr.splice(0, 1);
    } else if (index == 1) {
      this.state.selectSpecificationArr.splice(1, 1);
      this.state.specificationArr.splice(1, 1);
    }
    this.setSpecificationDetail();
  }

  btnDelText = (data) => {
    if (data.indexMain == 0) {
      var textArr = this.state.specificationArr[0].textArr;
      textArr.splice(data.indexSub, 1);
    } else if (data.indexMain == 1) {
      var textArr = this.state.specificationArr[1].textArr;
      textArr.splice(data.indexSub, 1);
    }
    this.setSpecificationDetail();
  }





  clickKeyboard = () => {
    dismissKeyboard();
  }




  getSpecificationDetailView = () => {
    var arr = [];

    for (var i = 0; i < this.state.skuArr.length; i++) {
      if (!this.state.bShowSpecificationItemView && i > BeginShowSpecificationItemCount - 1) {
        break;
      }

      var item = this.state.skuArr[i];
      arr.push(this.getSpeInputView(i));
    }

    return (
      <View style={{ flexWrap: 'wrap', justifyContent: 'center', flexDirection: 'row', marginTop: Display.w1(10) }}>
        {
          arr
        }
      </View>
    );
  }

  render = () => {
    var speArr = [];
    if (this.state.specificationArr[0]) {
      speArr.push(this.getSpecificationTypeView(this.state.specificationArr[0], 0));
    }
    if (this.state.specificationArr[1]) {
      speArr.push(<View style={{ height: 1, backgroundColor: '#eee' }} key={'i'} />);
      speArr.push(this.getSpecificationTypeView(this.state.specificationArr[1], 1));
    }

    return (
      <View style={[styles.container, { backgroundColor: '#F6F6F6' }]}>
        <TitleBar leftView={this.getBackView()} titleView={'规格和价格'} />
        <ScrollView keyboardShouldPersistTaps={'handled'}>
          {
            speArr.length > 0 ?
              speArr
              :
              <View style={[styles.centerView]}>
                <TouchableOpacity activeOpacity={1} style={{ width: Display.w1(345), height: Display.w1(120), marginTop: Display.w1(10), marginBottom: Display.w1(30), backgroundColor: "#e9f4ff", borderRadius: 4 }}
                  onPress={press.onPress(this.showSelectPop)}
                >
                  <View style={[styles.centerView, { borderWidth: 1, borderColor: '#fff', margin: Display.w1(5), borderStyle: "dashed", flex: 1 }]}>
                    <ActionAdd stroke={global_mainColor.mainColor} width={Display.w1(20)} height={Display.w1(20)} onPress={this.showSelectPop} />
                    <TextView style={{ fontSize: 14, color: global_mainColor.mainColor }}>添加规格</TextView>
                  </View>
                </TouchableOpacity>
              </View>
          }
          <View style={{ height: 1, backgroundColor: "#f4f4f4" }} />
          {
            speArr.length == 1 ?
              <View style={[styles.centerView, { padding: Display.w1(15) }]}>
                <TouchableOpacity activeOpacity={1} style={{ width: Display.w1(345), height: Display.w1(120), marginTop: Display.w1(10), marginBottom: Display.w1(30), backgroundColor: "#e9f4ff", borderRadius: 4 }}
                  onPress={press.onPress(this.showSelectPop)}
                >
                  <View style={[styles.centerView, { borderWidth: 1, borderColor: '#fff', margin: Display.w1(5), borderStyle: "dashed", flex: 1 }]}>
                    <ActionAdd stroke={global_mainColor.mainColor} width={Display.w1(20)} height={Display.w1(20)} onPress={this.showSelectPop} />
                    <TextView style={{ fontSize: 14, color: global_mainColor.mainColor }}>添加规格</TextView>
                  </View>
                </TouchableOpacity>
              </View>
              :
              null
          }

          <View style={{ height: Display.w1(10), backgroundColor: "#f4f4f4" }} />
          <View style={[styles.line, styles.middle, { height: Display.w1(60), paddingLeft: Display.w1(15), paddingRight: Display.w1(15) }]}>
            <View style={[styles.flex]}>
              <TextView style={{ fontSize: 16, color: '#323232' }}>价格和库存</TextView>
              <TextView style={{ fontSize: 12, color: '#a0a0a0', marginTop: Display.w1(5) }}>请先选择商品规格</TextView>
            </View>
            <TouchableOpacity onPress={press.onPress(this.showBatchInput)}>
              <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>批量设置</TextView>
            </TouchableOpacity>
          </View>
          {
            /*全民赚佣*/
            this.speType == 'onSelf-universalRebate' ? this.onSelfUniversalRebateView() : null
          }
          {
            /* 规格组合view */
            this.getSpecificationDetailView()
          }
        </ScrollView>
        <View style={[styles.centerView, { width: '100%', height: Display.w1(70) }]}>
          <TouchableOpacity style={[styles.centerView, { backgroundColor: global_mainColor.mainColor, borderRadius: 6, width: Display.w1(345), height: Display.w1(44) }]} activeOpacity={0.95}
            onPress={press.onPress(this.btnSave)}
          >
            <TextView style={{ color: '#ffffff', fontSize: 16 }}>确认修改</TextView>
          </TouchableOpacity>
        </View>
        {/*规格选择框*/}
        {
          this.state.bShowSelectPop ? this.maskView() : null
        }
        {
          this.state.bShowSelectPop ? this.selectSkuView() : null
        }
        {/*自定义输入框*/}
        {
          this.state.bShowCusNameInput ? this.selectValueBySkuView() : null
        }
        {/*批量设置*/}
        {
          this.state.bShowBatchInput ?
            this.getBatchInputView()
            : null
        }
      </View>
    )
  }
  // 1. sku name 选择 弹框
  maskView = () => {
    return (
      <View style={{
        position: 'absolute',
        width: '100%',
        height: height,
        backgroundColor: 'rgba(10, 10, 10, 0.8)',
        top: 0,
        left: 0
      }}>
      </View>
    )
  }
  // 2. sku name item
  selectSkuView = () => {
    return (
      <PopupWindow visible={this.state.bShowSelectPop}>
        <TouchableOpacity style={{ flex: 1, width: '100%' }} onPress={press.onPress(this.showSelectPop)} />
        <View style={[{
          width: constant.WINDOW.width,
          backgroundColor: '#fff',
          borderTopLeftRadius: 15,
          borderTopRightRadius: 15,
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          paddingTop: Display.w1(10)
        }]}>
          <View style={[{
            height: Display.w1(50),
            justifyContent: 'space-between',
            flexDirection: 'row',
            paddingRight: Display.w1(10),
            paddingLeft: Display.w1(10)
          }]}>
            <View></View>
            <View style={[styles.centerView, { height: Display.w1(40) }]}>
              <TextView style={{ fontSize: 16, color: '#000000' }}>选择商品规格</TextView>
              <TextView
                style={{ fontSize: 14, color: '#808080', marginTop: Display.w1(5) }}>可选两种规格</TextView>
            </View>
            <TouchableOpacity onPress={press.onPress(this.showSelectPop)}>
              <ActionX stroke={'#808080'} width={Display.w1(15)} height={Display.w1(15)}
                onPress={this.showSelectPop} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={{ marginTop: Display.w1(20), marginLeft: Display.w1(15), height: Display.w1(290) }}>
            <View>
              <TextView style={{ fontSize: 16, color: '#37424D', height: Display.w1(24) }}>常用规格</TextView>
              <View style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'space-around',
                alignItems: 'center'
              }}>
                {
                  this.state.defaultSku.map((item, index) => {
                    return this.popSkuNameItemView(item, index)
                  })
                }
              </View>
            </View>
            <TextView style={{
              fontSize: 16,
              color: '#37424D',
              height: Display.w1(24),
              marginTop: Display.w1(10)
            }}>更多规格</TextView>
            <View style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'space-around',
              alignItems: 'center'
            }}>
              {
                this.state.otherSku.map((item, index) => {
                  return this.popSkuNameItemView(item, index + 8)
                })
              }
            </View>
          </ScrollView>

          <TouchableOpacity style={[styles.centerView,
          {
            backgroundColor: global_mainColor.mainColor,
            borderRadius: Display.w1(22),
            width: Display.w1(345),
            height: Display.w1(44),
            marginLeft: Display.w1(15),
            marginTop: Display.w1(10),
            marginBottom: Display.w1(20)
          }]} activeOpacity={0.95}
            onPress={press.onPress(this.btnSpecification)}>
            <TextView style={{ color: '#ffffff', fontSize: 16 }}>确定</TextView>
          </TouchableOpacity>
        </View>
      </PopupWindow>

    )
  }
  popSkuNameItemView = (item, index) => {
    if (item) {
      var bSelect = false;
      for (var i = 0; i < this.state.selectSpecificationArr.length; i++) {
        if (this.state.selectSpecificationArr[i] == index) {
          bSelect = true;
          break;
        }
      }
      return (
        <TouchableOpacity
          key={index}
          style={[styles.centerView,
          {
            width: Display.w1(75),
            height: Display.w1(30),
            marginRight: Display.w1(15),
            marginBottom: Display.w1(15),
            borderRadius: Display.w1(15),
            backgroundColor: item.name ? bSelect ? global_mainColor.mainColor : "#f4f4f4" : 'white'
          }]}
          onPress={press.onPress(this.selectSpecificationItem, index)}
        >
          <TextView style={{ fontSize: 12, color: bSelect ? '#fff' : '#323232' }}>{item.name}</TextView>
        </TouchableOpacity>
      );
    }
  }
  // 3. sku value 弹框输入
  selectValueBySkuView = () => {
    return (
      <TouchableOpacity style={[styles.absolute, styles.centerView, {
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(10, 10, 10, 0.8)'
      }]} activeOpacity={1}
      >
        <View style={[styles.centerView, {
          width: Display.w1(300),
          height: Display.w1(200),
          borderRadius: Display.w1(10),
          backgroundColor: '#fff'
        }]}>
          <View style={[styles.centerView, { width: '100%' }]}>
            <TextView style={{ fontSize: 16, color: '#323232' }}>自定义</TextView>
            <TouchableOpacity style={[styles.absolute, { right: Display.w1(20) }]}
              onPress={press.onPress(this.showCusNameInput)}>
              <ActionX stroke={'#808080'} width={Display.w1(10)} height={Display.w1(10)}
                onPress={this.showCusNameInput} />
            </TouchableOpacity>
          </View>
          <View style={{
            borderWidth: 1,
            borderRadius: 6,
            borderColor: '#a0a0a0',
            marginTop: Display.w1(20),
            paddingLeft: Display.w1(5)
          }}>
            <TextInput underlineBottom={5} placeholder={"请输入"} placeholderTextColor={"#a0a0a0"} maxLength={25}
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
          <TextView style={{ marginTop: Display.w1(10), fontSize: 11, color: '#a0a0a0' }}>当前已经输入{this.state.inputCusName.length}/25</TextView>
          <View style={[styles.line, styles.centerView, { marginTop: Display.w1(20) }]}>
            <TouchableOpacity style={[styles.centerView, {
              backgroundColor: global_mainColor.mainColor,
              width: '60%',
              height: Display.w1(40),
              borderRadius: Display.w1(20)
            }]} onPress={this.btnCusType}>
              <TextView style={{ color: '#fff', fontSize: 16 }}>确定</TextView>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    )
  }
  // 4. 展示 并可以点击选择 sku value的值
  getSpecificationTypeView = (data, index) => {
    if (!data) {
      return null;
    }

    var ViewObj = [];
    var arr = [];
    arr = arr.concat(data.textArr);
    arr.push({});
    for (var i = 0; i < arr.length;) {
      var textView = [];
      for (var j = 0; j < 3; j++) {
        if (!arr[i]) {
          i++;
          break;
        }
        var marginLeft = (i % 3 == 0) ? 0 : Display.w1(10);
        let indexSub = i;
        if (arr[i].text) {
          textView.push(
            <View key={j}
              style={[styles.centerView, { paddingRight: 8, paddingTop: 8, marginLeft: marginLeft }]}>
              <TouchableOpacity style={[styles.centerView, {
                width: Display.w1(100),
                height: Display.w1(30),
                backgroundColor: '#E0EFFF',
                color: global_mainColor.mainColor,
                borderRadius: Display.w1(15)
              }]}
                onPress={press.onPress(this.showCusNameInput, {
                  indexMain: index,
                  indexSub: indexSub
                })}
              >
                <TextView
                  style={{ fontSize: 12, width: Display.w1(90), color: global_mainColor.mainColor, textAlign: 'center' }}
                  ellipsizeMode={"tail"} numberOfLines={1}>{arr[i].text}</TextView>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.absolute, styles.centerView, {
                backgroundColor: '#a0a0a0',
                width: 16,
                height: 16,
                borderRadius: 8,
                top: 0,
                right: 0
              }]}
                onPress={press.onPress(this.btnDelText, {
                  indexMain: index,
                  indexSub: indexSub
                })}
              >
                <ActionX padding={0} width={8} height={8} stroke={'#ffffff'}
                  onPress={press.onPress(this.btnDelText, {
                    indexMain: index,
                    indexSub: indexSub
                  })} />
              </TouchableOpacity>
            </View>
          );
        } else {
          textView.push(
            <View key={j}
              style={[styles.centerView, { paddingRight: 8, paddingTop: 8, marginLeft: marginLeft }]}>
              <TouchableOpacity style={[styles.centerView, {
                width: Display.w1(90),
                height: Display.w1(30),
                borderRadius: Display.w1(15),
                backgroundColor: "#f4f4f4"
              }]}
                onPress={press.onPress(this.showCusNameInput, {
                  indexMain: index,
                  indexSub: null
                })}
              >
                <TextView style={{ fontSize: 12, color: '#808080' }}>+添加自定义</TextView>
              </TouchableOpacity>
            </View>
          );
        }
        i++;
      }
      var lineView = <View key={i}
        style={[styles.line, { marginBottom: Display.w1(20), marginLeft: Display.w1(15) }]}>
        {
          textView
        }
      </View>
      ViewObj.push(lineView);
    }

    return (
      <View key={index} style={{ backgroundColor: 'white' }}>
        <View style={[styles.middle, styles.line, {
          height: Display.w1(45),
          paddingLeft: Display.w1(15),
          paddingRight: Display.w1(15)
        }]}>
          <TextView style={{ color: '#323232', fontSize: 16 }}>{data.name}</TextView>
          <View style={styles.flex} />
          <TouchableOpacity onPress={press.onPress(this.btnDelType, index)}>
            {/*<TextView style={{ color: '#a0a0a0', fontSize: 12 }}>删除</TextView>*/}
            <Image style={{ width: Display.w1(12), height: Display.w1(12) }}
              source={require("../../img/ground/productManage/icon_delete.png")}></Image>
          </TouchableOpacity>
        </View>
        {
          ViewObj
        }
      </View>
    );
  }
  // 5. 弹框批量设置
  getBatchInputView = () => {
    var bonusInputView = null;
    var agentProductInputView = null;

    var damangePriceInputView = <View>
      <View style={{ height: 1, marginLeft: Display.w1(15), marginRight: Display.w1(15), backgroundColor: '#eee' }} />
      <View style={[styles.line, styles.middle, { height: Display.w1(45) }]}>
        <TextView style={{ fontSize: 14, color: '#323232', marginLeft: Display.w1(15) }}>{'违约金'}</TextView>
        <View style={{ height: Display.w1(15), marginLeft: Display.w1(15), width: 1, marginRight: Display.w1(15), backgroundColor: '#eee' }} />
        <TextView style={{ fontSize: 14, color: '#323232' }}>¥</TextView>
        <TextInput onChangeText={(content) => { this.setState({ batchDamangePrice: content }); }}
          keyboardType="numeric"
          placeholder={'请输入违约金'} underlineColor='#32323200'
          placeholderTextColor={"#a0a0a0"}
          value={this.state.batchDamangePrice}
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

    var pricePlaceholder = "输入零售价";
    var priceTypeText = "零售价";

    if (this.speType == 'onSelf-inreward' && (api.d.user && api.d.user.merchantType !== '365')) {
      if (this.speType == 'onSelf-inreward') {
        pricePlaceholder = "输入零售价";
        priceTypeText = "零售价";
      }
      bonusInputView = <View>
        <Dividing />
        <BatchSpeInputArr
          name={'共享合伙人'}
          value={this.state.batchBonus}
          pressOnChangeText={(content) => {
            this.setState({ batchBonus: content })
          }}
        />
        <Dividing />
        <BatchSpeInputArr
          name={'事业合伙人'}
          value={this.state.batchManagerBonus}
          pressOnChangeText={(content) => {
            this.setState({ batchManagerBonus: content })
          }}
        />
      </View>
    } else if (this.speType == 'productSource_self_sell' || this.speType == 'productSource_agent') {
      pricePlaceholder = "输入出厂价"
      priceTypeText = "出厂价"
      agentProductInputView = <View>
        <View style={{ height: 1, marginLeft: Display.w1(15), marginRight: Display.w1(15), backgroundColor: '#eee' }} />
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
    }

    return (
      <TouchableOpacity onPress={press.onPress(this.clickKeyboard)} style={[styles.absolute, styles.centerView,
      { width: '100%', height: '100%', backgroundColor: 'rgba(10, 10, 10, 0.8)' }]} activeOpacity={1}>
        <View
          style={[
            {
              width: Display.w1(280),
              borderRadius: 3,
              backgroundColor: '#fff',
              marginBottom: Display.w1(40),
              height: Display.w1(400)
            }]}>
          <View style={[styles.line, styles.centerView, { height: Display.w1(50) }]}>
            <TextView style={{ fontSize: 16, color: '#323232' }}>批量设置</TextView>
            <TouchableOpacity style={[styles.absolute, styles.centerView, { right: 0, width: Display.w1(40), height: '100%' }]} onPress={press.onPress(this.showBatchInput)}>
              <ActionX stroke={'#808080'} width={Display.w1(10)} height={Display.w1(10)} onPress={this.showBatchInput} />
            </TouchableOpacity>
          </View>
          <ScrollView>
            <View style={{ height: 1, backgroundColor: '#eee' }} />
            <View style={[styles.line, styles.middle, { height: Display.w1(45), marginTop: Display.w1(10) }]}>
              <TextView style={{ fontSize: 14, color: '#323232', marginLeft: Display.w1(15) }}>{priceTypeText}</TextView>
              <View style={{ height: Display.w1(15), marginLeft: Display.w1(15), width: 1, marginRight: Display.w1(15), backgroundColor: '#eee' }} />
              <TextView style={{ fontSize: 14, color: '#323232' }}>¥</TextView>
              <TextInput onChangeText={(content) => { this.setState({ batchPrice: content }); }}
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
            {/* 参考价 */}
            <View style={[styles.line, styles.middle, { height: Display.w1(45) }]}>
              <TextView style={{ fontSize: 14, color: '#323232', marginLeft: Display.w1(15) }}>参考价</TextView>
              <View style={{ height: Display.w1(15), marginLeft: Display.w1(15), width: 1, marginRight: Display.w1(15), backgroundColor: '#eee' }} />
              <TextInput onChangeText={(content) => { this.setState({ referencePrice: content }); }}
                keyboardType="numeric"
                placeholder="（选填）" underlineColor='#32323200'
                placeholderTextColor={"#a0a0a0"}
                value={this.state.referencePrice}
                style={[{
                  flex: 1,
                  width: Display.w1(150),
                  height: Display.w1(40),
                  fontSize: 14,
                  color: '#323232'
                }]}
              />
            </View>

            <View style={{ height: 1, marginLeft: Display.w1(15), marginRight: Display.w1(15), backgroundColor: '#eee' }} />
            <View style={[styles.line, styles.middle, { height: Display.w1(45) }]}>
              <TextView style={{ fontSize: 14, color: '#323232', marginLeft: Display.w1(15) }}>库存</TextView>
              <View style={{ height: Display.w1(15), marginLeft: Display.w1(15), width: 1, marginRight: Display.w1(15), backgroundColor: '#eee' }} />
              <TextInput onChangeText={(content) => { this.setState({ batchStock: content }); }}
                keyboardType="numeric"
                placeholder="请填写库存数" underlineColor='#32323200'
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
              this.speType == 'onSelf-inreward' ? bonusInputView : null
            }
            {
              this.speType == 'productSource_agent' ? agentProductInputView : null
            }
            {
              this.productTypeCode == 'deposit' && this.returnAble == 1 ? damangePriceInputView : null
            }
            <View style={{ height: 1, marginLeft: Display.w1(15), marginRight: Display.w1(15), backgroundColor: '#eee' }} />
            {
              this.isLockInrewardBonus ?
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
              <TouchableOpacity style={[styles.centerView, {
                backgroundColor: global_mainColor.mainColor,
                width: Display.w1(250),
                height: Display.w1(40),
                borderRadius: Display.w1(20),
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
  // 6. sku遍历出来的商品的列表
  getSpeInputView = (index) => {
    var data = null;
    if (this.state.skuArr[index]) {
      data = this.state.skuArr[index];
    }

    if (!data) {
      return null;
    }

    var name = '';
    if (data.productSpecs) {
      for (var i = 0; i < data.productSpecs.length; i++) {
        name += data.productSpecs[i].value;
        if (i != data.productSpecs.length - 1) {
          name += '-';
        }
      }
    }

    var bWarn = false;
    if (this.state.warnShowSkuIndex == index) {
      bWarn = true;
    }

    var speInputView = this.getOnSelfSpeInputView(index);

    return (
      <View key={index} style={{ backgroundColor: 'white', width: '95%', borderRadius: Display.w1(15) }}>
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
          <TextView style={{ fontSize: 14, color: '#323232', width: Display.w1(330) }}>{name}</TextView>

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
        <View style={{ height: 1, marginLeft: Display.w1(15), backgroundColor: "#eeeeee" }} />
        {/*优惠金额view*/}
        {
          this.discountPrice ?
            <View style={[styles.center, { height: Display.w1(30), paddingLeft: Display.w1(15) }]}>
              <TextView style={{ fontSize: 12, color: global_mainColor.mainColor }}>分享优惠¥{this.discountPrice}</TextView>
            </View>
            : null
        }
        {
          speInputView
        }
      </View>
    );
  }
  // 6.1 零售价和名片商城的吧
  getOnSelfSpeInputView = (index) => {
    var data = null;
    if (this.state.skuArr[index]) {
      data = this.state.skuArr[index];
    }

    let bWarn = false;
    if (this.state.warnShowSkuIndex == index) {
      bWarn = true;
    }
    let pricePlaceholder = "输入出厂价"
    let priceTypeText = "出厂价"
    // 事业合伙人-共享合伙人
    var bonusSpeInputArr = [];

    if ((this.speType == 'onSelf-inreward' || this.isLockInrewardBonus) && (api.d.user && api.d.user.merchantType !== '365')) {
      bonusSpeInputArr.push(
        <View key={0}>
          <CopartnerSpeInputArr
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
    // 自卖活动-四种玩法
    if (this.speType == 'onSelf-original' || this.speType == 'onSelf-universalRebate' || this.speType == 'onSelf-inreward') {
      // 计算收益
      var earningsData = this.getEarnings(data);
      var earningsFen = earningsData.earningsFen // 三种活动玩法的收益
      var inner_earningsFen = earningsData.inner_earningsFen // 多玩法-名片商城收益
      var rebate_earningsFen = earningsData.rebate_earningsFen // 多玩法-全民赚佣收益

      pricePlaceholder = "输入零售价"
      priceTypeText = "零售价"

      return (
        <View style={[styles.line, { flexWrap: 'wrap', marginTop: Display.w1(15), paddingBottom: Display.w1(15) }]}>
          <View style={{ marginLeft: Display.w1(15), height: Display.w1(58) }}>
            <SpecInputFrame data={data.price} placeholder={pricePlaceholder} typeText={priceTypeText} onChangeTextOnPress={(content) => { data.price = content; this.setState({ refresh: true, warnShowSkuIndex: -1 }); }}
              ref={(ref) => {
                if (this.refMap[index]) {
                  this.refMap[index]['price'] = ref;
                } else {
                  this.refMap[index] = { 'price': ref };
                }
              }}
            />
            {
              this.speType == 'onSelf-universalRebate' ?
                <View style={[styles.middle, { width: '100%' }]}>
                  <TextView style={{
                    color: '#5ABDFF',
                    backgroundColor: '#F6F6F6',
                    borderRadius: Display.w1(10),
                    fontSize: 10,
                    paddingHorizontal: Display.w1(5),
                    marginTop: Display.w1(3),
                    // overflow: 'hidden',
                  }}>{'全民赚佣收益：¥' + util.fen2yuan(earningsFen, true)}</TextView>
                </View> : null
            }
          </View>
          <View style={{ marginLeft: Display.w1(15), height: Display.w1(55), borderRadius: Display.w1(15) }}>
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
            <TextView style={{
              color: '#A0A0A0',
              fontSize: 10,
              marginTop: Display.w1(4),
              textAlign: 'center'
            }}>其他平台售卖价</TextView>
          </View>
          <View style={{ marginLeft: Display.w1(15), height: Display.w1(55) }}>
            <SpecInputFrame data={data.stock} placeholder={'请输入库存'} typeText={'库存'} onChangeTextOnPress={(content) => { data.stock = content; this.setState({ refresh: true, warnShowSkuIndex: -1 }); }}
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
            this.productTypeCode == 'deposit' && this.returnAble == 1 ?
              <View style={{ marginLeft: Display.w1(15), height: Display.w1(55) }}>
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
              :
              null
          }
          <View
            style={{
              width: '90%',
              marginLeft: '2.5%',
              marginTop: Display.w1(15),
              flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around'
            }}>
            {
              bonusSpeInputArr.length ?
                bonusSpeInputArr
                : null
            }
          </View>
        </View>
      )
    }

    //货源（仓储）
    if (this.speType == 'productSource_self_sell' || this.speType == 'productSource_agent') {
      return (
        <View style={[styles.line, { flexWrap: 'wrap', marginTop: Display.w1(15), paddingBottom: Display.w1(15) }]}>
          <View style={[styles.line, styles.middle, { height: Display.w1(55) }]}>
            <View style={{ marginLeft: Display.w1(15) }}>
              <SpecInputFrame data={data.price} placeholder={pricePlaceholder} typeText={priceTypeText} onChangeTextOnPress={(content) => { data.price = content; this.setState({ refresh: true, warnShowSkuIndex: -1 }); }}
                ref={(ref) => {
                  if (this.refMap[index]) {
                    this.refMap[index]['price'] = ref;
                  } else {
                    this.refMap[index] = { 'price': ref };
                  }
                }}
              />
            </View>
          </View>
          <View style={[styles.line, styles.middle, { height: Display.w1(55) }]}>
            <View style={{ marginLeft: Display.w1(15) }}>
              <SpecInputFrame data={data.stock} placeholder={'请输入库存'} typeText={'库存'} onChangeTextOnPress={(content) => { data.stock = content; this.setState({ refresh: true, warnShowSkuIndex: -1 }); }}
                ref={(ref) => {
                  if (this.refMap[index]) {
                    this.refMap[index]['stock'] = ref;
                  } else {
                    this.refMap[index] = { 'stock': ref };
                  }
                }}
              />
            </View>
          </View>
          {
            this.speType == 'productSource_agent' ?
              <View style={[styles.line, styles.middle, { height: Display.w1(55) }]}>
                <View style={{ marginLeft: Display.w1(15) }}>
                  <SpecInputFrame data={data.suggestedPrice} placeholder={'建议零售价'} typeText={'建议零售价'} onChangeTextOnPress={(content) => { data.suggestedPrice = content; this.setState({ refresh: true, warnShowSkuIndex: -1 }); }}
                    ref={(ref) => {
                      if (this.refMap[index]) {
                        this.refMap[index]['suggestedPrice'] = ref;
                      } else {
                        this.refMap[index] = { 'suggestedPrice': ref };
                      }
                    }}
                  />
                </View>
              </View>
              :
              null
          }
          {
            this.productTypeCode == 'deposit' && this.returnAble == 1 ?
              <View style={{ marginLeft: Display.w1(15), height: Display.w1(55) }}>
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
              :
              null
          }
          <View
            style={{
              width: '90%',
              marginLeft: '2.5%',
              marginTop: Display.w1(15),
              flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around'
            }}>
            {
              bonusSpeInputArr.length ?
                bonusSpeInputArr
                : null
            }
          </View>
        </View>
      );
    }

    return null;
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
            <TextView style={{ fontSize: 10, color: global_mainColor.mainColor }}>他人购买后分享人获得的佣金值</TextView>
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
  // apis
  info = () => {
    this.setState({ status: 'loading' });
    api.specList(this.specListSuccess, this.specListError);
  }
  specListSuccess = (status, resultCode, message, data) => {
    if (data) {
      if (data) {
        let tempSplitArray = util.arrayFront(data, 8)
        let tempArray = 4 - (tempSplitArray[1].length % 4)
        for (let i = 0; i < tempArray; i++) {
          tempSplitArray[1].push({})
        }
        this.setState({
          status: 'content',
          specList: data,
          defaultSku: tempSplitArray[0],
          otherSku: tempSplitArray[1]
        })
      }
    }
  }
  specListError = (status, resultCode, message, data) => {
    this.setState({ status: 'content' });
    Toast.show('获取规格清单失败', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
  }
  // data active
  btnBatchSet = () => {
    //操作埋点
    if (this.speType == 'onSelf-original') {
      //AnalyticsUtil.eventCount('example_setAllskuSave_or');
    } else if (this.speType == 'onSelf-universalRebate') {
      //AnalyticsUtil.eventCount('example_setAllskuSave_re');
    } else if (this.speType == 'onSelf-inreward') {
      //AnalyticsUtil.eventCount('example_setAllskuSave_in');
    } else if (this.speType == 'onSelf-inneraddrebate') {
      //AnalyticsUtil.eventCount('example_setAllskuSave_com');
    }

    //批量设置sku
    for (var i = 0; i < this.state.skuArr.length; i++) {
      var item = this.state.skuArr[i];
      if (this.state.batchImg && this.state.batchImg.length > 0) {
        item.url = this.state.batchImg
      }
      if (this.state.batchPrice && this.state.batchPrice.length > 0) {
        item.price = this.state.batchPrice
      }
      if (this.state.batchStock && this.state.batchStock.length > 0) {
        item.stock = this.state.batchStock
      }
      if (this.state.referencePrice && this.state.referencePrice.length > 0) {
        item.referencePrice = this.state.referencePrice
      }
      if (this.state.batchBonus && this.state.batchBonus.length > 0 && (this.speType == 'onSelf-inreward' || this.speType == 'onSelf-inneraddrebate')) {
        item.bonus = this.state.batchBonus;
      }
      if (this.state.batchManagerBonus && this.state.batchManagerBonus.length > 0 && (this.speType == 'onSelf-inreward' || this.speType == 'onSelf-inneraddrebate')) {
        item.managerBonus = this.state.batchManagerBonus;
      }
      if (this.state.batchInternalPrice && this.state.batchInternalPrice.length > 0 && this.speType == 'onSelf-inneraddrebate') {
        item.internalPrice = this.state.batchInternalPrice;
      }
      if (this.state.batchSuggestedPrice && this.state.batchSuggestedPrice.length > 0 && this.speType == 'productSource_agent') {
        item.suggestedPrice = this.state.batchSuggestedPrice;
      }
      if (this.state.batchDamangePrice && this.state.batchDamangePrice.length > 0 && this.productTypeCode == 'deposit' && this.returnAble == 1) {
        item.damagePrice = this.state.batchDamangePrice;
      }
      if (this.isLockInrewardBonus) {
        item.managerBonus = this.state.inrewardBatchManagerBonus
        item.bonus = this.state.inrewardBatchBonus
      }
    }

    this.showBatchInput();
  }
}
export default ProductNewSpecificationVirtual;

class PopupWindow extends Component<{}> {

  constructor(props) {
    super(props);
  }

  static defaultProps = {
    children: null,
    visible: false,
    onClose: null,
    backgroundColor: '#00000066',
  };

  props: {
    children: any,
    visible: PropTypes.bool,
    onClose: PropTypes.func,
    backgroundColor: any,
  };

  onClose = () => {
    if (this.props.onClose) {
      this.props.onClose();
    }
  }

  render() {
    return (
      <Modal transparent={true}
        hardwareAccelerated={true}
        visible={this.props.visible}
        supportedOrientations={['portrait', 'landscape']}
        animationType={'slide'}
        onDismiss={this.onClose}
        onRequestClose={this.onClose}>
        <View style={{
          flex: 1,
          // backgroundColor: this.props.backgroundColor,
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          {this.props.children}
        </View>
      </Modal>
    );
  }
}
