"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    RefreshControl,
    FlatList,
    TouchableOpacity, Image, DeviceEventEmitter
} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import TextView from "../component/TextView";
import Display from "../core/Display";
import constant from "../core/constant";
import api from "../core/api";
import Toast from "react-native-root-toast";
import ShoppingCartListItem from './ShoppingCartListItem';
import util from '../core/util';
import Divider from "../component/Divider";
import ShoppingCartSubmit from "./ShoppingCartSubmit";
import NomalEmpty from "../empty/NomalEmpty";
import EmptyConstant from "../empty/EmptyConstant"
class ShoppingCartList extends NavView {

    constructor(props) {
        super(props);
        this.state={
            isRefreshing:false,
            data:[],
            buySelected:{},//一直保存
            editSelected:{},//不保存，单次有效
            status:'content',
            dataCombine:[],
            allSelected:false,
            allEditSelected:false,
            allEdit:false,
            totalPrice:0,
            totalDiscount:0,
            selected:"WEIXIN_APP2",
        }

    }

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener("shoppingCartSubmit", this.load);
        //进来刷新一次
        DeviceEventEmitter.emit('reLoadCartNum');
        this.load();
    }
    componentWillUnmount(){
        //退出刷新一次
        DeviceEventEmitter.emit('reLoadCartNum');
        this.listener.remove();
    }

    static defaultProps = {
        type:null,
    };

    props : {
        type:any,
    };

    //提交结算，把需要提交的
    submit =()=>{

        var data = [];
        var logistics = false;
        var bCustomerInfo = false;   //定金填写联系方式
        var num = 0;
        var productCodes = [];
        //先整理一翻，把数据结构处理好,物流和到店都分开
        if(!this.state.allEdit){
            var d = this.state.dataCombine;
            for(var i = 0;i<d.length;i++){
                var item = d[i];
                var mobj = {};
                mobj['original'] = 0;
                mobj['discount'] = 0;
                mobj['final'] = 0;
                mobj['logistics'] = [];
                mobj['service'] = [];
                mobj['virtual'] = [];
                mobj['deposit'] = [];
                mobj['fresh'] = [];
                mobj['serviceArr'] = {};
                //归类到店和物流
                for(var index in item){
                    var eventItem = item[index];
                    if(eventItem.seleted ==2){
                        //获取价格
                        var pobj = this.getPrice(eventItem);
                        mobj['original'] = mobj['original'] + pobj.price + pobj.zekou;
                        mobj['final'] = mobj['final'] + pobj.price;
                        mobj['discount'] =  mobj['discount'] + pobj.zekou;
                        var product = eventItem.event.product;
                        var event = eventItem.event;
                        if(product && product.code){
                            productCodes.push(product.code);
                        }
                        if(product.typeCode == "service"){
                            mobj['service'].push(eventItem);

                            //判断物流是否不一样
                            var key = '';
                            if(eventItem.event && eventItem.event.lng && eventItem.event.lat){
                                key =eventItem.event.lng+""+ eventItem.event.lat;
                            }
                            if(!mobj['serviceArr'][key]){
                                mobj['serviceArr'][key]={};
                            }

                            num += eventItem.num;
                        }else if (product.typeCode == "logistics"){
                            if (event && event.addressType && event.addressType == 'user') {
                                mobj['logistics'].push(eventItem);
                                logistics = true;
                                num += eventItem.num;
                            }else if (event && event.addressType &&  event.addressType == 'merchant') {
                                mobj['service'].push(eventItem);
                                num += eventItem.num;
                                //判断物流是否不一样
                                var key = '';
                                if(eventItem.event && eventItem.event.lng && eventItem.event.lat){
                                    key =eventItem.event.lng+""+ eventItem.event.lat;
                                }
                                if(!mobj['serviceArr'][key]){
                                    mobj['serviceArr'][key]={};
                                }
                            }else{
                                mobj['logistics'].push(eventItem);
                                logistics = true;
                                num += eventItem.num;
                                //判断物流是否不一样
                                var key = '';
                                if(eventItem.event && eventItem.event.lng && eventItem.event.lat){
                                    key =eventItem.event.lng+""+ eventItem.event.lat;
                                }
                                if(!mobj['serviceArr'][key]){
                                    mobj['serviceArr'][key]={};
                                }
                            }
                        }else if(product.typeCode == "virtual"){
                            //虚拟产品
                            mobj['virtual'].push(eventItem);
                            bCustomerInfo = true;
                            num += eventItem.num;
                        }else if(product.typeCode == "deposit"){
                            //定金玩法
                            mobj['deposit'].push(eventItem);
                            bCustomerInfo = true;
                            num += eventItem.num;
                        }else if(product.typeCode == 'fresh'){
                            //生鲜玩法
                            mobj['fresh'].push(eventItem);
                            bCustomerInfo = true;
                            num += eventItem.num;
                        }
                    }
                }

                if(mobj['logistics'].length>0 || mobj['service'].length>0 || mobj['virtual'].length>0 || mobj['deposit'].length>0 || mobj['fresh'].length>0){
                    data.push(mobj);
                }

            }
        }
        if(data.length>0){
            var endData = {};
            endData.logistics = logistics;
            endData.bCustomerInfo = bCustomerInfo;
            endData.num = num;
            endData.totalPrice = this.state.totalPrice;
            endData.totalDiscount = this.state.totalDiscount;
            endData.productCodes = productCodes;
            endData.merchantData = data;
            this.openView('ShoppingCartSubmit',{data:endData});
        }else{
            Toast.show('请选择需要购买的商品！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }

    }

    //处理购物车合并，合并后注意时间排序
    combineCart =()=>{
        if(this.state.data){
            var data = this.state.data;
            var map = {};
            //把商家归类
            if(data.length > 0){
                for(var i = data.length -1;i >= 0; i--){
                    var item = data[i];
                    if(item && item.event && item.event.storeCode){
                        if(map[item.event.storeCode]){
                            //map[item.event.storeCode].push(item);
                            var key = ''
                            if(item.eventCode){
                                key = item.eventCode;
                            }
                            if(item.id){
                                key = key+item.id;
                            }

                            //如果存在需要合并的话把数量和id加上
                            if(map[item.event.storeCode][key]){
                                map[item.event.storeCode][key].num += item.num;
                            }else{
                                //判断库存
                                let selectStockNum = 0;
                                if(item && item.event && item.event.product &&  item.event.product.skus){
                                    var skus =  item.event.product.skus;
                                    for(var s = 0;s<skus.length;s++){
                                        let skusss = skus[s];
                                        if(skus[s].properties && item.skuProperties && util.removeEmpty(skus[s].properties) ==  util.removeEmpty(item.skuProperties)){
                                            selectStockNum = skus[s].stock;
                                            break;
                                        }
                                    }
                                }

                                if(item.num>selectStockNum){
                                    item.num = selectStockNum;
                                }
                                //限制死虚拟商品只能一个购物车数量
                                if(item && item.event &&  item.event.product && item.event.product.typeCodeEnum && item.event.product.typeCodeEnum == "VIRTUAL" && item.num >1){
                                    item.num = 1;
                                }

                                if(item.num <=0){
                                    item.status = 0;
                                }

                                map[item.event.storeCode][key] = item;
                                //默认为1 ，选中为2
                                if(this.state.buySelected[key]){
                                    map[item.event.storeCode][key].seleted = this.state.buySelected[key];
                                }else{
                                    map[item.event.storeCode][key].seleted = 1;
                                    var smap = this.state.buySelected;
                                    var emap = this.state.editSelected;
                                    smap[key] = 1;
                                    emap[key] = {id:item.id,seleted:1};
                                    this.setState({buySelected:smap,editSelected:emap});
                                }
                            }

                        }else{
                            map[item.event.storeCode] = {};
                            var key = ''
                            if(item.eventCode){
                                key = item.eventCode;
                            }
                            if(item.id){
                                key = key+item.id;
                            }

                            //如果存在需要合并的话把数量和id加上
                            if(map[item.event.storeCode][key]){
                                map[item.event.storeCode][key].num += item.num;
                            }else{
                                //判断库存
                                let selectStockNum = 0;
                                if(item && item.event && item.event.product &&  item.event.product.skus){
                                    var skus =  item.event.product.skus;
                                    for(var s = 0;s<skus.length;s++){
                                        if(skus[s].properties && item.skuProperties && skus[s].properties ==  item.skuProperties){
                                            selectStockNum = skus[s].stock;
                                            break;
                                        }
                                    }
                                }
                                if(item.num>selectStockNum){
                                    item.num = selectStockNum;
                                }
                                //限制死虚拟商品只能一个购物车数量
                                if(item && item.event &&  item.event.product && item.event.product.typeCodeEnum && item.event.product.typeCodeEnum == "VIRTUAL" && item.num >1){
                                    item.num = 1;
                                }
                                if(item.num <=0){
                                    item.status = 0;
                                }

                                map[item.event.storeCode][key] = item;
                                //默认为1 ，选中为2
                                if(this.state.buySelected[item.id]){
                                    map[item.event.storeCode][key].seleted = this.state.buySelected[key];
                                }else{
                                    map[item.event.storeCode][key].seleted = 1;
                                    var smap = this.state.buySelected;
                                    var emap = this.state.editSelected;
                                    smap[key] = 1;
                                    emap[key] = {id:item.id,seleted:1};
                                    this.setState({buySelected:smap,editSelected:emap});
                                }
                            }
                        }

                    }
                }
            }
            var arr = [];
            //同一个商家还要看sku和优惠券是否一致。继续合并
            for(var k in map){
                arr.push(map[k]);
            }

            this.setState({dataCombine:arr},this.calculation);
        }
    }
    //加
    btnAdd = (skuKey,num)=>{
        if(skuKey){
            if(skuKey);
            let code = null;
            var d = this.state.dataCombine;
            for(var i = 0;i<d.length;i++){
                for(var index in d[i]){
                    if(index == skuKey){
                        d[i][index].num = num;
                        code = d[i][index].code;
                        break;
                    }
                }
            }
            //添加数量
            if(code){
                let params = {};
                params.cartCode = code;
                params.num = num;
                api.cart_update_count(params,()=>{},()=>{});
            }
            this.setState({dataCombine:d},this.calculation);
        }
    }


    removeCartSuccess =(status, resultCode, message, data)=>{
        DeviceEventEmitter.emit('reLoadCartNum');
        Toast.show('移除购物车成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.load();
        this.setState({status:'content'});
    }
    removeCartsError =(status, resultCode, message, data)=>{
        Toast.show('移除购物车失败，'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }
    //移除购物车
    removeCarts = () =>{
        var ids = [];
        for(var index in this.state.editSelected){
            var item = this.state.editSelected[index];
            if(item && item.seleted ==2){
                if(item.id){
                    ids.push(item.id);
                }
            }
        }

        if(ids.length>0){
            this.setState({status:'loading'});
            api.cart_del_carts(ids,this.removeCartSuccess,this.removeCartsError);
        }else{
            Toast.show('请选择要移除的商品！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});

        }

    }

    //进入编辑模式
    editChange = ()=>{
        if(this.state.allEdit){
            var d = this.state.dataCombine;
            for(var i = 0 ;i<d.length;i++){
                var item = d[i];
                for(var index in item){
                    item[index].seleted = this.state.buySelected[index];
                }
            }
            this.setState({dataCombine:d,allEdit:false},this.calculation);
        }else{
            var d = this.state.dataCombine;
            for(var i = 0 ;i<d.length;i++){
                var item = d[i];
                for(var index in item){
                    item[index].seleted = this.state.editSelected[index].seleted;
                }
            }
            this.setState({dataCombine:d,allEdit:true});
        }
    }

    //处理筛选
    btnSelect = (data,skuKey,selected,notice)=>{
        if(this.state.allEdit){
            if(data && skuKey && selected){
                if(skuKey && selected);
                var buySelected = this.state.editSelected;
                buySelected[skuKey].seleted = selected;
                var d = this.state.dataCombine;
                var allEditSelected = true;
                for(var i = 0;i<d.length;i++){
                    for(var index in d[i]){
                        if(index == skuKey){
                            d[i][index].seleted = selected;
                           // break;
                        }
                        if(d[i][index].seleted ==1){
                            allEditSelected = false;
                        }

                    }
                }
                this.setState({dataCombine:d,editSelected:buySelected,allEditSelected:allEditSelected});
            }

        }else{
            if(data && skuKey && selected){
                if(skuKey && selected);
                var buySelected = this.state.buySelected;
                buySelected[skuKey] = selected;
                var d = this.state.dataCombine;
                var allSelected = true;
                for(var i = 0;i<d.length;i++){
                    for(var index in d[i]){
                        if(index == skuKey){
                            if(this.invalidItem(d[i][index])){
                                d[i][index].seleted = selected;
                            }else{
                                if(selected == 2 && !notice){
                                    Toast.show('该购物商品已失效！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                                }
                                d[i][index].seleted = 1;
                                buySelected[skuKey] = 1;
                            }
                            //break;
                        }
                        if(d[i][index].seleted ==1){
                            allSelected = false;
                        }
                    }
                }
                this.setState({dataCombine:d,buySelected:buySelected,allSelected:allSelected},this.calculation);
            }
        }

    }

    selectAll =()=>{
        if(this.state.allEdit){
            var type = !this.state.allEditSelected;

            if(type){
                var d = this.state.dataCombine;
                for(var i = 0 ;i<d.length;i++){
                    var item = d[i];
                    for(var index in item){
                        item[index].seleted = 2;
                    }
                }

                var select = this.state.editSelected;
                for(var k in select){
                    select[k].seleted = 2;
                }
                this.setState({dataCombine:d,editSelected:select,allEditSelected:type});
            }else{
                var d = this.state.dataCombine;
                for(var i = 0 ;i<d.length;i++){
                    var item = d[i];
                    for(var index in item){
                        item[index].seleted = 1;
                    }
                }

                var select = this.state.editSelected;
                for(var k in select){
                    select[k].seleted = 1;
                }
                this.setState({dataCombine:d,editSelected:select,allEditSelected:type});
            }

        }else{
            var type = !this.state.allSelected;
            if(type){
                var d = this.state.dataCombine;
                var select = this.state.buySelected;
                for(var i = 0 ;i<d.length;i++){
                    var item = d[i];
                    for(var index in item){
                        item[index].seleted = 2;

                        if(this.invalidItem(item[index])){
                            item[index].seleted = 2;
                            select[index] = 2;
                        }else{
                            item[index].seleted = 1;
                            select[index] = 1;
                        }

                    }
                }

                //
                // for(var k in select){
                //     select[k] = 2;
                // }
                this.setState({dataCombine:d,buySelected:select,allSelected:type},this.calculation);
            }else{
                var d = this.state.dataCombine;
                for(var i = 0 ;i<d.length;i++){
                    var item = d[i];
                    for(var index in item){
                        item[index].seleted = 1;
                    }
                }

                var select = this.state.buySelected;
                for(var k in select){
                    select[k] = 1;
                }
                this.setState({dataCombine:d,buySelected:select,allSelected:type},this.calculation);
            }
        }

    }

    invalidItem =(item)=>{
        var invalid = false;
        var timeOut = false;
        var nowTime = new Date().getTime();
        if(item.event && item.event.endTime){
            if(nowTime>item.event.endTime){
                timeOut = true;
            }
        }

        if(item.status && item.event && item.event.product && item.event.product.status && item.event.status && item.status == 1 && item.event.status ==1 && item.event.product.status==1 && item.event.product.store && item.event.product.store.status && item.event.product.store.status == 1 && !timeOut){
            invalid = true;
        }
        return invalid;
    }

    //获取总价格，总优惠，所有需要提交的东西
    calculation =()=>{
        var total = 0;
        var totalDiscount = 0;
        var d = this.state.dataCombine;
        for(var i = 0 ;i<d.length;i++){
            var item = d[i];
            for(var index in item){
                if(item[index].seleted == 2){
                    var c = this.getPrice(item[index]);
                    //计算总价和折扣
                    total = total + c.price;
                    totalDiscount =totalDiscount + c.zekou
                }
            }
        }
        this.setState({totalPrice:total,totalDiscount:totalDiscount});
    }

    getPrice = (data)=>{
        var seSku = null;
        var price = 0;
        //读取选中sku
        if(data.event && data.event.onshelf && data.event.onshelf.onshelfSkus){
            var skus = data.event.onshelf.onshelfSkus;
            for(var i = 0;i<skus.length;i++){
                if(skus[i].properties && data.skuProperties && skus[i].properties == data.skuProperties){
                    seSku = skus[i];
                    break;
                }
            }
        }
        price =seSku && seSku.price ? seSku.price*data.num:0;
        var zekou = 0;
        if(data.coupons && data.coupons.length>0){
            for(var i = 0;i<data.coupons.length;i++){
                var item = data.coupons[i]
                var num = 1;
                if(item.operation && item.operation == "add"){
                    num = 1;
                }else if(item.operation && item.operation == "add_and_multiply"){
                    num = data.num;
                }
                zekou = zekou + item.value*num;
            }
        }
        price = price - zekou;
        return {price:price,zekou:zekou};
    }



    //获取购物车列表
    load = () => {
        this.setState({status:'loading'});
        api.cart_list(this.carListSuccess,this.cartListError)
    };

    carListSuccess =(status, resultCode, message, data)=>{
        this.setState({status:'content'});
        if(data){
            this.setState({data:data,allEditSelected:false,allSelected:false,buySelected:{},editSelected:{}},this.combineCart);
        }
    }

    cartListError =(status, resultCode, message, data)=>{
        Toast.show('获取购物车列表失败，'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    }
    ///


    //上拉刷新
    _onRefresh = () =>{
        if(this.state.isRefreshing){
            return;
        }
        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        if(this.isLoadMore || !this.more || this.state.isLoadMore){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){

        }
    }

    _keyExtractor=(item, index)=>{
        return "merchant"+item.code+"index"+index;
    }

    flatListItem=(data)=>{
        var item = data.item;
        return(
            <ShoppingCartListItem data={item} selectPress={this.btnSelect} addCallBack={this.btnAdd}></ShoppingCartListItem>
        )
    }


    renderContentView =()=>{
        return (
            <View style={{backgroundColor:"#F6F6F6",marginBottom:Display.w1(48)}}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.dataCombine}
                    keyExtractor={this._keyExtractor}
                    removeClippedSubviews={true}
                    showsVerticalScrollIndicator={false}
                    ref={scrollView => this.scrollView = scrollView}
                    ListEmptyComponent={
                        <View>
                            {
                                this.state.status != 'loading'?
                                    <NomalEmpty emptyType={EmptyConstant.EMPTY_SHOPPING}></NomalEmpty>:null

                            }
                        </View>

                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                >
                </FlatList>
            </View>


        );
    }



    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if(this.state.topHeight == 0){
            this.setState({topHeight:y+height});
        }
    }



    render() {
        var slected = this.state.allSelected;
        if(this.state.allEdit){
            slected = this.state.allEditSelected;
        }
        var total = 0;
        if(this.state.totalPrice){
            total = util.fen2yuan(this.state.totalPrice);
        }
        var rightView = <View>
            {
                this.state.allEdit?
                    <TouchableOpacity onPress={this.editChange} style={[{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}]}>
                        <TextView style={[styles.fontBlueMin14]}>完成</TextView>
                    </TouchableOpacity>:
                    <TouchableOpacity onPress={this.editChange} style={[{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}]}>
                        <TextView style={[styles.fontNomal14]}>编辑</TextView>
                    </TouchableOpacity>

            }
        </View>
        let iphoneXBottom = util.iphoneBottomHeight();
        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4",marginBottom:iphoneXBottom}]}>
                <TitleBar leftView={this.getBackView()} dividerHeight={0} titleView="购物车" rightView={rightView}/>
                <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
                <Divider style={[styles.absolute,{bottom:Display.w1(49)}]}/>
                <View style={[styles.absolute,styles.line,styles.middle,{backgroundColor:'#ffffff',width:constant.WINDOW.width,bottom:0,height:Display.w1(48)}]}>
                    <TouchableOpacity style={[styles.line,styles.middle,{padding:Display.w1(15)}]} onPress={this.selectAll}>
                        {
                            slected ?
                                <Image source={require('../img/icon/checkbox_select.png')} style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image> :
                                <Image source={require('../img/merchant/dotUnselect.png')}  style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image>
                        }
                        <TextView style={[styles.fontNomal14,{marginLeft:Display.w1(8)}]}>全选</TextView>
                    </TouchableOpacity>
                    <View style={{flex:1}}></View>
                    {
                        this.state.allEdit ?
                            <TouchableOpacity onPress={this.removeCarts} style={[styles.line,styles.centerView,{borderWidth:1,borderRadius:3,borderColor:"#a0a0a0",marginRight:Display.w1(15),width:Display.w1(90),height:Display.w1(28)}]}>
                                <Image source={require('../img/merchant/remove.png')} style={{width:Display.w1(12),height:Display.w1(12)}}></Image>
                                <TextView style={[styles.fontNomal12]}>移除购物车</TextView>
                            </TouchableOpacity>:
                            <View style={[styles.line,styles.middle]}>
                                <View style={[styles.line,{marginRight:Display.w1(16)}]}>
                                    <TextView style={[styles.fontDeepMid14]}>合计：</TextView>
                                    <TextView style={[styles.fontBlueMin14]}>¥{total}</TextView>
                                </View>
                                <TouchableOpacity onPress={this.submit} style={[styles.centerView,{backgroundColor:global_mainColor.mainColor,marginRight:Display.w1(16),borderRadius:Display.w1(18),height:Display.w1(36),width:Display.w1(96)}]}>
                                    <TextView style={[styles.fontWhite16]}>立即结算</TextView>
                                </TouchableOpacity>
                            </View>
                    }
                </View>
            </View>
        );
    }
}

export default ShoppingCartList;