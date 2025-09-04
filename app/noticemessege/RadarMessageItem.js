/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, DeviceEventEmitter, Linking, Dimensions} from "react-native";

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
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import IndustryConstant from "../industry/IndustryConstant";
import MerchantOrderDetail from "../order/MerchantOrderDetail";
import MerchantNewsDetail from "../merchantNews/MerchantNewsDetail";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
class RadarMessageItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            data:this.props.data,
            bShowMore:false,
        };
    }

    static defaultProps = {
        data:null,
        onPressDel:null,
        onPress:null,
    };

    props : {
        data:any,
        onPressDel:PropTypes.func,
        onPress:PropTypes.func,
    };

    componentDidMount() {
    }

    openDetail = () => {
        var data = this.props.data;
        var jsonData = null;
        try{
            if (data && data.json) {
                jsonData = util.jsonParse(data.json);
            }
        }catch (e) {

        }
        if (jsonData && jsonData.data) {
            let d = jsonData.data;
            if (d.userId && d.customerId && d.merchantCode) {
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigateAuto', name: "Statistics",
                    options: {userId: d.userId, customerId: d.customerId, merchantCode: d.merchantCode, userType:d.userType}
                });
            } else {
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigateAuto',
                    name: "Statistics",
                    options: {clerkId: d.clerkId, userType:d.userType}
                });
            }
        }
    }

    callPhone = (phone) => {
        if (phone) {
            Linking.canOpenURL("tel:" + phone).then(supported => {
                if (supported) {
                    return Linking.openURL("tel:" + phone);
                }
            }).catch((err) => {
            });
        }
    }

    deleteOnPressLong = () => {
        if (this.props.onPressDel && this.state.data) {
            this.props.onPressDel(this.state.data.id);
        }
    }

    onPressBottomView = () => {
        var data = this.props.data;
        let jsonData = null
        if(data.json){
            let jdata = util.jsonParse(data.json);
            if (jdata && jdata.data) {
                jsonData = jdata.data;
            }
        }
        if (data && data.type && jsonData) {
            if (data.type == 'view_product' && jsonData.eventCode) {
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantProduct",options:{eventCode:jsonData.eventCode}});
            }else if (data.type == 'view_merchant' && jsonData.merchantCode) {
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"GuideRealEstate",options:{code:jsonData.merchantCode}});
                //util.touchRouterWechat(jsonData.merchantCode,'home',  {code:jsonData.merchantCode});

            }else if (data.type == 'view_clerk' && jsonData.clerkId) {
                //DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantCardHolderDetails",options:{clerkId:jsonData.clerkId}});
                if(jsonData && jsonData.userId && api.d.user && jsonData.userId == api.d.user.id){

                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:'WorkCard', options:{id:jsonData.clerkId,merchantCode:jsonData.merchantCode}});
                }else{
                    DeviceEventEmitter.emit('NavView',{func:'navigate', name:'WorkCard', options:{id:jsonData.clerkId,merchantCode:jsonData.merchantCode}});
                }

            }else if (data.type == 'view_live' && jsonData.merchantCode) {
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"GuideRealEstate",options:{code:jsonData.merchantCode}});
               // util.touchRouterWechat(jsonData.merchantCode,'home',  {code:jsonData.merchantCode});

            }else if (data.type == 'view_news' && jsonData.newsId) {
                DeviceEventEmitter.emit('NavView',{func:'navigateAuto', name:"MerchantNewsDetail",options:{newsId:jsonData.newsId}});
            }
        }
    }

    getBottomTextView = () => {
        var data = this.props.data;
        if (!data) {
            return null;
        }
        if (!data.content) {
            return null;
        }

        let contentColor = null;
        var jsonData = null;
        try{
            if (data && data.json) {
                jsonData = util.jsonParse(data.json);
            }
        }catch (e) {

        }
        if (jsonData && jsonData.data && jsonData.data.content_middle) {
            let beforeContent = jsonData.data.content_before ? jsonData.data.content_before : '';
            let afterContent = jsonData.data.content_after ? jsonData.data.content_after : '';
            contentColor =
                <TextView style={{fontSize:14, color:'#808080', marginTop:Display.w1(24)}}>
                    {beforeContent}
                    <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>
                        {jsonData.data.content_middle}
                    </TextView>
                    {afterContent}
                </TextView>
        }

        return (
            <TouchableOpacity style={{marginBottom:Display.w1(8)}} onPress={this.onPressBottomView} activeOpacity={0.9}>
                {
                    contentColor ?
                        contentColor
                        :
                        <TextView style={{fontSize:14, color:'#808080', marginTop:Display.w1(24)}}>
                            {data.content}
                        </TextView>
                }
            </TouchableOpacity>
        );
    }

    getTitleView = () => {
        var data = this.props.data;
        if (!data) {
            return null;
        }
        let clientStr = '';
        var jsonData = null;
        try{
            if (data && data.json) {
                jsonData = util.jsonParse(data.json);
            }
        }catch (e) {

        }
        if (jsonData && jsonData.data) {
            let d = jsonData.data;
            if (d.client) {
                if (d.client == 'app') {
                    clientStr = '客户来源app阅览';
                }else if (d.client == 'wxapp') {
                    clientStr = '客户来源微信好友分享';
                }else if (d.client == 'h5') {
                    clientStr = '客户来源朋友圈分享';
                }
            }
        }

        return (
            <View style={[styles.editLine, {height:Display.w1(47)}]}>
                <TextView style={{fontSize:14, color:'#37424D', fontWeight:'500'}}>你有访客来啦!</TextView>
                <View style={styles.flex}/>
                {
                    clientStr ?
                        <View style={{backgroundColor:'#F6F6F6', paddingHorizontal:Display.w1(8), paddingVertical:2, borderRadius:8}}>
                            <TextView style={{fontSize:11, color:'#A0A0A0'}}>{clientStr}</TextView>
                        </View>
                        :null
                }
            </View>
        );
    }

    render() {
        var data = this.props.data;
        if (!data) {
            return null;
        }

        var timeStr = '';
        if (data.modifiedTime || data.createdTime) {
            var nowTime = new Date().getTime();
            var msgTime = data.modifiedTime ? data.modifiedTime : data.createdTime;
            var iDifDays = util.getDifferentTimeDay(msgTime, nowTime);
            if (iDifDays == 0) {
                timeStr = '今天' + util.format(msgTime, 'HH:mm');
            }else if (iDifDays == 1) {
                timeStr = '昨天' + util.format(msgTime, "HH:mm");;
            }else if (iDifDays > 1) {
                timeStr = util.format(msgTime, "YYYY-MM-DD HH:mm");
            }
        }

        let name = '';
        let headimg = '';
        let phone = '';
        if(data.json){
            let jdata = util.jsonParse(data.json);
            if (jdata && jdata.data) {
                if (jdata.data.name) {
                    name = jdata.data.name;
                }
                if (jdata.data.headimg) {
                    headimg = jdata.data.headimg;
                }
                if (jdata.data.phone) {
                    phone = jdata.data.phone;
                }
            }
        }
        return (
            <View style={[styles.middle, {marginTop:Display.w1(24), width:screenW}]}>
                <TextView style={{fontSize:12, color:'#808080'}}>{timeStr}</TextView>
                <TouchableOpacity style={[{width:Display.w1(343), marginTop:Display.w1(16), paddingHorizontal:Display.w1(16),
                    borderRadius:12, backgroundColor:"#fff"}]} onPress={press.onPress(this.openDetail)} activeOpacity={0.9} onLongPress={this.deleteOnPressLong}
                >
                    {this.getTitleView()}
                    <View style={{height:1, backgroundColor:'#EEEEEE'}}/>
                    <View style={[styles.editLine, {marginTop:Display.w1(12)}]}>
                        {
                            headimg ?
                                <Image style={{width:Display.w1(45), height:Display.w1(45), borderRadius:4}} source={api.toSource(headimg)}/>
                                :<View style={{width:Display.w1(45), height:Display.w1(45), borderRadius:4, backgroundColor:'#f6f6f6'}}/>
                        }
                        <View style={{marginLeft:Display.w1(8)}}>
                            <View style={styles.editLine}>
                                <TextView style={{fontSize:14, color:'#37424D'}}>{name}</TextView>
                                <View style={{marginLeft:Display.w1(4), backgroundColor:global_mainColor.mainColorOpacityBg, paddingHorizontal:Display.w1(8), paddingVertical:2, borderRadius:8}}>
                                    <TextView style={{fontSize:10, color:global_mainColor.mainColor}}>客户</TextView>
                                </View>
                            </View>
                            {
                                phone ?
                                    <TouchableOpacity style={styles.editLine} onPress={press.onPress(this.callPhone, phone)}>
                                        <Image style={{width:Display.w1(11), resizeMode:'contain', tintColor:global_mainColor.mainColor}} source={require('../img/noticemessege/icon_phone.png')}/>
                                        <TextView style={{marginLeft:Display.w1(4), fontSize:12, color:global_mainColor.mainColor}}>{util.hiddenString(phone, 2, 3)}</TextView>
                                    </TouchableOpacity>
                                    :null
                            }
                        </View>
                    </View>
                    {this.getBottomTextView()}
                </TouchableOpacity>
            </View>
        );
    }
}

export default RadarMessageItem;
