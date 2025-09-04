/**
 *
 */
import React from 'react';
import {View, Platform, StatusBar, DeviceEventEmitter, TouchableOpacity, Image} from "react-native";

import constant from "../core/constant";
import NavView from "../core/NavView";
import styles from "../core/styles";
import util from "../core/util";
import Display from "../core/Display";
import press from "../core/press";
import ImagesViewer from "./ImagesViewer";
import TitleBar from "./TitleBar";
import StatusBarAndroid from "./StatusBarAndroid";

class MediaPageView extends NavView {

    constructor(props) {
        super(props);

        var list = null;
        var index = 0;

        var showDelete = null;
        var onSaves = null;
        this.callback = null;
        if(this.props.navigation.state.params){
            let params = this.props.navigation.state.params;
            if(params.list) {
                list = params.list;
            }
            if(params.index) {
                index = params.index;
            }
            if(params.showDelete) {
                showDelete = params.showDelete;
            }
            if(params.onSaves) {
                onSaves = params.onSaves;
            }

            if(params.callback) {
                this.callback = params.callback;
            }
        }
        //地图数据
        this.gpsdata=null;
        if(this.props.navigation.state.params &&this.props.navigation.state.params.gpsdata){
            this.gpsdata = this.props.navigation.state.params.gpsdata;
        }
        this.state = {
            list:list,
            index:index,
            showDelete:showDelete,
            onSaves:onSaves,
        };
    }
    componentDidMount(){
    }
    componentWillUnmount(){
        if(this.callback){
            this.callback();
        }
    }

    check = (src) => {
        var des = [];
        for(var i = 0; i < src.length; i ++){
            if(src[i]) {
                des.push(src[i]);
            }
        }
        return des;
    };
    //打开地图
    onGpsPress= () => {
        if(this.gpsdata && this.gpsdata.address && this.gpsdata.lng && this.gpsdata.lat){
            let address=this.gpsdata.address.replace(/\s/g,"");
            let lng=parseFloat(this.gpsdata.lng);
            let lat=parseFloat(this.gpsdata.lat);
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"LocationFullScreen",options:{location:{lng:lng, lat:lat, addr:address, name:"定位导航"}}});
        }
    }
    onDelete = (key) => {
        var src = this.state.list;
        var k = key;
        if(k < 0){
            k = 0;
        }
        if(k >= src.length){
            k = src.length - 1;
        }
        if(src && k < src.length){
            src[k] = null;
        }
        var list = this.check(src);
        if(this.state.onSaves){
            this.state.onSaves(-2, list);
        }
        if(list.length == 0){
            this.exitView();
        } else {
            var index = k;
            if(index >= list.length){
                index = list.length - 1;
            }
            this.setState({list:list, index:index});
        }
    };

    render() {
        let w = constant.WINDOW.width;
        let h = constant.WINDOW.height;
        let titleHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight()+Display.w1(8) : Display.w1(36);
        let gpsstatus=false;
        if(this.gpsdata && this.gpsdata.address && this.gpsdata.lng && this.gpsdata.lat){
            gpsstatus=true;
        }
        return (
            <View style={styles.container}>
               <View style={[styles.absolute,{top:0}]}>
                   <StatusBarAndroid isWhite={true}/>
                   <StatusBar isWhite={true}/>
               </View>
                <ImagesViewer width={w} height={h} list={this.state.list} index={this.state.index} showDelete={this.state.showDelete} onDelete={this.onDelete} watermark={true}></ImagesViewer>
                <TouchableOpacity onPress={()=>{
                    this.exitView();
                }} style={{position:'absolute',left:Display.w1(15),top:titleHeight,width:Display.w1(32),height:Display.w1(32), justifyContent: 'center', alignItems: 'center',}}>

                    <Image source={require("../img/merchant/mineback.png")} style ={{resizeMode:'contain',width:Display.w1(26),height:Display.w1(26)}}/>
                </TouchableOpacity>
                { gpsstatus?<View style={[styles.absolute, styles.line, {
                    top: Platform.OS == "ios" && h > 800 ? 100 : 70,
                    right: 20,
                    width: w,
                    height: Display.w1(41)
                }]}>
                    <View style={styles.flex}/>
                    <TouchableOpacity activeOpacity={1} onPress={press.onPress(this.onGpsPress)}
                                      style={[styles.centerView, {
                                          width: Display.w1(41),
                                          height: Display.w1(41),
                                      }]}>
                        <Image style={{width: Display.w1(23), height: Display.w1(23), resizeMode: 'stretch'}}
                               source={require("../img/folder/gps.png")}/>
                    </TouchableOpacity>
                </View>:null
                }
            </View>
        );
    }

}

export default MediaPageView;
