/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter, Linking, Dimensions, Clipboard} from "react-native";
import Toast from "react-native-root-toast";
import press from "../core/press";
import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";
import ImageCache from "../component/ImageCache"
import TextView from "../component/TextView";
import Display from "../core/Display";
import ArrowRight from "../component/ArrowRight";
import GroupGoodsDetail from "../group/GroupGoodsDetail";
import MerchantsChannelCooperator from "../channel/MerchantsChannelCooperator";
import CustomerOrderDetail from "../order/CustomerOrderDetail";
import IndustryConstant from "../industry/IndustryConstant";
import MerchantOrderDetail from "../order/MerchantOrderDetail";
import * as MessageUtil from "./MessageUtil";
import constant from "../core/constant";
import NavView from "../core/NavView";

import {connect} from "react-redux";

class MessageServiceItem extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            data:this.props.data,
            bShowMore:false,
            isRead:this.props.data ? this.props.data.isRead : 1,
        };
    }

    static defaultProps = {
        data:null,
        onPressDel:null,
        onPress:null,
        popMainMine:null,
    };

    props : {
        data:any,
        onPressDel:PropTypes.func,
        onPress:PropTypes.func,
        popMainMine:PropTypes.func,
    };

    componentDidMount() {
    }

    openMerchant = (code) => {
        //DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GuideRealEstate', options:{code:code}});
        util.touchRouterWechat(code,'home',  {code:code});

    }

    copyStr =(str)=>{
        if(str){
            Clipboard.setString(str);
            Toast.show('已复制！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    openDetail = () => {
        //消除红点
        if (this.state.isRead == 0) {
            this.setState({isRead:1});
        }

        var data = this.state.data;
        if (!data) {
            return null;
        }
        if (this.props.onPress) {
            this.props.onPress(data);
        }

        var jsonData = null;
        try{
            if (data.json) {
                jsonData = util.jsonParse(data.json);
            }
        }catch (e) {

        }

        if (data.msgType == 'msg.type.clerk') {
            //有人申请了您的企业名片
            if (data.type == 'clerkApply') {
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantsChannelPendingNotice", options:{
                        merchantCode:jsonData && jsonData.merchantCode ? jsonData.merchantCode:'',
                        jumpTabName:'MerchantsChannelPendingNoticeClerkApplyList'
                }});
            }
            //您申请的的企业名片已经通过了 您申请的的企业名片已被拒绝//|| data.type == 'clerkApplyDisagree'
            else if (data.type == 'clerkApplyAgree' ) {
                if(jsonData && jsonData.clerkId){

                    //是否是商家roleMerchant
                    if(data.roleMerchant && data.roleMerchant == 1){
                        if (jsonData.styleType && data.styleType !== "default") {
                            //util.onPressMerchantCardDetails({id:jsonData.clerkId, merchantCode:jsonData.merchantCode,styleType:jsonData.styleType});
                            util.touchRouterWechat(jsonData.merchantCode,'clerk',{id:jsonData.clerkId, merchantCode:jsonData.merchantCode,styleType:jsonData.styleType});
                        }else {
                            //DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantCardHolderDetails",options:{clerkId:jsonData.clerkId}});
                            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'WorkCard', options:{id:jsonData.clerkId,merchantCode:jsonData.merchantCode,isMind:false}});
                        }
                    }else{
                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"WorkCard",options:{id:jsonData.clerkId,merchantCode:jsonData.merchantCode}});
                    }
                }
            }
        }else if (data.msgType == 'msg.type.checkin') {
            //您的企业入驻缴费成功，等待审核  您的企业拒绝入驻!  您的企业入驻成功
            if (api.d.user) {
                if (data.type == 'merchantPay' || data.type == 'merchantCheckIn' || data.type == 'merchantDisagree' || data.type == 'merchantCheckInAgree' || data.type == 'merchantCheckInApply'
                    || data.type == 'merchantPayRenew' || data.type == 'merchantPayUpgrade') {

                    if(this.props.popMainMine){
                        this.props.popMainMine(constant.BUSINESS);
                    }else{
                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MineMerchantManage"});
                    }
                    //this.popHome(constant.BUSINESS);
                }
            }
        }else if (data.msgType == 'msg.type.other') {
            // 个人代理申请被拒绝  个人代理申请被通过  推广申请通过
            if (data.type == 'partnerDisagree' || data.type == 'partnerAgree' || data.type == 'promoterAgree' || data.type == 'partnerInvalid') {
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MinePromoter"});
            }else if (data.type == 'certificationCheckPass' || data.type == 'certificationCheckRefuse') {
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MineAuthc"});
            }
            // 推广申请拒绝
            else if (data.type == 'promoterDisagree') {
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MinePromoterApply"});
            }else if(data.type && data.type == 'type_income'){
                // console.log(JSON.stringify(data));
                // DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MineWallet"});
                //DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"WalletSettlementCardHistoryDetail",options:{data:data}});

            }

        }else if (data.msgType == 'msg.type.product') {
            // 新货源上架 新增仓储 货源下架 货源已取消(删除) 修改货源信息 修改货源价格
            if (data.type == 'selfToAgentProduct' || data.type == 'newProduct' || data.type == 'closeProduct' || data.type == 'disableProduct'
                || data.type == 'updateProductInfo' || data.type == 'updateProductPrice'
            ) {
                if (jsonData) {
                    DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"GroupGoodsDetail", options:{productCode:jsonData.code}})
                }
            }
            //成功提交商品代理申请
            else if (data.type == 'newProductAgent') {
                if (jsonData && api.d.user) {
                    //storeCode(被动方)
                    if (jsonData.storeCode == api.d.user.merchantCode) {
                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantsChannelPendingNotice", options:{jumpTabName:'MerchantsChannelApplicationAgency'}});
                    }else {
                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"GroupGoodsManagement", options:{jumpTabName:'PageAgentGoods'}});
                    }
                }
            }
            //申请代理同意
            else if (data.type == 'productAgentAccepted') {
                if (jsonData && api.d.user) {
                    if (jsonData.storeCode == api.d.user.merchantCode) {
                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantsChannelCooperator", options:{jumpTabIndex:1}});
                    }else {
                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"GroupGoodsManagement", options:{jumpTabName:'PageAgentGoods'}});
                    }
                }
            }
        }else if (data.msgType == 'msg.type.event') {
            //发布活动
            if (data.type == 'newEvent' || data.type == 'updateEventPrice') {
                if (jsonData && jsonData.code && jsonData.typeCode && (jsonData.typeCode == 'original' || jsonData.typeCode == 'universalRebate' || jsonData.typeCode == 'inreward')) {

                    const { code, typeCode } = jsonData
                    let externData = jsonData.productTypeCode === 'estate'?  {
                        eventCode: code,
                        typeCode: typeCode
                    }: {typeCode: typeCode}
                    let options = Object.assign({data: jsonData}, externData )
                    // DeviceEventEmitter.emit('NavView', {
                    //     func: 'navigate',
                    //     name: util.judgeIsEstate(jsonData.productTypeCode),
                    //     options: options
                    // })

                    if(jsonData.merchantCode){
                        util.touchRouterWechat(jsonData.merchantCode, 'event', options);
                    }else{
                        DeviceEventEmitter.emit('NavView', {
                            func: 'navigate',
                            name: util.judgeIsEstate(jsonData.productTypeCode),
                            options: options
                        })
                    }

                    // DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantProduct", options:{eventCode:jsonData.code, typeCode:jsonData.typeCode}});
                }
            }else if(data.type == 'eventTicket'){
                MessageUtil.jumpCheckin(jsonData);
            }
        }else if (data.msgType == 'msg.type.order') {
            // 支付成功 发货 核销/确认收货 签收
            if (data.type == 'pay' || data.type == 'submit_tracking_num' || data.type == 'finish' || data.type == 'sign' || data.type == 'cancel') {
                if (jsonData && jsonData.orderCode) {
                    if (jsonData.role == 'customer') {
                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"CustomerOrderDetail", options:{orderCode:jsonData.orderCode}});
                    }else if (jsonData.role == 'store') {
                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantOrderDetail", options:{orderCode:jsonData.orderCode}});
                    }
                }
            }
        }else if (data.msgType == 'msg.type.productagent' && api.d.user) {
            //成功提交商品代理申请
            if (data.type == 'newProductAgent') {
                if (jsonData && api.d.user) {
                    //storeCode(被动方)
                    if (jsonData.storeCode == api.d.user.merchantCode) {
                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantsChannelPendingNotice", options:{jumpTabName:'MerchantsChannelApplicationAgency'}});
                    }else {
                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"GroupGoodsManagement", options:{jumpTabName:'PageAgentGoods'}});
                    }
                }
            }//申请代理同意
            else if (data.type == 'productAgentAccepted') {
                if (jsonData && api.d.user) {
                    if (jsonData.storeCode == api.d.user.merchantCode) {
                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantsChannelCooperator", options:{jumpTabIndex:1}});
                    }else {
                        DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"GroupGoodsManagement", options:{jumpTabName:'PageAgentGoods'}});
                    }
                }
            }
        }else if (data.msgType == 'msg.type.collect'){
            if(jsonData && jsonData.data){
                let d = jsonData.data;
                if(d.userId && d.customerId && d.merchantCode){
                    DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"Statistics",
                        options:{userId:d.userId,customerId:d.customerId,merchantCode:d.merchantCode}
                    });
                }else{
                    DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"Statistics", options:{clerkId:d.clerkId}});
                }
            }

        }else if(data.msgType == 'msg.type.news'){
            if(jsonData && jsonData.data && jsonData.data.newsId){
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantNewsDetail", options:{newsId:jsonData.data.newsId,code:jsonData.data.merchantCode}});
            }
        }
        else if (data.msgType == 'msg.type.siegn') {
            //电子签章状态
            if (api.d.user) {
                const {switchModeReducer} = this.props;
                if (switchModeReducer && switchModeReducer == constant.BUSINESS) {
                    DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"PersonalProtocolSign"});
                } else {
                    DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"ProtocolSign", options:{showTitleBar:true}});
                }
            }
        }else if (data.msgType == 'msg.type.merchant') {
            if (data.type == "merchantChangeAuditDisagree") {
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantInfoAuditEdit"});
            }else if (data.type == "merchantChangeAuditAgree") {
                if(jsonData && jsonData.code){
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:"GuideRealEstate", options:{userId:api.d.user.id, code:jsonData.code}});
                }
            }
        }
    }

    deleteOnPressLong = () => {
        //长按复制
        if(this.state.data && this.state.data.content){
            this.copyStr(this.state.data.content)
        }

        if (this.props.onPressDel && this.state.data) {
            this.props.onPressDel(this.state.data.id);
        }
    }

    //货源代理
    productAgentItem = (data) => {
        var jsonData = null;
        try {
            if (data.json) {
                jsonData = util.jsonParse(data.json);
            }
        }catch (e) {

        }

        if (!jsonData) {
            return null;
        }

        var imgSource = null;
        if(jsonData.fileJson){
            var fileJsonData = null;
            fileJsonData = util.jsonParse(jsonData.fileJson);
            if (fileJsonData && fileJsonData.illustration && fileJsonData.illustration[0]) {
                imgSource = api.toSource(fileJsonData.illustration[0]);
            }
        }

        var priceStr = '';
        if (jsonData.minPrice) {
            priceStr = util.fen2yuan(jsonData.minPrice, true);
        }
        if (jsonData.maxPrice) {
            if (jsonData.minPrice && jsonData.minPrice !== jsonData.maxPrice) {
                priceStr += ' - ' + util.fen2yuan(jsonData.maxPrice, true);
            }else {
                priceStr = util.fen2yuan(jsonData.maxPrice, true);
            }
        }
        var typeCodeName = '';
        if (jsonData.typeCode && jsonData.typeCode == 'logistics') {
            typeCodeName = '物流商品';
        }else if (jsonData.typeCode && jsonData.typeCode == 'service') {
            typeCodeName = '到店商品';
        }

        return (
            <View>
                <View style={[styles.line]}>
                    {
                        imgSource ?
                            <ImageCache source={imgSource} borderRadius={3} width={Display.w1(90)} height={Display.w1(90)}/>
                            :null
                    }
                    <View style={{marginLeft:Display.w1(15), flex:1}}>
                        <View style={[styles.line, styles.middle]}>
                            {
                                jsonData.name ?
                                    <TextView style={{fontSize:14, color:'#323232', width:Display.w1(200)}} numberOfLines={2}>{jsonData.name}</TextView>:null
                            }
                        </View>
                        <View style={[styles.line, styles.middle]}>
                            {
                                jsonData.description ?
                                    <TextView style={{fontSize:14, color:'#323232', width:Display.w1(200)}} numberOfLines={2}>{jsonData.description}</TextView>:null
                            }
                        </View>

                        <View style={styles.flex}/>
                        <View style={[styles.line, styles.middle]}>
                            {
                                priceStr.length > 0 ?
                                    <TextView style={{fontSize:14, color:'#fb5c56', fontWeight:'500', marginTop:Display.w1(10)}}>¥{priceStr}</TextView>:null
                            }
                            <View style={styles.flex}/>
                            {
                                typeCodeName ?
                                    <View style={[styles.centerView,{borderRadius:3, borderWidth:1, borderColor:'#fb5c56', padding:2}]}>
                                        <TextView style={{fontSize:12, color:'#fb5c56'}}>{typeCodeName}</TextView>
                                    </View>:null
                            }
                        </View>
                    </View>
                </View>
                {
                    data.content?
                        <View style={[styles.line, styles.middle,{height:Display.w1(30)}]}>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}} numberOfLines={2}>{data.content}</TextView>
                        </View>:null
                }
            </View>
        );
    }
    //打赏信息
    giftReceiveItem = (data) => {
        var jsonData = null;
        try {
            if (data.json) {
                jsonData = util.jsonParse(data.json);
            }
        }catch (e) {
        }

        if (!jsonData) {
            return null;
        }

        var imgSource = null;


        var priceView=null;
        var giftView=null;
        var toUserNickname="";
        var toUserName="";
        //打赏收入
        if(data.type=="giftReceive"){
            if (jsonData.receiveAmountYuan>0) {
                priceView=<TextView style={{fontSize:16, color:'#fb5c56', fontWeight:'500'}}>+¥{jsonData.receiveAmountYuan}</TextView>
            }
            if(jsonData.sumToday){
                var sumToday=util.fen2yuan(jsonData.sumToday);
                giftView=<TextView style={{fontSize:12, color:'#37424D', width:Display.w1(200)}} numberOfLines={2}>今天第{jsonData.countToday}笔收款,共计￥{sumToday}元</TextView>;
            }
            if (jsonData.fromUserNickname) {
                toUserNickname=jsonData.fromUserNickname;
            }
            //if(jsonData.fromUserId) toUserName="ID:"+jsonData.fromUserId;
            if(jsonData.fromUserHeadimg){
                imgSource = api.toSource(jsonData.fromUserHeadimg);
            }

        }else if(data.type=="giftPay"){
            //打赏支出
            if (jsonData.giftAmountYuan>0) {
                priceView=<TextView style={{fontSize:16, color:'#37424D', fontWeight:'500'}}>-¥{jsonData.giftAmountYuan}</TextView>
            }
            if(jsonData.payModel){
                giftView= <TextView style={{fontSize:12, color:'#37424D', width:Display.w1(200)}}>支付方式：{jsonData.payModel}</TextView>;
            }
            if(jsonData.merchantBgUrls && jsonData.merchantBgUrls[0]){
                imgSource = api.toSource(jsonData.merchantBgUrls[0]);
            }
            if(jsonData.merchantName) toUserNickname=jsonData.merchantName;
            if (jsonData.toUserNickname) toUserName=jsonData.toUserNickname;
        }



        return (
            <View>
                {
                    data.content ?
                        <TextView style={{fontSize:14, color:'#000000'}} numberOfLines={2} ellipsizeMode={"tail"} >【{data.content}】</TextView>:null
                }
                <View style={{height:1,backgroundColor:"#eeeeee",marginTop:Display.w1(8),marginBottom:Display.w1(8)}}/>
                <View style={[styles.line]}>
                    {
                        imgSource ?
                            <ImageCache source={imgSource} borderRadius={3} resizeMode={ 'cover'} width={Display.w1(40)} height={Display.w1(40)}/>
                            :null
                    }
                    <View style={{marginLeft:Display.w1(15), flex:1}}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={{fontSize:14, color:'#808080', width:Display.w1(200)}} numberOfLines={1} ellipsizeMode={"tail"} >{toUserNickname}</TextView>
                            <View style={styles.flex}/>
                            {
                                priceView
                            }
                        </View>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={{fontSize:12, color:'#A0A0A0', width:Display.w1(200)}} numberOfLines={2}>{toUserName}</TextView>
                        </View>
                    </View>
                </View>
                <View style={[styles.line, styles.middle,{paddingTop:Display.w1(12),paddingBottom: Display.w1(8)}]}>
                    {
                        giftView
                    }
                </View>
                <TouchableOpacity onPress={()=>{this.onToHistory(data)}}>
                    <View style={[styles.line, styles.middle, {height:Display.w1(48)}]}>
                        <TextView style={{fontSize:16, color:'#37424D'}}>查看更多打赏记录</TextView>
                        <View style={styles.flex}/>
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                    </View>
                </TouchableOpacity>
            </View>
        );
    }
    //查看更多打赏记录
    onToHistory =(data)=>{
        if(data){
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'WalletSettlementCardHistory', options:{data:data}});
        }
    }
    //优惠券入驻
    eventTicket =(data)=>{
        var jsonData = null;
        try {
            if (data.json) {
                jsonData = util.jsonParse(data.json);
            }
        }catch (e) {

        }
        if (!jsonData) {
            return null;
        }

        return (
            <View>
                <View style={[styles.line, styles.middle,{height:Display.w1(30)}]}>
                    <TextView style={{fontSize:12, color:'#a0a0a0'}} numberOfLines={2}>{jsonData.code}</TextView>
                    <View style={{flex:1}}></View>
                    <TouchableOpacity
                        onPress={()=>{
                            Clipboard.setString(jsonData.code);
                            Toast.show('已复制', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                        }}
                    >
                        <TextView style={{
                            backgroundColor:'#eeeeee',
                            borderRadius:20,
                            paddingLeft:8,
                            paddingRight:8,
                            paddingTop:4,
                            paddingBottom:4,
                            fontSize:12,
                            color:'#a0a0a0',
                        }} numberOfLines={2}>复制券码</TextView>
                    </TouchableOpacity>

                </View>
                <View style={[styles.line, styles.middle,{height:Display.w1(30)}]}>
                    <TextView style={{fontSize:12, color:'#a0a0a0'}} numberOfLines={2}>{data.content}</TextView>
                </View>
            </View>
        )
    }

    //其他类型，显示content
    otherContent =(data)=>{
      if(!data || !data.content){
          return null;
      }
        return (
            <TextView numberOfLines={2} style={{fontSize:14, color:'#000', fontWeight:'500', marginTop: Display.w1(10)}}>{data.content}</TextView>
        )
    }

    //活动详情
    eventItem = (data) => {
        var jsonData = null;
        try {
            if (data.json) {
                jsonData = util.jsonParse(data.json);
            }
        }catch (e) {

        }
        if (!jsonData) {
            return null;
        }

        var imgSource = null;
        if(jsonData.fileJson){
            var fileJsonData = null;
            fileJsonData = util.jsonParse(jsonData.fileJson);
            if (fileJsonData && fileJsonData.illustration && fileJsonData.illustration[0]) {
                imgSource = api.toSource(fileJsonData.illustration[0]);
            }
        }

        var priceStr = '';
        if (jsonData.minPrice) {
            priceStr = util.fen2yuan(jsonData.minPrice, true);
        }
        if (jsonData.maxPrice) {
            if (jsonData.minPrice && jsonData.minPrice !== jsonData.maxPrice) {
                priceStr += ' - ' + util.fen2yuan(jsonData.maxPrice, true);
            }else {
                priceStr = util.fen2yuan(jsonData.maxPrice, true);
            }
        }
        return (
            <View>
                <View style={[styles.line]}>
                    {
                        imgSource ?
                            <ImageCache source={imgSource} borderRadius={3} width={Display.w1(90)} height={Display.w1(90)}/>
                            :null
                    }
                    <View style={{marginLeft:Display.w1(15), flex:1}}>
                        <View style={[styles.line, styles.middle]}>
                            {
                                jsonData.title ?
                                    <TextView style={{fontSize:14, color:'#323232', width:Display.w1(200)}} numberOfLines={2}>{jsonData.title}</TextView>:null
                            }
                        </View>
                        <View style={[styles.line, styles.middle]}>
                            {
                                jsonData.description ?
                                    <TextView style={{fontSize:14, color:'#323232', width:Display.w1(200)}} numberOfLines={2}>{jsonData.description}</TextView>:null
                            }
                        </View>
                        <View style={styles.flex}/>
                        <View style={[styles.line, styles.middle]}>
                            {
                                priceStr.length > 0 ?
                                    <TextView style={{fontSize:14, color:'#fb5c56', fontWeight:'500', marginTop:Display.w1(10)}}>¥{priceStr}</TextView>:null
                            }
                            <View style={styles.flex}/>
                            {
                                jsonData.typeCodeName ?
                                    <View style={[styles.centerView,{borderRadius:3, borderWidth:1, borderColor:'#fb5c56', padding:2}]}>
                                        <TextView style={{fontSize:12, color:'#fb5c56'}}>{jsonData.typeCodeName}</TextView>
                                    </View>:null
                            }
                        </View>
                    </View>
                </View>
            </View>
        );
    }

    //订单详情
    orderItem = (data) => {
        var jsonData = null;
        try {
            if (data.json) {
                jsonData = util.jsonParse(data.json);
            }
        }catch (e) {

        }
        if (!jsonData) {
            return null;
        }

        var imgSource = null;
        if(jsonData.fileJson){
            var fileJsonData = null;
            fileJsonData = util.jsonParse(jsonData.fileJson);
            if (fileJsonData && fileJsonData.illustration && fileJsonData.illustration[0]) {
                imgSource = api.toSource(fileJsonData.illustration[0]);
            }
        }

        //状态名
        var statusName = '';
        if (jsonData.role && jsonData.role == 'store' && jsonData.storeTaskStatus) {
            statusName = jsonData.storeTaskStatus;
        }else if (jsonData.role && jsonData.role == 'customer' && jsonData.customerTaskStatus) {
            statusName = jsonData.customerTaskStatus;
        }

        return (
            <View>
                {/*{*/}
                    {/*statusName.length > 0 ?*/}
                        {/*<View style={[styles.middle, {marginTop:Display.w1(10)}]}>*/}
                            {/*<TextView style={{fontSize:14, color:'#a0a0a0'}}>订单状态</TextView>*/}
                            {/*<TextView style={{fontSize:22, color:global_mainColor.mainColor}}>{statusName}</TextView>*/}
                        {/*</View>*/}
                        {/*:null*/}
                {/*}*/}
                {
                    jsonData.typeCode == 'virtual' && jsonData.trackingNumber ?
                        <TextView style={{fontSize:14, color:'#323232', marginTop:Display.w1(15)}}>串码：{jsonData.trackingNumber}</TextView>:null
                }
                {
                    util.getTypeCodeType(jsonData.typeCode) == 'EntityProduct' && jsonData.trackingNumberExist && jsonData.trackingNumber
                    && jsonData.trackingNumber !== 'self_sell' ?
                        <TextView style={{fontSize:14, color:'#323232', marginTop:Display.w1(15)}}>快递单号：{jsonData.trackingNumber}</TextView>:null
                }
                <View style={{height:1, backgroundColor:'#eeeeee', marginTop:Display.w1(8)}}/>
                <View style={[styles.line, {marginTop:Display.w1(15)}]}>
                    {
                        imgSource ?
                            <ImageCache source={imgSource} borderRadius={3} width={Display.w1(90)} height={Display.w1(90)}/>
                            :null
                    }
                    <View style={{marginLeft:Display.w1(15), flex:1}}>
                        <View style={[styles.line, styles.middle]}>
                            {
                                jsonData.productName ?
                                    <TextView style={{fontSize:12, color:'#323232', width:Display.w1(140)}} numberOfLines={1}>{jsonData.productName}</TextView>:null
                            }
                            <View style={styles.flex}/>
                            {
                                jsonData.productPrice ?
                                    <TextView style={{fontSize:12, color:'#323232', fontWeight:'500'}}>¥{util.fen2yuan(jsonData.productPrice)}</TextView>:null
                            }
                        </View>
                        <View style={[styles.line, styles.middle]}>
                            {
                                jsonData.productDescription ?
                                    <TextView style={{fontSize:12, color:'#323232', width:Display.w1(140)}} numberOfLines={1}>{jsonData.productDescription}</TextView>:null
                            }
                            <View style={styles.flex}/>
                            {
                                jsonData.num ?
                                    <TextView style={{fontSize:10, color:'#a0a0a0'}}>x{jsonData.num}</TextView>:null
                            }
                        </View>
                        {
                            jsonData.skuName ?
                                <TextView style={{fontSize: 12, color: '#a0a0a0', width: Display.w1(140)}} numberOfLines={1}>规格：{jsonData.skuName}</TextView> : null
                        }
                        {
                            jsonData.totalPrice ?
                                <TextView style={{fontSize: 12, color: '#323232', fontWeight:'500', marginTop:Display.w1(10)}}>订单总价：¥{util.fen2yuan(jsonData.totalPrice)}</TextView> : null
                        }
                    </View>
                </View>
            </View>
        );
    }

    productTypeView = (data) => {
        var jsonData = null;
        try {
            if (data.json) {
                jsonData = util.jsonParse(data.json);
            }
        }catch (e) {
        }

        if (!jsonData) {
            return null;
        }

        var imgSource = null;
        if(jsonData.fileJson){
            var fileJsonData = null;
            fileJsonData = util.jsonParse(jsonData.fileJson);
            if (fileJsonData && fileJsonData.illustration && fileJsonData.illustration[0]) {
                imgSource = api.toSource(fileJsonData.illustration[0]);
            }
        }

        var priceStr = '';
        if (jsonData.minPrice) {
            priceStr = util.fen2yuan(jsonData.minPrice, true);
        }
        if (jsonData.maxPrice) {
            if (jsonData.minPrice && jsonData.minPrice !== jsonData.maxPrice) {
                priceStr += ' - ' + util.fen2yuan(jsonData.maxPrice, true);
            }else {
                priceStr = util.fen2yuan(jsonData.maxPrice, true);
            }
        }

        var typeCodeName = '';
        if (jsonData.typeCode && jsonData.typeCode == 'logistics') {
            typeCodeName = '物流商品';
        }else if (jsonData.typeCode && jsonData.typeCode == 'service') {
            typeCodeName = '到店商品';
        }

        return (
            <View>
                <View style={[styles.line]}>
                    {
                        imgSource ?
                            <ImageCache source={imgSource} borderRadius={3} width={Display.w1(90)} height={Display.w1(90)}/>
                            :null
                    }
                    <View style={{marginLeft:Display.w1(15), flex:1}}>
                        <View style={[styles.line, styles.middle]}>
                            {
                                jsonData.name ?
                                    <TextView style={{fontSize:14, color:'#323232', width:Display.w1(200)}} numberOfLines={2}>{jsonData.name}</TextView>:null
                            }
                        </View>
                        <View style={[styles.line, styles.middle]}>
                            {
                                jsonData.description ?
                                    <TextView style={{fontSize:14, color:'#323232', width:Display.w1(200)}} numberOfLines={2}>{jsonData.description}</TextView>:null
                            }
                        </View>
                        <View style={styles.flex}/>
                        <View style={[styles.line, styles.middle]}>
                            {
                                priceStr.length > 0 ?
                                    <TextView style={{fontSize:14, color:'#fb5c56', fontWeight:'500', marginTop:Display.w1(10)}}>¥{priceStr}</TextView>:null
                            }
                            <View style={styles.flex}/>
                            {
                                typeCodeName ?
                                    <View style={[styles.centerView,{borderRadius:3, borderWidth:1, borderColor:'#fb5c56', padding:2}]}>
                                        <TextView style={{fontSize:12, color:'#fb5c56'}}>{typeCodeName}</TextView>
                                    </View>:null
                            }
                        </View>
                    </View>
                </View>
            </View>
        );
    }

    //其它类型
    othersTypeView = (data) => {
        return (
            <View>
                {
                    data.content && data.content.length > 0 ?
                        <TextView numberOfLines={2} style={{fontSize:14, color:'#000', fontWeight:'500', marginTop: Display.w1(10)}}>{data.content}</TextView>
                        :null
                }
            </View>
        );
    }

    //企业入驻
    checkInTypeView = (data) => {
        var jsonData = null;
        try {
            if (data.json) {
                jsonData = util.jsonParse(data.json);
            }
        }catch (e) {
        }

        if (!jsonData) {
            return null;
        }

        var ImageView = null;
        if (data.type == 'merchantCheckIn') {
            ImageView = <Image style={{width: Display.w1(308), height: Display.w1(100)}} source={IndustryConstant.merchantInPass}/>;
        }
        return (
            <View>
                {
                    ImageView
                }
                {
                    jsonData.fee ?
                        <View>

                        </View>
                        :null
                }
                {
                    data.content && data.content.length > 0 ?
                        <TextView numberOfLines={2} style={{fontSize:14, color:'#000', fontWeight:'500', marginTop: Display.w1(10)}}>{data.content}</TextView>
                        :null
                }
            </View>
        );
    }

    //名片消息
    clerkTypeView = (data) => {
        var merchantName = '';
        var ImageView = null;
        if (data.type == 'clerkApplyAgree') {
            ImageView = <Image style={{width: Display.w1(308), height: Display.w1(100)}} source={IndustryConstant.clerkPass}/>
        }

        return (
            <View>
                {
                    ImageView
                }
                {
                    data.content && data.content.length > 0 ?
                        <TextView numberOfLines={2} style={{fontSize:14, color:'#000', fontWeight:'500', marginTop: Display.w1(10)}}>{data.content}</TextView>
                        :null
                }
            </View>
        );
    }

    //雷达消息
    collectItem = (data) =>{
        if(!data){
            return null;
        }
        let content = data.content;
        let jdata = null;
        let headimg = '';
        let name = '用户名称'
        if(data.json){
            jdata = JSON.parse(data.json);
            if(jdata){
                headimg = {uri:jdata.data && jdata.data.headimg ? jdata.data.headimg:''};
                name = jdata.data && jdata.data.name ?jdata.data.name:'用户名称';
            }
        }

        return (
            <View>
                <View style={[styles.line,{marginTop:Display.w1(10)}]}>
                    <ImageCache source={headimg} borderRadius={3} width={Display.w1(20)} height={Display.w1(20)}/>
                    <TextView numberOfLines={2} style={{fontSize:14, color:'#a0a0a0', marginLeft: Display.w1(10), marginRight: Display.w1(10)}}>{name}</TextView>
                </View>
                <TextView numberOfLines={3} style={{fontSize:14, color:'#000', fontWeight:'500', marginTop: Display.w1(10)}}>{content}</TextView>
            </View>
        );

    }
    //动态
    newsItem = (data) =>{
        if(!data){
            return null;
        }
        let content = data.content;
        return (
            <View>
                <TextView numberOfLines={3} style={{fontSize:14, color:'#000', fontWeight:'500', marginTop: Display.w1(10)}}>{content}</TextView>
            </View>
        );
    }

    merchantItem = (data) =>{
        var data = this.state.data;
        if (!data) {
            return false;
        }
        var jsonData = null;
        try {
            if (data.json) {
                jsonData = util.jsonParse(data.json);
            }
        }catch (e) {

        }
        if (data.type == 'branchStoreTicket' && jsonData && jsonData.code) {
            let ticketCode = jsonData.code;
            return (
                <View style={[styles.editLine, {marginTop: Display.w1(10)}]}>
                    <TextView style={{fontSize:14, color:'#000'}}>{ticketCode}</TextView>
                    <View style={styles.flex}/>
                    <TouchableOpacity style={[styles.centerView,{width:Display.w1(40), height:Display.w1(20),
                        borderRadius: 10,
                        backgroundColor: "#ffffff",
                        borderStyle: "solid",
                        borderWidth: 1,
                        borderColor: "#808080"}]}
                                      onPress={() => {
                                          this.copyStr(ticketCode)
                                      }}
                    >
                        <TextView style={{color:'#808080', fontSize: 12,}}>复制</TextView>
                    </TouchableOpacity>
                </View>
            );
        }else if (data.content) {
            return <TextView numberOfLines={2} style={{fontSize:14, color:'#000', fontWeight:'500', marginTop: Display.w1(10)}}>{data.content}</TextView>;
        }else {
            return null;
        }
    }

    getItemIsOnPress = () => {
        var data = this.state.data;
        if (!data) {
            return false;
        }
        var jsonData = null;
        try {
            if (data.json) {
                jsonData = util.jsonParse(data.json);
            }
        }catch (e) {

        }

        if (data.msgType == 'msg.type.clerk') {
            //有人申请了您的企业名片 您申请的的企业名片已经通过了 您申请的的企业名片已被拒绝
            if (data.type == 'clerkApply' || data.type == 'clerkApplyAgree') {
                return true;
            }
        }else if (data.msgType == 'msg.type.checkin') {
            //您的企业入驻缴费成功，等待审核  您的企业拒绝入驻!  您的企业入驻成功
            if (data.type == 'merchantPay' || data.type == 'merchantCheckIn' || data.type == 'merchantDisagree' || data.type == 'merchantCheckInAgree' || data.type == 'merchantCheckInApply'
                || data.type == 'merchantPayRenew' || data.type == 'merchantPayUpgrade') {
                return true;
            }
        }else if (data.msgType == 'msg.type.other') {
            // 个人代理申请被拒绝  个人代理申请被通过  推广申请通过 推广申请拒绝
            if (data.type == 'partnerDisagree' || data.type == 'partnerAgree' || data.type == 'promoterAgree' || data.type == 'promoterDisagree') {
                return true;
            }
            if (data.type == 'certificationCheckPass' || data.type == 'certificationCheckRefuse') {
                return true;
            }
        }else if (data.msgType == 'msg.type.product') {
            // 新货源上架 新增仓储 货源下架 货源已取消(删除) 修改货源信息 修改货源价格
            if (data.type == 'selfToAgentProduct' || data.type == 'newProduct' || data.type == 'closeProduct' || data.type == 'disableProduct'
                || data.type == 'updateProductInfo' || data.type == 'updateProductPrice'
            ) {
                if (jsonData) {
                    return true;
                }
            }
            //成功提交商品代理申请
            else if (data.type == 'newProductAgent') {
                if (jsonData && api.d.user) {
                    //storeCode(被动方)
                    return true;
                }
            }
            //申请代理同意
            else if (data.type == 'productAgentAccepted') {
                if (jsonData && api.d.user) {
                    return true;
                }
            }
        }else if (data.msgType == 'msg.type.event') {
            //发布活动
            if (data.type == 'newEvent' || data.type == 'updateEventPrice') {
                if (jsonData && jsonData.code && jsonData.typeCode && (jsonData.typeCode == 'original' || jsonData.typeCode == 'universalRebate' || jsonData.typeCode == 'inreward')) {
                    return true;
                }
            }else if(data.type == "eventTicket"){
                return true;
            }
        }else if (data.msgType == 'msg.type.order') {
            // 支付成功 发货 核销/确认收货 签收
            if (data.type == 'pay' || data.type == 'submit_tracking_num' || data.type == 'finish' || data.type == 'sign') {
                if (jsonData && jsonData.orderCode) {
                    if (jsonData.role == 'customer') {
                        return true;
                    }else if (jsonData.role == 'store') {
                        return true;
                    }
                }
            }
        }else if (data.msgType == 'msg.type.productagent' && api.d.user) {
            //成功提交商品代理申请
            if (data.type == 'newProductAgent') {
                if (jsonData && api.d.user) {
                    return true;
                }
            }
            //申请代理同意
            else if (data.type == 'productAgentAccepted') {
                if (jsonData && api.d.user) {
                    return true;
                }
            }
        }else if (data.msgType == 'msg.type.collect'){
           return true;
        }else if(data.msgType == 'msg.type.news'){
            return true;
        }else if (data.msgType == 'msg.type.merchant') {
            if (data.type == "merchantChangeAuditDisagree") {
                return true;
            }else if (data.type == "merchantChangeAuditAgree") {
                return true;
            }
        }
        return false;
    }

    getTitleView = () => {
        var data = this.state.data;
        if (!data) {
            return null;
        }

        var timeStr = '';
        if (data.modifiedTime || data.createdTime) {
            var nowTime = new Date().getTime();
            var msgTime = data.modifiedTime ? data.modifiedTime : data.createdTime;
            var iDifDays = util.getDifferentTimeDay(msgTime, nowTime);
            if (iDifDays == 0) {
                timeStr = util.format(msgTime, 'HH:mm');
            }else if (iDifDays == 1) {
                timeStr = '昨天';
            }else if (iDifDays > 1 && iDifDays < 365) {
                timeStr = iDifDays + '天前';
            }else if (iDifDays > 1 && iDifDays < 365) {
                timeStr = util.format(msgTime, "YYYY-MM-DD");
            }
        }

        //获取商家信息
        let merchantData = null;
        if(data.json){
            let jdata = JSON.parse(data.json);
            if(jdata && jdata.merchantCode && jdata.merchantName){
                merchantData = {code:jdata.merchantCode, name:jdata.merchantName};
                if (jdata.merchantHeadimg) {
                    merchantData.headimg = jdata.merchantHeadimg;
                }
            }
        }

        var bIsOnPress = this.getItemIsOnPress();

        if (merchantData) {
            return (
                <View style={[styles.line, styles.middle, {height:Display.w1(40)}]}>
                    <TouchableOpacity style={[styles.line, styles.middle, {height:'100%'}]} onPress={()=>{ this.openMerchant(merchantData.code); }}>
                        {
                            merchantData.headimg ?
                                <View style={{marginRight:Display.w1(8)}}>
                                    <ImageCache source={merchantData.headimg} borderRadius={Display.w1(10)} width={Display.w1(20)} height={Display.w1(20)}/>
                                </View>
                                :null
                        }
                        <TextView style={{fontSize:10, color:'#323232', width:Display.w1(60)}} numberOfLines={1}>{merchantData.name}</TextView>
                    </TouchableOpacity>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:10, color:'#a0a0a0', maxWidth:Display.w1(140), marginRight:Display.w1(8)}}>{data.title}</TextView>
                    <TextView style={{fontSize:10, color:'#a0a0a0', marginRight:Display.w1(8)}}>{timeStr}</TextView>
                    {/*红点*/}
                    {
                        this.state.isRead == 0 ?
                            <View style={{marginRight:Display.w1(5), width:8, height:8, borderRadius:4, backgroundColor:'#FF0000'}}/>
                            :null
                    }
                    {
                        bIsOnPress ?
                            <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                            :null
                    }
                </View>
            );
        }

        return (
            <View style={[styles.line, styles.middle, {height:Display.w1(40)}]}>
                <TextView style={{fontSize:14, color:'#323232', width:Display.w1(240)}}>{data.title}</TextView>
                <View style={styles.flex}/>
                <TextView style={{fontSize:10, color:'#a0a0a0', marginRight:Display.w1(8)}}>{timeStr}</TextView>
                {/*红点*/}
                {
                    this.state.isRead == 0 ?
                        <View style={{marginRight:Display.w1(5), width:8, height:8, borderRadius:4, backgroundColor:'#FF0000'}}/>
                        :null
                }
                {
                    bIsOnPress ?
                        <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#c7c7c7'}/>
                        :null
                }
            </View>
        );
    }

    getTypeItemView = () => {
        var data = this.state.data;
        if (!data) {
            return null;
        }

        // var itemTypeView = <View style={[styles.centerView, {height:Display.w1(30)}]}>
        //     <TextView style={{fontSize:14, color:'#323232'}}>暂不支持的消息类型</TextView>
        // </View>;
        var itemTypeView = null;
        if(data.msgType){
            if (data.msgType == 'msg.type.clerk') {
                itemTypeView = this.clerkTypeView(data);
            }else if (data.msgType == 'msg.type.checkin') {
                itemTypeView = this.checkInTypeView(data);
            }else if (data.msgType == 'msg.type.other') {
                itemTypeView = this.othersTypeView(data);
            }else if (data.msgType == 'msg.type.product') {
                itemTypeView = this.productTypeView(data);
            }else if (data.msgType == 'msg.type.order') {
                itemTypeView = this.orderItem(data);
            }else if (data.msgType == 'msg.type.event') {
                if(data.type == "eventTicket"){
                    itemTypeView = this.eventTicket(data);
                }else{
                    itemTypeView = this.eventItem(data);
                }
            }else if (data.msgType == 'msg.type.productagent') {
                itemTypeView = this.productAgentItem(data);
            }else if (data.msgType == 'msg.type.gift') {
                itemTypeView = this.giftReceiveItem(data);
            }else if (data.msgType == 'msg.type.collect'){
                itemTypeView = this.collectItem(data);
            }else if(data.msgType == 'msg.type.news'){
                itemTypeView = this.newsItem(data);
            }else if (data.msgType == 'msg.type.merchant') {
                itemTypeView = this.merchantItem(data);
            }else {
                itemTypeView = this.otherContent(data);
            }
        }

        return (
            <View>
                {
                    this.getTitleView()
                }
                {
                    itemTypeView
                }
                <View style={{height:Display.w1(10)}}/>
            </View>
        );
    }

    render() {
        var data = this.state.data;
        if (!data) {
            return null;
        }

        return (
            <TouchableOpacity style={[{width:Display.w1(345), marginLeft:Display.w1(15), marginTop:Display.w1(15), paddingLeft:Display.w1(15), paddingRight:Display.w1(15),
                borderRadius:12, backgroundColor:"#fff"}]} onPress={press.onPress(this.openDetail)} activeOpacity={0.9} onLongPress={this.deleteOnPressLong}
            >
                {
                    this.getTypeItemView()
                }
            </TouchableOpacity>
        );
    }
}

const mapStateToProps = (state) => {
    const { SwitchModeReducer } = state
    return {
        switchModeReducer: SwitchModeReducer,
    }

}

export default connect(mapStateToProps)(MessageServiceItem)