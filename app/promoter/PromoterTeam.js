'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    TouchableOpacity,
    FlatList,
    RefreshControl,
    Clipboard,
    ListView,

} from 'react-native';

import Toast from "react-native-root-toast";
import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";
import NavView from '../core/NavView';
import UserView from "../core/UserView";

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import Display from "../core/Display";
import FooterView from "../component/FooterView";
import MinePromoterTeamLevelItem from "./PromoterTeamLevelItem";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import HeadRefreshItem from "../noticemessege/HeadRefreshItem";
import NomalEmpty from "../empty/NomalEmpty";

/**
 * 推广团队
 */
class PromoterTeam extends NavView {

    constructor(props) {
        super(props);
        //时间
        //var endTime = new Date();
        //var startTime = new Date(endTime.getTime() - 31 * 24 * 60 * 60 * 1000);
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
        var endTime = null;
        var startTime = null;
        this.startTime = startTime;
        this.endTime = endTime;
        var user = api.d.user;
        var as = user.promoter;
        this.cityId = 1;
        if(api.d.city && api.d.city.id){
            this.cityId = api.d.city.id;
        }
        this.state = {
            status:"content",
            applyStatus:as,
            list:[],
            isRefreshing:false,
            num:0,
            city:api.d.city,
            mineList:[],
            showCity:false,
            topHeight:55,
            selectCity:0,
            selectCityData:{},
            promoterPay:0,
            loadState:0,
            startTime:this.startTime,
            endTime:this.endTime,
            valid:0,
            isEmptyList:false,
            agentData:null,
            showConditionView:false,
            citySelected:-1,
            tagSelected:-1,
            startSelected:true,
            incomeMerchant:0,
            promoterPartner:0,
            promoterTopData:null,
            teamCount:0,
        };
        this.isLoadMore = false;
        this.more = false;
        this.pageLimit = 20;
        this.pageIndex = 0;
        this.userId = api.d.user.id;
        this.listIdMap = {};

    }

    componentDidMount() {
        //获取推广员代理人状态  -1是无效状态，0是可申请，1是已成为代理人，2为审核中
        //api.biz_user_agent_partner_mine_status(this.promoterStatusSuccess,this.promoterStatusError);
        this.loadTopData();
    }
    componentWillUnmount(){

    }
    load = () => {
        if(this.isLoadMore || this.state.status == "loading" || this.state.isRefreshing){
            return;
        }
        this.setState({status:"loading"});
        if(this.FooterView){
            this.FooterView.setInit();
        }
        this.pageIndex = 0;
        api.biz_promoter_relation_user_team_list(this.userId,this.pageIndex*this.pageLimit,this.pageLimit,this.loadSuccess,this.loadError)
    };


    loadMore = () => {
        if(this.state.isRefreshing || this.state.isLoadMore){
            return;
        }
        this.isLoadMore = true;
        this.setState({isLoadMore:true});
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        api.biz_promoter_relation_user_team_list(this.userId,this.pageIndex*this.pageLimit,this.pageLimit,this.loadMoreSuccess,this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        var list = [];
        this.listIdMap = {};
        if (data) {
            list = data;
            //标志赋值防止重复
            for(var i = 0;i<list.length;i++){
                var item = list[i];
                if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                    this.listIdMap[item.id] = item;
                }
            }
            this.pageIndex =  this.pageIndex +1;
            this.more = data.length == this.pageLimit;
        }

        if(this.FooterView){
            this.FooterView.setEnd(!this.more);
        }
        if(list.length>0){
            this.setState({status:'content', list : list,isEmptyList:false, isRefreshing:false,isLoadMore:false});
        }else{
            this.setState({status:'content',list:[],isEmptyList:true, isRefreshing:false,isLoadMore:false});
        }
        this.isLoadMore = false;
    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        if(!list){
            list = [];
        }
        if (data) {
            var arr = [];
            for(var i = 0;i<data.length;i++){
                var item = data[i];
                if(this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined){
                    this.listIdMap[item.id] = item;
                    arr.push(item);
                }
            }
            list = list.concat(arr);
        }

        this.more = data.length == this.pageLimit;
        if(data.length>0){
            this.pageIndex =  this.pageIndex +1;
        }

        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(!this.more);
        }

