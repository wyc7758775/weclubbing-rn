'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,DeviceEventEmitter,Platform,FlatList,TouchableOpacity,RefreshControl,Image} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import api from "../core/api";
import NavView from '../core/NavView';
import press from '../core/press';

import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import TextInput from "../component/textinput";
import FooterView from "../component/FooterView";

import UserView from "../core/UserView";
import Display from "../core/Display";
import BankCardItem from "./BankCardItem";
import constant from "../core/constant";

class BankCardInfoCitys extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'content',
            cardType:'company',
            search:'',
            username:'',
            cardNum:'',
            phone:'',
            city:api.d.locationCity,
            list:[],
        };

        this.skip = 0;
        this.limit= 20;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.searchStr = '';

        this.onPress = null;
        if (this.props.navigation.state.params.onPress){
            this.onPress = this.props.navigation.state.params.onPress;
        }
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){
    }

    load = () => {
        if (this.state.status == "loading" || this.isRefreshing){
            return;
        }
        this.more = true;
        this.isRefreshing = true;

        this.setState({status:"loading"});
        this.skip = 0;

        var params = {};
        params.keyWord = this.searchStr;
        params.city = this.state.city ? this.state.city.name + '市' : null;
        params.skip = this.skip;
        params.limit = this.limit;
        api.bankInfoSearch(params, this.bankInfoSearchSuccess, this.bankInfoSearchError);
    }

    loadMore = () => {
        if (this.isLoadMore || !this.more){
            return;
        }
        this.isLoadMore = true;
        this.setState({status:"loading"});

        this.skip = this.skip +1;

        var params = {};
        params.keyWord = this.searchStr;
        params.city = this.state.city ? this.state.city.name + '市' : null;
        params.skip = this.skip * this.limit;
        params.limit = this.limit;
        api.bankInfoSearch(params, this.bankInfoSearchMoreSuccess, this.bankInfoSearchError);
    };

    search = (str) => {
        this.searchStr = str;
        this.load();
    }

    bankInfoSearchSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({list:data});
            this.more = data.length == this.limit;
        }
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.setState({status:'content'});
    }

    bankInfoSearchMoreSuccess = (status, resultCode, message, data) => {
        if (data) {
            var arr = this.state.list;
            arr = arr.concat(data);
            this.setState({list:arr});
            this.more = data.length == this.limit;
        }
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.setState({status:'content'});
    }

    bankInfoSearchError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }
    _keyExtractor=(item, index)=>{
        return "mainMerchant"+item.merchantCode + "index"+index;
    }

    selectItem = (data) => {
        if (this.onPress) {
            this.onPress(data);
            this.exitView();
        }
    }

    flatListItem=(data)=>{
        var item = data.item;
        if(item){
            return(
                <TouchableOpacity key={data.index} onPress={press.onPress(this.selectItem, item)}>
                    <View style={[styles.center, {height:Display.w1(45), paddingLeft:Display.w1(15)}]}>
                        <TextView style={{fontSize:18, color:'#323232'}}>{item.name}</TextView>
                    </View>
                    <View style={{height:1, backgroundColor:'#eeeeee', marginLeft:Display.w1(15)}}/>
                </TouchableOpacity>
            )
        }
    }

    _onRefresh(){
        if(this.isRefreshing){
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isRefreshing || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

	renderContentView = () => {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="开户行所在地"/>
                <View style={[styles.line, styles.middle, {height:Display.w1(60), width:'100%'}]}>
                    <TouchableOpacity style={[styles.paddingRight8,styles.line,styles.middle,{paddingLeft:Display.w(40),width:constant.WINDOW.width/3}]} onPress={press.onPress(this.openView,'CitySelect')} activeOpacity={0.6}>
                        <Image style={[{width:16,height:16}]} source={require("../img/home/locationIcon.png")}></Image>
                        <View style={[styles.line,styles.paddingLeft4,styles.middle]}>
                            <TextView numberOfLines={1} ellipsizeMode={"tail"} style={[styles.fontDeep14]}>{this.state.city ? this.state.city.name : ''} </TextView>
                        </View>
                    </TouchableOpacity>
                    <View style={[styles.line, styles.middle, {width:Display.w1(240), height:Display.w1(30), paddingLeft:Display.w1(12), paddingRight:Display.w1(12), borderRadius:Display.w1(30), backgroundColor:"#f4f4f4"}]}>
                        <Image source={require('../img/search.png')} style={[{width:Display.w1(15),height:Display.w1(15), tintColor:'#323232'}]}/>
                        <TextInput onChangeText={(content) => { this.setState({search: content}) }}
                                   placeholder="搜索"
                                   placeholderTextColor={"#a0a0a0"}
                                   style={[{flex:1, fontSize: 14, color:'#323232', marginLeft:Display.w1(12), height:40}]}
                                   value={this.state.search}
                                   returnKeyType='search'
                                   onSubmitEditing={(event)=>this.search(event.nativeEvent.text)}
                        />
                    </View>
                </View>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent ={this.footView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                >
                </FlatList>
            </View>
        );
	};

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }
}
export default BankCardInfoCitys;
