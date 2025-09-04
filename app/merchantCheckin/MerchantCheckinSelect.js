'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component, PureComponent} from 'react';

import PropTypes from 'prop-types';

import {
    View,
    Image,
    ImageBackground,
    TouchableOpacity,
    Dimensions,
    FlatList,
    DeviceEventEmitter,
    LinearGradient,
    Platform, PermissionsAndroid, NativeModules
} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from '../core/NavView';
import press from "../core/press";
import api from "../core/api"
import checkinApi from "./services/checkinApi"
import Display from "../core/Display";
import UserView from "../core/UserView";
import util from "../core/util";
import TextView from "../component/TextView";
import ScrollView from "../component/scrollview"
import ArrowRight from "../component/ArrowRight";
import MultiView from "../component/multiview";
import ArrowLeft from "../component/ArrowLeft";
import StatusBarAndroid from "../component/StatusBarAndroid";
import StatusBarIos from "../component/StatusBar";
import MerchantEnter from "./MerchantEnter";
import CheckinConstant from "./CheckinConstant";
import CheckinMerchantTypeDetail from "./CheckinMerchantTypeDetail";
import MerchantAddServices from "./MerchantAddServices";

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

//普通企业入驻，品牌厂家入驻，个人入驻，公共事务入驻4页合一
class MerchantCheckinSelect extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            typeList:[],
            typeListGroupNameMap:{},
            selectIndex:0,
            scrollContentHeight:1000,
        }

        //优惠券码
        this.ticketCode = '';

        this.again = null;
        this.checkinType = '';
        var params = this.props.navigation.state.params;
        if (params && params.again != null && params.again != undefined){
            this.again = params.again;
        }
        if (params && params.checkinType != null && params.checkinType != undefined){
            this.checkinType = params.checkinType;
        }
    }

    componentDidMount() {
        this.setState({status:'loading'});
        //提前获取权限
        this.getPermissions();

        this.info();
    }

    componentWillUnmount() {
    }

    getPermissions = async () => {
        if(Platform.OS == "android"){
            //判断是否获取了权限
            const granted = await PermissionsAndroid.requestMultiple([
                PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
                PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            ])
            if (granted['android.permission.ACCESS_COARSE_LOCATION'] === PermissionsAndroid.RESULTS.GRANTED && granted['android.permission.ACCESS_FINE_LOCATION'] === PermissionsAndroid.RESULTS.GRANTED) {
            } else {
                util.AlertDialog('定位权限被禁止',"请在-应用设置-权限-中，开启定位权限，否则入驻中地图定位功能会受到影响！",()=>{
                    NativeModules.OpenSettings.openNetworkSettings(data => {
                    })
                })
            }
        }
    }

    info = () => {
        //入驻费用列表
        checkinApi.merchantPayCheckInList({}, this.checkInListSuccess, this.checkInListError)
    }

    checkInListSuccess = (status, resultCode, message, data) => {
        if (data) {
            var map = {};
            if(data.length>0){
                for(var i = 0; i < data.length; i++){
                    if (data[i].groupName) {
                        if (!map[data[i].groupName]) {
                            map[data[i].groupName] = [{data:data[i], mainIndex:i}];
                        }else {
                            map[data[i].groupName].push({data:data[i], mainIndex:i});
                        }
                    }
                }
                this.setState({typeList:data, typeListGroupNameMap:map, status:'content'});
            }else{
                this.setState({typeList:[], typeListGroupNameMap:{}, status:'content'});
            }
        }
        this.setState({status:'content'});
    }

    checkInListError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    btnCheckInOffice = () => {
        this.openView('MerchantEnter', {checkinType:CheckinConstant.official, go_back_key:this.props.navigation.state.key})
    }

    btnCheckIn = () => {
        let servicesList = this.getMerchantTypeDefServiceList();
        if (this.state.typeList && this.state.typeList[this.state.selectIndex]) {
            let data = this.state.typeList[this.state.selectIndex];
            this.openView('MerchantEnter', {
                checkinType: data.merchantType,
                protocol: data.protocol,
                online: data.online,
                offline: data.offline,
                go_back_key: this.props.navigation.state.key,
                servicesList:servicesList,
            })
        } else {
            this.openView('MerchantEnter', {
                checkinType: CheckinConstant.merchant,
                servicesList:servicesList,
                go_back_key: this.props.navigation.state.key
            })
        }
    }

    selectTypeItem = (index) => {
        this.setState({selectIndex:index}, ()=>{
            if (this.flatListRef) {
                var params = {};
                params.animated = true;
                params.index = index;
                params.viewPosition = 0;
                this.flatListRef.scrollToIndex(params);
            }
        });
    }

    renderItem = (data) => {
        var item = data.item;
        if(item) {
            let itemWidth = this.state.selectIndex == data.index ? Display.w1(200) : Display.w1(182)
            let itemHeight = this.state.selectIndex == data.index ? Display.w1(88) : Display.w1(80)

            return (
                <TouchableOpacity style={{height:Display.w1(88)}} onPress={press.onPress(this.selectTypeItem, data.index)}>
                    <View style={styles.flex}/>
                    {
                        item.img ?
                            <Image style={{width:itemWidth, height:itemHeight, resizeMode:'contain', borderRadius:8, marginLeft:Display.w1(12)}} source={api.toSource(item.img)}/>
                            :
                            <View style={{width:itemWidth, height:itemHeight, backgroundColor:'#f6f6f6', borderRadius:8, marginLeft:Display.w1(12)}}/>
                    }
                </TouchableOpacity>
            );
        }
    }

    _keyExtractor=(item, index)=>{
        return "index"+index+' sel'+this.state.selectIndex;
    }

    //获得该类型企业默认购买的增值服务（后台返回数据）
    getMerchantTypeDefServiceList = () => {
        //默认只勾一个
        let service = null;
        let data = this.state.typeList[this.state.selectIndex];
        if (data && data.defaultSelect) {
            service = data.defaultSelect;
        }
        let list = [];
        if (service) {
            list.push(service)
        }
        return list;
    }

    getSubmitBtnView = () => {
        let data = this.state.typeList[this.state.selectIndex];
        if (!data) {
            return <View/>
        }
        let merchantType = this.state.typeList[this.state.selectIndex].merchantType;
        let imgBtnString = 'https://oss.vicpalm.com/static/weclubbing/checkin/img/' + merchantType + '/ruzhu.png';
        return (
            <View>
                <View style={{height:1, backgroundColor:'#eee'}}/>
                <View style={[styles.centerView, {height:Display.w1(71)}]}>
                    {
                        merchantType ?
                            <TouchableOpacity onPress={press.onPress(this.btnCheckIn)}>
                                <Image style={{height:Display.w1(44), width:Display.w1(343), resizeMode:'contain'}} source={api.toSource(imgBtnString)}/>
                            </TouchableOpacity>
                            :
                            <View>
                                <TouchableOpacity style={[styles.centerView, {height:Display.w1(44), width:Display.w1(343), backgroundColor:global_mainColor.mainColor, borderRadius:22}]} onPress={press.onPress(this.btnCheckIn)}>
                                    <TextView style={{fontSize:16, color:'#fff'}}>{'立即成为商家'}</TextView>
                                </TouchableOpacity>
                            </View>
                    }
                </View>
            </View>
        )
    }

    getTypeItemView = (data, index) => {
        if (!data) {
            return null;
        }
        let typeData = data.data;
        let mainIndex = data.mainIndex;
        let selectMerchantType = this.state.typeList[this.state.selectIndex].merchantType;
        let select = typeData.merchantType == selectMerchantType;

        return (
            <MerchantTypeItem
                key={''+index}
                index={index}
                select={select}
                data={typeData}
                onPressSelect={() => {
                    if (!select) {
                        this.setState({selectIndex: mainIndex});
                    }
                }}
                onPressDetail={() => {
                    let data = this.state.typeList[mainIndex];
                    if (data) {
                        let servicesList = [];
                        if (data.defaultSelect) {
                            servicesList.push(data.defaultSelect)
                        }
                        this.openView('CheckinMerchantTypeDetail', {data: data, servicesList:servicesList, go_back_key: this.props.navigation.state.key})
                    }
                }}
            />
        );
    }

    getGroupView = (list, groupName) => {
        if (!list || list.length == 0) {
            return null;
        }
        let typeListView = [];
        for (let i = 0; i < list.length; i++) {
            typeListView.push(this.getTypeItemView(list[i], i));
        }

        return <View style={{width:'100%', borderRadius:12, paddingBottom:Display.w1(12), marginBottom:Display.w1(12), backgroundColor:'#fff'}}
                key={groupName}
        >
            <View style={[styles.editLine, {width:'100%', height:Display.w1(54), paddingHorizontal:Display.w1(16)}]}>
                {
                    list[0].data && list[0].data.groupIcon ?
                        <Image style={{width:Display.w1(30), height:Display.w1(30), marginRight:Display.w1(8)}} source={api.toSource(list[0].data.groupIcon)}/>
                        :null
                }
                <TextView style={{fontSize:15, color:'#37424D', fontWeight:'500'}}>{groupName}</TextView>
            </View>
            {typeListView}
        </View>;
    }

    // 入驻类型选择view
    getTitleBarView = () => {
        return (
            <View style={{height:Display.w1(123), backgroundColor:'#878787'}}>
                <Image style={[styles.absolute, {width:'100%', height:'100%', resizeMode:'cover'}]} source={require('./img/checkin_bg.png')}/>
                <StatusBarAndroid/>
                <StatusBarIos/>
                <View style={[styles.line,styles.centerView, {height:Display.w1(44),width:'100%'}]}>
                    <TouchableOpacity style={[styles.absolute, styles.centerView, {left:0, height:'100%', paddingHorizontal:Display.w1(16)}]} onPress={this.exitView}>
                        <ArrowLeft width={Display.w1(11)} height={Display.w1(19)} stroke={'#fff'} strokeWidth={1}/>
                        {/*<View style={{height: Display.w1(4), backgroundColor:'transparent', marginTop: Display.w1(4)}}/>*/}
                    </TouchableOpacity>
                    <TextView style={{fontSize:18, color:'#FFFFFF'}}>入驻掌创人生</TextView>
                    <TouchableOpacity style={[styles.absolute, styles.line, styles.centerView, {right:0, height:'100%', paddingHorizontal:Display.w1(16)}]} onPress={press.onPress(this.btnCheckInOffice)}>
                        <TextView style={{fontSize:12, color:'#fff', marginRight:Display.w1(4)}}>公共事务</TextView>
                        <ArrowRight stroke={'#fff'} width={Display.w1(6)} height={Display.w1(8)}/>
                    </TouchableOpacity>
                </View>
                <View style={styles.flex}/>
                {/*<View style={[styles.absolute, styles.line, {bottom:0, height:Display.w1(12), width:'100%', borderTopLeftRadius:12, borderTopRightRadius:12, backgroundColor:'#fff'}]}/>*/}
            </View>
        )
    }

    renderContentView = () => {
        let groupViewArr = [];
        for (var key in this.state.typeListGroupNameMap) {
            let list = this.state.typeListGroupNameMap[key];
            groupViewArr.push(this.getGroupView(list, key));
        }

        return (
            <View style={styles.container}>
                {this.getTitleBarView()}
                <ScrollView style={{marginTop:Display.w1(-24)}} showsVerticalScrollIndicator={false}
                            onScroll = {(event)=>{{
                                let contentHeight = event.nativeEvent.contentSize.height;
                                if (!this.setContentHeight) {
                                    this.setState({scrollContentHeight:contentHeight});
                                    this.setContentHeight = true;
                                }
                            }}}
                >
                    <View style={[styles.absolute, {top:0, width:'100%', backgroundColor:'transparent'}]}>
                        <View style={{height:Display.w1(24)}}/>
                        <View style={{flex:1, height:this.state.scrollContentHeight - Display.w1(24), backgroundColor:global_mainColor.backgroundColor}}/>
                    </View>
                    {groupViewArr}
                </ScrollView>
                {this.getSubmitBtnView()}
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }
}
export default MerchantCheckinSelect;