        this.setState({status:'content',list : list,isEmptyList:false, isRefreshing:false,isLoadMore:false});
        this.isLoadMore = false;
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content', isRefreshing:false,isEmptyList:false,isLoadMore:false});
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    };


    flatListItem=(data)=>{
        var item = data.item;
        return(
            <View>
                <MinePromoterTeamLevelItem index={data.index+1} key={'a' + item.id} onPress={this.select} data={item} />
            </View>
        )
    }

    select = (item) => {

        if(item){
            this.openView("MinePromoterPartner",{data:item});
            // if(item.partner && item.partner == 1){
            //     this.openView("MinePromoterPartner",{data:item});
            // }else{
            //     this.openView("MinePromoterPromoter",{data:item});
            // }

        }
    };

    footView=()=>{
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }

        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }
    _keyExtractor=(item, index)=>{
        return "item"+item.id + "index"+index;
    }

    //上拉刷新
    _onRefresh(){
        if(this.state.isRefreshing || this.isLoadMore){
            return;
        }
        // this.load();
        this.loadTopData();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isRefreshing || this.isLoadMore || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }


    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({topHeight:y});
    }

    timeSelected=()=>{
        this.openView("TimeSelectView",{callback:this.timeCallbackShow});
    }

    timeCallbackShow = (startT,endT) =>{
        if(startT){
            this.startTime = startT;
        }
        if(endT){
            this.endTime = endT;
            this.setState({startTime:startT,endTime:endT});
        }
        this.loadMerchant();

    }

    copy =()=>{
        if(api.d.user && api.d.user.promoterCode){
            Clipboard.setString(api.d.user.promoterCode);
            Toast.show('已复制推广码！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    topIncomAndMerchant = () =>{
        var selected = this.state.incomeMerchant;
        var iTotal = "0.00";
        var iYear1 = "0.00";
        var iQuarter1 = "0.00";
        var iYear2 = "0.00";
        var iQuarter2 = "0.00";
        if(this.state.promoterTopData && this.state.promoterTopData.income){
            var income = this.state.promoterTopData.income;
            iTotal = income.sum ? util.fen2yuan(income.sum):"0.00";
            iYear1 = income.sumYearLower ? util.fen2yuan(income.sumYearLower):"0.00";
            iQuarter1 = income.sumQuarterLower ? util.fen2yuan(income.sumQuarterLower):"0.00";
            iYear2 = income.sumYearLowerUnder ? util.fen2yuan(income.sumYearLowerUnder):"0.00";
            iQuarter2 = income.sumQuarterLowerUnder ? util.fen2yuan(income.sumQuarterLowerUnder):"0.00";
        }
        var mTotal = 0;
        var mYear1 = 0;
        var mQuarter1 = 0;
        var mYear2 = 0;
        var mQuarter2 = 0;
        if(this.state.promoterTopData && this.state.promoterTopData.merchant){
            var merchant = this.state.promoterTopData.merchant;
            mTotal = merchant.count ? merchant.count:0;
            mYear1 = merchant.countYearLower ? merchant.countYearLower:0;
            mQuarter1 = merchant.countQuarterLower ? merchant.countQuarterLower:0;
            mYear2 = merchant.countYearLowerUnder ? merchant.countYearLowerUnder:0;
            mQuarter2 = merchant.countQuarterLowerUnder ? merchant.countQuarterLowerUnder:0;
        }
        var textsty1= selected == 0? styles.fontTitle16:styles.fontNomal16;
        var textsty2= selected == 0? styles.fontNomal16:styles.fontTitle16;
        return(
            <View style={{width:Display.w1(345)}}>
                <View style={[styles.line,styles.middle]}>
                    <TouchableOpacity onPress={
                        ()=>{this.setState({incomeMerchant:0})}
                    } style={[styles.centerView]}>
                        <TextView style={[textsty1]}>收入</TextView>
                        <View style={[{marginTop:4,backgroundColor:selected == 0 ? global_mainColor.mainColor:"#ffffff",borderRadius:4,height:Display.w1(4),width:Display.w1(20)}]}></View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={
                        ()=>{this.setState({incomeMerchant:1})}
                    } style={[styles.centerView,{marginLeft:Display.w1(30)}]}>
                        <TextView style={[textsty2]}>企业数</TextView>
                        <View style={[{marginTop:4,backgroundColor:selected != 0 ? global_mainColor.mainColor:"#ffffff",borderRadius:4,height:Display.w1(4),width:Display.w1(20)}]}></View>
                    </TouchableOpacity>
                </View>
                {
                    selected == 0?
                        <View style={[{marginTop:Display.w1(15)}]}>
                            <View>
                                <View style={[styles.line,styles.middle]}>
                                    <TextView style={[styles.fontTitle16]}>代理团队总收益</TextView>
                                </View>
                                <View style={[styles.line,styles.middle,{marginTop:4}]}>
                                    <TextView style={[styles.fontTitle18]}>{iTotal}</TextView>
                                    <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>元</TextView>
                                </View>
                            </View>
                            <View style={[styles.line,{marginTop:Display.w1(10)}]}>
                                <View style={[{flex:1}]}>
                                    <TextView style={[styles.fontNomal12]}>一级年费收益</TextView>

                                    <View style={[styles.line,styles.middle]}>
                                        <TextView style={[styles.fontTitle18]}>{iYear1}</TextView>
                                        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>元</TextView>
                                    </View>
                                </View>
                                {/*<View style={[{flex:1}]}>*/}
                                {/*    <TextView style={[styles.fontNomal12]}>一级季费收益</TextView>*/}
                                {/*    <View style={[styles.line,styles.middle]}>*/}
                                {/*        <TextView style={[styles.fontTitle18]}>{iQuarter1}</TextView>*/}
                                {/*        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>元</TextView>*/}
                                {/*    </View>*/}

                                {/*</View>*/}
                                <View style={{flex:0.5}}></View>
                            </View>
                            <View style={[styles.line,{marginTop:Display.w1(10)}]}>
                                <View style={[{flex:1}]}>
                                    <TextView style={[styles.fontNomal12]}>二级年费收益</TextView>
                                    <View style={[styles.line,styles.middle,{marginTop:4}]}>
                                        <TextView style={[styles.fontTitle18]}>{iYear2}</TextView>
                                        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>元</TextView>
                                    </View>
                                </View>
                                {/*<View style={[{flex:1}]}>*/}
                                {/*    <TextView style={[styles.fontNomal12]}>二级季费收益</TextView>*/}
                                {/*    <View style={[styles.line,styles.middle]}>*/}
                                {/*        <TextView style={[styles.fontTitle18]}>{iQuarter2}</TextView>*/}
                                {/*        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>元</TextView>*/}
                                {/*    </View>*/}
                                {/*</View>*/}
                                <View style={{flex:0.5}}></View>
                            </View>

                        </View>:
                        <View style={[{marginTop:Display.w1(15)}]}>
                            <View >
                                <View style={[styles.line,styles.middle]}>
                                    <TextView style={[styles.fontTitle18]}>代理团队总入驻</TextView>
                                </View>
                                <View style={[styles.line,styles.middle,{marginTop:4}]}>
                                    <TextView style={[styles.fontTitle18]}>{mTotal}</TextView>
                                    <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>家</TextView>
                                </View>
                            </View>
                            <View style={[styles.line,{marginTop:Display.w1(10)}]}>
                                <View style={[{flex:1}]}>
                                    <TextView style={[styles.fontNomal12]}>一级年费入驻</TextView>
                                    <View style={[styles.line,styles.middle]}>
                                        <TextView style={[styles.fontTitle18]}>{mYear1}</TextView>
                                        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>家</TextView>
                                    </View>
                                </View>
                                {/*<View style={[{flex:1}]}>*/}
                                {/*    <TextView style={[styles.fontNomal12]}>一级季费入驻</TextView>*/}
                                {/*    <View style={[styles.line,styles.middle]}>*/}
                                {/*        <TextView style={[styles.fontTitle18]}>{mQuarter1}</TextView>*/}
                                {/*        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>家</TextView>*/}
                                {/*    </View>*/}

                                {/*</View>*/}
                                <View style={[{flex:0.5}]}>
                                </View>
                            </View>
                            <View style={[styles.line,{marginTop:Display.w1(10)}]}>
                                <View style={[{flex:1}]}>
                                    <TextView style={[styles.fontNomal12]}>二级年费入驻</TextView>
                                    <View style={[styles.line,styles.middle]}>
                                        <TextView style={[styles.fontTitle18]}>{mYear2}</TextView>
                                        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>家</TextView>
                                    </View>
                                </View>
                                {/*<View style={[{flex:1}]}>*/}
                                {/*    <TextView style={[styles.fontNomal12]}>二级季费入驻</TextView>*/}
                                {/*    <View style={[styles.line,styles.middle]}>*/}
                                {/*        <TextView style={[styles.fontTitle18]}>{mQuarter2}</TextView>*/}
                                {/*        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>家</TextView>*/}
                                {/*    </View>*/}

                                {/*</View>*/}
                                <View style={[{flex:0.5}]}>
                                </View>
                            </View>
                        </View>
                }
            </View>
        )
    }

    //////////////////////请求收入和企业数begin
    loadTopData = (userId) =>{
        var id = userId;
        if(!id){
            id = api.d.user.id;
        }
        this.skip = 0;
        this.index = 0;
        this.limit = 20;
        this.roleStatus = 0;

        // //推广员收入
        // api.biz_promoter_relation_team_income(id,this.promoterIncomeSuccess,this.promoterIncomeError);
        // //推广员推广商家数量
        // api.biz_promoter_relation_team_merchant_count(id,this.promoterMCountSuccess,this.promoterMCountError);
        api.biz_promoter_relation_user_team_info(id,this.promoterTopDataSuccess,this.promoterTopDataError);
        api.biz_promoter_relation_user_team_count(id,this.teamCountSuccess,this.teamCountError);
        // //推广员推广商家分类
        // api.biz_promoter_relation_team_tag_list(id,this.promoterTagListSuccess,this.promoterTagListError);
        // //推广员推广商家城市
        // api.biz_promoter_relation_team_city_list(id,this.promoterCityListSuccess,this.promoterCityListError);
        this.load();

    }
    promoterTopDataSuccess = (status, resultCode, message, data) =>{
        if(data){
            this.setState({promoterTopData:data});
        }

        if (this.headRefreshRef && api.d.msgCenter_unread_minePromoterTeamSumIncomeNew && api.d.msgCenter_unread_minePromoterTeamSumIncomeNew !== api.d.msgCenter_unread_minePromoterTeamSumIncomeLocal) {
            var content = '新的收入¥'+util.fen2yuan(api.d.msgCenter_unread_minePromoterTeamSumIncomeNew);
            this.headRefreshRef.setRefrshContent(content);
            api.save('msgCenter_unread_minePromoterTeamSumIncomeLocal', api.d.msgCenter_unread_minePromoterTeamSumIncomeNew);
            MessagePushServiceReceive.messageReq();
        }
    }
    promoterTopDataError = (status, resultCode, message, data) =>{

    }

    teamCountSuccess = (status, resultCode, message, data) =>{
        if(data){
            this.setState({teamCount:data});
        }
    }
    teamCountError = (status, resultCode, message, data) =>{
    }


    promoterIncomeSuccess = (status, resultCode, message, data) =>{
        if(data){
            this.setState({promoterIncome:data})
        }
    }
    promoterIncomeError = (status, resultCode, message, data) =>{

    }
    promoterMCountSuccess = (status, resultCode, message, data) =>{
        if(data){
            this.setState({promoterMCount:data})
        }
    }
    promoterMCountError = (status, resultCode, message, data) =>{

    }
    promoterTagListSuccess = (status, resultCode, message, data) =>{
        if(data){
            this.setState({promoterTagList:data})
        }
    }
    promoterTagListError = (status, resultCode, message, data) =>{

    }
    promoterCityListSuccess = (status, resultCode, message, data) =>{
        if(data){
            this.setState({promoterCityList:data})
        }
    }
    promoterCityListError = (status, resultCode, message, data) =>{

    }

    //////////////////////请求收入和企业数end
    topView =()=>{
        var topIncomAndMerchant = this.topIncomAndMerchant();
        return(
            <View style={{backgroundColor:"#ffffff"}}>
                <HeadRefreshItem ref={(ref)=>{this.headRefreshRef = ref}} ></HeadRefreshItem>
                <View style={[{marginTop:Display.w1(10),marginBottom:Display.w1(20),marginLeft:Display.w1(16),marginRight:Display.w1(16)}]}>
                    <View style={[{marginTop:Display.w1(15)}]}>
                        {topIncomAndMerchant}
                    </View>
                </View>
            </View>
        )
    }

    //测量高度
    selectLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.selectionHeight = y+Display.w1(45);
    }

    bottomView =()=>{
        var selected = this.state.promoterPartner;
        var textsty1= selected == 0? styles.fontTitle16:styles.fontNomal16;
        var textsty2= selected == 0? styles.fontNomal16:styles.fontTitle16;
        var num = 0;
        if(this.state.teamCount){
            num = this.state.teamCount;
        }
        return(
            <View>
                <View style={[styles.centerView,]}>
                    <View style={[styles.centerView,{opacity: 0.6,margin:Display.w1(10),backgroundColor:global_mainColor.mainColor,paddingLeft:Display.w1(10),paddingRight:Display.w1(10),height:Display.w1(20),borderRadius:Display.w1(10)}]}>
                        <TextView style={[styles.fontWhite12]}>旗下人数 {num}</TextView>
                    </View>
                </View>
                {/*<View style={{height:constant.WINDOW.height - this.selectionHeight}}>*/}
                {/**/}
                {/*</View>*/}
            </View>
        )
    }


    renderContentView = () => {
        var title = "代理团队";
        var topView = this.topView();
        var bottomView = this.bottomView();


        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={title}/>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent ={this.footView}
                    ListHeaderComponent={
                        <View>
                            <View>
                                {topView}
                            </View>
                            <View onLayout={this.selectLayout}>
                                {bottomView}
                            </View>
                        </View>
                    }

                    ListEmptyComponent={
                        this.state.isEmptyList ?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>:null
                    }
                    removeClippedSubviews={true}
                    ref={scrollView => this.scrollView = scrollView}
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
    };

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView  view={this.renderView} />
        );
    }

}
export default PromoterTeam;