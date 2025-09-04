import React from 'react';
import PropTypes from 'prop-types';
import {Image, TouchableOpacity, View} from "react-native";

import Toast from "react-native-root-toast";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import NavView from "../../core/NavView";
import api from "../../core/api";
import util from "../../core/util";
import Map from "../../component/Map";

import AlertInput from "../../component/AlertInput";
import CheckinConstant from "../CheckinConstant";

//商家地址选择 网络数据必须先请求完成才能显示地图
class MerchantAddressView extends NavView{

    constructor(props) {
        super(props);

        var id = -2;    //判断初始化时是否已定位 0:已定位  -2:未定位
        var lng = 0;
        var lat = 0;
        var addr = "";
        if (this.props.data && this.props.data.lng !== null && this.props.data.lat !== null) {
            id = 0;
            lng = this.props.data.lng;
            lat = this.props.data.lat;
            addr = this.props.data.addr;
            //用经纬度定位出地址字符串详情
            util.locationArea(this.defaultLocationCallBack, lat, lng);
        }
        //addr:提交接口参数所需要的完整地址
        
        this.state={
            location:{id:id, addr:addr, lng:lng, lat:lat, city:'', province:'', district:'', addrDetail:''},
            isTemporaryClerk: this.props.isTemporaryClerk
        }
    }

    static defaultProps = {
        locationSelectFunc:null,
        data:null,
        onPressAudit:null,
        showPoint:false,
    };

    props : {
        locationSelectFunc:PropTypes.func,
        data:any,
        onPressAudit:PropTypes.func,
        onPressAudit:PropTypes.bool,
    };

    componentDidMount() {
        if (this.state.location.id == -2 && !this.props.data) {
            util.locationArea(this.locationCallBack, api.d.lat, api.d.lng);
        }
    }

    componentWillUnmount(){
    }

    //使用接口获取的经纬度来定位地图，获取到地址与接口上的地址匹配
    defaultLocationCallBack =(data)=>{
        if(data){
            var location = this.state.location;

            let info = data.ad_info;
            let address = location.addr;
            //省市区字符串
            let pCityArea = '';
            if(info){
                let provinceName = info.province;
                let cityName = info.city;
                let areaName = info.district;

                //判断接口获取的地址是否和地图定位的地址匹配
                if (provinceName  && cityName  && areaName ) {
                    if (provinceName == cityName) {
                        provinceName = '';
                    }
                    pCityArea = provinceName + cityName + areaName;
                } else if (!cityName) {
                    pCityArea = provinceName;
                } else if (!areaName) {
                    if (provinceName == cityName) {
                        provinceName = '';
                    }
                    pCityArea = provinceName + cityName;
                }
                var addrDetail = "";
                if(address && address.indexOf(pCityArea) == 0){
                    addrDetail = address.substring(pCityArea.length ,address.length);
                }else {
                    addrDetail = address;
                }

                location.addrDetail = addrDetail;
                location.city = cityName;
                location.province = provinceName;
                location.district = areaName;
                this.setState({location:location});
            }
        }
    }

    locationCallBack =(data)=>{
        if(data){
            let txd = util.addressSortOut(data);
            if(txd){
                let location = {};
                location.id = 0;
                location.lng = data.location.lng;
                location.lat = data.location.lat;
                location.province = txd.provinceName ? txd.provinceName:'';
                location.city = txd.cityName ? txd.cityName:'';
                location.district = txd.areaName ? txd.areaName:'';
                location.addrDetail = txd.XXAddress ? txd.XXAddress:'';
                var pCityArea = "";
                if (location.province == location.city) {
                    location.province = "";
                }
                pCityArea = location.province + location.city + location.district;
                location.addr = pCityArea + location.addrDetail;
                this.setState({location:location, isTemporaryClerk: false});
            }
        }
    }

    getData = () => {
        return this.state.location;
    }

    showInputDetail = () => {
        if (this.alertInputRef) {
            let addrDetailStr = ''
            if (this.state.location && this.state.location.addrDetail && this.state.location.addrDetail.length > 0) {
                addrDetailStr = this.state.location.addrDetail;
            }else if (this.state.location && this.state.location.addr && this.state.location.addr.length > 0 && this.props.title) {
                addrDetailStr = this.state.location.addr;
            }
            this.alertInputRef.showInput(addrDetailStr);
        }
    }

