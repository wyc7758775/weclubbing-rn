"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {  
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    FlatList,
    Platform,
    Dimensions,
    ScrollView,
    RefreshControl,
    BackHandler} from 'react-native';

import styles from "./core/styles";
import api from "./core/api";
import Display from "./core/Display";
import press from "./core/press";
import NavView from "./core/NavView";
import PlayVideo from "./component/PlayVideo";

import MultiView from "./component/multiview";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class PlayVideoView extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'',
        }

        this.source = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.source)
        {
            this.source = this.props.navigation.state.params.source;
        }
        this.titleStr = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.source.titleStr)
        {
            this.titleStr = this.props.navigation.state.params.source.titleStr;
        }
        //地图数据
        this.gpsdata=null;
        if(this.props.navigation.state.params &&this.props.navigation.state.params.source&&this.props.navigation.state.params.source.gpsdata){
            this.gpsdata = this.props.navigation.state.params.source.gpsdata;
        }
    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }
    //打开地图
    onGpsPress= () => {
        if(this.gpsdata && this.gpsdata.address && this.gpsdata.lng && this.gpsdata.lat){
            let address=this.gpsdata.address.replace(/\s/g,"");
            let lng=parseFloat(this.gpsdata.lng);
            let lat=parseFloat(this.gpsdata.lat);
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"LocationFullScreen",options:{location:{lng:lng, lat:lat, addr:address, name:"定位导航"}}});
        }
    }
    renderContentView = () => {
        let gpsstatus=false;
        if(this.gpsdata && this.gpsdata.address && this.gpsdata.lng && this.gpsdata.lat){
            gpsstatus=true;
        }
        return (
            <View style={styles.container}>
                <PlayVideo width={'100%'} height={'100%'} source={this.source} titleStr={this.titleStr} exitViewOnPress={this.exitView}/>
                { gpsstatus?<View style={[styles.absolute, styles.line, {
                    top: Platform.OS == "ios" && screenH > 800 ? 100 : 70,
                    right: 20,
                    width: screenW,
                    height: Display.w1(41)
                }]}>
                    <View style={styles.flex}/>
                    <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.onGpsPress)}
                                      style={[styles.centerView, {
                                          width: Display.w1(41),
                                          height: Display.w1(41),
                                      }]}>
                        <Image style={{width: Display.w1(23), height: Display.w1(23), resizeMode: 'stretch'}}
                               source={require("./img/folder/gps.png")}/>
                    </TouchableOpacity>
                </View>:null
                }
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }
}
export default PlayVideoView;
