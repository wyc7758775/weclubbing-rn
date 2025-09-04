
import React, {Component} from 'react';
import {
    Image,
    ScrollView,
    View,
    TouchableOpacity,
    RefreshControl,
    Dimensions,
    Easing
} from "react-native";
import NavView from "../core/NavView";
import styles from "../core/styles";
import api from "../core/api";
import press from "../core/press";
import Display from "../core/Display";
import util from "../core/util";

import Divider from "../component/Divider";
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import TimeSelectBarHistory from "../component/TimeSelectBarHistory";
import ButtonText from "../component/ButtonText";

import NomalEmpty from "../empty/NomalEmpty";
import ArrowDown from "../component/ArrowDown";
import ArrowUp from "../component/ArrowUp";
import * as Animatable
    from "react-native-animatable";
import WalletSettlementCardHistoryItem
    from "./WalletSettlementCardHistoryItem";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
/**
 * 收支记录
 * 根据需求修改提现历史为收支记录
 * lhf 2020-05-07
 */
class WalletSettlementCardHistory extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        let selectIndex = 0;
        let secondaryArr = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
            if (this.data.msgType && this.data.msgType == 'msg.type.gift'){
                selectIndex = 1;
                secondaryArr = [
                    {code:0,typeName:'全部',relationType:'relation_type_gift',type:['type_income','type_pay','type_refund']},
                    {code:1,typeName:'收到的打赏',relationType:'relation_type_gift',type:['type_income']},
                    {code:2,typeName:'给TA打赏',relationType:'relation_type_gift',type:['type_pay']},
                ];
            }
        }


        var endTime =null;
        var startTime = null;
        this.startTime = startTime;
        this.endTime= endTime;
        let conditionArr = [
            {code:1,typeName:'全部交易',relationType:null,batchNums:null,type:['type_pay','type_income','type_refund']},
            {code:2,typeName:'打赏',relationType:'relation_type_gift',type:['type_pay','type_income']},
            {code:3,typeName:'商品购买',relationType:'relation_type_customer_order',type:['type_pay'],statuses:['4']},
            {code:4,typeName:'商品售卖',relationType:'relation_type_customer_order',type:['type_income'],
                batchNums:[
                    'customer_order_income',
                    'customer_order_income_supply'
                ]},
            {code:5,typeName:'提成分润',
                batchNums:[
                    'customer_order_bonus',
                    'customer_order_member_bonus',
                    'customer_order_manager_bonus',
                    'promoter_income','promoter_owner_income',
                    'promoter_owner_super_income',
                    'promoter_owner_level3_income',
                ],type:['type_income']},
            // {code:6,typeName:'入驻续费',relationType:'relation_type_merchant_pay',type:['type_pay'],statuses:['4']},
            {code:7,typeName:'售后退款',relationType:'relation_type_customer_order',type:['type_refund'],statuses:['1','2','3','4']},
            {code:8,typeName:'红包',relationType:'relation_type_group',type:['type_pay','type_income']},
        ];

        this.state = {
            status:"content",
            conditionTypeList:conditionArr,       //条件筛选列表(类型)
            conditionRoleList:[],       //条件筛选列表(权限)
            typeConditionSelectIndex:-1,        //已选完成的消息分类 index
            typeConditionSelectIndexTemp:selectIndex,    //正在选择的消息分类 index
            roleConditionSelectIndex:-1,
            roleConditionSelectIndexTemp:0,
            list:[],
            secondList:secondaryArr,
            income:0,
            pay:0,
            refund:0,
            typeName:conditionArr[selectIndex].typeName,
            selected:0,
            isRefreshing:false,
            startTime:startTime,
            endTime:endTime,
            showConditionView:false,
        };

        this.skip = 1;
        this.limit= 10;
        this.more = true;
        this.isLoadMore = false;
        this.selectedType = 1;

    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){
        // 移除监听
    }

    load = () => {
        if (this.state.status == "loading" || this.state.isRefreshing){
            return;
        }
        let startDT = this.startTime ?  (util.format(this.startTime) +" 00:00:00") :null;
        let endDT = this.endTime ? (util.format(this.endTime) +" 23:59:59"):null;

        this.skip = 1;
        this.limit = 10;

        let conditionTypeData = {};
        if (this.selectedType == 1){
            conditionTypeData = this.state.conditionTypeList[this.state.typeConditionSelectIndexTemp];
        } else {
            conditionTypeData = this.state.secondList[this.state.roleConditionSelectIndexTemp];
        }

        let params = {};
        params.pageIndex = this.skip;
        params.pageLimit = this.limit;
        // params.pendingStatus = true;
        // params.waitingStatus = true;
        if (this.startTime && this.endTime) {
            params.startTime = startDT;
            params.endTime = endDT;
        }
        if (conditionTypeData.relationType) {
            params.relationType = conditionTypeData.relationType;
        }
        if(conditionTypeData.batchNums){
            params.batchNums = JSON.stringify(conditionTypeData.batchNums);
        }
        if (conditionTypeData.type) {
            params.types = JSON.stringify(conditionTypeData.type);
        }

        if (conditionTypeData.statuses) {
            params.statuses = JSON.stringify(conditionTypeData.statuses);
        }

        this.setState({status:'loading'});
        api.fastSettlement_UserSettlements(params, this.loadSuccess, this.loadError);
        // 收入与支出统计
        api.fastSettlement_UserSettlementSum(params, this.lementSumloadSuccess, this.loadError);

        // let withdrawalParams = {};
        // withdrawalParams.skip = this.skip*this.limit;
        // withdrawalParams.limit = this.limit;
        // if (this.startTime && this.endTime) {
        //     withdrawalParams.startTime = startDT;
        //     withdrawalParams.endTime = endDT;
        // }
        // api.billout_list(withdrawalParams,this.loadSuccess, this.loadError);
    }

    loadMore = () => {
        if (this.isLoadMore || !this.more){
            return;
        }

        let startDT = this.startTime ?  (util.format(this.startTime) +" 00:00:00") :null;
        let endDT = this.endTime ? (util.format(this.endTime) +" 23:59:59"):null;

        this.isLoadMore = true;
        this.skip = this.skip + 1;

        let conditionTypeData = {};
        if (this.selectedType == 1){
            conditionTypeData = this.state.conditionTypeList[this.state.typeConditionSelectIndexTemp];
        } else {
            conditionTypeData = this.state.secondList[this.state.roleConditionSelectIndexTemp];
        }

        let params = {};
        // params.pendingStatus = true;
        // params.waitingStatus = true;
        params.pageIndex = this.skip;
        params.pageLimit = this.limit;
        if (this.startTime && this.endTime) {
            params.startTime = startDT;
            params.endTime = endDT;
        }
        if (conditionTypeData.relationType) {
            params.relationType = conditionTypeData.relationType;
        }else if(conditionTypeData.batchNums){
            params.batchNums = JSON.stringify(conditionTypeData.batchNums);
        }else if (conditionTypeData.statuses) {
            params.statuses = JSON.stringify(conditionTypeData.statuses);
        }
        if (conditionTypeData.type) {
            params.types = JSON.stringify(conditionTypeData.type);
        }
        this.setState({status:'loading', isRefreshing:true});
        api.fastSettlement_UserSettlements(params, this.loadMoreSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({list:data.list});
        }
        this.more = data.list.length == this.limit;
        this.isLoadMore = false;
        if(data && data.list.length == 0){
            this.setState({status:'none', isRefreshing:false});
        }else{
            this.setState({status:'content', isRefreshing:false});
        }
    }

    lementSumloadSuccess = (status, resultCode, message, data) => {
        if (data) {
            let income = util.fen2yuan(data.income);
            let pay = util.fen2yuan(data.pay);
            let refund = util.fen2yuan(data.refund);
            this.setState({income:income,pay:pay,refund:refund});
        }else {
            this.setState({income:0,pay:0,refund:0});
        }
    }

    loadMoreSuccess = (status, resultCode, message, data) => {
        var arr = this.state.list;
        if(data){
            arr = arr.concat(data.list);
            this.setState({list:arr});
        }
        this.more = data.list.length == this.limit;
        this.isLoadMore = false;
        this.setState({status:"content",isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.isLoadMore = false;
        this.more = false;
        // Toast.show('获取提现列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content', isRefreshing:false});
    }

    tiemCallbackShow = (startT,endT) =>{
        this.setState({startTime:startT,endTime:endT});
        this.startTime = startT;
        this.endTime = endT;
        this.load();
    }
    timeSelected=()=>{
        this.openView("TimeSelectView",{callback:this.tiemCallbackShow});
    }

    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.load();
    }

    _onScroll(event) {
        if(this.isLoadMore || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    onTouch =(data)=>{
        if(data){
            let conditionTypeData = {};
            if (this.selectedType == 1){
                conditionTypeData = this.state.conditionTypeList[this.state.typeConditionSelectIndexTemp];
            } else {
                conditionTypeData = this.state.secondList[this.state.roleConditionSelectIndexTemp];
            }
            let typeName = conditionTypeData.typeName;
            this.openView("WalletSettlementCardHistoryDetail",{data:data,typeName:typeName});
        }

    }

    getItem = (data, index) => {
        if (!data) {
            return null;
        }
        return (
            <View key={index}>
                <WalletSettlementCardHistoryItem onPress={this.onTouch} key={'id' + data.id} data={data}/>
            </View>
        );
    }

    makeZoomInTranslation = (translationType, pivotPoint)=> {
        const modifier = Math.min(1, Math.max(-1, pivotPoint));
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 0,
                scaleY:0,
                [translationType]: modifier*1000,
            },
            0.4: {
                opacity: 0,
                scaleY:0.8,
                [translationType]: pivotPoint,
            },
            1: {
                opacity: 1,
                scaleY:1,
                [translationType]: 0,
            },
        };
    }

    typeConditionSelect = (data) => {
        let arr = [];
        if (data.typeName == '打赏'){
            arr = [
                {code:0,typeName:'全部',relationType:'relation_type_gift',type:['type_income','type_pay']},
                {code:1,typeName:'收到的打赏',relationType:'relation_type_gift',type:['type_income']},
                {code:2,typeName:'给TA打赏',relationType:'relation_type_gift',type:['type_pay'],statuses:['4']},
            ];
        }else if (data.typeName == '提成分润'){
            arr = [
                {code:0,typeName:'全部',batchNums:['customer_order_bonus','customer_order_member_bonus','customer_order_manager_bonus','promoter_income','promoter_owner_income','promoter_owner_super_income','promoter_owner_level3_income','customer_order_income','customer_order_income_supply'],type:['type_income']},
                {code:1,typeName:'全民赚佣',batchNums:['customer_order_bonus'],type:['type_income']},
                {code:2,typeName:'合伙人提成',batchNums:['customer_order_member_bonus','customer_order_manager_bonus'],type:['type_income']},
                {code:3,typeName:'推广收益',batchNums:['promoter_income','promoter_owner_income','promoter_owner_super_income','promoter_owner_level3_income'],type:['type_income']},
            ];
        }if (data.typeName == '红包'){
            arr = [
                {code:0,typeName:'全部',relationType:'relation_type_group',type:['type_income','type_pay']},
                {code:1,typeName:'收到的红包',relationType:'relation_type_group',type:['type_income']},
                {code:2,typeName:'给TA的红包',relationType:'relation_type_group',type:['type_pay'],statuses:['4']},
            ];
        }

        this.setState({
            typeConditionSelectIndexTemp:data.index,
            showConditionView:false,
            typeName:data.typeName,
            typeConditionSelectIndex:data.index,
            roleConditionSelectIndexTemp:0,
            secondList:arr
        },()=>{
            this.selectedType = 1;
            this.load();
        });
    }

    secondTypeConditionSelect = (data) => {
        this.setState({
            roleConditionSelectIndex:data.index,
            roleConditionSelectIndexTemp:data.index
        },()=>{
            this.selectedType = 2;
            this.load();
        });
    }

    //筛选的框
    conditionView =()=>{
        // var top = this.selectionHeight-this.scrollY;
        // if(top<this.titleHeight +Display.w1(45)){
        //     top = this.titleHeight +Display.w1(45);
        // }
        let messageArr = [];
        // messageArr.push(
        //     <TouchableOpacity key={-1} onPress={press.onPress(this.typeConditionSelect,{index:-1,typeName:'全部交易'})} style={[styles.centerView, {marginTop:Display.w1(16), marginRight:Display.w1(16), borderRadius:Display.w1(14), width:Display.w1(72), height:Display.w1(28), backgroundColor:this.state.typeConditionSelectIndexTemp == -1 ? '#2fb0fb20' : '#eeeeee'}]}>
        //         <TextView style={{fontSize:12, color:bSelect ? global_mainColor.mainColor : '#808080'}}>全部交易</TextView>
        //     </TouchableOpacity>
        // );
        for (let i = 0; i < this.state.conditionTypeList.length; i++) {
            let item = this.state.conditionTypeList[i];
            let index = i;
            let bSelect = false;
            if (this.state.typeConditionSelectIndexTemp == i) {
                bSelect = true;
            }
            messageArr.push(
                <TouchableOpacity key={i} onPress={press.onPress(this.typeConditionSelect,{index:index,typeName:item.typeName})} style={[styles.centerView, {marginTop:i>3 ? Display.w1(22) : Display.w1(16), marginRight:i == 3 || i == 7 ? 0 : Display.w1(16), borderRadius:Display.w1(14), width:Display.w1(72), height:Display.w1(28), backgroundColor:bSelect ? '#2fb0fb20' : '#eeeeee'}]}>
                    <TextView style={{fontSize:12, color:bSelect ? global_mainColor.mainColor : '#808080'}}>{item.typeName}</TextView>
                </TouchableOpacity>
            )
        }
        return(
            <Animatable.View animation={this.makeZoomInTranslation('translateY', -60)} style={[styles.absolute,{zIndex: 1,top:Display.w1(40)}]}>
                <TouchableOpacity onPress={()=>{
                    this.selectedType = 1;
                    this.setState({showConditionView:false});
                }} style={{width:screenW,height:screenH,backgroundColor:'rgba(22,22,22,0.9)'}}>
                </TouchableOpacity>
                <View style={[styles.absolute,{backgroundColor:"#ffffff", borderBottomLeftRadius:12, borderBottomRightRadius:12,height:Display.w1(180)}]}>
                    <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}}>
                        <TextView style={{fontSize:14, color:'#000000',marginTop:Display.w1(16)}}>选择交易类型</TextView>
                        <View style={[styles.line, {flexWrap:'wrap'}]}>
                            {
                                messageArr
                            }
                        </View>
                    </View>
                </View>
            </Animatable.View>
        )
    }

    secondConditionView =()=>{
        // var top = this.selectionHeight-this.scrollY;
        // if(top<this.titleHeight +Display.w1(45)){
        //     top = this.titleHeight +Display.w1(45);
        // }

        var messageArr = [];
        // messageArr.push(
        //     <TouchableOpacity key={-1} onPress={press.onPress(this.secondTypeConditionSelect,{index:-1,typeName:'全部交易'})} style={[styles.centerView, {marginRight:Display.w1(16), borderRadius:Display.w1(14), width:Display.w1(72), height:Display.w1(28), backgroundColor:this.state.roleConditionSelectIndexTemp == -1 ? global_mainColor.mainColorOpacityBg : "transparent"}]}>
        //         <TextView style={{fontSize:12, color:bSelect ? global_mainColor.mainColor : '#808080'}}>全部</TextView>
        //     </TouchableOpacity>
        // );
        for (let i = 0; i < this.state.secondList.length; i++) {
            let item = this.state.secondList[i];
            let index = i;
            let bSelect = false;
            if (this.state.roleConditionSelectIndexTemp == i) {
                bSelect = true;
            }
            messageArr.push(
                <TouchableOpacity key={i} onPress={press.onPress(this.secondTypeConditionSelect,{index:index,typeName:item.typeName})} style={[styles.centerView, {marginRight:i == 3 || i == 7 ? 0 : Display.w1(16), borderRadius:Display.w1(14), width:Display.w1(72), height:Display.w1(28), backgroundColor:bSelect ? global_mainColor.mainColorOpacityBg : "transparent"}]}>
                    <TextView style={{fontSize:12, color:bSelect ? global_mainColor.mainColor : '#808080'}}>{item.typeName}</TextView>
                </TouchableOpacity>
            )
        }
        return(
            <Animatable.View animation={this.makeZoomInTranslation('translateY', -60)}>
                <View style={[styles.center,{backgroundColor:"#F6F6F6",height:Display.w1(52)}]}>
                    <View style={[{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}]}>
                        <View style={[styles.line, {flexWrap:'wrap'}]}>
                            {
                                messageArr
                            }
                        </View>
                    </View>
                </View>
            </Animatable.View>
        )
    }

    renderContentView = () => {
        let views = [];
        for(let i = 0; i < this.state.list.length; i++){
            let item = this.getItem(this.state.list[i], i);
            views.push(item);
        }

        let conditionView = this.conditionView();

        let conditionTypeData = null;
        if (this.selectedType == 1){
            conditionTypeData = this.state.conditionTypeList[this.state.typeConditionSelectIndexTemp];
        } else {
            conditionTypeData = this.state.secondList[this.state.roleConditionSelectIndexTemp];
        }

        let typeShow = 'all';
        if (conditionTypeData && conditionTypeData.typeName) {
                if (conditionTypeData.typeName == '全部交易' || conditionTypeData.typeName == '全部'){
                    typeShow = 'all';
                } else if (conditionTypeData.typeName == '打赏') {
                    typeShow = 'all';
                } else if (conditionTypeData.typeName == '收到的打赏') {
                    typeShow = 'type_income';
                } else if (conditionTypeData.typeName == '给TA打赏') {
                    typeShow = 'type_pay';
                } else if (conditionTypeData.typeName == '商品购买') {
                    typeShow = 'type_pay';
                } else if (conditionTypeData.typeName == '商品售卖') {
                    typeShow = 'type_income';
                } else if (conditionTypeData.typeName == '提成收益') {
                    typeShow = 'type_income';
                } else if (conditionTypeData.typeName == '全民赚佣') {
                    typeShow = 'type_income';
                } else if (conditionTypeData.typeName == '合伙人提成') {
                    typeShow = 'type_income';
                } else if (conditionTypeData.typeName == '推广收益') {
                    typeShow = 'type_income';
                } else if (conditionTypeData.typeName == '入驻续费') {
                    typeShow = 'type_pay';
                } else if (conditionTypeData.typeName == '售后退款') {
                    typeShow = 'type_refund';
                }if (conditionTypeData.typeName == '红包') {
                    typeShow = 'all';
                }
        }

        let statT =this.state.startTime ? util.format(this.state.startTime, 'YYYY-MM-DD'):'起始日期';
        let endT =this.state.endTime ? util.format(this.state.endTime, 'YYYY-MM-DD'):'结束日期';

        let str = this.isLoadMore && this.state.list.length >= 10 ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;

        return (
            <View style={[styles.container]}>
                <TouchableOpacity style={[styles.line, styles.middle, {padding:Display.w1(10)}]} onPress={
                    () => {
                        this.setState({
                            showConditionView:!this.state.showConditionView,
                        });
                    }}
                >
                    <TextView style={{fontSize: 14, color: global_mainColor.mainColor, marginRight: Display.w1(5)}}>{this.state.typeName}</TextView>
                    {
                        this.state.showConditionView ?
                            <ArrowDown width={Display.w1(12)} height={Display.w1(8)} stroke={global_mainColor.mainColor}/>
                            :
                            <ArrowUp width={Display.w1(12)} height={Display.w1(8)} stroke={global_mainColor.mainColor}/>
                    }
                </TouchableOpacity>
                <View style={{width:screenW,height:Display.w1(1),backgroundColor: "#EEEEEE"}}/>
                {/*消息筛选框*/}
                {
                    this.state.showConditionView ?
                        conditionView:null
                }
                {
                    this.state.secondList.length > 0 ?
                        this.secondConditionView():null
                }
                <View style={[styles.line, styles.middle]}>
                    <TimeSelectBarHistory statT={statT} endT={endT} touchCallback={this.timeSelected}></TimeSelectBarHistory>
                    <View style={styles.flex}/>
                    <View style={[styles.centerView,{marginRight: Display.w1(10)}]}>
                    {
                        this.state.typeName == '售后退款' ?
                            this.state.refund > 0 ?
                            <TextView style={{fontSize: 11, color: '#808080'}}>退款¥{this.state.refund}</TextView> : null
                            :
                            <View style={[styles.line, styles.middle]}>
                                {
                                    this.state.income > 0 && (typeShow == 'all' || typeShow == 'type_income') ?
                                        <TextView style={{fontSize: 11, color: '#808080'}}>收入¥{this.state.income}</TextView> : null
                                }
                                {
                                    this.state.pay > 0 && (typeShow == 'all' || typeShow == 'type_pay') ?
                                        <TextView style={{fontSize: 11, color: '#808080'}}>支出¥{this.state.pay}</TextView> : null
                                }
                            </View>
                    }
                    </View>
                </View>
                <View style={{width:screenW,height:Display.w1(1),backgroundColor: "#EEEEEE"}}/>
                <ScrollView
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                >
                    {
                        this.state.status == "none" ?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>:null
                    }
                    {
                        views
                    }
                    {
                        more
                    }
                </ScrollView>
            </View>
        )
    }


    render() {
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"收支记录"}/>
                <MultiView status={this.state.status}   renderContentView={this.renderContentView}/>
            </View>
        );
    }
}
export default WalletSettlementCardHistory;