class MerchantTypeItem extends PureComponent<{}>{

    constructor(props) {
        super(props);

        this.state = {
            imageHeight:Display.w1(127),
            imageWidth:Display.w1(343),
        }
    }

    componentDidMount() {
        this.getSizeOfImage();
    }

    componentWillUnmount() {
    }

    static defaultProps = {
        data:null,
        index:0,
        onPressSelect:null,
        onPressDetail:null,
        select:false,
    };

    props : {
        data:any,
        index:PropTypes.number,
        onPressSelect:PropTypes.func,
        onPressDetail:PropTypes.func,
        select:PropTypes.bool,
    };

    getSizeOfImage =(e)=>{
        let typeData = this.props.data;
        if(typeData && typeData.imgItem){
            //先用小质量拿到图片高宽，再设定高宽
            Image.getSize(typeData.imgItem, (width, height) => {
                var h = this.state.imageWidth * height / width;
                this.setState({imageHeight:h});
            },(error)=>{
            })
        }
    }

    render() {
        if (!this.props.data) {
            return null;
        }
        let typeData = this.props.data;
        let select = this.props.select;
        return (
            <TouchableOpacity style={[styles.editLine, {marginLeft:Display.w1(16), width:this.state.imageWidth, height:this.state.imageHeight, marginTop:this.props.index ? Display.w1(12) : 0}]} onPress={this.props.onPressDetail} activeOpacity={1}>
                {
                    typeData.imgItem ?
                        <Image style={{width:this.state.imageWidth, height:this.state.imageHeight, resizeMode:'cover'}} source={api.toSource(typeData.imgItem)}/>
                        :
                        <View style={{width:this.state.imageWidth, height:'100%', backgroundColor:'#f6f6f6', borderRadius:8}}/>
                }
                <TouchableOpacity style={[styles.absolute, {padding:Display.w1(10), top:0, right:0}]} onPress={this.props.onPressSelect}>
                    {
                        select ?
                            <Image style={{width:Display.w1(60), resizeMode:'contain'}} source={require('./img/btn_ruzhu_choice.png')}/>
                            :
                            <Image style={{width:Display.w1(60), resizeMode:'contain'}} source={require('./img/btn_ruzhu_nochoice.png')}/>
                    }
                </TouchableOpacity>
            </TouchableOpacity>
        );
    }
}