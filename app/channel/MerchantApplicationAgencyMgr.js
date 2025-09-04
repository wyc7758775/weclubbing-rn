"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    FlatList,
    Platform,
    Dimensions,
    ScrollView,
    RefreshControl,
    BackHandler
} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import util from "../core/util";
import NavView from "../core/NavView";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import PopupTips from "../component/PopupTips";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import GroupGoodsDetail from "../group/GroupGoodsDetail";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//单个店铺代理申请
class MerchantApplicationAgencyMgr extends NavView {

    constructor(props) {
        super(props);

        //代理商code
        this.agentCode = (props.navigation.state.params || {}).agentCode || {};

        this.state = {
            status:'content',
            refresh:false,
            list:[],
            selectEditList:[],//选择list
            bIsEdit:false,
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        this.load();
    }
    componentWillUnmount(){
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;
        if (api.d.user) {
            var params = {
                pageIndex:this.pageIndex,
                pageLimit:this.pageLimit,
                agentCode:this.agentCode,
                storeCode:api.d.user.merchantCode,
                statuses:JSON.stringify([1]),
                productStatuses:JSON.stringify([1,2]),
            };
            api.productAgentPage(params, this.loadSuccess, this.loadError);
            this.setState({status:'loading'});
        }
    }

    loadMore = () => {
        if (!this.more) {
            return;
        }
        if (this.isLoadMore) {
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        if (api.d.user) {
            var params = {
                pageIndex:this.pageIndex,
                pageLimit:this.pageLimit,
                agentCode:this.agentCode,
                storeCode:api.d.user.merchantCode,
                statuses:JSON.stringify([1]),
                productStatuses:JSON.stringify([1,2]),
            };
            api.productAgentPage(params, this.loadSuccess, this.loadError);

            this.setState({status:'loading'});
        }
    }

    loadSuccess =(status, resultCode, message, data)=> {
        if (data) {
            var list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }

            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            var selectEditList = [];
            for (var i = 0; i < list.length; i++) {
                selectEditList.push(false);
            }

            this.setState({list:list, selectEditList:selectEditList, status:'content'});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    }

    loadError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    //上拉刷新
    _onRefresh(){
        if(this.state.isLoadMore){
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        if(this.isLoadMore || !this.more || this.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    selectImage = (url) => {
        if (url) {
            this.openView("MediaPageView",{list:[url], index:0});
        }
    }

    selectVideo = (data) => {
        if (data) {
            this.openView('MineLearningWordPlayerPage', {source:{uri:data.url}, icon:data.icon, titleStr:data.titleStr});
        }
    }

    agentSetStatus = (productAgentCode, status) => {
        if (this.tipTips) {
            var contentStr = "";
            if (status == 2) {
                contentStr = "是否接受代理";
            }else if (status == 3) {
                contentStr = "是否拒绝代理";
            }
            this.tipTips.show("提示",
                contentStr,
                "取消",
                "确定",
                ()=>{
                    var params = {};
                    params.productAgentCode = productAgentCode;
                    params.status = status;
                    this.setStatus = status;
                    api.productAgentSetStatus(params, this.productAgentSetStatusSuccess, this.productAgentSetStatusError);
                    this.setState({status:'loading'});
                },
                ()=>{
                    this.tipTips.close();
                });
        }
    }

    productAgentSetStatusSuccess =(status, resultCode, message, data)=> {
        if (this.setStatus == 2) {
            Toast.show('新增代理成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else if (this.setStatus == 3) {
            Toast.show('拒绝代理成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
        DeviceEventEmitter.emit('productAgentSuccess');
        this.load();
        this.setState({status:'content'});
    }

    productAgentSetStatusError =(status, resultCode, message, data)=> {
        if (this.setStatus == 2) {
            Toast.show('新增代理失败'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else if (this.setStatus == 3) {
            Toast.show('拒绝代理失败'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
        this.setState({status:'content'});
    }

    btnEdit = () => {
        if (this.state.bIsEdit) {
            for (var i = 0; i < this.state.selectEditList.length; i++) {
                this.state.selectEditList[i] = false;
            }
        }
        this.setState({bIsEdit:!this.state.bIsEdit});
    }

    btnSelectAll = () => {
        //是否已全选
        var slectedAll = true;
        for (var i = 0; i < this.state.selectEditList.length; i++) {
            if (!this.state.selectEditList[i]) {
                slectedAll = false;
                break;
            }
        }

        for (var i = 0; i < this.state.selectEditList.length; i++) {
            if (slectedAll) {
                this.state.selectEditList[i] = false;
            }else {
                this.state.selectEditList[i] = true;
            }
        }
        this.setState({refresh:true});
    }

    btnAgreeSelect = () => {
        var agentCodes = [];
        var num = 0;
        for (var i = 0; i < this.state.selectEditList.length; i++) {
            if (this.state.selectEditList[i] && this.state.list[i]) {
                agentCodes.push(this.state.list[i].code);
                num++;
            }
        }
        var contentStr = "是否接受代理("+num+')';
        if (num == 0) {
            Toast.show('请选择代理', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.tipTips && num > 0) {
            this.tipTips.show("提示",
                contentStr,
                "取消",
                "确定",
                ()=>{
                    var params = {};
                    params.productAgentCodes = JSON.stringify(agentCodes);
                    params.status = 2;
                    this.setStatus = 2;
                    api.productAgentSetStatus(params, this.productAgentSetStatusSuccess, this.productAgentSetStatusError);
                    this.setState({status:'loading'});
                },
                ()=>{
                    this.tipTips.close();
                });
        }
    }

    btnRefuseSelect = () => {
        var agentCodes = [];
        var num = 0;
        for (var i = 0; i < this.state.selectEditList.length; i++) {
            if (this.state.selectEditList[i] && this.state.list[i]) {
                agentCodes.push(this.state.list[i].code);
                num++;
            }
        }
        var contentStr = "是否拒绝代理("+num+')';

        if (num == 0) {
            Toast.show('请选择代理', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.tipTips && num > 0) {
            this.tipTips.show("提示",
                contentStr,
                "取消",
                "确定",
                ()=>{
                    var params = {};
                    params.productAgentCodes = JSON.stringify(agentCodes);
                    params.status = 3;
                    this.setStatus = 3;
                    api.productAgentSetStatus(params, this.productAgentSetStatusSuccess, this.productAgentSetStatusError);
                    this.setState({status:'loading'});
                },
                ()=>{
                    this.tipTips.close();
                });
        }
    }

    selectEidtItem = (index) => {
        if (this.state.selectEditList[index] !== undefined) {
            this.state.selectEditList[index] = !this.state.selectEditList[index];
            this.setState({refresh:true});
        }
    }

    getListView = () => {
        var fileArr = [];

        for (var i = 0; i < this.state.list.length; i++)  {
            let index = i;
            var slected = this.state.selectEditList[index];
            fileArr.push(<ProductAgentItem data={this.state.list[i]} key={index} onPress={this.agentSetStatus} slected={slected} bIsEdit={this.state.bIsEdit} onPressSelectEdit={ ()=>{ this.selectEidtItem(index); }}/>);
        }

        return (
            <View>
                {
                    fileArr
                }
            </View>
        );
    }

    renderContentView = () => {

        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(20)}}/>;

        var rightView = this.getPressView(this.state.bIsEdit ? '完成' : '编辑', this.btnEdit);
        var slectedAll = true;
        for (var i = 0; i < this.state.selectEditList.length; i++) {
            if (!this.state.selectEditList[i]) {
                slectedAll = false;
                break;
            }
        }

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"代理申请管理"} rightView={rightView}/>
                <ScrollView style={{backgroundColor:'#f4f4f4'}}
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            onScroll={this._onScroll.bind(this)}
                >
                    {
                        this.state.list.length > 0 ?
                            this.getListView()
                            :
                            null
                    }
                    {more}
                </ScrollView>
                {
                    this.state.bIsEdit ?
                        <View style={[styles.line, styles.middle, {width:'100%', height:Display.w1(50), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                            <TouchableOpacity style={[styles.line, styles.middle]} onPress={this.btnSelectAll}>
                                {
                                    slectedAll ?
                                        <Image source={require('../img/icon/select.png')} style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image>
                                        :
                                        <Image source={require('../img/merchant/dotUnselect.png')} style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image>
                                }
                                <TextView style={{fontSize:14, color:'#323232', marginLeft:Display.w1(5)}}>全选</TextView>
                            </TouchableOpacity>
                            <View style={{flex:1}}></View>
                            <TouchableOpacity style={[styles.centerView,{width:Display.w1(80), height:Display.w1(30), borderRadius:4, backgroundColor:global_mainColor.mainColor, marginRight:Display.w1(20)}]}
                                              onPress={press.onPress(this.btnAgreeSelect)}
                            >
                                <TextView style={{fontSize:12, color:'#fff'}}>接受代理</TextView>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.centerView,{width:Display.w1(80), height:Display.w1(30), borderRadius:4, borderWidth:1, borderColor:'#a0a0a0'}]}
                                              onPress={press.onPress(this.btnRefuseSelect)}
                            >
                                <TextView style={{fontSize:12, color:'#a0a0a0'}}>拒绝</TextView>
                            </TouchableOpacity>
                        </View>
                        :null
                }
                <PopupTips ref={(ref)=>{this.tipTips=ref;}}/>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
export default MerchantApplicationAgencyMgr;

class ProductAgentItem extends NavView {

    constructor(props) {
        super(props);

        this.state = {
        };

        this.minPrice = 0;
        this.maxPrice = 0;
        this.initSkusData();
    }

    static defaultProps = {
        data:null,
        onPress:null,
        onPressSelectEdit:null,
        bIsEdit:false,
        slected:false,
    };

    props : {
        data:any,
        onPress:PropTypes.func,
        onPressSelectEdit:PropTypes.func,
        bIsEdit:PropTypes.bool,
        slected:PropTypes.bool,
    };

    initSkusData = () => {
        let data = this.props.data;
        if (!data || !data.product) {
            return;
        }

        this.minPrice = 0;
        this.maxPrice = 0;
        //价格区间
        for (var i = 0; i < data.product.skus.length; i++) {
            if (this.minPrice == 0) {
                this.minPrice = data.product.skus[i].price;
            }

            //价格区间
            if (data.product.skus[i].price < this.minPrice) {
                this.minPrice = data.product.skus[i].price;
            }
            if (data.product.skus[i].price > this.maxPrice) {
                this.maxPrice = data.product.skus[i].price;
            }
        }
    }

    btnAgree = () => {
        if (this.props.onPress && this.props.data) {
            this.props.onPress(this.props.data.code, 2);
        }
    }

    btnRefuse= () => {
        if (this.props.onPress && this.props.data) {
            this.props.onPress(this.props.data.code, 3);
        }
    }

    btnSlectedEdit = () =>{
        if (this.props.onPressSelectEdit) {
            this.props.onPressSelectEdit();
        }
    }

    openMerchant = () => {
        if(this.props.data && this.props.data.agent){
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: 'GuideRealEstate',
                options: {userId:api.d.user.id, code:this.props.data.agentCode, tagCode:this.props.data.agent.tagCode}
            });
        }
    }

    openDetail = () => {
        if(this.props.data && this.props.data.productCode){
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: 'GroupGoodsDetail',
                options: {productCode:this.props.data.productCode}
            });
        }
    }

    render() {
        let data = this.props.data;
        if (!data || !data.product) {
            return null;
        }

        let productImg = null;
        var fileArr = [];
        try{
            if(data.product && data.product.fileJson.length > 0){
                fileArr = JSON.parse(data.product.fileJson).illustration;
            }
        }catch (e) {

        }

        if (fileArr.length > 0) {
            productImg = fileArr[0];
        }

        var agentStoreStatusStr = "";
        if (data.agent.status == 3) {
            agentStoreStatusStr = "入驻已过期";
        }

        var priceStr = '出厂价¥'+util.fen2yuan(this.minPrice, true);
        if (this.minPrice !== this.maxPrice) {
            priceStr += ' - ' + util.fen2yuan(this.maxPrice, true);
        }

        //onPress={press.onPress(this.selectVideo, {url:item.url, titleStr:item.title})}
        return(
            <View style={[styles.line, styles.middle, {marginTop:Display.w1(15)}]}>
                {
                    this.props.bIsEdit ?
                        <TouchableOpacity style={[styles.centerView, {width:Display.w1(40)}]} onPress={press.onPress(this.btnSlectedEdit)}>
                            {
                                this.props.slected ?
                                    <Image source={require('../img/icon/select.png')} style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image>
                                    :
                                    <Image source={require('../img/merchant/dotUnselect.png')} style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image>
                            }
                        </TouchableOpacity>
                        :
                        <View style={{width:Display.w1(15)}}/>
                }
                <TouchableOpacity style={[{width:Display.w1(345), backgroundColor:'#ffffff', borderRadius:6, paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}
                                  activeOpacity={1} onPress={press.onPress(this.openDetail)}
                >
                    <View style={[styles.line, {marginTop:Display.w1(10)}]}>
                        {
                            productImg ?
                                <Image style={{width:Display.w1(90), height:Display.w1(90), borderRadius:2, marginRight:Display.w1(10)}} source={api.toSource(productImg)}/>:null
                        }
                        <View>
                            <TextView style={{fontSize:16, color:"#323232", fontWeight:'500', width: Display.w1(220)}} ellipsizeMode={"tail"} numberOfLines={1}>{data.product.name}</TextView>
                            <TextView style={{fontSize:14, color:"#323232", marginTop:Display.w1(5), width:Display.w1(223)}} ellipsizeMode={"tail"} numberOfLines={1}>{data.product.description}</TextView>
                            <TextView style={{fontSize:12, color:"#a0a0a0", marginTop:Display.w1(5) }}>{priceStr}</TextView>
                            <TextView style={{fontSize:12, color:"#fb5c56", marginTop:Display.w1(5) }}>等待审核通过</TextView>
                        </View>
                    </View>
                    {
                        !this.props.bIsEdit ?
                            <View>
                                <View style={{marginTop:Display.w1(15), height:1, backgroundColor:"#eeeeee"}}/>
                                <View style={[styles.line, styles.middle, styles.right, {marginTop:Display.w1(15), marginBottom:Display.w1(12)}]}>
                                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80), height:Display.w1(30), borderRadius:4, backgroundColor:global_mainColor.mainColor, marginRight:Display.w1(20)}]}
                                                      onPress={press.onPress(this.btnAgree)}
                                    >
                                        <TextView style={{fontSize:12, color:'#fff'}}>接受代理</TextView>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(80), height:Display.w1(30), borderRadius:4, borderWidth:1, borderColor:'#a0a0a0'}]}
                                                      onPress={press.onPress(this.btnRefuse)}
                                    >
                                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>拒绝</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            :<View style={{height:Display.w1(12)}}/>
                    }
                </TouchableOpacity>
            </View>
        );
    }

}
