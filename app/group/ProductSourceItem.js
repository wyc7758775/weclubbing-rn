/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Platform, DeviceEventEmitter} from "react-native";

import Toast from "react-native-root-toast";

import press from "../core/press";
import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";
import VideoCache from "../component/VideoCache";
import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";
import ProductUpdateSellToAgent from "../channel/ProductUpdateSellToAgent.js";
import ProductEdit from "../channel/ChannelSourceManagement/ProductEdit";
import MerchantsChannelRelevantOnSale from "../channel/ChannelSourceManagement/MerchantsChannelRelevantOnSale";
import GroupGoodsDetail from "./GroupGoodsDetail";
//import AnalyticsUtil from "../AnalyticsUtil";

//仓储(货源)item
class ProductSourceItem extends Component<{}> {
    constructor(props) {
        super(props);

        this.state = {
            bShowMore:false,
            data:this.props.data ? this.props.data : null,
        };
    }

    static defaultProps = {
        data:null,
        itemType:'list', //list, mgr
        onPressDel:null,
        onPressShowMore:null,
        onPressEdit:null,
        onPressStatus:null,
        onPressSelectEdit:null,
        bIsEdit:false,
        slected:false,
        merchantData:null,
        permissionCode:null,
        go_back_key:null,
    };

    props : {
        data:any,
        itemType:PropTypes.string,
        onPressDel:PropTypes.func,
        onPressShowMore:PropTypes.func,
        onPressEdit:PropTypes.func,
        onPressStatus:PropTypes.func,
        onPressSelectEdit:PropTypes.func,
        bIsEdit:PropTypes.bool,
        slected:PropTypes.bool,
        merchantData:any,
        permissionCode:PropTypes.string,
        go_back_key:PropTypes.string,
    };

    shouldComponentUpdate(nextProps, nextState) {
        if (nextProps.bIsEdit) {
            this.state.bShowMore = false;
        }
        return true;
    }

    openDetail = () => {
        return
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GroupGoodsDetail', options:{data:this.state.data,permissionCode:this.props.permissionCode}});
        this.hideShowMore();
    }

    hideShowMore = () => {
        this.setState({bShowMore:false});
    }

    btnShowMore = () => {
        if (!this.state.bShowMore && this.props.onPressShowMore) {
            this.props.onPressShowMore();
        }
        this.setState({bShowMore:!this.state.bShowMore});
    }

    btnDel = () => {
        if (this.props.onPressDel && this.state.data) {
            this.props.onPressDel(this.state.data.code);
            this.setState({bShowMore:false});
            //操作埋点
            //AnalyticsUtil.eventCount('productMgr_finish');
        }
    }

    btnRelevantSales =()=>{
        if (this.state.data) {
            var data = this.state.data;
            data.permissionCode = this.props.permissionCode;
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantsChannelRelevantOnSale', options:{data:this.state.data}});
        }
        this.hideShowMore();
    }

