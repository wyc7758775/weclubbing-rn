'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import PropTypes from 'prop-types';
import React, {Component} from 'react';
import {View, TouchableOpacity, ListView, Dimensions, DeviceEventEmitter,Platform, PixelRatio, Image} from 'react-native';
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
import DatePicker from "../../component/DatePicker"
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
//import AnalyticsUtil from "../../AnalyticsUtil";
import pageStyles from "../../pages/goodsManage/styles/activityAndProductNewStyles";
import IndustryConstant from "../../industry/IndustryConstant";
import {NoOrOff} from '../../pages/goodsManage/components/NoOrOff'
import LockPriceModel from "./renders/LockPriceModel"

import { SwitchLockSubCommission } from './SwitchLockSubCommission'
import TextTip from '../../pages/goodsManage/components/textTip';

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//发布货源（新增仓储-自卖）(新增货源-代理)虚拟类
class ProductSourceNewVirtual extends NavView {

    constructor(props) {
        super(props);

        //企业类型code
        var merchantData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantData)
        {
            merchantData = this.props.navigation.state.params.merchantData;
        }
        this.permissionCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.permissionCode)
        {
            this.permissionCode = this.props.navigation.state.params.permissionCode;
        }
        //agent:代理  , self_sell:'自卖
        this.sourceTypes = 'self_sell';
        if (this.props.navigation.state.params && this.props.navigation.state.params.sourceTypes)
        {
            this.sourceTypes = this.props.navigation.state.params.sourceTypes;
        }
        this.isMainStore =api.d.user &&  api.d.user.merchantType === 'mainStore'
        var nowTime = new Date().getTime();
        var endTime = new Date(nowTime + 60*24*60*60*1000);
        this.state = {
            switchSecretlySource: 0, // 0 非私密 1 私密
            name:'',
            description:'',
            endTime:endTime,
            merchantData:merchantData,
            tagName:merchantData ? merchantData.tagName : '',
            tagCode:merchantData ? merchantData.tagCode : '',
            pictureList:[],
            videoList:[],
            detailPictureList:[],
            customerSkus: [],          //sku
            showAllSpec:true,
            price:'',
            suggestedPrice:'',
            stock:'',
            videoPath:'',
            damagePrice:'',          //违约金（定金玩法）
            switchAutoAgent:0,
            pathway:'virtual',//线上线下途径
            switchSalesReturn:1,    //退货
            showPathwayLine:false,
            location:merchantData ? {id:merchantData.merchantCityId, name:'请选择地点！', addr:merchantData.addr, lng:merchantData.lng, lat:merchantData.lat} : {id:-2, name:'请选择地点！', addr:'',lng:0,lat:0},
            categoryList:[{code:0, name:'未分类'}], // 活动分类列表
            isLockInrewardBonus: 0,
            isLockSku: 0,
            isShowLockTip: false
        };

        //当前页面保留的sku数据
        this.specificationData = null;
        this.sourceTypeString = '';
        if (this.sourceTypes == 'self_sell') {
            this.sourceTypeString = '仓储';
        }else if (this.sourceTypes == 'agent') {
            this.sourceTypeString = '货源';
        }

        this.causePartnerBonus = 0
        this.sharePartnerBonus = 0
    }

    componentDidMount() {
        if (api.d.user && !this.state.merchantData) {
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
        this.listenerLocationSelect = DeviceEventEmitter.addListener('locationSelect',this.locationSelectEvent);
    }

    componentWillUnmount() {
        this.listenerLocationSelect.remove();
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data) {
            var location = {id:data.merchantCityId, name:'请选择地点！', addr:data.addr, lng:data.lng, lat:data.lat};
            this.setState({merchantData:data, tagName:data.tagName, tagCode:data.tagCode, location:location});
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    locationSelectEvent = (e) => {
        this.setState({location : e});
    };

    btnSelectTag = () => {
        //复用新增活动的分类选择页面
        this.openView('MerchantActivityNewTagSelect',
            {select:this.selectTag, tagCode:this.state.tagCode, isShowTagCode: true})
    }

    selectTag = (data) => {
        if (data) {
            this.setState({tagCode:data.code, tagName:data.name});
        }
    }

    onSelectDate = (data) => {
        var endTime = util.format(data, "YYYY-MM-DD HH:mm") + ":00"
        this.setState({endTime:data, warnShowIndex:''});
    }

    //编辑规格
    selectSkus = () => {
        //操作埋点
        //AnalyticsUtil.eventCount('productMgr_add_sku');

        var speType = 'productSource_self_sell'
        if (this.sourceTypes == 'agent') {
            speType = 'productSource_agent'
        }
        this.openView('ProductNewSpecificationVirtual', 
        {
            onPressSave:this.saveSpecification,
            skuArrData:this.specificationData,
            speType:speType,
            productTypeCode:this.state.pathway,
            returnAble:this.state.switchSalesReturn,
            isLockInrewardBonus: this.state.isLockInrewardBonus
        })
    }

    showPathLineOff = (line) =>{
        if(line<0){
            this.setState({showPathwayLine:false});
        }else{
            var pathwayStr = '';
            if (line == 0) {
                pathwayStr = 'virtual'
            }else if (line == 1) {
                pathwayStr = 'deposit';
                var nowTime = new Date().getTime();
                var endTime = new Date(nowTime + 60*24*60*60*1000);
                this.setState({endTime: endTime});
            }
            this.setState({showPathwayLine:false, pathway: pathwayStr});
        }
    }

    showPathwayLine = () =>{
        this.setState({showPathwayLine:!this.state.showPathwayLine});
    }

    changeProductType = (list) => {
        this.setState({categoryList:list});
    }

    btnSelectCategory = () => {
        if (api.d.user) {
            var params = {};
            params.storeCode = api.d.user.merchantCode;
            params.countProduct = 0;
            params.excludeEmpty = 0;
            params.statuses = JSON.stringify([1, 2, 4]);
            this.openView('MerchantCardCategorySelectPage', {merchantCode:api.d.user.merchantCode, onPressAllFunc:this.changeProductType, categorySelectsList:this.state.categoryList, productTypeParams:params, bSelects:true})
        }
    }

    getInrewardBouns = (content) => {
        this.causePartnerBonus = content
    }
    getManagerBouns = (content) => {
        this.sharePartnerBonus = content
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
    number = (v)=>{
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

    checkStock = (str, tipsStr = '库存') =>{
        var cs = str.trim();
        var cv = this.number(str);
        cv = cv.replace(".","");
        if(cs != cv || cs.length == 0){
            Toast.show("请填写正确的" + tipsStr + "！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return null;
        }
        var yuan = parseFloat(cv);
        if(yuan < 0){
            Toast.show(tipsStr + "不能负数！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return null;
        }
        // else if(yuan == 0){
        //     Toast.show(tipsStr + "不能为0！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        //     return null;
        // }
        if(yuan > 100000000){
            Toast.show(tipsStr + "不能大于1亿！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return null;
        }
        return yuan;
    };

    btnNewProduct = (relateType) => {
        let draft = relateType === '发布新建' ? 0 : 1

        if (!this.state.merchantData) {
            Toast.show('未获取到企业信息', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.tagCode.length == 0) {
            Toast.show('未获取到' + this.sourceTypeString + '分类，请选择', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.name.length == 0) {
            Toast.show('请填写' + this.sourceTypeString + '标题', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.name.length > 0 && util.isEmojiCharacter(this.state.name)) {
            Toast.show(this.sourceTypeString + '标题不能包含表情符', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.description.length > 0 && util.isEmojiCharacter(this.state.description)) {
            Toast.show('内容详情不能包含表情符', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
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
            Toast.show('请上传' + this.sourceTypeString + '轮播图', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.videoList.length > 0 && !util.isVideo(this.state.videoList[0])) {
            Toast.show('视频不能为图片', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.videoList.length > 0) {
            pictureList.push(this.state.videoList[0]);
        }

        if (this.state.detailPictureList.length == 0) {
            Toast.show('请上传' + this.sourceTypeString + '详情图', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (!this.state.endTime) {
            this.setState({warnShowIndex:'endTime'});
            Toast.show('请设置截止时间', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.endTime) {
            var endTime = new Date(this.state.endTime).getTime();
            var curTime = new Date().getTime();
            if (curTime >= endTime) {
                this.setState({warnShowIndex:'endTime'});
                Toast.show('截止时间必须大于当前时间', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }

        if (this.state.customerSkus.length == 0) {
            //检查金额，库存是否填写
            if (this.state.price.length == 0) {
                Toast.show('请填写出厂价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            if (!util.checkYuan(this.state.price)) {
                return;
            }

            if (this.state.stock.length == 0) {
                Toast.show('请填写库存数量', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
            if (this.checkStock(this.state.stock) === null) {
                return;
            }
            var maxPrice = util.getMaxPriceFen();
            if (this.sourceTypes == 'agent') {
                if (this.state.suggestedPrice.length == 0) {
                    Toast.show('请填写建议零售价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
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

                var priceFen =  util.yuan2fen(this.state.price);
                priceFen = parseInt(priceFen);
                var suggestedPriceFen =  util.yuan2fen(this.state.suggestedPrice);
                suggestedPriceFen = parseInt(suggestedPriceFen);
                if (priceFen >= suggestedPriceFen) {
                    Toast.show('建议零售价必须大于出厂价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
            }

            //判断金额是否正确
            var priceFen =  util.yuan2fen(this.state.price);
            priceFen = parseInt(priceFen);
            if (priceFen > maxPrice) {
                Toast.show('出厂价不能超过'+util.fen2yuan(maxPrice, true), {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }

            //检查违约金
            if (this.state.pathway == 'deposit' && this.state.switchSalesReturn == 1) {
                if (this.state.damagePrice.length == 0) {
                    Toast.show('请填写违约金', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return ;
                }
                if (util.checkYuan(this.state.damagePrice, false) === null) {
                    return;
                }
                var damangePriceFen = util.yuan2fen(this.state.damagePrice);
                damangePriceFen = parseInt(damangePriceFen);
                var priceFen =  util.yuan2fen(this.state.price);
                priceFen = parseInt(priceFen);
                if (damangePriceFen > priceFen) {
                    Toast.show('违约金不能超过出厂价', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
            }
        }
        var fileUrls = {illustration:pictureList, longPicture:this.state.detailPictureList};

        var price = parseFloat(this.state.price);
        price = isNaN(price) ? 0 : util.yuan2fen(price);

        var stock = parseInt(this.state.stock);
        stock = isNaN(stock) ? 99999 : stock;

        const { customerSkus } = this.state
        var skuArr = [];
        for (var i = 0; i < customerSkus.length; i++) {
            var item = {
                price:util.yuan2fen(customerSkus[i].price),
                stock: customerSkus[i].stock,
                productSpecs: customerSkus[i].productSpecs,
                url: customerSkus[i].url,
            }
            if (this.sourceTypes == 'agent') {
                item.suggestedPrice = util.yuan2fen(customerSkus[i].suggestedPrice);
            }
            if (this.state.pathway == 'deposit') {
                var damagePrice = 0;
                if (this.state.switchSalesReturn == 1) {
                    damagePrice = util.yuan2fen(customerSkus[i].damagePrice);
                }
                item.damagePrice = damagePrice;
            }

            if (this.isMainStore && this.state.isLockInrewardBonus) { // todo:这里不用判断是否勾选了锁定分佣佣金了么？
                item.causePartnerBonus = util.yuan2fen(customerSkus[i].managerBonus) || 0
                item.sharePartnerBonus = util.yuan2fen(customerSkus[i].bonus) || 0
            }

            skuArr.push(item);
        }

        if (skuArr.length == 0) {
            skuArr.push(
                {price:price, stock:stock, url:'', productSpecs:[{specCode:'default',value:'默认'}]}
            );
            if (this.sourceTypes == 'agent') {
                skuArr[0].suggestedPrice = util.yuan2fen(this.state.suggestedPrice);
            }
            if (this.isMainStore && this.state.isLockInrewardBonus) {
                skuArr[0].causePartnerBonus = util.yuan2fen(this.causePartnerBonus) || 0
                skuArr[0].sharePartnerBonus = util.yuan2fen(this.sharePartnerBonus) || 0
            }
            if (this.state.pathway == 'deposit') {
                var damagePrice = 0;
                if (this.state.switchSalesReturn == 1) {
                    damagePrice = util.yuan2fen(this.state.damagePrice);
                }
                skuArr[0].damagePrice = damagePrice;
            }
        }

        var nowTime = new Date().getTime();
        var startTime = util.format(new Date(nowTime), "YYYY-MM-DD HH:mm") + ":00";

        var productTypeCode = 'deposit'
        if (this.state.pathway == 'deposit') {
            productTypeCode = 'deposit'
        } else if (this.state.pathway == 'virtual') {
            productTypeCode = 'virtual'
        }

        const params = {
            fileJson:JSON.stringify(fileUrls), name:this.state.name, description:this.state.description,
            tagCode:this.state.tagCode, tagName:this.state.tagName,
            startTime:startTime,
            // price:price, autoFinishTime:0, stock:stock,
            autoDrawback:1,
            numPerUser:0, skus:JSON.stringify(skuArr), storeCode:this.state.merchantData.code,
            returnAble:this.state.switchSalesReturn,  typeCode:productTypeCode, autoAgent:this.state.switchAutoAgent,
            draft: draft,
            hidden: this.state.switchSecretlySource,
            isLockSku: this.state.isLockSku,
            isLockInrewardBonus: this.state.isLockInrewardBonus
        }
        if (this.state.pathway == 'deposit') {
            params.endTime = util.format(new Date(this.state.endTime), "YYYY-MM-DD HH:mm") + ":00"
        }
        // 分类参数
        if (this.state.categoryList) {
            var categoryCodes = []
            for (var i = 0; i < this.state.categoryList.length; i++) {
                categoryCodes.push(this.state.categoryList[i].code)
            }
            params.categoryCodes = JSON.stringify(categoryCodes)
        }
        this.setState({status:'loading'})
        api.NewAgentProduct(params, this.productNewSuccess, this.productNewError)
        // 操作埋点
        if (this.sourceTypes == 'self_sell') {
            //AnalyticsUtil.eventCount('productMgr_add_send')
        }
    }

    productNewSuccess = () => {
        this.setState({status:'content'})
        DeviceEventEmitter.emit('ProductSourceNew')
        Toast.show('发布'+this.sourceTypeString+'成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        this.exitView()
    }

    productNewError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('发布'+this.sourceTypeString+'失败,' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    saveSpecification = (data) => {
        if (!data) {
            return;
        }
        this.specificationData = data
        this.setState({customerSkus: data.skuArr})
    }

    getSpecificationItemView = (data, index) => {
        var name = '';
        if (data.productSpecs && data.productSpecs.length > 0) {
            for (var j = 0; j < data.productSpecs.length; j++){
                name += data.productSpecs[j].value;
                if (j != data.productSpecs.length - 1) {
                    name += '-';
                }
            }
        }

        return (
            <View style={{paddingLeft:Display.w1(15), marginTop:index > 0 ? Display.w1(10) : 0}} key={index}>
                <TextView style={{fontSize:12, color:'#a0a0a0'}}>{name}</TextView>
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(5), flexWrap:'wrap'}]}>
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'出厂价：¥'+data.price}</TextView>
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'库存：'+data.stock}</TextView>
                    {
                        this.sourceTypes == 'agent' && data.suggestedPrice ?
                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(30)}}>{'建议零售价：'+data.suggestedPrice}</TextView>
                            :null
                    }
                    {
                        this.state.pathway == 'deposit' && this.state.switchSalesReturn == 1 ?
                            <TextView style={{color:'#a0a0a0', fontSize:12, marginLeft:Display.w1(15)}}>{'违约金：¥' + data.damagePrice}</TextView>
                            :null
                    }
                    {
                        this.isMainStore && !!this.state.isLockInrewardBonus ?
                            <React.Fragment>
                                <TextView style={{
                                    fontSize: 12,
                                    color: '#a0a0a0',
                                    marginRight: Display.w1(30)
                                }}>{`事业合伙人：${data.causePartnerBonus}`}</TextView>
                                <TextView style={{
                                    fontSize: 12,
                                    color: '#a0a0a0',
                                    marginRight: Display.w1(30)
                                }}>{`共享合伙人：${data.sharePartnerBonus}`}</TextView>
                            </React.Fragment> : null
                    }
                </View>
            </View>
        );
    }

    getSpecificationInputView = () => {
        const retailPricePlaceHolder = this.state.isLockSku ? '固定零售价' : '建议零售价'
        return (
            <View style={[styles.line, {flexWrap: 'wrap'}]}>
                <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>
                    <SpecInputFrame
                        width={Display.w1(160)}
                        data={this.state.price} placeholder={'输入出厂价'} typeText={'出厂价'} onChangeTextOnPress={(content) => { this.setState({price:content}); }}/>
                </View>
                {
                    this.sourceTypes == 'agent' ?
                        <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>
                            <SpecInputFrame
                                width={Display.w1(160)}
                                data={this.state.suggestedPrice}
                                placeholder={retailPricePlaceHolder}
                                typeText={'零售价'}
                                onChangeTextOnPress={(content) => { this.setState({suggestedPrice:content}) }} />
                        </View>
                        :null
                }
                <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>
                    <SpecInputFrame width={Display.w1(160)}  data={this.state.stock} placeholder={'输入库存'} typeText={'库存'} onChangeTextOnPress={(content) => { this.setState({stock:content}); }}/>
                </View>
                {
                    this.state.pathway == 'deposit' && this.state.switchSalesReturn == 1 ?
                        <View style={{marginLeft:Display.w1(15), height:Display.w1(55)}}>
                            <SpecInputFrame width={Display.w1(160)}  data={this.state.damagePrice} placeholder={"输入违约金"} typeText={"违约金"} onChangeTextOnPress={(content) => { this.setState({damagePrice:content}); }}/>
                        </View>
                        :null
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
                        <React.Fragment>
                            {arr}
                            {
                                this.state.customerSkus.length > 2 ?
                                    <View style={[styles.centerView, {width:'100%', marginTop:Display.w1(15)}]}>
                                        <TouchableOpacity style={[styles.line, styles.middle]} onPress={press.onPress( ()=>{ this.setState({showAllSpec:!this.state.showAllSpec}); } )}>
                                            <TextView style={{fontSize:12, color:'#a0a0a0', marginRight:Display.w1(10)}}>{this.state.showAllSpec ? "收起隐藏" : "展开查看"}</TextView>
                                            {
                                                this.state.showAllSpec ?
                                                    <ArrowUp stroke={'#a0a0a0'} width={Display.w1(8)} height={Display.w1(6)}/>
                                                    :
                                                    <ArrowDown stroke={'#a0a0a0'} width={Display.w1(8)} height={Display.w1(6)}/>
                                            }
                                        </TouchableOpacity>
                                    </View>
                                    :
                                    null
                            }
                            <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4", marginTop:Display.w1(10)}}/>
                        </React.Fragment>
                        :
                        this.getSpecificationInputView()
                }
            </View>
        );
    }

    renderContentView = () => {
        var rightView= <TouchableOpacity style={[styles.line,styles.middle, {marginRight:Display.w1(15)}]}
                                         onPress={press.onPress( ()=>{
                                             this.openView('HtmlContent',{content:{title:'说明',url:IndustryConstant.link_sourceIntroduce}});
                                         } )}>
            <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require("../../img/icon/help.png")}/>
        </TouchableOpacity>;

        var pathwayStr = '';
        if (this.state.pathway == 'virtual') {
            pathwayStr = util.getProductTypeCodeName(this.state.pathway);
        }else if(this.state.pathway == 'deposit') {
            pathwayStr = util.getProductTypeCodeName(this.state.pathway);
        }

        var categoryListView = null;
        if (this.state.categoryList && this.state.categoryList.length > 0) {
            var arr = [];
            for (var i = 0; i < this.state.categoryList.length; i++) {
                if (i >= 2) {
                    arr.push(
                        <TextView key={'index'+i} style={{fontSize:12, color: "#202020"}}>…</TextView>
                    )
                    break;
                }
                arr.push(
                    <View key={'index'+i} style={[styles.centerView, {height:Display.w1(28), maxWidth: Display.w1(150), minWidth: Display.w1(72), marginRight:Display.w1(12), paddingHorizontal:Display.w1(10), borderRadius:14, backgroundColor:'#f6f7f8'}]}>
                        <TextView style={{fontSize:12, color: "#202020"}}>{this.state.categoryList[i].name}</TextView>
                    </View>
                )
            }
            categoryListView = <View style={[styles.editLine]}>
                {arr}
            </View>
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'新增'+this.sourceTypeString} rightView={rightView}/>
                <ScrollView keyboardShouldPersistTaps={'handled'}>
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
                                        this.setState({switchSecretlySource: 1})
                                    } else {
                                        this.setState({switchSecretlySource: 0})
                                    }
                                }}
                            />
                        </View>
                        <View style={{marginLeft: Display.w1(15), height: 1, backgroundColor: "#eeeeee"}}/>
                    </View>
                    <Divider background={'#eeeeee'}/>
                    <TouchableOpacity style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}
                                      onPress={press.onPress(this.showPathwayLine)}
                    >
                        <TextView style={{fontSize:16, color:'#323232'}}>商品属性</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:'#323232', marginRight:Display.w1(10)}}>{pathwayStr}</TextView>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                    </TouchableOpacity>
                    <Divider background={'#eeeeee'}/>
                    <TouchableOpacity onPress={press.onPress(this.btnSelectTag)} style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>行业分类</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:14, color:'#323232'}}>{this.state.tagName}</TextView>
                        <View style={{width:Display.w1(6)}}></View>
                        <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)}/>
                    </TouchableOpacity>
                    <Divider background={'#eeeeee'}/>
                    <TouchableOpacity onPress={press.onPress(this.btnSelectCategory, 'product')} style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>{this.sourceTypeString}分类</TextView>
                        <View style={styles.flex}/>
                        {
                            categoryListView ?
                                <View>
                                    {categoryListView}
                                </View>
                                :null
                        }
                        <View style={{width:Display.w1(6)}}></View>
                        <ArrowRight stroke={'#c7c7c7'} width={Display.w1(8)} height={Display.w1(12)}/>
                    </TouchableOpacity>
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>标题</TextView>
                    </View>
                    <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextInput placeholder="例如：韩版复古皮鞋，新潮时尚款" placeholderTextColor={"#a0a0a0"} maxLength={50}
                                   value={this.state.name}
                                   onChangeText={ (text) => { this.setState({name:text}); } }
                                   style={[{flex:1, fontSize: 14, color:'#323232'}]}
                        />
                        <TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(15)}}>{this.state.name.length+'/50'}</TextView>
                    </View>
                    <Divider background={'#eeeeee'}/>
                    <View style={[styles.middle, styles.line, {marginTop:Display.w1(10), paddingLeft:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>描述</TextView>
                    </View>
                    <View style={{paddingLeft:Display.w1(15), paddingRight:Display.w1(15), paddingTop:Display.w1(10), paddingBottom:Display.w1(10)}}>
                        <AutoExpandingInput onChangeText={(content) => { this.setState({description: content}) }}
                                            fontSize={14}
                                            height={Display.w1(80)}
                                            maxLength={600}
                                            placeholder="例如：货源详情说明等(选填)"
                                            multiline={true}
                                            value={this.state.description}/>
                        <View style={[styles.flex, styles.bottom]}>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{this.state.description.length+'/600'}</TextView>
                        </View>
                    </View>
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    <View style={[{marginTop:Display.w1(10),paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:16, color:'#323232'}}>视频图片</TextView>
                        <TextView style={{fontSize:12, color:'#a0a0a0',marginTop:Display.w1(6)}}>视频时长需要大于5秒小于1分钟,图片最多6张</TextView>
                    </View>
                    {/*活动配图*/}
                    <View style={[{marginLeft:Display.w1(15), marginTop:Display.w1(10)}]}>
                        <ActivityNewMedia
                            data={this.state.pictureList}
                            size={6}
                            width={1000}
                            height={1000}
                            videoText={"视频(选填)"}
                            imageText={"轮播图"}
                            onSave={(arr) =>{
                                this.setState({pictureList:arr})}
                            }
                            parentWidth={Display.w1(345)}
                            video={true}
                            dataVideo={this.state.videoList}
                            videoPath={this.state.videoPath}
                            onSaveVideo={(arr,Path) =>{
                                this.setState({videoList:arr,videoPath:Path})}
                            }
                            upload={api.uploadFile} uploads={api.uploadFiles}
                            uploadPath="merchant/event"/>
                    </View>

                    <View style={[{marginTop:Display.w1(20),paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>活动详情长图最多上传18张</TextView>
                    </View>
                    <View style={[{marginLeft:Display.w1(15), marginTop:Display.w1(10),marginBottom:Display.w1(15)}]}>
                        <ActivityNewMedia
                            data={this.state.detailPictureList}
                            size={18}
                            imageText={"详情长图"}
                            onSave={(arr) =>{
                                this.setState({detailPictureList:arr})}
                            }
                            parentWidth={Display.w1(345)}
                            video={false}
                            upload={api.uploadFile} uploads={api.uploadFiles}
                            uploadPath="merchant/event"/>
                    </View>
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    <View>
                        <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                            <TextView style={{fontSize:16, color:'#323232'}}>支持售后退货退款</TextView>
                            <View style={styles.flex}/>
                            <NoOrOff value={['不支持', '不支持']} />
                            <MySwtich
                                checkedColor={global_mainColor.mainColor}
                                unCheckColor={'#c7c7c7'}
                                buttonWidth={Display.w1(48)}
                                buttonHeight={Display.w1(14)*2}
                                borderRadius={Display.w1(14)}
                                borderWidth={0}
                                marginLeft={5}
                                state={this.state.switchSalesReturn}
                                onCheckChangeListener={(isCheck)=>{
                                    if (isCheck){
                                        this.setState({switchSalesReturn:1});
                                    }else{
                                        this.setState({switchSalesReturn:0});
                                    }
                                }}
                            />
                        </View>
                    </View>
                    {
                        this.state.pathway == 'deposit' ?
                            <View>
                                <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                                <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>设置截止时间</TextView>
                                    <View style={styles.flex}/>
                                    {
                                        this.state.warnShowIndex == 'endTime' ?
                                            <Image style={{height:Display.w1(15), width:Display.w1(15), tintColor:'#f60b15'}} source={require("../../img/task/Personaldetails_normal_report.png")}/>
                                            :null
                                    }
                                    <DatePicker ref={(picker)=>{this.picker=picker}} format={"YYYY-MM-DD HH:mm"} color={'#323232'} fontSize={14} simple={false} onSelect={this.onSelectDate} time={this.state.endTime}/>
                                    <View style={{width:Display.w1(15)}}/>
                                    <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                                </View>
                                <TextView style={{fontSize:12, color:'#ff130b', marginLeft:Display.w1(15)}}>截止时间到后将自动完成订单</TextView>
                            </View>
                            :null
                    }
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    <View style={[styles.middle, styles.line, {
                        height: Display.w1(45),
                        paddingLeft: Display.w1(15),
                        paddingRight: Display.w1(15)
                    }]}>
                        <TextView style={{fontSize: 16, color: '#323232'}}>锁定零售价</TextView>
                        <View style={styles.flex}/>
                        <NoOrOff value={['不锁定', '锁定']}/>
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
                    <View style={{height:Display.w1(10), backgroundColor:"#f4f4f4"}}/>
                    {/*商品规格*/}
                    <TouchableOpacity style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}
                                      onPress={press.onPress(this.selectSkus)}
                    >
                        <TextView style={{fontSize:16, color:'#323232'}}>规格及库存</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:12, color:'#ff130b', marginRight:Display.w1(10)}}>更多规格和库存</TextView>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#ff130b'}/>
                    </TouchableOpacity>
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
                                isShowBottom={!this.state.customerSkus.length && this.state.isLockInrewardBonus}
                                getInrewardBouns={this.getInrewardBouns}
                                getManagerBouns={this.getManagerBouns}
                                value={this.state.isLockInrewardBonus}
                                onCheckChangeListener={this.handleSwitchLockSubCommission}
                            /> : null
                    }
                    {
                        this.sourceTypes == 'agent' ?
                            <View>
                                <View style={[styles.middle, styles.line, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                    <TextView style={{fontSize:16, color:'#323232'}}>允许企业一键代理</TextView>
                                    <View style={styles.flex}/>
                                    <NoOrOff value={['不允许', '允许']}/>
                                    <MySwtich
                                        checkedColor={global_mainColor.mainColor}
                                        unCheckColor={'#c7c7c7'}
                                        buttonWidth={Display.w1(48)}
                                        buttonHeight={Display.w1(14)*2}
                                        borderRadius={Display.w1(14)}
                                        borderWidth={0}
                                        marginLeft={5}
                                        state={this.state.switchAutoAgent}
                                        onCheckChangeListener={(isCheck)=>{
                                            if (isCheck){
                                                this.setState({switchAutoAgent:1});
                                            }else{
                                                this.setState({switchAutoAgent:0});
                                            }
                                        }}
                                    />
                                </View>
                                <View style={{marginLeft:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                            </View>
                            :null
                    }
                    {this.releaseProductButtonView()}
                </ScrollView>
                {
                    this.state.showPathwayLine ?
                        <PopupWindow visible={this.state.showPathwayLine} mOpacity={1} onClose={this.showPathwayLine}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, styles.line, {width:constant.WINDOW.width, height:Display.w1(150), backgroundColor:'#f4f4f4', bottom:0,
                                borderTopLeftRadius:3,
                                borderTopRightRadius:3,
                            }]}>
                                <View style={[styles.flex, styles.centerView]}>
                                    <TouchableOpacity style={[styles.centerView]} onPress={press.onPress( ()=>{
                                        this.showPathLineOff(0);
                                        this.showPathwayLine();
                                    } )}>
                                        <Image style={{width:Display.w1(44),height:Display.w1(44)}} source={require('../../img/merchant/group/typeCodeVirtual.png')}/>
                                        <TextView style={{fontSize:12, color:'#323232', marginTop:Display.w1(10)}}>虚拟商品</TextView>
                                    </TouchableOpacity>
                                </View>
                                <View style={[styles.flex, styles.centerView]}>
                                    <TouchableOpacity style={[styles.centerView]} onPress={press.onPress( ()=>{
                                        this.showPathLineOff(1);
                                        this.showPathwayLine();
                                    } )}>
                                        <Image style={{width:Display.w1(44), height:Display.w1(44)}} source={require('../../img/merchant/group/typeCodeDeposit.png')}/>
                                        <TextView style={{fontSize:12, color:'#323232', marginTop:Display.w1(10)}}>定金</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </PopupWindow>
                        :null
                }
                { this.LockPriceModelView() }
            </View>
        )
    }
    LockPriceModelView = () => {
        return (
            <LockPriceModel  isShow={this.state.isShowLockTip} close={this.handleCloseTipPop} confirm={this.handleConfirm} />
        )
    }
    handleConfirm = () => {
        this.setState({isLockSku: 1, isShowLockTip: false})
    }
    handleCloseTipPop = () => {
        console.log('这里应该不会出现了吧')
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
                    <Image style={{tintColor: global_mainColor.mainColor, width: Display.w1(12), height: Display.w1(12)}}
                           source={require("../../img/icon/help.png")}/>
                    <TextView style={[styles.fontBlue12, {marginLeft: Display.w1(6)}]}>商品发布规范</TextView>
                </TouchableOpacity>
            </View>
        )
    }
}
export default ProductSourceNewVirtual;
