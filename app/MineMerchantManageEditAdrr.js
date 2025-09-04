'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View,
    TouchableOpacity,
    DeviceEventEmitter,
    BackHandler
} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "./core/styles";
import NavView from './core/NavView';
import press from "./core/press";
import api from "./core/api"
import Display from "./core/Display";
import util from "./core/util";
import UserView from "./core/UserView";
import TextView from "./component/TextView";
import TextInput from "./component/textinput";
import Divider from "./component/Divider";
import TitleBar from "./component/TitleBar";
import ArrowRight from "./component/ArrowRight";
import MultiView from "./component/multiview";
import ArrowLeft from "./component/ArrowLeft";
import IndustryConstant from "./industry/IndustryConstant";


class MineMerchantManageEditAdrr extends NavView {

    constructor(props) {
        super(props);

        this.onPress = null;
        if (this.props.navigation.state.params.onPress)
        {
            this.onPress = this.props.navigation.state.params.onPress;
        }
        var addr = "";
        if (this.props.navigation.state.params.addr)
        {
            addr = this.props.navigation.state.params.addr;
        }
        var lat = 0;
        if (this.props.navigation.state.params.lat)
        {
            lat = this.props.navigation.state.params.lat;
        }
        var lng = 0;
        if (this.props.navigation.state.params.lng)
        {
            lng = this.props.navigation.state.params.lng;
        }
        this.location = {id:addr.length > 0 ? 1 : -2, name:'', addr:addr,lng:lng, lat:lat, city:''};

        this.state = {
            location:this.location,
        }

    }

