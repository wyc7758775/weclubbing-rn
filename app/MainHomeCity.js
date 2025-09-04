"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {TouchableOpacity, DeviceEventEmitter, View, Platform, AlertIOS, Alert, Image} from 'react-native';

import api from "./core/api";
import NavView from './core/NavView';
import styles from "./core/styles";
import Display from './core/Display';

import TextView from "./component/TextView";
import ArrowDown from "./component/ArrowDown";
import Refresh from "./Refresh";
import press from "./core/press";
import constant from "./core/constant";
import util from "./core/util";
import PropTypes from "prop-types";
class MainHomeCity extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            list:api.d.advertList,
            city:api.d.locationCity,
        };
    }

    static defaultProps = {
        color:'#ffffff',
    };

    props : {
        color:PropTypes.string,
    };

    loadCityStory =()=>{
        if(api.d.city != null && api.d.city != undefined){
            this.setState({city:api.d.city});
        }
    }
    componentDidMount() {
        api.load("city",this.loadCityStory);
        this.listenerCity = DeviceEventEmitter.addListener('citySelected', this.cityEvent);
        this.listenerLocationCity = DeviceEventEmitter.addListener('locationCityChange', this.locationEvent);
        //先加载默认城市
        api.cityDefault(this.getCityDefault, this.getCityDefaultError);
        // let waitForLoading = api.d.waitForLoading;
        // if(!waitForLoading){
        // this.show();
        // }
        //每次获取一次城市类表
        if(api.d.locationCity!= null && api.d.locationCity!= undefined){
            if(api.d.city !=null && api.d.city != undefined && api.d.city.id != api.d.locationCity.id){
                util.AlertDialog("切换城市","是否切换到当前定位城市", this.changeCity);
            }else{
                this.changeCity();
            }
        }else{
            Refresh.location((city) =>{
                if(api.d.city != null && api.d.city != undefined){
                    if(city && city.id != api.d.city.id){
                        util.AlertDialog("切换城市","是否切换到当前定位城市", this.changeCity);
                    }
                }else{
                    api.d.city = city;
                    this.changeCity();
                }

            });
        }
        this.loadCityList();

    }

    componentWillUnmount(){
        // 移除监听
        this.listenerCity.remove();
        this.listenerLocationCity.remove();
    }

    loadCityList = () => {
        let list = api.d.cityList;
        if(list != null && list != undefined && list.length > 0){
            if((api.d.lng ==null && api.d.lat == null && api.d.city==null || api.d.city == undefined) && (api.d.locationCity ==null || api.d.locationCity ==undefined)){
                api.cityDefault(this.getCityDefault, this.getCityDefaultError);
            }
        } else {
            api.cityList(this.getCityList, this.getCityList);
        }
    };

    getCityDefault =(status, resultCode, message, data)=>{
        if(data){
            let simpleCity = data.length > 2  ? data.replace("市","") : data;
            api.city(simpleCity,this.loadCityDefaultSuccess,this.getCityDefaultError);
        }
    }

    getCityDefaultError =(status, resultCode, message, data)=>{
        this.getFirtCity();
    }

    loadCityDefaultSuccess=(status, resultCode, message, data)=>{
        if(data){
            if(api.d.city == null || api.d.city == undefined){
                api.d.city = data;
                api.save('city', data, (err) => {
                    this.show();
                });
            }
        }
    }

    getFirtCity =()=>{
        if(api.d.city == null || api.d.city == undefined){
            if(api.d.cityList && api.d.cityList[0]){
                api.d.city = api.d.cityList[0];
                api.save('city', api.d.cityList[0], (err) => {
                    this.show();
                });
            }

        }
    }


    getCityList = (status, resultCode, message, data) => {
        if(api.d.lng ==null && api.d.lat == null && (api.d.locationCity==null || api.d.locationCity==undefined) && (api.d.city == null || api.d.city == undefined)){
            api.cityDefault(this.getCityDefault, this.getCityDefaultError);
        }
    };


    changeCity=()=>{
        if(api.d.locationCity !=null && api.d.locationCity !=undefined){
            api.d.city = api.d.locationCity;
            api.save('city', api.d.locationCity, (err) => {
                this.show();
                DeviceEventEmitter.emit('citySelected');
            });
        }

    }

    locationEvent = (e) =>{
        if(api.d.locationCity !=null && api.d.locationCity !=undefined){
            if(api.d.locationCity && api.d.locationCity.id && api.d.locationCity.name){
                util.AlertDialog("切换定位城市","检测到您当前定位城市为"+api.d.locationCity.name+",是否切换?",()=>{
                    api.save('city', api.d.locationCity, (err) => {
                        this.show();
                        DeviceEventEmitter.emit('citySelected');
                    });

                })

            }

        }
    }

    cityEvent = (e) => {
        this.show();
    };

    show = () => {
        let city = api.d.city;
        this.setState({city:city});
    };

    render() {
        var name = this.state.city ? this.state.city.name : '未定位';
        if(name.length>4){
            name = name.substring(0,4)+"..";
        }
        return(
            <TouchableOpacity style={[styles.line,styles.middle]} onPress={press.onPress(this.openView,'CitySelect')} activeOpacity={0.6}>
                {/*<Image style={[{tintColor:this.props.color,width:15,height:15}]} source={require("./img/home/locationIcon.png")}></Image>*/}
                <View style={[styles.line,styles.middle]}>
                    <TextView style={{fontSize:14,color:this.props.color}}>{name}</TextView>
                </View>
                <Image style={{width:Display.w1(8), height:Display.w1(8), marginLeft:Display.w1(5), tintColor:'#1E222E'}} source={require('./img/mainhome/down.png')}/>
            </TouchableOpacity>
        );
    }

}

export default MainHomeCity;