    inputDetailSure = (text) => {
        if(text == null || text == undefined || text == ""){
            Toast.show('输入地址不能为空', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (util.isEmojiCharacter(text)) {
            Toast.show('输入地址不能包含表情符', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        var location = this.state.location;
        location.addrDetail = text;
        var pCityArea = "";
        pCityArea = location.province + location.city + location.district;
        location.addr = pCityArea + location.addrDetail;
        this.setState({location:location});
    }

    render() {
        var marker = {longitude:this.state.location.lng, latitude:this.state.location.lat, title:"定点位置"};
        var addrStr = "";
        var addrDetailStr = "请填写详细地址";
        if (!this.state.location || this.state.location.id == -2) {
            addrStr = "请定位您的地址";
        }else {
            addrStr = this.state.location.province + ' ' + this.state.location.city + ' ' + this.state.location.district;

            if (this.state.location && this.state.location.addrDetail && this.state.location.addrDetail.length > 0) {
                addrDetailStr = this.state.location.addrDetail;
            }else if (this.state.location && this.state.location.addr && this.state.location.addr.length > 0) {
                addrDetailStr = this.state.location.addr;
            }
        }

        if (this.state.isTemporaryClerk) {
            addrStr = this.props.data.addr
        }

        return(
            <View>
                <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(16), paddingRight:Display.w1(8), height:Display.w1(48)}]}>
                    <Image style={{width:Display.w1(18), height:Display.w1(18), tintColor:'#a0a0a0'}} source={require('../../img/merchant/checkinLocation.png')}/>
                    <TextView style={{fontSize:16,color:"#37424D",marginLeft:Display.w1(14)}}>{this.props.title || '地址定位'}</TextView>
                    {
                        this.props.isRequest? <TextView style={{fontSize:16,color:"red",marginLeft:Display.w1(4)}}>*</TextView>: null
                    }
                    
                    {
                        this.props.showPoint ?
                            <TextView style={{fontSize:14,color:'#FF3B30'}}> * </TextView>:null
                    }

                    <View style={styles.flex}/>
                    {
                        this.props.data && this.props.data.addrAudit == CheckinConstant.auditStatusFail ?
                            <TouchableOpacity style={[styles.editLine]} onPress={press.onPress(this.props.onPressAudit, 'addr')}>
                                <Image style={{width:Display.w1(14), height:Display.w1(14), marginRight:Display.w1(4)}} source={require('../../img/icon/icon_circle_question.png')}/>
                                <TextView style={{fontSize:12, color:'#FF3B30'}}>点击查看拒绝理由</TextView>
                            </TouchableOpacity>
                            :null
                    }
                    {
                        this.props.data && this.props.data.addrAudit == CheckinConstant.auditStatusProgress ?
                            <TextView style={{fontSize:12, color:'#FF3B30'}}>审核中</TextView>
                            :null
                    }
                </View>
                <View style={{width:Display.w1(351), height:0.5, backgroundColor:'#EEEEEE', marginLeft:Display.w1(8)}}/>
                <View style={{paddingLeft:Display.w1(48), paddingRight:Display.w1(16)}}>
                    <TouchableOpacity style={[styles.line, styles.middle, styles.flex, {marginTop:Display.w1(14)}]} onPress={press.onPress( ()=>{ this.openView('LocationSelect',{callBack:this.locationCallBack, location:this.state.location}); } )}>
                        <TextView style={{fontSize:14, color:'#37424D', maxWidth:Display.w1(200)}} numberOfLines={2}>{addrStr}</TextView>
                        <View style={{flex:1}}/>
                        <View style={{width:1, height:Display.w1(15), backgroundColor:'#EEEEEE', marginRight:Display.w1(15)}}/>
                        <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('../../img/icon/icon_position.png')}/>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.line, styles.middle, styles.flex, {marginTop:Display.w1(14)}]} onPress={press.onPress(this.showInputDetail)}>
                        <TextView style={{fontSize:14, color:'#37424D'}}>{'详细地址：'}</TextView>
                        <TextView style={{fontSize:14, color:'#a0a0a0', maxWidth:Display.w1(190)}} numberOfLines={3}>{addrDetailStr}</TextView>
                        <View style={styles.flex}/>
                        <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('../../img/merchant/checkinEdit.png')}/>
                    </TouchableOpacity>
                    <View style={{height:Display.w1(16)}}/>
                    {
                        this.state.location.id !== -2 ?
                            <View>
                                <Map.MapView
                                    zoom={16}
                                    center={marker}
                                    marker={marker}
                                    width={Display.w1(293)}
                                    height={Display.w1(120)}
                                    allGesturesEnabled={false}
                                />
                                {/*遮罩层，防止地图触摸*/}
                                <View style={[styles.absolute, {top:0, width:'100%', height:'100%', backgroundColor:'transparent'}]}/>
                            </View>
                            :null
                    }
                    <View style={{height:Display.w1(16)}}/>
                </View>
                <AlertInput title={'详细地址'} placeholder={'请输入详细地址'} onPressSure={this.inputDetailSure} bShowMaxLength={true}
                    ref={(ref)=>{
                        if (ref) {
                            this.alertInputRef = ref;
                        }
                    }}
                />
            </View>
        )
    }

}

export default MerchantAddressView;
