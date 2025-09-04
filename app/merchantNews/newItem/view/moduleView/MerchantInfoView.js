import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Dimensions, Image, TouchableOpacity, Keyboard, DeviceEventEmitter, FlatList, View} from "react-native";

import NavView from "../../../../core/NavView";
import press from "../../../../core/press";
import api from "../../../../core/api";
import styles from "../../../../core/styles";
import Display from "../../../../core/Display";
import util from "../../../../core/util";
import MerchantTypePermission from "../../../../core/util/MerchantTypePermission";
import TextView from "../../../../component/TextView";
import ImageCache from "../../../../component/ImageCache";
import CheckinConstant from "../../../../merchantCheckin/CheckinConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//企业信息view
class MerchantInfoView extends NavView{

    constructor(props) {
        super(props);

        this.state={
            code:'',
            selectTypeIndex:this.props.selectTypeIndex,
        }
    }

    static defaultProps = {
        data:null,
        permissionData:null,
        itemHeightData:null,
    };

    props : {
        data:any,   //动态item数据
        permissionData:any,
        itemHeightData:any,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    openMerchant =()=>{
        if (this.props.data.merchant && this.props.data.merchant.merchantType === '365') return
        if(this.permissionData){
            //DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GuideRealEstate', options:{userId:this.permissionData.userId, code:this.permissionData.code, pageSelectIndex:0}});
            util.touchRouterWechat(this.permissionData.code,'home', {userId:this.permissionData.userId, code:this.permissionData.code, pageSelectIndex:0});
        }else if (this.props.data) {
            //DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GuideRealEstate', options:{userId:this.props.data.userId, code:this.props.data.merchantCode, pageSelectIndex:0}});
            util.touchRouterWechat(this.props.data.merchantCode,'home',  {userId:this.props.data.userId, code:this.props.data.merchantCode, pageSelectIndex:0});
        }
    }

    render() {
        let merchant = null;
        if (this.props.data && this.props.data.merchant) {
            merchant = this.props.data.merchant;
        }

        let data = this.props.data;

        if (merchant == null || !data){
            return null;
        }

        let merchantHeadimg = util.getMerchantInfoHeadimg(merchant);

        var timeStr = '';
        if (data.modifiedTime || data.createdTime) {
            var nowTime = new Date().getTime();
            var newsTile = data.modifiedTime ? data.modifiedTime : data.createdTime;
            var iDifDays = util.getDifferentTimeDay(newsTile, nowTime);
            if (iDifDays == 0) {
                timeStr = util.format(newsTile, 'HH:mm');
            }else if (iDifDays == 1) {
                timeStr = '昨天'+util.format(newsTile, 'HH:mm');
            }else if (iDifDays == 2) {
                timeStr = '前天'+util.format(newsTile, 'HH:mm');
            }else if (iDifDays > 2) {
                var curYear = new Date().getFullYear();
                var year = new Date(newsTile).getFullYear();
                if (curYear != year) {
                    timeStr = util.format(newsTile, "YYYY年MM月DD日HH:mm");
                }else {
                    timeStr = util.format(newsTile, "MM月DD日HH:mm");
                }
            }
        }

        var typeName = "";
        var paramsData = null;
        if (data.params) {
            paramsData = util.jsonParse(data.params);
        }
        if (paramsData && paramsData.mark) {
            typeName = paramsData.mark;
        }else if (data.typeName) {
            typeName = data.typeName;
        }

        var typeNameColor = '#D8D8D8';
        if (data.action == 'merchant') {
            typeNameColor = global_mainColor.mainColor;
            if (paramsData && paramsData.merchantType && MerchantTypePermission.merchantHavePermission(paramsData.merchantType, 'channel')) {
                typeNameColor = '#FFB74D';
            }
        }else if (data.action == 'event') {
            typeNameColor = global_mainColor.mainColor;
        }

        let merchantHeadHeight = 0;
        if (this.props.itemHeightData && this.props.itemHeightData.merchantHeadHeight) {
            merchantHeadHeight = this.props.itemHeightData.merchantHeadHeight;
        }

        //企业类型图片
        let merchantPermissionImgView = null;
        let haveMerchantTypeData = false;
        //检查params里是否有相关企业类型的数据， 新数据才有merchantType，旧数据是merchant，channel，ultimate
        if (paramsData) {
            if (paramsData.merchantType) {
                haveMerchantTypeData = true;
                if (paramsData.merchantType == CheckinConstant.channel) {
                    merchantPermissionImgView = <Image style={{width:Display.w1(20), marginLeft:Display.w1(4), resizeMode:'contain'}} source={require('../../../../img/merchant/channel.png')}/>
                }else if (paramsData.merchantType == CheckinConstant.ultimate) {
                    merchantPermissionImgView = <Image style={{width:Display.w1(20), marginLeft:Display.w1(4), resizeMode:'contain'}} source={require('../../../../img/merchant/ultimate.png')}/>
                }else if (paramsData.merchantType == CheckinConstant.mainStore || paramsData.merchantType == CheckinConstant.branchStore) {
                    merchantPermissionImgView = <Image style={{width:Display.w1(20), marginLeft:Display.w1(4), resizeMode:'contain'}} source={require('../../../../img/merchant/main_store.png')}/>
                }

            }else if ((paramsData.merchant !== undefined && paramsData.merchant !== null) ||
                (paramsData.channel !== undefined && paramsData.channel !== null) ||
                (paramsData.ultimate !== undefined && paramsData.ultimate !== null)) {
                haveMerchantTypeData = true;
                if (paramsData && paramsData.ultimate == 1) {
                    merchantPermissionImgView = <Image style={{width:Display.w1(20), marginLeft:Display.w1(4), resizeMode:'contain'}} source={require('../../../../img/merchant/ultimate.png')}/>
                }else if (paramsData && paramsData.channel == 1) {
                    merchantPermissionImgView = <Image style={{width:Display.w1(20), marginLeft:Display.w1(4), resizeMode:'contain'}} source={require('../../../../img/merchant/channel.png')}/>
                }
            }
        }

        if (!haveMerchantTypeData && merchant) {
            if (merchant.merchantType == CheckinConstant.channel) {
                merchantPermissionImgView = <Image style={{width:Display.w1(20), marginLeft:Display.w1(4), resizeMode:'contain'}} source={require('../../../../img/merchant/channel.png')}/>
            }else if (merchant.merchantType == CheckinConstant.ultimate) {
                merchantPermissionImgView = <Image style={{width:Display.w1(20), marginLeft:Display.w1(4), resizeMode:'contain'}} source={require('../../../../img/merchant/ultimate.png')}/>
            }else if (merchant.merchantType == CheckinConstant.mainStore || merchant.merchantType == CheckinConstant.branchStore) {
                merchantPermissionImgView = <Image style={{width:Display.w1(20), marginLeft:Display.w1(4), resizeMode:'contain'}} source={require('../../../../img/merchant/main_store.png')}/>
            }
        }

        //审核状态view
        var auditView = null;
        let scenes = api.d.scenes;
        if(scenes && scenes.length>0) {
            if (scenes[scenes.length - 1].route.routeName == "MerchantNewsManager") {
                if (this.props.data) {
                    if (this.props.data.status == -1) {
                        auditView = <View style={[styles.center, {marginLeft:Display.w1(4)}]}>
                            <View style={[styles.center, {height: Display.w1(16)}]}>
                                <View style={[styles.right, styles.line, {borderRadius: 8, backgroundColor: '#fff8f2'}]}>
                                    <View style={{width: Display.w1(16), marginRight: Display.w1(4)}}/>
                                    <TextView style={{fontSize: 10, color: '#FF6F00', marginRight: Display.w1(4)}}>审核失败</TextView>
                                </View>
                                <View style={[styles.absolute, styles.centerView, {left: 0, top: 0, height: '100%'}]}>
                                    <Image style={{width: Display.w1(16), height: Display.w1(16)}} source={require('../../../../img/icon/auditFail.png')}/>
                                </View>
                            </View>
                        </View>
                    }else if (this.props.data.status == 2) {
                        auditView = <View style={[styles.editLine, {marginLeft:Display.w1(4)}]}>
                            <View style={{width: 6, height: 6, backgroundColor: '#ff130b', borderRadius:3}}/>
                            <TextView style={{fontSize: 12, color: '#37424d', marginLeft: Display.w1(4)}}>总店审核</TextView>
                        </View>
                    }
                }
            }
        }

        return (
            <View style={[styles.line, styles.middle, {height:merchantHeadHeight, width:'100%'}]}>
                <TouchableOpacity onPress={press.onPress(this.openMerchant)} activeOpacity={1}>
                {
                    merchantHeadimg && merchantHeadimg.length > 0 ?
                        <ImageCache source={api.toSource(merchantHeadimg)} width={Display.w1(36)} height={Display.w1(36)} borderRadius={8}/>
                        :
                        <View style={{backgroundColor:"#eeeeee",width:Display.w1(36), height:Display.w1(36), borderRadius:8}}></View>
                }
                </TouchableOpacity>
                <View style={[{marginLeft:Display.w1(8), flex:1}]}>
                    <View style={[styles.line,styles.middle]}>
                        <TextView style={{fontSize:12, color:"#000000", maxWidth:Display.w1(144)}} numberOfLines={1}>{util.filter365Name(merchant.name)}</TextView>
                        {
                            merchantPermissionImgView
                        }
                        <View style={styles.flex}/>
                        {
                            typeName ?
                                <View style={[styles.centerView, {
                                    borderRadius: 12,
                                    borderWidth: 1,
                                    borderColor: typeNameColor,
                                    paddingHorizontal: Display.w1(5),
                                    paddingVertical: 1,
                                    minWidth: Display.w1(50),
                                }]}>
                                    <TextView style={{fontSize:10, color:typeNameColor}}>{typeName}</TextView>
                                </View>
                                :null
                        }
                    </View>
                    <View style={[styles.line,styles.middle, {marginTop:Display.w1(2)}]}>
                        <TextView style={{fontSize:11, color:'#a0a0a0'}}>{timeStr}</TextView>
                        {auditView}
                    </View>
                </View>

            </View>
        );
    }

}

export default MerchantInfoView;
