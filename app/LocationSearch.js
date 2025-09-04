'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,NativeModules, Dimensions} from 'react-native';

import styles from "./core/styles";
import NavView from "./core/NavView";

import TitleBar from "./component/TitleBar";

import Map from "./component/Map";

import constant from "./core/constant";

import Toast from "react-native-root-toast";
import * as MerchantUtilMap from "./MerchantUtilMap";
const _module = NativeModules.QQMapModule;
/**
 * 检素周边设施功能
 *
 */
class LocationSearch extends NavView {

    constructor(props) {
        super(props);

        this.data = this.props.navigation.state.params.location;
        let arry = [];
        if(this.data){
            //{longitude:this.state.lng, latitude: this.state.lat, title:"定点位置"}
            let item={};
            item.longitude=this.data.lng;
            item.latitude=this.data.lat;
            item.title=this.data.name;
            arry.push(item);
        }
        this.state = {
            lng:this.data.lng,
            lat:this.data.lat,
            showMapSelect:false,
            mapArray:[],
            mapTitle:[],
            marker:arry,
        };
        this.screenH = Dimensions.get('window').height;

    }

    componentDidMount() {
        let data = this.data;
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
    searchChange = (value) => {
        let data = this.data;
        Map.poiSearch( data.lat,data.lng, value, "", 6000)
            .then((resp) => {
                if(resp.data){
                    var data = resp.data;
                    let arry=[];
                    console.warn( "===="+resp.data.length)
                    for (var i = 0; i < resp.data.length; i++) {
                        let item = data[i];
                        if (item.location && item.location.lng && item.location.lat) {
                            let marker={longitude:item.location.lng, latitude: item.location.lat, title:item.title};
                            this.MapView.setMarker(marker);
                        }
                    }
                    console.warn( "===="+arry)
                }
            })
            .catch((err) => {
            });
    }

    ///地图处理
    //检测手机上安装了哪些地图
    textMapInstalled = () =>{
        if(this.data){
            let address=this.data.addr.replace(/\s/g,"");
            this.searchChange("公交");
            MerchantUtilMap.findEvents(this.data.lat+"",this.data.lng+"",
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
        let marker={longitude:lng, latitude: lat, title:data.name};
        return (
            <View onLayout={this._onLayout} style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={data.name}/>
                <Map.MapView ref={(ref)=>{this.MapView = ref}}
                    zoom={16}
                    trafficEnabled={true}
                    center={{longitude: lng, latitude: lat}}
                    marker={marker}
                    width={constant.WINDOW.width}
                    height={this.screenH}
                />

            </View>
        )
    }
}
export default LocationSearch;