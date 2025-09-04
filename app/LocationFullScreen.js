'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {Image, View, TouchableOpacity, Platform, Dimensions,StatusBar} from 'react-native';

import styles from "./core/styles";
import NavView from "./core/NavView";
import api from "./core/api";
import press from "./core/press";

import TitleBar from "./component/TitleBar";

import Map from "./component/Map";

import constant from "./core/constant";
import ImageCache from "./component/ImageCache";
import TextView from "./component/TextView";

import ScrollView from "./component/scrollview";
import Toast from "react-native-root-toast";
import * as MerchantUtilMap from "./MerchantUtilMap";
import Display from "./core/Display";
import PopupWindow from "./component/PopupWindow";
import DropDownMenu from "./component/DropDownMenu";
import util from "./core/util";

class LocationFullScreen extends NavView {

    constructor(props) {
        super(props);

        this.data = this.props.navigation.state.params.location;

        this.state = {lng:this.data.lng,
            lat:this.data.lat,
            showMapSelect:false,
            mapArray:[],
            mapTitle:[],
        };
        this.screenH = Dimensions.get('window').height;
    }

    componentDidMount() {
        let data = this.props.navigation.state.params.location;
        this.textMapInstalled();
        if(!data.lng || !data.lat){
            let address=this.data.addr.replace(/\s/g,"");
            Map.addr('中国', address)
                .then((resp) => {
                    this.setState({lng:resp.longitude, lat:resp.latitude});
                })
                .catch((err) => {
                    Toast.show("定位失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                });
        }
    }

    ///地图处理
    //检测手机上安装了哪些地图
    textMapInstalled = () =>{
        if(this.data){
            let address=this.data.addr.replace(/\s/g,"");
            MerchantUtilMap.findEvents(this.data.lng+"",this.data.lat+"",
                address,(events)=>{
                    var array = [];
                    events.map(
                        (index, item) => {
                            array.push(index.title);
                        }
                    )
                    this.setState({mapArray:events,mapTitle:array});
                })
        }

    }
    showMap = () =>{
        if(this.state.mapTitle.length>0){
            this.setState({showMapSelect:true});
        }else{
            Toast.show('未检测到您手机安装有高德，百度，腾讯等地图软件', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }
    showMapOff = () =>{
        this.setState({showMapSelect:false});
    }

    //拉起第三方地图
    showMapLineOff = (line) =>{
        if(line>=0 && this.data){
            let address=this.data.addr.replace(/\s/g,"");
            MerchantUtilMap.addEvent(this.state.mapArray[line].title,this.state.mapArray[line].url
                ,this.data.lng+"",this.data.lat+"",address);
        }
        this.setState({showMapSelect:false});
    }

    _onLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }
    render() {
        let data = this.props.navigation.state.params.location;
        let lng = this.state.lng;
        let lat = this.state.lat;
        let address=this.data.addr.replace(/\s/g,"");
        let statusBarH = Platform.OS === 'android' ? StatusBar.currentHeight + 8 :util.iphoneStatusBarHeight();

        let img = null;
        if(data.url){
            img = <ImageCache width={constant.WINDOW.width} height={constant.WINDOW.width / 2} source={api.toSource(data.url)} />
        }
        let rightView = <TouchableOpacity onPress={this.showMap} style={[styles.line,styles.middle,{paddingRight:Display.w1(15)}]}>
            <Image source={require("./img/merchant/Navigation.png")} style={{width:Display.w1(16),height:Display.w1(16)}}></Image>
            <View style={{width:Display.w1(10)}}></View>
            <TextView style={[styles.fontBlue16]}>导航</TextView>
        </TouchableOpacity>

        var titleView =
            <View style={[styles.line,styles.middle,styles.center,{width:Display.w1(230)}]}>
                <TextView style={{fontSize:20, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={1}>{data.name}</TextView>
            </View>
        return (
            <View onLayout={this._onLayout} style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={titleView} rightView={rightView}/>
                {img}
                <Map.MapView
                    zoom={16}
                    center={{longitude: lng, latitude: lat}}
                    marker={{longitude: lng, latitude: lat, title:data.name}}
                    width={constant.WINDOW.width}
					height={this.screenH - 44 - statusBarH - Display.w1(50)}
                />
                <View style={[{height:Display.w1(50)}, styles.centerView]}>
                    <TextView style={[styles.address, {marginLeft:Display.w1(15), marginRight:Display.w1(15)}]}>{address}</TextView>
                </View>

                {
                    this.state.showMapSelect ?
                        <PopupWindow visible={this.state.showMapSelect} onClose={this.showMapOff} backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width, bottom:0}]}>
                                <DropDownMenu callback={this.showMapLineOff} mText = {this.state.mapTitle} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :
                        null
                }
            </View>
        )
    }
}

export default LocationFullScreen;