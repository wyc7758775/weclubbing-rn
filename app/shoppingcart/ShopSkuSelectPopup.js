import React from 'react';
import styles from "../core/styles";
import PropTypes from 'prop-types';
import Toast from "react-native-root-toast";
import {
    Animated,
    BackHandler,
    DeviceEventEmitter,
    Dimensions,
    Easing,
    Image,
    TouchableOpacity,
    View,
    ScrollView
} from "react-native";
import {Component} from "react";
import TextView from "../component/TextView";
import util from "../core/util";
import press from "../core/press";
import Display from "../core/Display";
import api from '../core/api';
import {connect} from "react-redux";
import {changeSku} from "../product/redux/action/DetailDataAction";
import productUtil from "../product/ProductUtil"
import SkuItem from "../product/components/SkuItem";
import ProductSkus from "../product/components/ProductSkus";
const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;
const durTime = 300;
class ShopSkuSelectPopup extends Component<{}> {

    constructor(props) {
        super(props);

        this.bHide = true;
        this.refresh = false;
        this.state = {
            bottom:new Animated.Value(0),
            opacity: new Animated.Value(0),
            bShowAnimated:false,
            selectArr:[null, null],
            purchaseQuantity:1,//购买数量
            skuDataMap:{},
            buyNum:1,
            discounts:[],
            selectStockNum:0,
        };
    }

    componentDidUpdate(){
        if(this.props.onRef){
            this.props.onRef(this)
        }
        if (this.bHide == false && this.refresh == true){
            this.show();
            this.refresh = false;
        }
    }

    static defaultProps = {
        data:null,      //活动data
        onPressSelect:null,
        selectArr:[null, null],
        productSpecList:[],//规格列表
        logistics:null,//物流
        skuCallback:null,
        discounts:[],
        discountsCallBack:null,
        sharePYQ:null,
        shareFriend:null,
        clerk_code:null,
        screenH:Dimensions.get('screen').height,
    };

    props : {
        data:any,
        onPressSelect:PropTypes.func,
        productSpecList:any,
        selectArr:any,
        skuCallback:any,
        discounts:any,
        discountsCallBack:PropTypes.func,
        sharePYQ:PropTypes.func,
        shareFriend:PropTypes.func,
        clerk_code:PropTypes.string,
        screenH:any,
        logistics:any,
    };

    componentDidMount() {
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
        this.initData();
    }

    componentWillUnmount(){
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
    }

    initData = () => {
        if (!data) {
            return;
        }
        //先赋值sku数据
        var propsData = this.props.data;
        var map = {};
        if (propsData.product) {
            for (var i = 0; i < propsData.product.skus.length; i++) {
                var item = propsData.product.skus[i];
                var data = {};
                if (map[item.properties]) {
                    data = map[item.properties];
                    data.stock = item.stock;
                }else{
                    data.stock = item.stock;
                    map[item.properties] = data;
                }
            }
        }

        if (propsData.onshelf && propsData.onshelf.onshelfSkus) {
            for (var i = 0; i < propsData.onshelf.onshelfSkus.length; i++) {
                var item = propsData.onshelf.onshelfSkus[i];
                var data = {};
                if (map[item.properties]) {
                    data = map[item.properties];
                    data.price = item.price;
                    data.url = item.url;
                }else{
                    data.price = item.price;
                    data.url = item.url;
                    map[item.properties] = data;
                }
            }
        }

        if (propsData.typeCode == 'universalRebate' && propsData.rebateEventProducts) {
            for (var i = 0; i < propsData.rebateEventProducts.length; i++) {
                var item = propsData.rebateEventProducts[i];
                var data = {};
                if (map[item.skuProperties]) {
                    data = map[item.skuProperties];
                    data.discountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                }else{
                    data.discountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                    map[item.skuProperties] = data;
                }
            }
        }else if (propsData.typeCode == 'inreward' && propsData.inRewardEventProduct) {
            for (var i = 0; i < propsData.inRewardEventProduct.length; i++) {
                var item = propsData.inRewardEventProduct[i];
                var data = {};
                if (map[item.skuProperties]) {
                    data = map[item.skuProperties];
                    data.discountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                    data.managerBonus = item.managerBonus;
                }else{
                    data.discountPrice = item.discountPrice;
                    data.bonus = item.bonus;
                    data.managerBonus = item.managerBonus;
                    map[item.skuProperties] = data;
                }
            }
        }else if (propsData.typeCode == 'original' && propsData.originalEventProducts) {
            for (var i = 0; i < propsData.originalEventProducts.length; i++) {
                var item = propsData.originalEventProducts[i];
                var data = {};
                if (map[item.skuProperties]) {
                    data = map[item.skuProperties];
                    data.discountPrice = item.discountPrice;
                }else{
                    data.discountPrice = item.discountPrice;
                    map[item.skuProperties] = data;
                }
            }
        }
        this.setState({skuDataMap:map});
    }

