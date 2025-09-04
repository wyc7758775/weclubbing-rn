"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';
import {View, Image, ListView, TouchableOpacity, DeviceEventEmitter} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import constant from "../core/constant";
import util from "../core/util";
import api from "../core/api";
import press from "../core/press";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";
import MerchantsChannelSourceAgentManagent from "./MerchantsChannelSourceAgentManagent";
//import AnalyticsUtil from "../AnalyticsUtil";

//货源管理item
class ChannelSalesSourceItem extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            bShowMore:false,
            agentUnreaded:this.props.data ? this.props.data.agentUnreaded : 0,
        };
    }

    static defaultProps = {
        data:null,
        onPressDel:null,
        onPressStatus:null,
        onPressEdit:null,
        onPressAgentToSelf:null,
        onPressShowMore:null,
        permissionCode:null,
    };

    props : {
        data:any,
        onPressDel:PropTypes.func,
        onPressStatus:PropTypes.func,
        onPressEdit:PropTypes.func,
        onPressAgentToSelf:PropTypes.func,
        onPressShowMore:PropTypes.func,
        permissionCode:any,
    };

    openDetail = () => {
        DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GroupGoodsDetail', options:{data:this.props.data,permissionCode:this.props.permissionCode}});
        this.hideShowMore();
    }

    btnEditProduct = () => {
        if (this.props.onPressEdit) {
            this.props.onPressEdit(this.props.data);
        }
        this.btnShowMore();
    }

    btnToSelf = () => {
        if (this.props.onPressAgentToSelf) {
            this.props.onPressAgentToSelf(this.props.data);
        }
        this.btnShowMore();
    }

    btnManager =()=>{
        DeviceEventEmitter.emit('NavView', {
            func: 'navigate',
            name: 'MerchantsChannelSourceAgentManagent',
            options: {permissionCode:this.props.permissionCode,data: this.props.data}
        });
        this.hideShowMore();
    }

    btnNavigateApply = () => {
        if (this.props.data) {
            DeviceEventEmitter.emit('NavView', {
                func: 'navigate',
                name: 'MerchantsChannelSourceApply',
                options: {data: this.props.data, permissionCode:this.props.permissionCode, setReadFunc:this.setRead}
            });
        }
        this.hideShowMore();
    }

    setRead = () =>{
        //设置红点
        this.setState({agentUnreaded:0});
    }

    btnDel = () => {
        if (this.props.onPressDel && this.props.data) {
            this.props.onPressDel(this.props.data.code);
        }
        this.setState({bShowMore:false});
        //操作埋点
        //AnalyticsUtil.eventCount('productSMgr_finish');
    }

    btnStatus = () => {
        if (this.props.data) {
            if (this.props.onPressStatus && this.props.data) {
                this.setState({bShowMore:false});
                var status = (this.props.data.status == 2 || this.props.data.status == 4) ? 1 : 2;
                this.props.onPressStatus(this.props.data.code, status);
                if (status == 2) {
                    //操作埋点
                    //AnalyticsUtil.eventCount('productSMgr_lower');
                }
            }
        }
        this.btnShowMore();
    };

    hideShowMore = () => {
        this.setState({bShowMore:false});
    }

    btnShowMore = () => {
        if (!this.state.bShowMore && this.props.onPressShowMore) {
            this.props.onPressShowMore();
        }
        this.setState({bShowMore:!this.state.bShowMore});
    }

    render() {
        var data = this.props.data;
        if (!data) {
            return null;
        }

        //审核状态
        var currentAuditProductSub = data.currentAuditProductSub;

        var strStatusOp = "";
        if (data.status == 1) {
            strStatusOp = "下架";
        }else if (data.status == 2) {
            strStatusOp = "上架";
        }else if (data.status == 4) {
            strStatusOp = "上架";
        }

        var statusStr = "";
        var auditReasonName = '';
        if (data.status == 1) {
            statusStr = "上架";
        }else if (data.status == 2) {
            statusStr = "已下架";
        }else if (data.status === 3) {
            statusStr = "已结束";
        }else if (data.status === 4) {
            statusStr = "被下架";
            if (currentAuditProductSub) {
                auditReasonName = currentAuditProductSub.reasonName;
            }
        }

        var stockTotalNum = 0;
        var minPrice = 0;
        var maxPrice = 0;
        var minSuggestedPrice = 0;
        var maxSuggestedPrice = 0;
        if (data.skus && data.skus.length > 0) {
            minPrice = data.skus[0].price;
            maxPrice = data.skus[0].price;
            minSuggestedPrice = data.skus[0].suggestedPrice;
            maxSuggestedPrice = data.skus[0].suggestedPrice;
            for (var i = 0; i < data.skus.length; i++) {
                stockTotalNum += data.skus[i].stock;
                if (data.skus[i].price < minPrice) {
                    minPrice = data.skus[i].price;
                }
                if (data.skus[i].price > maxPrice) {
                    maxPrice = data.skus[i].price;
                }
                if (data.skus[i].suggestedPrice < minSuggestedPrice) {
                    minSuggestedPrice = data.skus[i].suggestedPrice;
                }
                if (data.skus[i].suggestedPrice > maxSuggestedPrice) {
                    maxSuggestedPrice = data.skus[i].suggestedPrice;
                }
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

        var stringSuggestedPrice = util.fen2yuan(minSuggestedPrice, true);
        if (minSuggestedPrice !== maxSuggestedPrice) {
            stringSuggestedPrice += ' - ' + util.fen2yuan(maxSuggestedPrice, true);
        }

        var string1 = '已有' + data.agentNum + '人代理，库存剩余' + stockTotalNum;

        var stringEndTime = "";
        if(data.endTime){
            var nowTime = new Date().getTime();
            if (nowTime < data.endTime) {
                var days = Math.floor((data.endTime - nowTime) / (24 * 3600 * 1000));

                //计算出小时数
                var leave1 = (data.endTime - nowTime) % (24 * 3600 * 1000);//计算天数后剩余的毫秒数
                var hours = Math.floor(leave1 / (3600 * 1000));
                //计算相差分钟数
                var leave2 = leave1 % (3600 * 1000);        //计算小时数后剩余的毫秒数
                var minutes = Math.floor(leave2 / (60 * 1000));
                //计算相差秒数
                var leave3 = leave2 % (60 * 1000);      //计算分钟数后剩余的毫秒数
                var seconds = Math.round(leave3 / 1000);

                if (days > 365) {
                    stringEndTime = "长期有效";
                }else {
                    stringEndTime = "结束时间：" + util.format(data.endTime, "YYYY年MM月DD日 HH:mm");
                }
            }
        }

        var imageArr = [];
        var fileArr = data.fileJson && data.fileJson.length > 0 ? JSON.parse(data.fileJson).illustration : [];
        for (var i = 0; i < fileArr.length; i++) {
            if (util.isImage(fileArr[i])) {
                imageArr.push(fileArr[i]);
            }else if (util.isVideo(fileArr[i])) {
                imageArr.push(fileArr[i]);
            }
        }

        var imageArrView = [];

        var fileArrLength = fileArr.length <= 3 ? fileArr.length : 3;
        for (var i = 0; i < fileArrLength; i++) {
            var marginL =  i > 0 ? Display.w1(12) : 0;
            imageArrView.push(<TouchableOpacity key={i} style={{marginLeft:marginL, width:Display.w1(100), height:Display.w1(90)}} >
                {
                    util.isVideo(imageArr[i]) ?
                        <View>
                            <ImageCache width={Display.w1(100)} height={Display.w1(90)} thumbnailRatio={2} source={util.videoShotImg(imageArr[i])} borderRadius={4}/>
                            <View style={[styles.center,styles.middle,styles.absolute,{width:Display.w1(100), height:Display.w1(90)}]}>
                                <Image style={{width:Display.w1(30),height:Display.w1(30)}} source={require("../img/merchant/videoDefault.png")}></Image>
                            </View>
                        </View>
                        :
                        <ImageCache width={Display.w1(100)} height={Display.w1(90)} thumbnailRatio={2} source={api.toSource(util.resizeImg(imageArr[i]))} borderRadius={4}/>
                }
                {
                    data.status === 3 || data.status === 2 ?
                        <View style={[styles.absolute, styles.centerView,{width:'100%', height:'100%', top:0, borderRadius:4, backgroundColor:'#90909070'}]}>
                            <TextView style={{fontSize:16, color:'#ffffff', fontWeight:'600'}}>{statusStr}</TextView>
                        </View>
                        :
                        null
                }
            </TouchableOpacity>);
        }
        //onPress={press.onPress(this.selectVideo, {url:item.url, titleStr:item.title})}
        return(
            <TouchableOpacity style={[{width:Display.w1(345), backgroundColor:'#ffffff', paddingLeft:Display.w1(10), paddingRight:Display.w1(10),marginLeft:Display.w1(15),borderRadius:6}]}
                              activeOpacity={1} onPress={press.onPress(this.openDetail)}
            >
                <TextView style={{fontSize:12, color:global_mainColor.mainColor, marginTop:Display.w1(10)}}>{string1}</TextView>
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
                <View style={[styles.line, styles.middle, {marginTop:Display.w1(10)}]}>
                    <TextView style={{fontSize:18, color:'#ea333f'}}>{'¥ '+ stringPrice}</TextView>
                    <TextView style={{fontSize:12, color:'#a0a0a0', marginLeft:Display.w1(10)}}>建议零售¥{stringSuggestedPrice}</TextView>
                </View>
                <TextView style={{fontSize:14, color:'#323232',marginTop:Display.w1(10), width:Display.w1(322)}} ellipsizeMode={"tail"} numberOfLines={1}>{data.name}</TextView>
                <TextView style={{fontSize:12, color:'#a0a0a0',marginTop:Display.w1(10)}}>{stringEndTime}</TextView>
                <View style={{width:Display.w1(325), height:1, backgroundColor:'#eee', marginTop:Display.w1(10)}}/>
                <View style={{marginTop:Display.w1(15), marginBottom:Display.w1(15)}}>
                    <View style={[styles.line, styles.middle, styles.right]}>
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(86),height:Display.w1(30),borderRadius:4,borderWidth:1,borderColor:global_mainColor.mainColor,marginRight:Display.w1(20)}]} onPress={press.onPress(this.btnManager)}>
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>企业代理管理</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:4,borderWidth:1,borderColor:'#a0a0a0',marginRight:Display.w1(20)}]} onPress={press.onPress(this.btnNavigateApply)}>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>申请管理</TextView>
                            {
                                this.state.agentUnreaded > 0 ?
                                    <View style={{width:8, height:8, top:1, right:2, position:'absolute', borderRadius:4,backgroundColor:'#FF0000'}}/>
                                    :null
                            }
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(40),height:Display.w1(30)}]} onPress={press.onPress(this.btnShowMore)}>
                            <TextView style={[styles.fontTitle12]}>更多</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
                {
                    this.state.bShowMore ?
                        <View style={[styles.absolute, {right:0, bottom:Display.w1(45), padding:5}]}>
                            <View style={[{width:Display.w1(75), height:Display.w1(135), borderRadius:3, backgroundColor:'#a0a0a0',
                                shadowColor: "#000000",
                                shadowOffset: { width: 0, height: 0 },
                                shadowOpacity: 1,
                                shadowRadius: 3,
                                elevation: 4,
                            }]}>
                                <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                  onPress={press.onPress(this.btnEditProduct)}
                                >
                                    <TextView style={{fontSize:12, color:'#fff'}}>修改货源</TextView>
                                </TouchableOpacity>
                                <View style={{height:1, backgroundColor:'#fff', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                                <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                  onPress={press.onPress(this.btnStatus)}
                                >
                                    <TextView style={{fontSize:12, color:'#fff'}}>{strStatusOp}</TextView>
                                </TouchableOpacity>
                                <View style={{height:1, backgroundColor:'#fff', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                                <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                  onPress={press.onPress(this.btnToSelf)}
                                >
                                    <TextView style={{fontSize:12, color:'#fff'}}>{'结束货源'}</TextView>
                                </TouchableOpacity>
                                <View style={{height:1, backgroundColor:'#fff', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                                <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                  onPress={press.onPress(this.btnDel)}
                                >
                                    <TextView style={{fontSize:12, color:'#fff'}}>{'删除货源'}</TextView>
                                </TouchableOpacity>
                            </View>
                        </View>
                        :null
                }
            </TouchableOpacity>
        );
    }

}

export default ChannelSalesSourceItem;