    btnSendSelf = () => {
        //操作埋点
        //AnalyticsUtil.eventCount('productMgr_self_selling');

        if (this.state.data && (this.state.data.status == 2 || this.state.data.status == 4)) {
            Toast.show('请先上架再发布商品', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.data) {
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ActivityTypeSelect', options:{onPress:this.activityTypeSelectOnPress, go_back_key:this.props.go_back_key}});
        }
        this.hideShowMore();
    }

    btnUpdateSelfToAgent = () => {
        if (this.state.data) {
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ProductUpdateSellToAgent', options:{skuArr:this.state.data.skus, productCode:this.state.data.code,permissionCode:this.props.permissionCode}});
        }
        //操作埋点
        //AnalyticsUtil.eventCount('productMgr_plaza');

        this.hideShowMore();
    }

    btnEditProduct = () => {
        if (this.props.onPressEdit) {
            this.props.onPressEdit(this.props.data);
        }
        //操作埋点
        //AnalyticsUtil.eventCount('productMgr_edit');

        this.hideShowMore();
    }

    activityTypeSelectOnPress = (type, go_back_key) => {
        if (this.state.data) {
            if(this.props.merchantData){
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ProductActivityNew', options:{merchantData:this.props.merchantData,activityType:type, productData:this.state.data, title:this.state.data.name, description:this.state.data.description, go_back_key:go_back_key}});
            }else{
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:'ProductActivityNew', options:{activityType:type, productData:this.state.data, title:this.state.data.name, description:this.state.data.description, go_back_key:go_back_key}});
            }
        }
    }

    btnStatus = () => {
        if (this.props.onPressStatus && this.state.data) {
            var status = (this.state.data.status == 2 || this.state.data.status == 4) ? 1 : 2;
            this.props.onPressStatus(this.state.data.code, status);
            if (status == 2) {
                //操作埋点
                //AnalyticsUtil.eventCount('productMgr_lower');
            }
        }
        this.hideShowMore();
    };

    openDetatil = () => {
        if (this.state.data) {
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GroupGoodsDetail', options:{data:this.state.data, productCode:this.state.data.code}});
        }
    }

    btnSlectedEdit = () =>{
        if (this.props.onPressSelectEdit) {
            this.props.onPressSelectEdit();
        }
    }

    getButtomView = () => {
        var bIsChannel = false;
        if(this.props.merchantData){
            if (this.props.merchantData.channel == 1) {
                bIsChannel = true;
            }
        }else{
            if (api.d.user && api.d.user.channel == 1) {
                bIsChannel = true;
            }
        }


        var strSendActivity = '发布自卖商品';
        // var strSendActivity = '发布商品';
        // if (this.state.data && this.state.data.sourceType == 'self_sell') {
        //     strSendActivity = '发布自卖商品';
        // }else if (this.state.data && this.state.data.sourceType == 'agent') {
        //     strSendActivity = '发布代理商品';
        // }

        var buttomView = null;
        if (this.props.itemType == 'list') {
            buttomView = <View style={[styles.line, styles.middle, styles.right]}>
                <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:4,borderWidth:1,borderColor:global_mainColor.mainColor,marginRight:Display.w1(20)}]}
                                  onPress={press.onPress(this.btnSendSelf)}
                >
                    <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>选择该仓储</TextView>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:4,borderWidth:1,borderColor:'#a0a0a0'}]}
                    onPress={press.onPress(this.openDetatil)}
                >
                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>查看详情</TextView>
                </TouchableOpacity>
            </View>
        }else if (this.props.itemType == 'mgr') {
            buttomView = <View style={[styles.line, styles.middle, styles.right]}>
                {
                    bIsChannel && this.state.data.sourceType == 'self_sell' ?
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:4, backgroundColor:global_mainColor.mainColor,marginRight:Display.w1(15)}]}
                            onPress={press.onPress(this.btnUpdateSelfToAgent)}
                        >
                            <TextView style={{fontSize:12, color:'#fff'}}>发到企业货源广场</TextView>
                        </TouchableOpacity>
                        :
                        null
                }
                {
                    !this.props.permissionCode ?
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:4,borderWidth:1,borderColor:global_mainColor.mainColor,marginRight:Display.w1(15)}]}
                                          onPress={press.onPress(this.btnSendSelf)}
                        >
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>{strSendActivity}</TextView>
                        </TouchableOpacity>:null
                }
                <TouchableOpacity onPress={press.onPress(this.btnRelevantSales)} style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:4,borderWidth:1,borderColor:'#a0a0a0',marginRight:Display.w1(20)}]}>
                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>查看关联在售</TextView>
                </TouchableOpacity>
                {/*<TouchableOpacity style={[styles.centerView,{width:Display.w1(40),height:Display.w1(30)}]} onPress={press.onPress(this.btnShowMore)}>*/}
                {/*    <TextView style={[styles.fontTitle12]}>更多</TextView>*/}
                {/*</TouchableOpacity>*/}
            </View>
        }

        return (
            <View style={{marginTop:Display.w1(15), marginBottom:Display.w1(15)}}>
                {
                    buttomView
                }
            </View>
        );
    }

    render() {
        var data = this.state.data;
        if (!data) {
            return null;
        }

        var strStatusOp = "";
        if (data.status == 1) {
            strStatusOp = "下架";
        }else if (data.status == 2) {
            strStatusOp = "上架";
        }else if (data.status == 4) {
            strStatusOp = "上架";
        }

        var expressName = "默认包邮";
        if(data.orderLogisticsTemple && data.orderLogisticsTemple.name){
            expressName = data.orderLogisticsTemple.name;
        }

        //审核状态
        var currentAuditProductSub = data.currentAuditProductSub;

        var statusStr = "";
        var auditReasonName = '';
        if (data.status == 1) {
        }else if (data.status == 2) {
            statusStr = "已下架";
        }else if (data.status === 3) {
            statusStr = "已结束";
        }else if (data.status == 4) {
            statusStr = "被下架";
            if (currentAuditProductSub) {
                auditReasonName = currentAuditProductSub.reasonName;
            }
        }

        var stockTotalNum = 0;
        var minPrice = 0;
        var maxPrice = 0;
        // var minSuggestedPrice = 0;
        // var maxSuggestedPrice = 0;
        if (data.skus && data.skus.length > 0) {
            minPrice = data.skus[0].price;
            maxPrice = data.skus[0].price;
            // minSuggestedPrice = data.skus[0].suggestedPrice;
            // maxSuggestedPrice = data.skus[0].suggestedPrice;
            for (var i = 0; i < data.skus.length; i++) {
                stockTotalNum += data.skus[i].stock;
                if (data.skus[i].price < minPrice) {
                    minPrice = data.skus[i].price;
                }
                if (data.skus[i].price > maxPrice) {
                    maxPrice = data.skus[i].price;
                }
                // if (data.skus[i].suggestedPrice < minSuggestedPrice) {
                //     minSuggestedPrice = data.skus[i].suggestedPrice;
                // }
                // if (data.skus[i].suggestedPrice > maxSuggestedPrice) {
                //     maxSuggestedPrice = data.skus[i].suggestedPrice;
                // }
            }
        }else {
            stockTotalNum = data.stock;
            minPrice = data.price;
            maxPrice = data.price;
        }

        var stringPrice = util.fen2yuan(minPrice, true);
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + util.fen2yuan(maxPrice, true);
        }

        // var stringSuggestedPrice = util.fen2yuan(minSuggestedPrice, true);
        // if (minSuggestedPrice !== maxSuggestedPrice) {
        //     stringSuggestedPrice += ' - ' + util.fen2yuan(maxSuggestedPrice, true);
        // }

        // var string1 = '已有' + data.agentNum + '人代理，库存剩余' + stockTotalNum;

        var stringEndTime = util.format(data.endTime, "YYYY年MM月DD日 HH:mm");

        var imageArr = [];
        var fileArrJson = null;
        try{
            if(data.fileJson && data.fileJson.length > 0 ){
                fileArrJson = JSON.parse(data.fileJson);
            }
        }catch (e) {

        }

        var fileArr = fileArrJson && fileArrJson.illustration ? fileArrJson.illustration : [];
        for (var i = 0; i < fileArr.length; i++) {
            if (util.isImage(fileArr[i])) {
                imageArr.push(fileArr[i]);
            }else if (util.isVideo(fileArr[i])) {
                imageArr.push(fileArr[i]);
            }
        }

        var imageArrView = [];

        var fileArrLength = fileArr.length <= 3 ? imageArr.length : 3;
        for (var i = 0; i < fileArrLength; i++) {
            var marginL =  i > 0 ? Display.w1(12) : 0;
            imageArrView.push(<View key={i} style={{marginLeft:marginL, width:Display.w1(100), height:Display.w1(90)}}>
                {
                    util.isVideo(imageArr[i]) ?
                        <View>
                            <ImageCache width={Display.w1(100)} height={Display.w1(90)} thumbnailRatio={2} source={util.videoShotImg(imageArr[i])} onErrorDefault={true} borderRadius={4}/>
                            <View style={[styles.center,styles.middle,styles.absolute,{width:Display.w1(100), height:Display.w1(90)}]}>
                                <Image style={{width:Display.w1(30),height:Display.w1(30)}} source={require("../img/merchant/videoDefault.png")}></Image>
                            </View>
                        </View>
                        :
                        <ImageCache width={Display.w1(100)} height={Display.w1(90)} thumbnailRatio={2} source={api.toSource(imageArr[i])} borderRadius={4}/>
                }
                {
                    statusStr.length > 0 ?
                        <View style={[styles.absolute, styles.centerView,{width:'100%', height:'100%', top:0, borderRadius:4, backgroundColor:'#90909070'}]}>
                            <TextView style={{fontSize:16, color:'#ffffff', fontWeight:'600'}}>{statusStr}</TextView>
                        </View>
                        :
                        <View key={i} style={{marginLeft:marginL, width:Display.w1(100), height:Display.w1(90)}}/>
                }
            </View>);
        }
        //onPress={press.onPress(this.selectVideo, {url:item.url, titleStr:item.title})}
        return(
            <View style={[styles.line, styles.middle]}>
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
                <TouchableOpacity style={[{width:Display.w1(345), backgroundColor:'#ffffff', paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:6}]}
                    activeOpacity={1} onPress={press.onPress(this.openDetail)}
                >
                    <View style={[styles.line, {marginTop:Display.w1(10)}]}>
                        {
                            imageArrView
                        }
                    </View>
                    {
                        auditReasonName && auditReasonName.length > 0 ?
                            <TextView style={{fontSize:10, color:'#fb5c56', marginTop:Display.w1(5)}}>下架原因：{auditReasonName}</TextView>
                            :null
                    }
                    {/*<View style={[styles.line, styles.middle, {marginTop:Display.w1(10)}]}>*/}
                        {/*<TextView style={{fontSize:18, color:'#ea333f'}}>{'¥ '+ stringPrice}</TextView>*/}
                    {/*</View>*/}
                    <TextView style={{fontSize:14, color:'#323232',marginTop:Display.w1(10), width:Display.w1(322)}} ellipsizeMode={"tail"} numberOfLines={1}>{data.name}</TextView>
                    <View style={[styles.line, styles.middle, {marginTop:Display.w1(8)}]}>
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>{'库存数：'+stockTotalNum}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'已关联在售商品：'+data.onshelfNum}</TextView>
                    </View>
                    <View style={[{marginTop:Display.w1(8)}]}>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>运费模板：{expressName}</TextView>
                    </View>
                    <View style={{height:Display.w1(10)}}/>
                    {/*{*/}
                    {/*    !this.props.bIsEdit ?*/}
                    {/*        <View>*/}
                    {/*            <View style={{width:Display.w1(325), height:1, backgroundColor:'#eee'}}/>*/}
                    {/*            {*/}
                    {/*                this.getButtomView()*/}
                    {/*            }*/}
                    {/*        </View>*/}
                    {/*        :null*/}
                    {/*}*/}
                    {
                        this.state.bShowMore && !this.props.bIsEdit ?
                            <View style={[styles.absolute, {right:0, bottom:Display.w1(50), padding:5}]}>
                                <View style={[{width:Display.w1(75), height:Display.w1(105), borderRadius:3, backgroundColor:'#a0a0a0',
                                    shadowColor: "#000000",
                                    shadowOffset: { width: 0, height: 0 },
                                    shadowOpacity: 1,
                                    shadowRadius: 3,
                                    elevation: 4,
                                }]}>
                                    <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                      onPress={press.onPress(this.btnEditProduct)}
                                    >
                                        <TextView style={{fontSize:12, color:'#fff'}}>仓储编辑</TextView>
                                    </TouchableOpacity>
                                    <View style={{height:1, backgroundColor:'#fff', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                                    <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                      onPress={press.onPress(this.btnStatus)}
                                    >
                                        <TextView style={{fontSize:12, color:'#fff'}}>{strStatusOp}</TextView>
                                    </TouchableOpacity>
                                    <View style={{height:1, backgroundColor:'#fff', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                                    <TouchableOpacity style={[styles.centerView, styles.flex]}
                                        onPress={press.onPress(this.btnDel)}
                                    >
                                        <TextView style={{fontSize:12, color:'#fff'}}>{'删除仓储'}</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            :null
                    }
                </TouchableOpacity>
            </View>
        );
    }

}

export default ProductSourceItem;
