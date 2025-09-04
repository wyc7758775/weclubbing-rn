
import React from 'react';
import {DeviceEventEmitter, Image, RefreshControl, ScrollView, TouchableOpacity, View} from "react-native";
import NavView from "../core/NavView";
import MultiView from "../component/multiview";
import styles from "../core/styles";
import ComponentSettlementItem from "./ComponentSettlementItem";
import Display from "../core/Display";
import TextView from "../component/TextView";
import Divider from "../component/Divider";
import constant from "../core/constant";
import api from "../core/api";
import Toast from "react-native-root-toast";
import util from "../core/util";
import TitleBar from "../component/TitleBar";
import FooterView from "../component/FooterView";
import ModelAlert from "../component/ModelAlert";
import NomalEmpty from "../empty/NomalEmpty";
//import AnalyticsUtil from "../AnalyticsUtil";
import IndustryConstant
    from "../industry/IndustryConstant";
import AuthcIdentityCard from "../Identity/AuthcIdentityCard";
import MainMineMessageMgr from "../noticemessege/MainMineMessageMgr";
import HeadRefreshItem from "../noticemessege/HeadRefreshItem";

class WalletSettlementWithdrawalCompany extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:"content",
            data:[],
            selects:{},
            selected:false,
            cardList:[],
            allSum:null,
        };

        this.isLoadMore = false;
        this.more = true;
        this.isRefreshing = false;
        this.pageIndex = 1;
        this.pageLimit = 10;

        var timestrap = new Date();
        this.time = util.timeChangeDateNotZi(timestrap.getTime());

        this.mode = 'order';  //模式 order/merchant
        if (this.props.navigation.state.params && this.props.navigation.state.params.mode)
        {
            this.mode = this.props.navigation.state.params.mode;
        }

        this.licenseData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.licenseData)
        {
            this.licenseData = this.props.navigation.state.params.licenseData;
        }

        //新消息提示条
        this.walletWaitingBillCount = 0;
        if (this.mode == 'order' && api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderRevenueBillCount) {
            this.walletWaitingBillCount = api.d.personalMsgTipsData.orderRevenueBillCount;
        }else if (this.mode == 'merchant' && api.d.personalMsgTipsData && api.d.personalMsgTipsData.promotionRevenueBillCount) {
            this.walletWaitingBillCount = api.d.personalMsgTipsData.promotionRevenueBillCount;
        }
    }

    componentDidMount() {
        this.listenerBankCard = DeviceEventEmitter.addListener('bankCardReload',this.loadList);
        this.listenerBankCardNew = DeviceEventEmitter.addListener('rechargeReload',this.loadList);
        this.setState({status:"loading"});

        this.loadList();
        //设置结算提现金额红点已读
        if (this.mode == 'order' && api.d.personalMsgTipsData && api.d.personalMsgTipsData.orderRevenueBillCount) {
            MainMineMessageMgr.setSettlementRead(this.mode);
        }else if (this.mode == 'merchant' && api.d.personalMsgTipsData && api.d.personalMsgTipsData.promotionRevenueBillCount) {
            MainMineMessageMgr.setSettlementRead(this.mode);
        }
    }

    componentWillUnmount(){
        // 移除监听
        this.listenerBankCard.remove();
        this.listenerBankCardNew.remove();
    }

    loadList = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;
        this.loadApi();
        this.setState({status:'content'});
        // api.bankerCard_list(this.loadUListSuccess,this.loadUListError);

        //获取可提现金额
        var timestrap = new Date();
        this.time = util.timeChangeDateNotZi(timestrap.getTime());
        api.billout_user_pay_all_sum(this.time,this.mode,this.allSumSuccess,this.allSumError);
    };

    loadMoreList = () => {
        if (this.isRefreshing || this.isLoadMore){
            return;
        }

        this.isLoadMore = true;
        this.pageIndex = this.pageIndex + 1;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.loadApi();
    };

    loadApi = () => {
        let params = {};
        params.waitingStatus = true;
        params.mode = this.mode;
        params.type = 'type_income';
        params.index = this.pageIndex;
        params.limit = this.pageLimit;
        api.fastSettlement_UserSettlements(params,this.settleListSuccess,this.settleListError);
        // api.settlement_list(params,this.settleListSuccess,this.settleListError);
    }

    allSumSuccess = (status, resultCode, message, data) =>{
        if(data){
            this.setState({allSum:data});
        }
    }
    allSumError = (status, resultCode, message, data) =>{
    }

    loadUListSuccess = (status, resultCode, message, data) => {
        if(data){
            var arr = this.state.cardList;
            for(var i = 0;i<data.length;i++){
                arr.push(data[i]);
            }
            this.setState({cardList:arr});

        }
    };
    loadUListError = (status, resultCode, message, data) => {
    };

    settleListSuccess =(status, resultCode, message, data)=>{
        if(data){
            let list = this.state.data;
            if (data.list) {
                if(data.index <= 1){
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
                for (let i = 0; i < list.length; i++) {
                    if(this.state.selects[list[i].code] != null && this.state.selects[list[i].code] != undefined){
                        list[i].isSlected = this.state.selects[list[i].code];
                    }else{
                        list[i].isSlected = false;
                    }
                }
            }

            this.isLoadMore = false;
            this.isRefreshing = false;
            this.more = data.index < data.page;

            if(this.FooterView){
                this.FooterView.setLoadding(false);
                this.FooterView.setEnd(!this.more);
            }

            this.setState({data:list});

            if (this.headRefreshRef && this.walletWaitingBillCount > 0) {
                var content = '更新了' + this.walletWaitingBillCount + '条消息';
                this.headRefreshRef.setRefrshContent(content);
                this.walletWaitingBillCount = 0;
            }
        } else{
            this.isLoadMore = false;
            this.isRefreshing = false;
            this.more = false;
            this.setState({data:[]});
            if(this.FooterView){
                this.FooterView.setLoadding(false);
            }
        }
        this.setState({status:'content'});
    }

    settleListError =(status, resultCode, message, data)=>{
        this.isLoadMore = false;
        this.isRefreshing = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        this.setState({status:'content'});
        Toast.show('获取列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    onSelect =(data)=>{
        if(data && data.code){
            var slts = this.state.selects;
            if(slts[data.code] !=null && slts[data.code] != undefined){
                slts[data.code] = !slts[data.code];
            }else{
                slts[data.code] = true;
            }

            //判断是否都是全选了
            var selected = true;
            var arr = this.state.data;
            for(var i=0;i<arr.length;i++){
                if(!this.state.selects[arr[i].code]){
                    selected = false;
                    break;
                }
            }
            this.setState({selects:slts,selected:selected});
        }
    }

    selectAll = () =>{
        var arr = this.state.data;
        if(arr.length>0){
            if(this.state.selected){
                var selects = {}
                for(var i=0;i<arr.length;i++){
                    selects[arr[i].code] = false;
                }
                this.setState({selected:false,selects:selects});
            }else{
                var selects = {}
                for(var i=0;i<arr.length;i++){
                    selects[arr[i].code] = true;
                }
                this.setState({selected:true,selects:selects});
            }
        }else{
            Toast.show('没有可供选择的提现订单！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    settlement =()=>{

        if(this.state.allSum && this.state.allSum.totalAmount && this.state.allSum.packageAmount){
            if(this.state.allSum.packageAmount > 500){
                //提现方式，user:个人提现，代扣代缴  merchant：对公转账
                let type = '';
                if (this.mode == 'merchant') {
                    if (this.licenseData && this.licenseData.status == 2) {
                        type = 'merchant'
                    }else {
                        type = 'user'
                    }
                }else if (this.mode == 'order') {
                    type = 'user';
                }
                if (type == 'user' && !this.state.allSum.idCardOk) {
                    if (this.alertRef) {
                        this.alertRef.show({
                            description: '身份认证未通过，当前提现金额需要认证身份证', onPressSure: () => {
                                this.openView('AuthcIdentityCard');
                            }, sureText: '前去认证'
                        });
                    }
                    return;
                }
                this.openView("WalletCashWthdrawal",{allSum:this.state.allSum,time:this.time, mode:this.mode, licenseData:this.licenseData});
            }else{
                Toast.show('提现金额不可小于5元！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }else{
            Toast.show('没有可提现订单！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    /**
     * 上啦刷新
     * @private
     */
    _onRefresh(){
        if(this.isRefreshing){
            return;
        }

        this.loadList();
    }

    /**
     * scrollview滑动加载更多
     * @private
     */
    _onScroll(event) {
        if(this.isRefreshing || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMoreList();
        }
    }

    getEmptyView = () => {
        return (
            <View style={[styles.flex, styles.centerView]}>
                <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>
            </View>
        );
    }

    renderContentView = () => {
        var arr = this.state.data;
        var selectedTotal = 0;
        var total = 0;
        var packageAmount = 0;
        if(this.state.allSum && this.state.allSum.totalAmount){
            total = util.fen2yuan(this.state.allSum.totalAmount);
        }
        if(this.state.allSum && this.state.allSum.packageAmount){
            packageAmount = util.fen2yuan(this.state.allSum.packageAmount);
        }

        // for(var i = 0;i<arr.length;i++){
        //     if(this.state.selects[arr[i].code] !=null && this.state.selects[arr[i].code] != undefined){
        //         arr[i].isSlected = this.state.selects[arr[i].code];
        //
        //     }else{
        //         arr[i].isSlected = false;
        //     }
        //     if(arr[i].isSlected){
        //         selectedTotal = selectedTotal + parseFloat(arr[i].amount);
        //     }
        //     total = total + arr[i].amount;
        // }

        var views = [];
        for(var i = 0;i<arr.length;i++){
            views.push(
                <ComponentSettlementItem data={arr[i]} onPress={this.onSelect} isEdit={false}  key={"stm"+i}/>
            )
        }

        return (
            <View style={[styles.container]}>
                <ScrollView style={{marginBottom:Display.w1(50)}}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                >
                    <HeadRefreshItem ref={(ref)=>{this.headRefreshRef = ref}} ></HeadRefreshItem>
                    {
                        arr && arr.length ?
                            <View>
                                {views}
                                <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMoreList}></FooterView>
                            </View>
                            :
                            this.getEmptyView()
                    }
                </ScrollView>
                <View style={[styles.absolute,{bottom:0,height:Display.w1(48),width:constant.WINDOW.width}]}>
                    <Divider backgroundColor={"#f4f4f4"}/>
                    <View style={[styles.line,styles.middle,{marginLeft:Display.w1(15),marginRight:Display.w1(15),height:Display.w1(48)-1}]}>
                        {/*<TouchableOpacity onPress={this.selectAll} style={[styles.line,styles.middle,{flex:1}]}>*/}
                            {/*<View style={[styles.center,styles.middle,{width:Display.w1(20)}]}>*/}
                                {/*<Image source={this.state.selected ? require("../img/mine/wallet/select.png"):require("../img/message/dot_select.png")} style={{width:Display.w1(12),height:Display.w1(12)}}></Image>*/}
                            {/*</View>*/}
                            {/*<TextView style={[styles.fontNomal12]}>全选</TextView>*/}
                            {/*<View style={{flex:1}}></View>*/}
                        {/*</TouchableOpacity>*/}
                        <View>
                            <View style={[styles.line,styles.middle]}>
                                <TextView style={[styles.fontNomal10]}>总计:￥{total}</TextView>
                            </View>
                            <View style={[styles.line,styles.middle,{marginTop:Display.w1(6)}]}>
                                <TextView style={[styles.fontDeep10]}>本次可提现:</TextView>
                                <TextView style={[styles.fontRed10]}>￥{packageAmount}</TextView>
                            </View>
                        </View>
                        <View style={{flex:1}}></View>
                        <TouchableOpacity onPress={this.settlement} style={[styles.center,styles.middle,{backgroundColor:global_mainColor.mainColor,borderRadius:Display.w1(18),width:Display.w1(80),height:Display.w1(36),
                            shadowColor: "rgba(60, 177, 245, 0.5)",
                            shadowOffset: {
                                width: 1,
                                height: 2
                            },}]}>
                            <TextView style={{ fontSize:12,color:"#ffffff",fontWeight:'600',}}>结算提现</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'提示'} backgroundColor={'#00000080'}/>
            </View>
        )
    }


    render() {

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"结算提现"} rightView={this.getPressView("提现记录", ()=>{
                    //操作埋点
                    //AnalyticsUtil.eventCount('example_explain');

                    this.openView('WalletWithdrawalCompanyHistory');
                })}/>
                <MultiView status={this.state.status}   renderContentView={this.renderContentView}/>
            </View>
        );
    }
}
export default WalletSettlementWithdrawalCompany;
