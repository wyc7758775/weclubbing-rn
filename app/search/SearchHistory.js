'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,ListView,TouchableOpacity,Image,Platform,Dimensions,DeviceEventEmitter} from 'react-native';

import { TabNavigator } from 'react-navigation';

import press from "../core/press";
import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import MainHomeCity from "../MainHomeCity";
import Display from '../core/Display';
import util from "../core/util";

import SearchBar from "./SearchBar";
import constant from "../core/constant";
import ButtonText from "../component/ButtonText";
import TextView from "../component/TextView";
import ArrowDown from "../component/ArrowDown";
import MerchantDragonList from "../MerchantDragonList";
import SearchContentPageAllTab from "./SearchContentPageAllTab";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class SearchHistory extends NavView {

    constructor(props) {
        super(props);

        var selectedTab = 'SearchContentPageAllTab';

        if(this.props.navigation.state.params){
            if(this.props.navigation.state.params.selectedTab) {
                selectedTab = this.props.navigation.state.params.selectedTab;
            }
        }
        this.selectedTab = selectedTab;

        this.searchPage = null;
        if(this.props.navigation.state.params){
            if(this.props.navigation.state.params.searchPage) {
                this.searchPage = this.props.navigation.state.params.searchPage;
            }
        }


        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
        this.merchantCityId = api.d.city ? api.d.city.id:1;
        let list = api.d.searchRecords;
        if(!list){
            list = [];
        }
        let hot = api.d.searchHotList;
        if(!hot){
            hot = [];
        }
        this.state = {
            list:list,
            hot:hot,
            city:api.d.city,
        };

        this.city = api.d.city;

    }

    componentDidMount() {
        this.listenerCity = DeviceEventEmitter.addListener('citySelected',this.cityEvent);
        api.searchHotHistory('store',this.infoSearchSuccess, this.infoSearchError);
    }

    componentWillUnmount(){
        // 移除监听
        this.listenerCity.remove();
    }

      infoSearchSuccess = (status, resultCode, message, data) => {
            api.save('searchHotList',data, (error) =>{
                  this.setState({hot:data});
            }) ;
      }

      infoSearchError = (status, resultCode, message, data) => {

      }


    cityEvent=(e)=>{
        this.merchantCityId = api.d.city ? api.d.city.id:1;
    }

    search = (value) => {
        if(value == null)return;
        value = value.trim();
        if(value.length == 0)return;
        let list = api.d.searchRecords;
        if(!list){
            list = [];
        }
        var l = [];
        if(!list.includes(value)){
            l.push(value);
        }
        for(var i = 0; i < 11 && i < list.length; i ++){
            l.push(list[i]);
        }
        api.save('searchRecords',l, (error) =>{
            this.setState({list:l});
        });
        api.d.search = value;
        api.d.searchCity = this.city;

        if(this.searchPage){
            this.openViewAuto("MerchantDragonList",{search:value,typeCode:["original","universalRebate"]});
        }else{
            this.openViewAuto('SearchAllContentPage',{selectedTab:this.selectedTab,city:this.city});
        }

    }

    clear = () => {
        api.save('searchRecords',[], (error) =>{
            this.setState({list:[]});
        });
    };

    selectRegion = () =>{
        this.openView('CitySelect',{onSelect:this.selectCity});
    };

    selectCity = (city) => {
        if(city){
            this.setState({city:city});
            this.city = city;
        }
    };

    render(){
        var l1 = [];
        var l2 = [];
        var l3 = [];
        var list = this.state.list;
        if(list){
            for(var i = 0; i < list.length; i++){
                var item = list[i];
                var r =
                    <View  key={"item" + item + i} style={[styles.marginRight8,styles.marginLeft8,styles.marginTop8]} >
                        <TouchableOpacity style={[{borderRadius:6,backgroundColor:"#EFEFEF",paddingRight:Display.w1(10),paddingLeft:Display.w1(10),paddingBottom:Display.w1(3),paddingTop:Display.w1(3)}]} onPress={press.onPress(this.search,item)}>
                        <TextView style={[styles.fontNomal14]}>{item}</TextView>
                        </TouchableOpacity>
                    </View>
                if(i < 4){
                    l1.push(r);
                } else if(i < 8){
                    l2.push(r);
                } else {
                    l3.push(r);
                }
            }
        }
        var h1 = [];
        var h2 = [];
        var h3 = [];
        var hlist = this.state.hot;
        if(hlist){
            for(var hi = 0; hi < hlist.length; hi++){
                var hitem = hlist[hi];
                var hr = <View  key={"item" + hitem.keyword + hi} style={[styles.marginRight8,styles.marginLeft8,styles.marginTop8]} >
                            <TouchableOpacity style={[{borderRadius:6,backgroundColor:"#EFEFEF",paddingRight:Display.w1(10),paddingLeft:Display.w1(10),paddingBottom:Display.w1(3),paddingTop:Display.w1(3)}]} onPress={press.onPress(this.search,hitem.keyword)}>
                                <TextView style={[styles.fontNomal14]}>{hitem.keyword}</TextView>
                            </TouchableOpacity>
                        </View>
                if(hi < 4){
                    h1.push(hr);
                } else if(hi < 8){
                    h2.push(hr);
                } else {
                    h3.push(hr);
                }
            }
        }

        return (
            <View style={styles.container}>
                <TitleBar dividerHeight={0}
                          leftView={
                              <TouchableOpacity onPress={press.onPress(this.selectRegion)}
                                                      style={[styles.line, styles.middle, {
                                                          width: Display.w1(80),
                                                          paddingLeft: Display.w1(16)
                                                      }]}>
                                  <TextView numberOfLines={1} ellipsizeMode={"tail"}
                                            style={[styles.fontDeep16, styles.paddingRight4]}>{this.state.city ? this.state.city.name : "选择"}</TextView>
                                  <ArrowDown width={10} height={6} stroke={"#323232"}/>
                              </TouchableOpacity>
                          }
                          titleView={<View style={[styles.padding4,{marginLeft:Display.w1(80),width:constant.WINDOW.width - Display.w1(95), height:Display.w1(36)}]}><SearchBar search={this.search} bShowRightView={true}/></View>}
                />
                <View style={[styles.line, styles.middle, styles.margin6, screenH > 1000 ?  styles.marginTop20 : styles.marginTop10]}>
                    <TextView style={[styles.marginLeft6, styles.fontTitle18]}>历史记录</TextView>
                    <View style={[styles.flex]}/>
                    <TouchableOpacity onPress={press.onPress(this.clear)} style={{padding:this.props.padding}}>
                        <View style={[styles.line, styles.middle]}>
                            <Image style={{width:16, height:16}} source={require('../img/search/empty_seach_normal.png')} />
                            <TextView style={[styles.marginLeft6, styles.fontSize16, styles.marginRight8,{fontSize:14, color:'#999999'}]}> 清空</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
                <View style={[{height:150}]}>
                    <View style={[styles.line, styles.middle, styles.margin6]}>
                        {l1}
                    </View>
                    <View style={[styles.line, styles.middle, styles.margin6]}>
                        {l2}
                    </View>
                    <View style={[styles.line, styles.middle, styles.margin6]}>
                        {l3}
                    </View>
                </View>
                <View style={[styles.line, styles.middle, styles.margin6,styles.paddingTop30]}>
                    <TextView style={[styles.marginLeft8,styles.fontTitle18]}>热门搜索</TextView>
                    <View style={[styles.flex]}/>
                </View>
                <View style={[styles.line, styles.middle, styles.margin6]}>
                    {h1}
                </View>
                <View style={[styles.line, styles.middle, styles.margin6]}>
                    {h2}
                </View>
                <View style={[styles.line, styles.middle, styles.margin6]}>
                    {h3}
                </View>
            </View>
        );
    }

}

export default SearchHistory;
