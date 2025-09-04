"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {ListView, DeviceEventEmitter, View, TouchableOpacity} from 'react-native';

import api from "./core/api";
import NavView from './core/NavView';
import constant from "./core/constant";
import Display from "./core/Display";
import styles from "./core/styles";
import press from "./core/press";

import TextView from "./component/TextView";
import ArrowRight from "./component/ArrowRight";
import MerChantHomeBankItem from "./MerChantHomeBankItem";
import MerChantRankList from "./MainHome/MerChantRankList";
import LinearGradient from 'react-native-linear-gradient';

class MerChantHomeBank extends NavView {

    constructor(props) {
        super(props);

        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});

        this.state = {
            type:"county",
            list:[],
        };
        api.load("hotMerchantHomeCountryList",this.loadHotMerchant);
    }

    componentDidMount() {
        this.listenerCity = DeviceEventEmitter.addListener('citySelected',this.cityEvent);
        this.listenerTaskHot = DeviceEventEmitter.addListener('hotReload',this.cityEvent);
        this.listenerHomeHot = DeviceEventEmitter.addListener('merchantHomeReload',this.cityEvent);
        this.load();
    }

    componentWillUnmount(){
        // 移除监听
        this.unmount = true;
        this.listenerCity.remove();
        this.listenerTaskHot.remove();
        this.listenerHomeHot.remove();
    }

    //先加载本地数据
    loadHotMerchant=()=>{
        var arr = api.d.hotMerchantHomeCountryList;
        if(arr){
            this.setState({list:arr});
        }
    }

    cityEvent = (e) => {
        this.load();
    };

    load = () => {
        api.merchantHotTypeList("county",this.loadCountrySuccess, this.loadError);
        api.merchantHotTypeList("province",this.loadProvinceSuccess, this.loadError);
        api.merchantHotTypeList("local",this.loadLocalSuccess, this.loadError);
    };

    loadCountrySuccess = (status, resultCode, message, data) => {
        if(data) {
            if(this.state.type == "county"){
                this.setState({
                    list: data,
                });
            }
            api.save('hotMerchantHomeCountryList', data, (error) => {
            });
        }
    };
    loadProvinceSuccess = (status, resultCode, message, data) => {
        if(data) {
            if(this.state.type == "province"){
                this.setState({
                    list: data,
                });
            }
            api.save('hotMerchantHomeProvinceList', data, (error) => {
            });
        }
    };
    loadLocalSuccess = (status, resultCode, message, data) => {
        if(data) {
            if(this.state.type == "local"){
                this.setState({
                    list: data,
                });
            }
            api.save('hotMerchantHomeLocalList', data, (error) => {
            });
        }
    };

    loadError = (status, resultCode, message, data) => {
        DeviceEventEmitter.emit('taskHomeReload',null);
    };

    changeBankList = (type) =>{
        this.setState({type:type});
        this.load();
        if(type == "county"){
            if(api.d.hotMerchantHomeCountryList){
                this.setState({list:api.d.hotMerchantHomeCountryList});
            }
        }else if(type == "province"){
            if(api.d.hotMerchantHomeProvinceList && api.d.hotMerchantHomeProvinceList.length>0){
                this.setState({list:api.d.hotMerchantHomeProvinceList});
            }
        }else if(type == "local"){
            if(api.d.hotMerchantHomeLocalList  && api.d.hotMerchantHomeLocalList.length>0){
                this.setState({list:api.d.hotMerchantHomeLocalList});
            }
        }
    }

    render() {
        var m = Display.w1(15);
        return(
            <LinearGradient colors={['#ffffff', '#fefefe', '#f8f8f8']}>
            <View style={[{marginTop:Display.w1(20),marginRight:m,marginLeft:m}]}>
                <TouchableOpacity onPress={() =>{this.openView('MerChantRankList',{type:this.state.type});}} style={[styles.line,styles.middle]}>
                    <TextView style={[styles.fontTitle16]}>综合排名</TextView>
                    <View style={[styles.line,{marginTop:3,paddingLeft:Display.w1(15)}]}>
                        {
                            api.d.hotMerchantHomeProvinceList && api.d.hotMerchantHomeProvinceList.length>0 ?
                                <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(this.changeBankList,"county")}>
                                    <TextView style={this.state.type == "county" ? [styles.fontTitle14]:[styles.fontNomal14]}>全国</TextView>
                                    <View style={{borderRadius:2,backgroundColor:this.state.type == "county"? global_mainColor.mainColor:"#ffffff",height:Display.w1(2),width:Display.w1(10)}}></View>
                                </TouchableOpacity>:null
                        }

                        <View style={{width:Display.w1(15)}}></View>
                        {
                            api.d.hotMerchantHomeProvinceList && api.d.hotMerchantHomeProvinceList.length>0?
                                <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(this.changeBankList,"province")}>
                                    <TextView style={this.state.type == "province" ? [styles.fontTitle14]:[styles.fontNomal14]}>全省</TextView>
                                    <View style={{borderRadius:2,backgroundColor:this.state.type == "province"? global_mainColor.mainColor:"#ffffff",height:Display.w1(2),width:Display.w1(10)}}></View>
                                </TouchableOpacity>:null
                        }
                        <View style={{width:Display.w1(15)}}></View>
                        {
                            api.d.hotMerchantHomeLocalList  && api.d.hotMerchantHomeLocalList.length>0 ?
                                <TouchableOpacity style={[styles.centerView]} onPress={press.onPress(this.changeBankList,"local")}>
                                    <TextView style={this.state.type == "local" ? [styles.fontTitle14]:[styles.fontNomal14]}>本地</TextView>
                                    <View style={{borderRadius:2,backgroundColor:this.state.type == "local"? global_mainColor.mainColor:"#ffffff",height:Display.w1(2),width:Display.w1(10)}}></View>
                                </TouchableOpacity>:null
                        }


                    </View>

                    <View style={{flex:1}}></View>
                    <ArrowRight/>
                </TouchableOpacity>
                <View style={[{marginTop:m}]}>
                    <View style={[styles.line]}>
                        {
                            this.state.list[0] ?
                                <View>
                                    <MerChantHomeBankItem rank={1} data={this.state.list[0]}/>
                                </View>
                                :null
                        }
                        <View style={{flex:1}}></View>
                        {
                            this.state.list[1] ?
                                <View>
                                    <MerChantHomeBankItem rank={2} data={this.state.list[1]}/>

                                </View>
                                :null
                        }
                        <View style={{flex:1}}></View>
                        {
                            this.state.list[2] ?
                                <View>
                                    <MerChantHomeBankItem rank={3} data={this.state.list[2]}/>

                                </View>
                                :null
                        }
                        <View style={{flex:1}}></View>
                        {
                            this.state.list[3] ?
                                <View>
                                    <MerChantHomeBankItem rank={4} data={this.state.list[3]}/>

                                </View>
                                :null
                        }
                        <View style={{flex:1}}></View>
                        {
                            this.state.list[4] ?
                                <MerChantHomeBankItem rank={5} data={this.state.list[4]}/>
                                :null
                        }


                    </View>
                    {/*<ListView dataSource={this.state.list}*/}
                              {/*renderRow={(data) => { return (<MerChantHomeBankItem key={"" + data.id} data={data}/>); }}*/}
                              {/*enableEmptySections={true} removeClippedSubviews={false}*/}
                              {/*contentContainerStyle={{flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:constant.WINDOW.width}}*/}
                              {/*scrollEnabled={false}*/}
                    {/*/>*/}
                </View>
            </View>
            </LinearGradient>
        );
    }

}

export default MerChantHomeBank;