    componentDidMount() {
        this.listenerLocationSelect = DeviceEventEmitter.addListener('locationSelect',this.locationSelectEvent);
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);

    }

    componentWillUnmount() {
        this.listenerLocationSelect.remove();
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
    }

    getMyBackView = () => {
        return this.createPressView(<ArrowLeft/>, this.exitComfirmView);
    };

    exitComfirmView =()=>{
        if(this.state.location.name != null && this.state.location.name != undefined && this.state.location.name != "")
        {
            util.AlertDialogSave('提示',"此次编辑的地址未保存，是否保存？",this.save, ()=>{
                this.exitView();
            });
        }else{
            this.exitView();
        }
    }

    onBackAndroid = () => {
        var scenes = api.d.scenes;
        if(this.state.location.name != null && this.state.location.name != undefined && this.state.location.name != "")
        {
            if(scenes && scenes.length>0) {
                if (scenes[scenes.length - 1].route.routeName == "MineMerchantManageEditAdrr") {
                    util.AlertDialogSave('提示',"此次编辑的地址未保存，是否保存？",this.save,  ()=>{
                        this.exitView();
                    });
                    return true;
                }
            }
            return false;
        }else{
            return false;
        }
    }

    locationSelectEvent = (e) => {
        this.state.location = e;
        this.setState({location:e});
        if(this.state.location && this.state.location.city){
            this.getCity(this.state.location.city);
        }
    };

    getCity =(name)=>{
        if(name){
            let simpleCity = name.length > 2  ? name.replace("市","") : name;
            this.setState({status:"loading"});
            api.city(simpleCity,this.loadCityDefaultSuccess,this.getCityDefaultError);
        }
    }
    getCityDefaultError =(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        Toast.show('获取城市id出错', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    loadCityDefaultSuccess=(status, resultCode, message, data)=>{
        if(data){
            var obj = this.state.location;
            obj.id = data.id;
            this.setState({location:obj,status:"content"});
        }else{
            Toast.show('获取城市id出错', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            this.setState({location:this.location,status:"content"});
        }
    }

    save = () => {
        //merchantCityId,lng,lat,addr,
        var merchantCityId = this.state.location.id;
        if(merchantCityId<=0){
            Toast.show('请选择定位城市', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        var lng = this.state.location.lng;
        var lat = this.state.location.lat;
        if(lng <=0 && lat<=0){
            Toast.show('获取定位坐标失败，请重新选择', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        var addr = this.state.location.addr;
        if(addr == null || addr == undefined || addr == ""){
            Toast.show('地址为空', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (util.isEmojiCharacter(addr)) {
            Toast.show('地址不能包含表情符', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        this.setState({status:"loading"});
        api.bizMerchantEditItemEditAddress(merchantCityId,lng,lat,addr,this.saveSuccess,this.saveError)
    }

    saveSuccess=(status, resultCode, message, data)=>{
        Toast.show('保存成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
        DeviceEventEmitter.emit("MerchantManageEdit");
        this.exitView();
    }
    saveError=(status, resultCode, message, data)=>{
        Toast.show('保存失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"});
    }

    openMap = ()=>{
        if(this.state.location){
            this.openView('LocationSelect',{selectEvent:'locationSelect', location:this.state.location});
        }else{
            this.openView('LocationSelect',{selectEvent:'locationSelect'});
        }
    }
    renderContentView = () => {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getMyBackView()} titleView={'修改企业地址'} rightView={this.getPressView('保存', this.save)}/>
                <View style={{margin:Display.w1(15)}}>
                    <TextView style={[styles.fontTitle16]}>企业地址:</TextView>
                    <TextView style={[styles.fontDeep14]}>{this.state.location.addr}</TextView>
                </View>

                <View style={{paddingLeft:Display.w1(15)}}>
                    <Divider backgroundColor={'#eeeeee'}/>
                </View>
                <TouchableOpacity style={{height:Display.w1(45), marginTop:20}} onPress={press.onPress(this.openMap)}>
                    <View style={[styles.line, styles.middle, styles.flex, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={[styles.fontTitle16]}>修改企业地址</TextView>
                        <View style={styles.flex}/>
                        {
                            this.state.location.id == -2 ?
                                <TextView style={{fontSize:14, color:'#a0a0a0', marginRight:Display.w1(10)}}>修改地址请选择地点</TextView>
                                :
                                <View style={[styles.center, styles.bottom, {width:Display.w1(200)}]}>
                                    <TextView style={{fontSize:14, color:'#323232', marginRight:Display.w1(10)}} ellipsizeMode={"tail"} numberOfLines={2}>{this.state.location.addr}</TextView>
                                </View>
                        }
                        <ArrowRight stroke={'#c7c7c7'}/>
                    </View>
                    <View style={{paddingLeft:Display.w1(15)}}>
                        <Divider backgroundColor={'#eeeeee'}/>
                    </View>
                </TouchableOpacity>
                {
                    this.state.location.id != -2  ?
                        <View style={{paddingLeft:Display.w1(15), paddingRight:Display.w1(15), marginTop:Display.w1(10)}}>
                            <View style={[styles.line, styles.middle]}>
                                <TextView style={[styles.fontTitle16]}>详细地址(可修改)</TextView>
                            </View>
                            <TextInput underlineBottom={0} placeholder="如无法定位详细地址，可自行手动输入" placeholderTextColor={"#a0a0a0"}
                                       onChangeText={ (addr) => {
                                           var location = this.state.location;
                                           location.addr = addr;
                                           this.setState({location:location});
                                       } }
                                       value={this.state.location.addr}
                                       style={[{fontSize: 14, color:'#323232'}]}
                            />
                        </View>:null
                }
                <View style={[styles.middle, {paddingTop:Display.w1(20), paddingBottom:Display.w1(10)}]}>
                    <TouchableOpacity style={[styles.editLine]} onPress={press.onPress( ()=> {this.openView('HtmlContent',{content:{title:'审核标准',url:IndustryConstant.link_auditStandard}})} )}>
                        <TextView style={{fontSize:12, color:'#2E6DFF'}}>点击查看平台《审核标准》</TextView>
                    </TouchableOpacity>
                </View>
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
            <UserView view={this.renderView} />
        );
    }


}

export default MineMerchantManageEditAdrr;