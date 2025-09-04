'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    ScrollView,
    TouchableOpacity,
    FlatList,
    RefreshControl,
    Image,
    Clipboard,
    Easing,
    ListView, Dimensions,

} from 'react-native';

import Toast from "react-native-root-toast";
import DatePicker from "../component/DatePicker";

import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";
import NavView from '../core/NavView';
import UserView from "../core/UserView";

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import constant from "../core/constant";
import Display from "../core/Display";
import Divider from "../component/Divider";
import FooterView from "../component/FooterView";
import MerChantBankListItemPromoter from "./MerChantBankListItemPromoter";
import MinePromoterTeamPromoter from "./PromoterTeamPromoter";
import * as Animatable from 'react-native-animatable';
import NomalEmpty from "../empty/NomalEmpty";

class PromoterPartner extends NavView {

    constructor(props) {
        super(props);
        //时间
        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data  = this.props.navigation.state.params.data;
        }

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
            promoterMerchant:0,
            promoterTopData:null,
            merchantCount:0,
            teamCount:0,
            bottomListViewHeight:constant.WINDOW.width,
            viewLimit:false,
        };
        this.isLoadMore = false;
        this.more = false;
        this.pageLimit = 10;
        var myDate = new Date().getTime();
        this.today = util.format(myDate,"YYYYMMDD");
    }

    componentDidMount() {
        //获取推广员代理人状态  -1是无效状态，0是可申请，1是已成为代理人，2为审核中
        //api.biz_user_agent_partner_mine_status(this.promoterStatusSuccess,this.promoterStatusError);
        this.loadTopData();

    }
    componentWillUnmount(){
        if(this.timer){
            clearTimeout(this.timer);
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        var list = [];
        var count = 0;
        if (data) {
            list = data;
            count = data.length;
        }
        this.more = data.length == this.limit;
        this.isLoadMore = false;
        if(count == 0){
            this.setState({status:'content',isEmptyList:true, list : list, isRefreshing:false});
        }else{
            this.setState({status:'content',isEmptyList:false, list : list, isRefreshing:false});
        }

    };

    loadMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        if(!list){
            list = [];
        }
        if (data) {
            list = list.concat(data);
        }
        this.more = data.length == this.limit;
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(!this.more);
        }
        this.setState({status:'content', isEmptyList:false,list : list, isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content', isRefreshing:false});
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    };

    loadMerchant = (userId) =>{
        this.setState({isRefreshing:true});
        this.more = true;
        var id = "";
        if(this.data && this.data.id){
            id = this.data.id
        }
        if(!id){
            id = api.d.user.id;
        }
        this.skip = 0;
        this.limit = 20;
        this.isLoadMore = true;
        var startTime = null;
        if(this.state.startTime){
            startTime = util.format(this.state.startTime,"YYYYMMDD");
        }
        var endTime = null;
        if(this.state.endTime){
            endTime = util.format(this.state.endTime,"YYYYMMDD");
        }
        var cityId = null;
        if(this.state.promoterCityList && this.state.citySelected>=0 && this.state.promoterCityList[this.state.citySelected]){
            cityId = this.state.promoterCityList[this.state.citySelected].id;
        }
        var tagCode = null;
        if(this.state.promoterTagList && this.state.tagSelected >=0 && this.state.promoterTagList[this.state.tagSelected]){
            tagCode = this.state.promoterTagList[this.state.tagSelected].code;
        }
        api.biz_promoter_relation_user_merchant_list(id,this.skip*this.limit,this.limit,startTime,endTime,cityId,tagCode,this.loadSuccess,
            this.loadError);

    }
    loadMoreMerchant = (userId) =>{
        var id = "";
        if(this.data && this.data.id){
            id = this.data.id
        }
        if(!id){
            id = api.d.user.id;
        }
        this.skip = this.skip+1;
        this.limit = 20;
        this.isLoadMore = true;
        var startTime = null;
        if(this.state.startTime){
            startTime = util.format(this.state.startTime,"YYYYMMDD")
        }
        var endTime = null;
        if(this.state.endTime){
            endTime = util.format(this.state.endTime,"YYYYMMDD")
        }
        var cityId = null;
        if(this.state.promoterCityList && this.state.citySelected>=0 && this.state.promoterCityList[this.state.citySelected]){
            cityId = this.state.promoterCityList[this.state.citySelected].id;
        }
        var tagCode = null;
        if(this.state.promoterTagList && this.state.tagSelected >=0 && this.state.promoterTagList[this.state.tagSelected]){
            tagCode = this.state.promoterTagList[this.state.tagSelected].code;
        }
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        api.biz_promoter_relation_user_merchant_list(id,this.skip*this.limit,this.limit,startTime,endTime,cityId,tagCode,this.loadMoreSuccess,
            this.loadError);
    }
    flatListItem=(data)=>{
        var item = data.item;
        if(item){
            return(
                <View>
                    <MerChantBankListItemPromoter key={'a' + item.id} margin={Display.w(40)} onPress={this.select} data={item} />
                </View>
            )
        }
    }

    select = (item) => {
        if(item){
            if(item.merchantType && item.merchantType == '365'){
                return
            }
            this.openView("GuideRealEstate",{userId:item.userId, code:item.code});
        }
    };

    footView=()=>{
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
            this.loadMoreMerchant();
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

    topIncomAndMerchant = () =>{
        var selected = this.state.incomeMerchant;
        var iTotal = "0.00";
        var iYear = "0.00";
        var iQuarter = "0.00";
        var iYear1 = "0.00";
        var iQuarter1 = "0.00";
        if(this.state.promoterTopData && this.state.promoterTopData.income){
            var income = this.state.promoterTopData.income;
            iTotal = income.sum ? util.fen2yuan(income.sum):"0.00";
            iYear = income.sumUserYear ? util.fen2yuan(income.sumUserYear):"0.00";
            iQuarter = income.sumUserQuarter ? util.fen2yuan(income.sumUserQuarter):"0.00";
            iYear1 = income.sumLowerYear ? util.fen2yuan(income.sumLowerYear):"0.00";
            iQuarter1 = income.sumLowerQuarter ? util.fen2yuan(income.sumLowerQuarter):"0.00";
        }
        var mTotal = 0;
        var mYear = 0;
        var mQuarter = 0;
        var mYear1 = 0;
        var mQuarter1 = 0;
        if(this.state.promoterTopData && this.state.promoterTopData.merchant){
            var merchant = this.state.promoterTopData.merchant;

            mTotal = merchant.count ? merchant.count:0;
            mYear = merchant.countUserYear ? merchant.countUserYear:0;
            mQuarter = merchant.countUserQuarter ? merchant.countUserQuarter:0;

            mYear1 = merchant.countLowerYear ? merchant.countLowerYear:0;
            mQuarter1 = merchant.countLowerQuarter ? merchant.countLowerQuarter:0;

        }
        var textsty1= selected == 0? styles.fontTitle16:styles.fontNomal16;
        var textsty2= selected == 0? styles.fontNomal16:styles.fontTitle16;
        var name = "名称";
        if(this.data && this.data.name){
            name = this.data.name;
        }
        var headImg = null;
        if(this.data && this.data.headimg){
            headImg = this.data.headimg;
        }

        var agentSettleAble = this.data ? this.data.settleAble : false;

        var reqNum = 0;
        if(api.d.minYearCount){
            reqNum = api.d.minYearCount;
        }
        var percent = 0;
        if(reqNum > 0){
            percent = mYear/reqNum;
        }

        if(percent>1){
            percent = 1;
        }

        let partName = "代理人";
        if(this.data && this.data.partner == 1){
            if(this.data.star!=null && this.data.star == 1){
                partName = "掌创之星";
            }

        }

        return(
            <View style={{width:Display.w1(345)}}>
                <View style={[styles.line]}>
                    <View>
                        {
                            headImg ?
                                <Image  style={{borderRadius:4,width:Display.w1(45),height:Display.w1(45)}} source={api.toSource(headImg)}></Image>:
                                <View style={{backgroundColor:"#eeeeee",borderRadius:4,width:Display.w1(45),height:Display.w1(45)}}></View>
                        }
                    </View>
                    <View style={{marginLeft:Display.w1(10),flex:1}}>
                        <View style={[styles.line,styles.middle]}>
                            <TextView style={[styles.fontDeep16]}>{name}</TextView>
                        </View>
                        <View style={[styles.line,styles.middle,{flex:1,marginTop:4}]}>
                            {
                                this.data && this.data.partner == 1?
                                    <View style={[styles.middle,styles.line]}>
                                        <TextView style={{color:"#f9cc81",fontSize:12,paddingLeft:4,paddingRight:4}}>{partName}</TextView>
                                        {
                                            partName == "代理人" ?
                                                <View style={[styles.centerView, {
                                                    opacity: 0.8,
                                                    margin: Display.w1(10),
                                                    backgroundColor: global_mainColor.mainColor,
                                                    paddingLeft: Display.w1(8),
                                                    paddingRight: Display.w1(8),
                                                    height: Display.w1(16),
                                                    borderRadius: Display.w1(10)
                                                }]}>
                                                    <TextView style={[styles.fontWhite10]}>{agentSettleAble ? "正式":"临时"}</TextView>

                                                </View>:null
                                        }

                                    </View>
                                    :
                                    <View style={[styles.line,styles.middle,{flex:1}]}>
                                        {
                                            reqNum > 0 ?
                                                <View style={[styles.line,styles.middle,{flex:1}]}>
                                                    <View style={[styles.flex,styles.line,styles.middle,{flex:1}]}>
                                                        <TextView style={[styles.fontBlue12,{marginRight:4}]}>推广员</TextView>
                                                        <View style={{borderWidth:1,borderColor:global_mainColor.mainColor,borderRadius:Display.w1(2),width:Display.w1(50),height:Display.w1(4)}}>
                                                            <View style={{width:Display.w1(percent*50),height:Display.w1(2),backgroundColor:global_mainColor.mainColor}}></View>
                                                        </View>
                                                        <TextView style={[styles.fontBlue10,{padding:4}]}>年费{mYear}/{reqNum}</TextView>
                                                    </View>
                                                </View>:null
                                        }
                                    </View>
                            }

                        </View>
                    </View>

                </View>
                <View style={[styles.line,styles.middle,{marginTop:Display.w1(15)}]}>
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
                            <View style={[styles.line]}>
                                <View style={[{flex:1}]}>
                                    <TextView style={[styles.fontNomal12]}>TA给我的年费收益</TextView>

                                    <View style={[styles.line,styles.middle,{marginTop:4}]}>
                                        <TextView style={[styles.fontTitle18]}>{iYear}</TextView>
                                        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>元</TextView>
                                    </View>
                                </View>
                                {/*<View style={[{flex:1}]}>*/}
                                {/*    <TextView style={[styles.fontNomal12]}>TA给我的季费收益</TextView>*/}
                                {/*    <View style={[styles.line,styles.middle,{marginTop:4}]}>*/}
                                {/*        <TextView style={[styles.fontTitle18]}>{iQuarter}</TextView>*/}
                                {/*        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>元</TextView>*/}
                                {/*    </View>*/}

                                {/*</View>*/}
                                <View style={[{flex:0.5}]}>
                                </View>
                            </View>
                            <View style={[styles.line,{marginTop:Display.w1(10)}]}>
                                <View style={[{flex:1}]}>
                                    <TextView style={[styles.fontNomal12]}>TA二级给我的年费收益</TextView>

                                    <View style={[styles.line,styles.middle,{marginTop:4}]}>
                                        <TextView style={[styles.fontTitle18]}>{iYear1}</TextView>
                                        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>元</TextView>
                                    </View>
                                </View>
                                {/*<View style={[{flex:1}]}>*/}
                                {/*    <TextView style={[styles.fontNomal12]}>TA二级给我的季费收益</TextView>*/}
                                {/*    <View style={[styles.line,styles.middle,{marginTop:4}]}>*/}
                                {/*        <TextView style={[styles.fontTitle18]}>{iQuarter1}</TextView>*/}
                                {/*        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>元</TextView>*/}
                                {/*    </View>*/}

                                {/*</View>*/}
                                <View style={[{flex:0.5}]}>
                                </View>
                            </View>
                        </View>:
                        <View style={[{marginTop:Display.w1(15)}]}>
                            <View style={[styles.line]}>
                                <View style={[{flex:1}]}>
                                    <TextView style={[styles.fontNomal12]}>TA的年费入驻</TextView>
                                    <View style={[styles.line,styles.middle]}>
                                        <TextView style={[styles.fontTitle18]}>{mYear}</TextView>
                                        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>家</TextView>
                                    </View>
                                </View>
                                {/*<View style={[{flex:1}]}>*/}
                                {/*    <TextView style={[styles.fontNomal12]}>TA的季费入驻</TextView>*/}
                                {/*    <View style={[styles.line,styles.middle]}>*/}
                                {/*        <TextView style={[styles.fontTitle18]}>{mQuarter}</TextView>*/}
                                {/*        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>家</TextView>*/}
                                {/*    </View>*/}
                                {/*</View>*/}
                                <View style={[{flex:0.5}]}>
                                </View>
                            </View>
                            <View style={[styles.line,{marginTop:Display.w1(10)}]}>
                                <View style={[{flex:1}]}>
                                    <TextView style={[styles.fontNomal12]}>TA二级的年费入驻</TextView>
                                    <View style={[styles.line,styles.middle]}>
                                        <TextView style={[styles.fontTitle18]}>{mYear1}</TextView>
                                        <TextView style={[styles.fontNomal12,{paddingLeft:4}]}>家</TextView>
                                    </View>
                                </View>
                                {/*<View style={[{flex:1}]}>*/}
                                {/*    <TextView style={[styles.fontNomal12]}>TA二级的季费入驻</TextView>*/}
                                {/*    <View style={[styles.line,styles.middle]}>*/}
                                {/*        <TextView style={[styles.fontTitle18]}>{mQuarter1}</TextView>*/}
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
        var id = "";
        if(this.data && this.data.id){
            id = this.data.id
        }

        var mineId = ""
        if(api.d.user){
            mineId = api.d.user.id;
        }
        this.skip = 0;
        this.index = 0;
        this.limit = 20;
        this.roleStatus = 0;

        // //推广员收入
        // api.biz_promoter_relation_partner_income(id,this.promoterIncomeSuccess,this.promoterIncomeError);
        // //推广员推广商家数量
        // api.biz_promoter_relation_partner_merchant_count(id,this.promoterMCountSuccess,this.promoterMCountError);

        api.biz_promoter_relation_user_lower_info(mineId,id,this.promoterTopDataSuccess,this.promoterTopDataError);
        //推广员推广商家分类
        api.biz_promoter_relation_user_tag_list(id,this.promoterTagListSuccess,this.promoterTagListError);
        //推广员推广商家城市
        api.biz_promoter_relation_user_city_list(id,this.promoterCityListSuccess,this.promoterCityListError);
        api.biz_promoter_relation_user_merchant_count(id,this.merchantCountSuccess,this.merchantCounttError);
        api.biz_promoter_relation_user_lower_team_count(mineId,id,this.teamCountSuccess,this.teamCountError);

        this.loadMerchant(id);

        //api.biz_promoter_relation_user_lower_team_list(mineId,id,this.pageIndex*this.pageLimit,this.pageLimit,this.loadSuccess,this.loadError)

    }



    promoterTopDataSuccess = (status, resultCode, message, data) =>{
        if(data){
            this.setState({promoterTopData:data});
        }
    }
    promoterTopDataError = (status, resultCode, message, data) =>{

    }


    merchantCountSuccess = (status, resultCode, message, data) =>{
        if(data){
            this.setState({merchantCount:data});
        }
    }
    merchantCounttError = (status, resultCode, message, data) =>{

    }
    teamCountSuccess = (status, resultCode, message, data) =>{
        if(resultCode && resultCode == 'biz.promoter.relation.user.team.count.disable.success'){
            this.setState({viewLimit:true});
        }
        if(data){
            this.setState({teamCount:data})
        }
    }
    teamCountError = (status, resultCode, message, data) =>{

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
            <View>
                <View style={[{marginTop:Display.w1(10),marginLeft:Display.w1(16),marginRight:Display.w1(16)}]}>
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
        this.selectionHeight = y+Display.w1(40);
        this.setState({bottomListViewHeight:Dimensions.get('window').height - this.selectionHeight-Display.w1(45)});
    }
    //时间和条件选择view
    selectionView =()=>{
        var custom = this.state.tagSelected<0 && this.state.citySelected<0 && this.state.startTime==null && this.state.endTime==null;
        var statT =this.state.startTime ? util.format(this.state.startTime, 'YYYY-MM-DD'):'起始日期';
        var endT =this.state.endTime ? util.format(this.state.endTime, 'YYYY-MM-DD'):'结束日期';
        return(
            <TouchableOpacity onPress={
                ()=>{
                    this.setState({showConditionView:!this.state.showConditionView});
                }
            }  style={[styles.line,styles.middle,{height:Display.w1(45),paddingLeft:Display.w1(15),paddingRight:Display.w1(15),backgroundColor:"#ffffff"}]}>
                <View style={[styles.line,styles.centerView,{backgroundColor:global_mainColor.mainColor,width:Display.w1(48),height:Display.w1(20),borderRadius:Display.w1(10)}]}>
                    <TextView style={[styles.fontWhite12,{marginRight:Display.w1(4)}]}>{custom?"总览":"自定"}</TextView>
                    <Image style={{tintColor:"#ffffff",width:Display.w1(6),height:Display.w1(6)}} source={require("../img/sortDown.png")}></Image>
                </View>
                <View style={{marginLeft:Display.w1(15)}}>
                    <TextView style={[styles.fontNomal12]}>{statT} 至 {endT}</TextView>
                </View>
                <View style={{flex:1}}></View>
                <View style={[styles.line,styles.middle]}>
                    <Image style={{marginRight:Display.w1(6),width:Display.w1(12),height:Display.w1(12)}} source={require("../img/filtrate.png")}></Image>
                    <TextView style={[styles.fontNomal16]}>筛选</TextView>
                </View>
            </TouchableOpacity>
        )
    }

    //城市数据结构view
    cityItemView = (data) =>{
        if(!data){
            return <View/>;
        }
        var selected = data.selected;
        var name = data.name;
        var textStyle = selected ? styles.fontBlue14:styles.fontDeep14;
        return(
            <TouchableOpacity onPress={
                ()=>{this.setState({citySelected:data.index})}
            }  style={[styles.centerView,{backgroundColor:selected ? "#bbdbfb":"#eeeeee",marginBottom:Display.w1(10),marginRight:Display.w1(8),borderRadius:4,height:Display.w1(28),width:Display.w1(80)}]}>
                <TextView style={[textStyle]}>{name}</TextView>
            </TouchableOpacity>
        )
    }

    tagsItemView = (data)=>{
        if(!data){
            return <View/>;
        }
        var selected = data.selected;
        var name = data.name;
        var textStyle = selected ? styles.fontBlue14:styles.fontDeep14;
        return(
            <TouchableOpacity onPress={
                ()=>{this.setState({tagSelected:data.index})}
            } style={[styles.centerView,{backgroundColor:selected ? "#bbdbfb":"#eeeeee",marginBottom:Display.w1(10),marginRight:Display.w1(8),borderRadius:4,height:Display.w1(28),width:Display.w1(80)}]}>
                <TextView style={[textStyle]}>{name}</TextView>
            </TouchableOpacity>
        )
    }

    startSelectTime = (d) =>{
        if(this.state.endTime && d.getTime() > this.state.endTime.getTime()){
            this.setState({startTime: this.state.endTime, endTime:d});
        } else {
            this.setState({startTime: d});
        }
    }

    endSelectTime = (d) =>{
        if(this.state.startTime && d.getTime() < this.state.startTime.getTime()){
            this.setState({startTime: d, endTime:this.state.startTime});
        } else {
            this.setState({endTime: d});
        }
    }

    bottomView =()=>{
        //筛选
        var num = 0
        if(this.state.merchantCount){
            num = this.state.merchantCount;
        }
        var promoterNum = 0;
        if(this.state.teamCount){
            promoterNum = this.state.teamCount;
        }
        var selectionView = this.selectionView();
        var selected = this.state.promoterMerchant;
        var textsty1= selected == 0? styles.fontTitle16:styles.fontNomal16;
        var textsty2= selected == 0? styles.fontNomal16:styles.fontTitle16;

        return(
            <View style={[{backgroundColor:"#f4f4f4"}]}>
                <View style={[styles.line,styles.middle,{height:Display.w1(45),backgroundColor:"#ffffff",paddingTop:Display.w1(15),paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}]}>
                    <TouchableOpacity onPress={
                        ()=>{this.setState({promoterMerchant:0})}
                    } style={[styles.centerView]}>
                        <TextView style={[textsty1]}>入驻企业</TextView>
                        <View style={[{marginTop:4,backgroundColor:selected == 0 ? global_mainColor.mainColor:"#ffffff",borderRadius:4,height:Display.w1(4),width:Display.w1(20)}]}></View>
                    </TouchableOpacity>
                    {
                        !this.state.viewLimit ?
                            <TouchableOpacity onPress={
                                ()=>{this.setState({promoterMerchant:1})}
                            } style={[styles.centerView,{marginLeft:Display.w1(30)}]}>
                                <TextView style={[textsty2]}>旗下推广员</TextView>
                                <View style={[{marginTop:4,backgroundColor:selected != 0 ? global_mainColor.mainColor:"#ffffff",borderRadius:4,height:Display.w1(4),width:Display.w1(20)}]}></View>
                            </TouchableOpacity>:null
                    }

                </View>
                {
                    selected == 0 ?
                        <View>
                            {
                                <View>
                                    {selectionView}
                                </View>
                            }
                            <View style={{height:this.state.bottomListViewHeight}}>
                                <View style={[styles.centerView,]}>
                                    <View style={[styles.centerView,{opacity: 0.6,margin:Display.w1(10),backgroundColor:global_mainColor.mainColor,paddingLeft:Display.w1(10),paddingRight:Display.w1(10),height:Display.w1(20),borderRadius:Display.w1(10)}]}>
                                        <TextView style={[styles.fontWhite12]}>入驻 {num} 家</TextView>
                                    </View>
                                </View>
                                <FlatList
                                    renderItem={this.flatListItem}
                                    data={this.state.list}
                                    keyExtractor={this._keyExtractor}
                                    ListFooterComponent ={this.footView}
                                    ListEmptyComponent={
                                        this.state.isEmptyList ?
                                            <NomalEmpty noticeString={'没有该条件的结果噢'}/>:null
                                    }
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

                        </View>:
                        <View>
                            {
                                !this.state.viewLimit ?
                                    <View style={{height:constant.WINDOW.height - this.selectionHeight}}>
                                        <View style={[styles.centerView,]}>
                                            <View style={[styles.centerView,{opacity: 0.6,margin:Display.w1(10),backgroundColor:global_mainColor.mainColor,paddingLeft:Display.w1(10),paddingRight:Display.w1(10),height:Display.w1(20),borderRadius:Display.w1(10)}]}>
                                                <TextView style={[styles.fontWhite12]}>旗下人数 {promoterNum}</TextView>
                                            </View>
                                        </View>
                                        <MinePromoterTeamPromoter userId={this.data? this.data.id:null}/>
                                    </View>:null
                            }
                        </View>


                }

            </View>
        )
    }
    //筛选的框
    conditionView =()=>{
        var height= Dimensions.get('window').height - this.selectionHeight-Display.w1(45);

        var arrc = this.state.promoterCityList? this.state.promoterCityList:[];
        var arrt = this.state.promoterTagList ? this.state.promoterTagList:[];
        for(var i= 0;i<arrc.length;i++){
            let index = i;
            arrc[i].index = index;
            if(i ==  this.state.citySelected){
                arrc[i].selected = true;
            }else{
                arrc[i].selected = false;
            }
        }
        for(var i= 0;i<arrt.length;i++){
            let index = i;
            arrt[i].index = index;
            if(i ==  this.state.tagSelected){
                arrt[i].selected = true;
            }else{
                arrt[i].selected = false;
            }
        }
        var arrCities = this.ds.cloneWithRows(arrc);
        var arrTags = this.ds.cloneWithRows(arrt);
        var statT =this.state.startTime ? util.format(this.state.startTime, 'YYYY-MM-DD'):'起始日期';
        var endT =this.state.endTime ? util.format(this.state.endTime, 'YYYY-MM-DD'):'结束日期';

        return(
            <Animatable.View  animation={this.makeZoomInTranslation('translateY', -60)} style={[styles.absolute,{top:this.selectionHeight+Display.w1(45),height:height}]}>
                <ScrollView style={[{height:height-Display.w1(44),backgroundColor:"#ffffff"}]}>
                    <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}}>
                        <View style={[styles.line,styles.middle,{height:Display.w1(36)}]}>
                            <TextView style={[styles.fontNomal14]}>时间</TextView>
                        </View>
                        <View style={[styles.line,styles.middle,styles.center,styles.padding8,{width:constant.WINDOW.width}]}>
                            <View style={[styles.center,{width:constant.WINDOW.width/3}]}>
                                <View style={[styles.line,styles.center,styles.middle,styles.padding8,{width:constant.WINDOW.width/3}]}>
                                    <DatePicker ref={(ref)=>{ this.startT = ref;}} initText={statT} touchCallback={()=>{this.setState({startSelected:true})}} time={this.state.startTime} color={this.state.startSelected? global_mainColor.mainColor:'#323232'} fontSize={16} onSelect={this.startSelectTime}/>
                                </View>
                                <Divider backgroundColor={this.state.startSelected? global_mainColor.mainColor:'#f4f4f4'}/>
                            </View>
                            <TextView>至</TextView>
                            <View style={[styles.center,{width:constant.WINDOW.width/3}]}>
                                <View style={[styles.line,styles.center,styles.middle,styles.padding8,{width:constant.WINDOW.width/3}]}>
                                    <DatePicker ref={(ref)=>{ this.endT = ref;}} initText={endT} touchCallback={()=>{this.setState({startSelected:false})}} time={this.state.endTime} color={this.state.startSelected? '#323232':global_mainColor.mainColor} fontSize={16} onSelect={this.endSelectTime}/>
                                </View>
                                <Divider backgroundColor={this.state.startSelected? '#f4f4f4':global_mainColor.mainColor}/>
                            </View>
                        </View>

                        <View style={[styles.line,styles.middle,{height:Display.w1(36)}]}>
                            <TextView style={[styles.fontNomal14]}>推广的城市</TextView>
                        </View>
                        {
                            arrc.length>0?
                                <ListView dataSource={arrCities}
                                          renderRow={(data) => { return (this.cityItemView(data)) }}
                                          enableEmptySections={true} removeClippedSubviews={false}
                                          contentContainerStyle={{flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:constant.WINDOW.width}}
                                          scrollEnabled={false}
                                          initialListSize={arrc.length}
                                />:
                                <View style={{margin:Display.w1(10)}}>
                                    <TextView style={[styles.fontNomal14]}>暂未有可选城市</TextView>
                                </View>
                        }
                        <View style={[styles.line,styles.middle,{height:Display.w1(36)}]}>
                            <TextView style={[styles.fontNomal14]}>推广的分类</TextView>
                        </View>
                        {
                            arrt.length>0?
                                <ListView dataSource={arrTags}
                                          renderRow={(data) => { return (this.tagsItemView(data)); }}
                                          enableEmptySections={true} removeClippedSubviews={false}
                                          contentContainerStyle={{flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:constant.WINDOW.width}}
                                          scrollEnabled={false}
                                          initialListSize={arrt.length}
                                />:
                                <View style={{margin:Display.w1(10)}}>
                                    <TextView style={[styles.fontNomal14]}>暂未有可选分类</TextView>
                                </View>
                        }

                    </View>
                </ScrollView>
                <Divider/>
                <View style={[styles.line,{height:Display.w1(44)}]}>
                    <TouchableOpacity onPress={
                        ()=>{
                            this.setState({tagSelected:-1,citySelected:-1,startTime:null,endTime:null});
                            // if(this.timer){
                            //     clearTimeout(this.timer);
                            //     this.timer = setTimeout(this.loadMerchant,100);
                            // }else{
                            //     this.timer = setTimeout(this.loadMerchant,100);
                            // }
                        }
                    } style={[styles.centerView,{flex:1,height:Display.w1(44),backgroundColor:"#ffffff"}]}>
                        <TextView style={[styles.fontDeep16]}>重置</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={
                        ()=>{
                            this.setState({showConditionView:false})
                            this.loadMerchant();
                        }
                    } style={[styles.centerView,{flex:1,height:Display.w1(44),backgroundColor:global_mainColor.mainColor}]}>
                        <TextView style={[styles.fontWhite16]}>完成</TextView>
                    </TouchableOpacity>
                </View>
                <Divider/>
            </Animatable.View>

        )
    }


    renderContentView = () => {
        var title = "推广员详情";
        if(this.data && this.data.partner == 1){
            title = "代理人详情";
            if(this.data.start != null && this.data.start == 1){
                title = "掌创之星详情";
            }
        }
        var topView = this.topView();
        var conditionView = this.conditionView();
        var bottomView = this.bottomView();
        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={title}/>
                <View style={{backgroundColor:"#ffffff"}}>
                    {topView}
                </View>
                <View onLayout={this.selectLayout}>
                    {bottomView}
                </View>
                {
                    this.state.showConditionView ?
                        conditionView:null
                }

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
export default PromoterPartner;
