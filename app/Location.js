'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {Image,View,TouchableOpacity} from 'react-native';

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
class Location extends NavView {

    constructor(props) {
        super(props);

        this.data = this.props.navigation.state.params.location;

        this.state = {lng:this.data.lng,
            lat:this.data.lat,
            showMapSelect:false,
            mapArray:[],
            mapTitle:[],
        };
    }

    componentDidMount() {
        let data = this.props.navigation.state.params.location;
        this.textMapInstalled();
        if(!data.lng || !data.lat){
            Map.addr('中国', data.addr)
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
            MerchantUtilMap.findEvents(this.data.lng+"",this.data.lat+"",
                this.data.addr,(events)=>{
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
            MerchantUtilMap.addEvent(this.state.mapArray[line].title,this.state.mapArray[line].url
                ,this.data.lng+"",this.data.lat+"",this.data.addr);
        }
        this.setState({showMapSelect:false});
    }

    render() {
        let data = this.props.navigation.state.params.location;
        let lng = this.state.lng;
        let lat = this.state.lat;

        let img = null;
        if(data.url){
            img = <ImageCache width={constant.WINDOW.width} height={constant.WINDOW.width / 2} source={api.toSource(data.url)} />
        }
        let rightView = <TouchableOpacity onPress={this.showMap} style={[styles.line,styles.middle,{paddingRight:Display.w1(15)}]}>
            <Image source={require("./img/merchant/Navigation.png")} style={{width:Display.w1(16),height:Display.w1(16)}}></Image>
            <View style={{width:Display.w1(10)}}></View>
            <TextView style={[styles.fontBlue16]}>导航</TextView>
        </TouchableOpacity>
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={data.name} rightView={rightView}/>
                {img}
                <Map.MapView
                    zoom={16}
                    center={{longitude: lng, latitude: lat}}
                    marker={{longitude: lng, latitude: lat, title:data.name}}
                    width={constant.WINDOW.width}
					height={constant.WINDOW.width * 3 / 5}
                />
                <ScrollView style={styles.container}>
                    <TextView style={[styles.address, styles.padding16]}>{data.addr}</TextView>
                </ScrollView>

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

export default Location;