    onBackAndroid = () => {
        if (this.bHide){
            return false;
        }
        this.hide();
        return true;
    };

    show = () => {
        this.bHide = false;
        Animated.parallel([
            Animated.timing(
                this.state.opacity,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 1,
                }
            ),
            Animated.timing(
                this.state.bottom,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 1,
                }
            )
        ]).start(()=>{
        });
    }

    hide = () => {
        this.bHide = true;
        Animated.parallel([
            Animated.timing(
                this.state.opacity,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 0,
                }
            ),
            Animated.timing(
                this.state.bottom,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 0,
                }
            ),
        ]).start(()=>{
            this._refresh();
        });
    }

    touchOnPress = () =>{
        if(this.bHide){
            this.bHide = false;
            this._refresh();
        }else{
            this.hide();
        }
    }

    _refresh = () =>{
        this.refresh = true;
        this.setState({bShowAnimated:!this.state.bShowAnimated});
    }

    getSelectPropertiesStr = () => {

        let { specListReducer, changeSkuMapReducer, data } = this.props;
        let specList = specListReducer[data.productCode];
        let mapData = changeSkuMapReducer[data.productCode];
        let skuDataMap = productUtil.skuDataMap(data);
        if(!specList || !mapData){
            return ;
        }

        let selectArr = mapData.selectMap;
        var selectLength = 0;
        var selectPropertiesArr = [];
        for (var i = 0; i < selectArr.length; i++) {
            if (selectArr[i]) {
                selectLength++;
                var str = selectArr[i].specCode + '=' + selectArr[i].value;
                selectPropertiesArr.push(str);
            }
        }
        var selectPropertiesStr = '';
        if (specList && specList.length == selectLength) {
            selectPropertiesArr.sort(function(a,b){  //自定义函数排序
                var minLength = a.length;
                if (minLength > b.length) {
                    minLength = b.length;
                }
                for (var i = 0; i < minLength; i++) {
                    if (a.charCodeAt(i) !== b.charCodeAt(i)) {
                        var aa = a.charCodeAt(i) - b.charCodeAt(i)
                        var bb = a.charCodeAt(i);
                        var cc = b.charCodeAt(i);
                        return aa;
                    }
                }
                if (a.length < b.length) {
                    return -1;
                }else {
                    return 1;
                }
            });
            for (var i = 0; i < selectPropertiesArr.length; i++) {
                selectPropertiesStr += selectPropertiesArr[i];
                if (i + 1 < selectPropertiesArr.length) {
                    selectPropertiesStr += '&';
                }
            }

            //假设排序后还不能匹配，则尝试所有组合匹配
            if (!(selectPropertiesStr && skuDataMap[selectPropertiesStr])) {
                if (selectPropertiesArr.length >= 2) {
                    var tempPropertiesStr = '';
                    var bFind = false;
                    for (var i = 0; i < selectPropertiesArr.length; i++) {
                        for (var j = 0; j < selectPropertiesArr.length; j++) {
                            if (i == j) {
                                continue;
                            }else {
                                tempPropertiesStr = selectPropertiesArr[i] + '&' + selectPropertiesArr[j];
                                if (tempPropertiesStr && skuDataMap[tempPropertiesStr]) {
                                    bFind = true;
                                    break;
                                }
                            }
                        }
                        if (bFind) {
                            selectPropertiesStr = tempPropertiesStr;
                            break;
                        }
                    }
                }
            }
        }
        return selectPropertiesStr;
    }

    btnSpecSelect = (mdata) => {
        let { specListReducer, changeSkuMapReducer, data, dispatch } = this.props;
        let specList = specListReducer[data.productCode];
        let mapData = changeSkuMapReducer[data.productCode];
        let selectArr = mapData.selectMap;
        var selectItem = specList[mdata.mIndex].productSpecs[mdata.sIndex];
        let skuDataMap = productUtil.skuDataMap(data);
        //已选中的index
        //选中规格的库存
        var selectStockNum = mapData.selectStockNum;
        let discountPrice = mapData.discountPrice;
        for (var i = 0; i < selectArr.length; i++) {
            if (i == mdata.mIndex) {
                if (selectArr[i] && selectArr[i].code == selectItem.code) {
                    break;
                }else {
                    selectArr[i] = selectItem;
                    var selectPropertiesStr = this.getSelectPropertiesStr(specList,selectArr);
                    if (skuDataMap[selectPropertiesStr]) {
                        selectStockNum = skuDataMap[selectPropertiesStr].stock;
                        discountPrice = skuDataMap[selectPropertiesStr].discountPrice;

                    }
                }
            }
        }
        // if(this.props.skuCallback){
        //     this.props.skuCallback(selectArr);
        // }
        let params = {};
        params.buyNum = mapData.buyNum;
        params.selectMap = selectArr;
        params.discountPrice = discountPrice;
        params.selectStockNum = selectStockNum;
        params.selectPropertiesStr = mapData.selectPropertiesStr;
        params.code = data.productCode;
        params.otherSelectMap = mapData.otherSelectMap;
        params.rebateeventBonus = mapData.rebateeventBonus;
        params.minBonus = mapData.minBonus;
        params.maxBonus =  mapData.maxBonus;
        params.minManagerBonus = mapData.minManagerBonus;
        params.maxManagerBonus = mapData.maxManagerBonus;
        dispatch(changeSku(params));

        //this.setState({selectStockNum:selectStockNum});
    }

    //其他的sku选择
    btnSpecSelectOther = (indexData) => {
        console.log(JSON.stringify(indexData))

        let { data, changeSkuMapReducer, dispatch } = this.props;
        let mapData =  changeSkuMapReducer[data.productCode];
        let selectArr = mapData.otherSelectMap;
        //选中规格的库存

        let params = {};
        let otherSelectMap  = productUtil.otherSkuSelect(data,selectArr,indexData)
        params.otherSelectMap = otherSelectMap;
        params.buyNum = mapData.buyNum;
        params.selectMap = mapData.selectMap;
        params.discountPrice = mapData.discountPrice;
        params.selectStockNum = mapData.selectStockNum;
        params.selectPropertiesStr = mapData.selectPropertiesStr;
        params.code = data.productCode;

        params.otherSelectMap = mapData.otherSelectMap;
        params.rebateeventBonus = mapData.rebateeventBonus;
        params.minBonus = mapData.minBonus;
        params.maxBonus =  mapData.maxBonus;
        params.minManagerBonus = mapData.minManagerBonus;
        params.maxManagerBonus = mapData.maxManagerBonus;
        dispatch(changeSku(params));
        //切换后重新拿一次优惠券
    }

    submitCheck = () => {
        let { changeSkuMapReducer, data } = this.props;
        let mapData = changeSkuMapReducer[data.productCode];
        let selectStockNum = mapData.selectStockNum;
        let skuDataMap = productUtil.skuDataMap(data);
        // 2. 商品已下架/过期/失效 都可以购买
        if (!data || !data.code) {
            return 'null';
        }
        var selectPropertiesStr = this.getSelectPropertiesStr();
        if (!skuDataMap[selectPropertiesStr]) {
            return 'noSelectSku';
        }
        if (this.state.buyNum <= 0) {
            return 'buyNum';
        }
        if (this.state.buyNum > selectStockNum) {
            return 'lackStock';
        }
        if (selectStockNum == 0) {
            return 'lackStock';
        }
        return '';
    }

    //添加购物车
    btnSure = () => {
        var params = {};
        var selectPropertiesStr = this.getSelectPropertiesStr();
        if (this.submitCheck() !== '') {
            if (this.submitCheck() === 'null') {
                Toast.show('获取产品信息失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }else if (this.submitCheck() === 'noSelectSku') {
                Toast.show('请选择产品规格', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }else if (this.submitCheck() === 'buyNum') {
                Toast.show('购买数量不能少于1', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }else if (this.submitCheck() === 'lackStock') {
                Toast.show('库存数量不足', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }

        //商品code
        params.eventCode = this.props.data.code;
        params.skuProperties = selectPropertiesStr;
        params.onshelfCode = this.props.data.onshelfCode;
        params.num = this.state.buyNum;
        if(this.props.data.typeCode == "inreward" && this.props.clerk_code){
            params.refUserCode = this.props.clerk_code;
        }else{
            if(this.props.data && this.props.data.typeCode == "inreward" && api.d.user){
                params.refUserCode = api.d.user.code;
            }
        }
        //添加其他 sku
        let memo = this.getMemo();
        if(memo){
            params.customerOrderMemo = memo;
        }

        //内部活动添加提成人
        if(this.props.setLoadStatus){
            this.props.setLoadStatus('loading');
        }
        api.cart_new_cart(params,this.submitCartSuccess,this.submitCartError)
        //this.hide();
    }

    getMemo = () =>{
        let { data, changeSkuMapReducer } = this.props;
        let mapData =  changeSkuMapReducer[data.productCode];
        let selectArr = mapData.otherSelectMap;
        let memo = '';
        try{
            if(selectArr){
                for(let i in selectArr){
                    let str = i + ':'+ selectArr[i].value;
                    if(memo){
                        memo = memo + "&" + str;
                    }else{
                        memo = str;
                    }
                }
            }
        }catch (e) {

        }
        return memo;
    }

    submitCartSuccess =(status, resultCode, message, data)=>{
        if(this.props.setLoadStatus){
            this.props.setLoadStatus('content');
        }
        Toast.show('购物车提交成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("reLoadCartNum");
        //刷新列表
        DeviceEventEmitter.emit("shoppingCartSubmit");
        this.hide();

    }
    submitCartError =(status, resultCode, message, data)=>{
        Toast.show('购物车提交失败，'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        if(this.props.setLoadStatus){
            this.props.setLoadStatus('content');
        }
    }


    //购买数量
    btnSubNum =(subNum)=>{
        let { changeSkuMapReducer, data } = this.props;
        let mapData = changeSkuMapReducer[data.productCode];
        let selectStockNum = mapData.selectStockNum;
        let skuDataMap = productUtil.skuDataMap(data);
        var selectPropertiesStr = this.getSelectPropertiesStr();
        if (!skuDataMap[selectPropertiesStr]) {
            Toast.show('请选择产品规格', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }


        if(data && data.product && data.product.typeCodeEnum && data.product.typeCodeEnum == "VIRTUAL" && subNum>0){
            Toast.show('虚拟类型商品单次只能购买一个商品', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }


        var num = this.state.buyNum + subNum;
        if(num < 1){
            Toast.show('购买数量不能小于1！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if(selectStockNum < num){
            Toast.show('库存不足', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        this.setState({buyNum:num});
    }

    getSpecView = () => {
        let { data } = this.props;
        return (
            <View>
                <ProductSkus data={data} btnSpecSelect={this.btnSpecSelect} />
                <SkuItem data={data} btnSpecSelect={this.btnSpecSelectOther}/>
            </View>
        );
    }

    render() {
        if (this.bHide) {
            return null;
        }
        let { specListReducer, changeSkuMapReducer, couPonArray, data } = this.props;

        let specList = specListReducer[data.productCode];
        let discounts = couPonArray[data.onshelfCode];
        let mapData = changeSkuMapReducer[data.productCode];
        let skuDataMap = productUtil.skuDataMap(data);
        if(!changeSkuMapReducer || !data || !mapData){
            return null
        }
        let selectArr = mapData.selectMap;

        var selectLength = 0;
        var selectPropertiesArr = [];

        var skuName = '';

        for (var i = 0; i < selectArr.length; i++) {
            if (selectArr[i]) {
                selectLength++;
                var str = selectArr[i].specCode + '=' + selectArr[i].value;
                if(i != selectArr.length-1){
                    skuName = skuName + selectArr[i].value;
                }else{
                    skuName = skuName +'-'+ selectArr[i].value;
                }
                selectPropertiesArr.push(str);
            }
        }

        var selectPropertiesStr = "";
        if (specList.length == selectLength) {
            selectPropertiesArr.sort(function(a,b){  //自定义函数排序
                var minLength = a.length;
                if (minLength > b.length) {
                    minLength = b.length;
                }
                for (var i = 0; i < minLength; i++) {
                    if (a.charCodeAt(i) !== b.charCodeAt(i)) {
                        var q = a.charCodeAt(i);
                        var w = b.charCodeAt(i);
                        var aa = a.charCodeAt(i) - b.charCodeAt(i)
                        var bb = a.charCodeAt(i);
                        var cc = b.charCodeAt(i);
                        return aa;
                    }
                }
                if (a.length < b.length) {
                    return -1;
                }else {
                    return 1;
                }
            });

            for (var i = 0; i < selectPropertiesArr.length; i++) {
                selectPropertiesStr += selectPropertiesArr[i];
                if (i + 1 < selectPropertiesArr.length) {
                    selectPropertiesStr += '&';
                }
            }
        }

        var imgUrl = null;
        if (data) {
            //sku
            var stockTotalNum = 0;
            var minPrice = 0;
            var maxPrice = 0;
            var minSuggestedPrice = 0;
            var maxSuggestedPrice = 0;
            for(var i in skuDataMap) {
                if (minPrice == 0) {
                    minPrice = skuDataMap[i].price;
                    minSuggestedPrice = skuDataMap[i].suggestedPrice;
                }
                stockTotalNum += skuDataMap[i].stock;
                if (skuDataMap[i].price < minPrice) {
                    minPrice = skuDataMap[i].price;
                }
                if (skuDataMap[i].price > maxPrice) {
                    maxPrice = skuDataMap[i].price;
                }

            }

            //商品折扣
            var haveDiscount = this.props.discountPrice;
            if(haveDiscount){
                haveDiscount = haveDiscount * this.state.buyNum;
            }

            var zekou = 0;
            if(discounts && discounts.length>0){
                for(var i = 0;i<discounts.length;i++){
                    var item = discounts[i];
                    var num = 1;
                    if(item.operation && item.operation == "add"){
                        num = 1;
                    }else if(item.operation && item.operation == "add_and_multiply"){
                        num = this.state.buyNum;
                    }
                    zekou = zekou + item.value;
                }
            }

            var finalPrice = 0;

            //选择完sku

            if (skuDataMap[selectPropertiesStr]) {
                var skuItemData = skuDataMap[selectPropertiesStr];
                minPrice = skuItemData.price;
                maxPrice = skuItemData.price;
                stockTotalNum = skuItemData.stock;
                imgUrl = skuItemData.url;
                finalPrice = util.fen2yuan(skuItemData.price - zekou);
            }

            var stringPrice = util.fen2yuan(minPrice, true);
            if (minPrice < maxPrice) {
                stringPrice += ' - ' + util.fen2yuan(maxPrice, true);
                finalPrice = stringPrice;
            }

            //取默认图
            try{
                if (data.fileJson && !imgUrl) {
                    var fileUrls = JSON.parse(data.fileJson).illustration;
                    if (fileUrls[0] && util.isImage(fileUrls[0])) {
                        imgUrl = fileUrls[0];
                    }
                }
            }catch (e) {

            }

        }

        //是否有优惠券了
        var discountPrice = util.fen2yuan(zekou);

        var dashLen = [];
        for(var i = 0;i<6;i++){
            dashLen.push(i);
        }

        return (
            <Animated.View style={[styles.right, {width:screenW, height:this.props.screenH, backgroundColor:'#00000060', opacity:this.state.opacity}]}>
                <Animated.View style={{bottom:this.state.bottom.interpolate({inputRange:[0,1], outputRange:[-4*this.props.screenH,-2]})}}>
                    <View style={{height:Display.w1(530)}}>
                        <View style={{height:Display.w1(510),borderTopLeftRadius:6, borderTopRightRadius:6,marginTop:Display.w1(20),backgroundColor:"#ffffff"}}>
                            <View style={[styles.line, styles.middle, {paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}]}>
                                <View style={{minHeight:Display.w1(70),marginLeft:Display.w1(100)}}>
                                    <View style={{flex:1}}></View>
                                    <View style={[styles.line, styles.bottom, {flexWrap: 'wrap'}]}>
                                        {
                                            discountPrice>0?
                                                <View style={[styles.line,styles.middle]}>
                                                    <TextView style={{fontSize:16, color:"#FF6F00"}}>¥{finalPrice}</TextView>
                                                    <TextView style={[styles.fontNomal14,{marginLeft:Display.w1(6),textDecorationLine:'line-through'}]}>¥{stringPrice}</TextView>
                                                    <TextView style={[styles.fontNomal10,{marginLeft:Display.w1(6)}]}>已优惠¥{discountPrice}</TextView>
                                                </View>:
                                                <View>
                                                    <TextView style={[styles.fontRedTitle18]}>¥{stringPrice}</TextView>
                                                </View>
                                        }
                                    </View>
                                    <TextView style={[styles.fontNomal10,{marginTop:2}]}>库存{stockTotalNum}</TextView>
                                    <TextView style={[styles.fontDeep12,{ marginTop:2, flexWrap:'wrap', maxWidth:Display.w1(200)}]} numberOfLines={2}>{skuName}</TextView>
                                </View>
                            </View>
                            <ScrollView
                                style={{backgroundColor:"#ffffff"}}
                            >
                                <View style={{paddingRight:Display.w1(15)}}>
                                    {
                                        this.getSpecView()
                                    }
                                </View>
                                <View style={{height:0.5,backgroundColor:"#eeeeee",marginLeft:Display.w1(15),marginTop:Display.w1(8)}}/>
                                <View style={[styles.line, styles.middle, {height: Display.w1(45),paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}]}>
                                    <TextView style={[styles.fontDeepMid16]}>购买数量</TextView>
                                    <View style={styles.flex}/>
                                    <TouchableOpacity style={[styles.centerView]}
                                                      onPress={press.onPress(this.btnSubNum, -1)}
                                    >
                                        {
                                            this.state.buyNum == 1?
                                                <Image source={require("../product/img/icon_minus_disable.png")} style={{width:Display.w1(24),height:Display.w1(24)}}></Image>
                                                :
                                                <Image source={require("../product/img/icon_minus.png")} style={{width:Display.w1(24),height:Display.w1(24)}}></Image>
                                        }
                                    </TouchableOpacity>
                                    <View style={[styles.centerView,{height:Display.w1(20),backgroundColor:"#eeeeee"}]}>
                                        <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(15), marginRight:Display.w1(15)}}>{this.state.buyNum}</TextView>
                                    </View>
                                    <TouchableOpacity style={[styles.centerView]}
                                                      onPress={press.onPress(this.btnSubNum, 1)}
                                    >
                                        <Image source={require("../product/img/icon_plus.png")} style={{width:Display.w1(24),height:Display.w1(24)}}></Image>
                                    </TouchableOpacity>
                                </View>
                                {
                                    data.isVipStore == '1' && data.currentUserIsEventStoreVip == '1' && data.allowCoupon == 0 ?
                                        <TextView style={{fontSize:util.displayFontSizeLock(12), color:"#FF6F00", marginLeft:Display.w1(15), marginBottom:Display.w1(15)}}>{'该商品不参与优惠券活动，不可用预充值支付'}</TextView>
                                        :null
                                }
                                <View style={{height:0.5,backgroundColor:"#eeeeee",marginLeft:Display.w1(15)}}/>
                                {
                                    this.props.logistics && this.props.logistics.chargerDetailList&& this.props.logistics.chargerDetailList[0].freePostageNum>0?
                                        <View style={[styles.line,styles.middle,{marginTop:Display.w1(8)}]}>
                                            <View style={[styles.centerView,{width:80,height:16,backgroundColor:"rgba(255,244,246,1)",borderRadius:8}]}>
                                                <TextView style={[{fontSize:12,color:"#FF2D55"}]}>满件包邮</TextView>
                                            </View>
                                            <TextView style={{fontSize:12, color:'#FF2D55', marginLeft:Display.w1(15)}}>商品设置单次购买满{this.props.logistics.chargerDetailList[0].freePostageNum}件包邮</TextView>
                                        </View>:null
                                }
                            </ScrollView>
                            <View style={{width:Display.w1(375),height:Display.w1(10), marginTop:Display.w1(10), backgroundColor:'#eeeeee'}}/>
                            {
                                haveDiscount && haveDiscount>0 && discounts.length == 0 >0?
                                    <View style={{marginTop:Display.w1(6), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}}>
                                        <View style={[styles.line,styles.middle]}>
                                            <View  style={[styles.line,styles.flex,{marginRight:Display.w1(10)}]}>
                                                {
                                                    dashLen.map((item, index) => {
                                                        return <TextView style={[ {backgroundColor: "#eeeeee", height: 1,
                                                            flex:1,
                                                            marginRight: 4,
                                                            marginLeft: 4,
                                                        }]}
                                                                         key={'dash_left' + index}> </TextView>
                                                    })
                                                }
                                            </View>
                                            <TextView style={{fontSize:12,color:"#fe2130"}}>分享后可优惠¥{util.fen2yuan(haveDiscount)}</TextView>
                                            <View style={[styles.line,styles.flex,{marginLeft:Display.w1(10)}]}>
                                                {
                                                    dashLen.map((item, index) => {
                                                        return <TextView style={[ {backgroundColor: "#eeeeee", height: 1,
                                                            flex:1,
                                                            marginRight: 4,
                                                            marginLeft: 4,}]}
                                                                         key={'dash_right' + index}> </TextView>
                                                    })
                                                }
                                            </View>
                                        </View>
                                        <View style={[styles.line,styles.middle,styles.center,{height:100}]}>
                                            <View style={[styles.center,styles.middle,{flex:1}]}>
                                                <TouchableOpacity onPress={
                                                    ()=>{
                                                        if(this.props.shareFriend){
                                                            this.props.shareFriend();
                                                        }
                                                    }
                                                } activeOpacity={0.7}>
                                                    <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={require('../img/merchant/wechat.png') } />
                                                </TouchableOpacity>
                                                <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>微信</TextView>
                                            </View>
                                            <View style={[styles.center,styles.middle,{flex:1}]}>
                                                <TouchableOpacity onPress={
                                                    ()=>{
                                                        if(this.props.sharePYQ){
                                                            this.props.sharePYQ();
                                                        }
                                                    }
                                                } activeOpacity={0.7}>
                                                    <Image style={{width:Display.w1(30), height:Display.w1(30)}} source={require('../img/merchant/pengyouquan.png') } />
                                                </TouchableOpacity>
                                                <TextView style={{fontSize:12, color:'#323232', marginTop:5}}>朋友圈</TextView>
                                            </View>
                                        </View>
                                    </View>:null
                            }

                            <View style={{backgroundColor:"#ffffff"}}>
                                <TouchableOpacity style={[styles.centerView, {marginLeft:Display.w1(15),backgroundColor: this.submitCheck() === '' ? global_mainColor.mainColor : '#808080', borderRadius:3, width:Display.w1(345), height:Display.w1(44), marginTop:Display.w1(10), marginBottom:Display.w1(20)}]} activeOpacity={0.95}
                                                  onPress={press.onPress(this.btnSure)}
                                >
                                    <TextView style={[styles.fontWhiteTitle16]}>加入购物车</TextView>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={[styles.absolute,{top:0,left:Display.w1(15)}]}>
                            {
                                imgUrl ?
                                    <Image style={{width:Display.w1(90), height:Display.w1(90), borderRadius:6}} source={api.toSource(imgUrl)}/>:
                                    <View style={{backgroundColor:"#eeeeee",width:Display.w1(90),height:Display.w1(90), borderRadius:6}}></View>
                            }
                        </View>

                        <TouchableOpacity onPress={this.hide} style={[styles.absolute,styles.centerView,{height:Display.w1(24),width:Display.w1(46),right:0,top:Display.w1(30)}]}>
                            <Image source={require("../product/img/icon_close.png")} style ={{width:Display.w1(16),height:Display.w1(16)}}/>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </Animated.View>
        );
    }
};

const mapStateToProps = (state) => {
    const {ChangeSkuMapReducer, CouPonListReducer, SpecListReducer } = state
    return {
        couPonArray:CouPonListReducer,
        specListReducer:SpecListReducer,
        changeSkuMapReducer:ChangeSkuMapReducer,
    }
}
export default connect(mapStateToProps)(ShopSkuSelectPopup);
