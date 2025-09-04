/**
 *
 Sample React Native App
 *

 https://github.com/facebook/react-native
 *
 @flow
 */

import React,{ Component} from 'react';
import PropTypes from 'prop-types';

import {View,FlatList,TouchableOpacity,RefreshControl,Image,Platform,Dimensions,DeviceEventEmitter} from 'react-native';

import press from "../core/press";
import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import Display from '../core/Display';

import TextInput from "../component/textinput";
import TextView from "../component/TextView";
import FooterView from "../component/FooterView";
import StatusBarAndroid from "../component/StatusBarAndroid";
import StatusBar from "../component/StatusBar";
import NomalEmpty from "../empty/NomalEmpty";

import MerChantBankListItem from "../MerChantBankListItem";

import {screenW} from "../RealEstate/styles/comStyle";
import ArrowLeft from "../component/ArrowLeft";
import ArrowRight from "../component/ArrowRight";
import SwitchConstant from "../switch/constant";
import QuickNavigation from "../switch/QuickNavigation";
import QuickButton from "../switch/QuickButton";
import util from "../core/util";

class MerchantRecommendSearch extends NavView {

    constructor(props)
    {
        super(props);

        this.state = {
            list:[],
            city:api.d.city,
            bIsShowOffice:false,
            orderBy:'distance',             //distance,hot,time
            status:'content',
            search:'',
        };

        this.pageIndex = 1;
        this.pageLimit = 20;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;
        this.setState({status:'content'});
        this.loadApi();
    };

    loadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }

        this.loadApi();
    };

    loadApi = () => {
        var params = {};
        params.type = 'country';
        params.skip = this.pageIndex*this.pageLimit;
        params.limit = this.pageLimit;
        params.orderBy = this.state.orderBy;
        params.filter = this.state.search;
        if (this.state.bIsShowOffice) {
            params.tagCodeType = 'isOfficial';
        }else {
            params.tagCodeType = 'nonOfficial';
        }
        api.merchantList(params, this.loadSuccess, this.loadError);
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.list;
            if (this.pageIndex == 0) {
                list = data;
            } else {
                if (data.length) {
                    list = list.concat(data);
                }
            }
            if (this.FooterView) {
                this.FooterView.setEnd(data.length != this.pageLimit);
            }

            this.more = data.length == this.pageLimit;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({list: list});
        }else {
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if(this.FooterView){
                this.FooterView.setLoadding(false);
            }
        }
        this.setState({status:'content'});
    };

    loadError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    };

    search = (value) => {
        if(value == null)return;
        let tempStr = value.trim();
        if (value !== tempStr)
        {
            return;
        }
        this.load();
    }

    reload=()=>{
        this.load();
    }

    //上拉刷新
    _onRefresh(){
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.reload();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.isRefreshing || this.isLoadMore){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    headView = () => {
        return (
            <View style={{width:screenW}}>
                <Image style={[styles.absolute, {width:screenW, height:Display.w1(154)}]} source={require('../img/mainhome/merchant_search_bg.png')}/>
                <StatusBar/>
                <StatusBarAndroid/>
                <View style={[styles.editLine, {height:Display.w1(44)}]}>
                    <TouchableOpacity style={[styles.centerView, {height:'100%', paddingHorizontal:Display.w1(16)}]} onPress={this.exitView}>
                        <Image style={{width: Display.w1(10), height: Display.w1(16), resizeMode: "contain", tintColor:'#fff'}} source={require("../pages/myFavorite/images/icon_back.png")}/>
                        {/*<ArrowLeft stroke={'#fff'}/>*/}
                    </TouchableOpacity>
                    <View style={[styles.editLine, {height:Display.w1(32), width:Display.w1(271), borderRadius:16, backgroundColor:'#F6F6F665', paddingHorizontal:Display.w1(12)}]}>
                        <Image style={{width:Display.w1(16), height:Display.w1(16), tintColor:'#fff'}} source={require('../img/icon/search.png')}/>
                        {/*<TextView style={{fontSize:11, color:'#fff', marginLeft:Display.w1(5)}}>搜索企业</TextView>*/}
                        <TextInput
                            onChangeText={(content) => {
                                this.setState({search:content});
                            }}
                            placeholder={'搜索企业'}
                            placeholderTextColor={'#fff'}
                            underlineColor="transparent"
                            value={this.state.search}
                            returnKeyType='search'
                            onSubmitEditing={(event)=>this.search(event.nativeEvent.text)}
                            style={[{fontSize:12, color:'#fff', width:Display.w1(180), marginLeft:Display.w1(5), height:Display.w1(40), }]}/>
                    </View>
                    {/*<TouchableOpacity style={[styles.centerView, {height:Display.w1(32), paddingHorizontal:Display.w1(16)}]}*/}
                    {/*                  onPress={press.onPress(this.search, this.state.search)}*/}
                    {/*>*/}
                    {/*    <TextView style={{fontSize:12, color:'#fff', fontWeight:'500'}}>搜索</TextView>*/}
                    {/*</TouchableOpacity>*/}
                    <QuickButton paddingRight={0}  tintColor={'#ffffff'} callBack={()=>{
                        if(this.quickNRef){
                            this.quickNRef.showQuick();
                        }
                    }}/>
                </View>
                <View style={[styles.editLine, {marginTop:Display.w1(14), height:Display.w1(36)}]}>
                    <TouchableOpacity style={[styles.centerView, {marginLeft:Display.w1(22), height:'100%'}]} onPress={()=>{ this.setState({bIsShowOffice:false}, this.load); }}>
                        <TextView style={{fontSize:18, fontWeight:"500", color:'#FFFFFF'}}>{'企业推荐'}</TextView>
                        {
                            !this.state.bIsShowOffice ?
                                <View style={[styles.absolute, styles.centerView, {bottom:Display.w1(4), width:'100%'}]}>
                                    <View style={[{borderRadius:2,backgroundColor:"#FFFFFF",width:Display.w1(20),height:Display.w1(3)}]}/>
                                </View>
                                :null
                        }
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, {marginLeft:Display.w1(22), height:'100%'}]} onPress={()=>{ this.setState({bIsShowOffice:true}, this.load); }}>
                        <TextView style={{fontSize:18, fontWeight:"500", color:'#FFFFFF'}}>{'公共事务'}</TextView>
                        {
                            this.state.bIsShowOffice ?
                                <View style={[styles.absolute, styles.centerView, {bottom:Display.w1(4), width:'100%'}]}>
                                    <View style={[{borderRadius:2,backgroundColor:"#FFFFFF",width:Display.w1(20),height:Display.w1(3)}]}/>
                                </View>
                                :null
                        }
                    </TouchableOpacity>
                    <View style={styles.flex}/>
                    <TouchableOpacity style={[styles.editLine, {marginRight:Display.w1(16)}]} onPress={()=>{this.openView('MerChantBankTagListSelect')}}>
                        <TextView style={{fontSize:14, color:'#FFFFFF', marginRight:Display.w1(6)}}>{'全行业搜索'}</TextView>
                        <Image style={{resizeMode:"contain",width:Display.w1(6), tintColor:'#fff'}} source={require("../img/icon/icon_right.png")}></Image>
                    </TouchableOpacity>
                </View>
                <View style={{borderTopRightRadius:16, borderTopLeftRadius:16, backgroundColor:'#F6F6F6', marginTop:Display.w1(4)}}>
                    <View style={[styles.editLine, {marginTop: Display.w1(20)}]}>
                        <TouchableOpacity style={[styles.centerView, {
                            marginLeft: Display.w1(16),
                            minWidth: this.state.orderBy == 'distance' ? Display.w1(58) + 2 : Display.w1(58),
                            height: this.state.orderBy == 'distance' ? Display.w1(22) + 2 : Display.w1(22),
                            borderRadius: 12,
                            backgroundColor: this.state.orderBy == 'distance' ? global_mainColor.mainColorOpacityBg : 'transparent',
                            borderWidth: 1,
                            borderColor: this.state.orderBy == 'distance' ? 'transparent' : '#D8D8D8'
                        }]} onPress={()=>{ this.setState({orderBy:'distance'}, this.load); }}>
                            <TextView style={{fontSize:11, color:this.state.orderBy == 'distance' ? global_mainColor.mainColor : '#D8D8D8'}}>{'距离最近'}</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.centerView, {
                            marginLeft: Display.w1(16),
                            minWidth: this.state.orderBy == 'time' ? Display.w1(58) + 2 : Display.w1(58),
                            height: this.state.orderBy == 'time' ? Display.w1(22) + 2 : Display.w1(22),
                            borderRadius: 12,
                            backgroundColor: this.state.orderBy == 'time' ? global_mainColor.mainColorOpacityBg : 'transparent',
                            borderWidth: 1,
                            borderColor: this.state.orderBy == 'time' ? 'transparent' : '#D8D8D8'
                        }]} onPress={()=>{ this.setState({orderBy:'time'}, this.load); }}>
                            <TextView style={{fontSize:11, color:this.state.orderBy == 'time' ? global_mainColor.mainColor : '#D8D8D8'}}>{'最新入驻'}</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={{height:Display.w1(12)}}/>
            </View>
        );
    }

    footView = () => {
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }

        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    select = (item) => {
        if(item){
            //this.openView("GuideRealEstate",{userId:item.userId, code:item.code});
            util.touchRouterWechat(item.code,'home',  {userId: item.userId, code: item.code});
        }
    };

    flatListItem=(data)=>{
        var item = data.item;
        if(item){
            return(
                <View style={{marginTop:data.index == 0 ? 0 : Display.w1(8)}}>
                    <MerChantBankListItem key={'a' + item.id} margin={Display.w(40)} onPress={this.select} data={item} />
                </View>
            )
        }
    }

    render () {
        var rigthView = <TouchableOpacity onPress={this.exitView} style={[styles.line,styles.middle, {paddingRight:Display.w1(15)}]}>
            <TextView style={[styles.fontNomal14]}>取消</TextView>
        </TouchableOpacity>

        return (
            <View style={{ backgroundColor: global_mainColor.backgroundColor, flex: 1}}>
                {/*<TitleBar dividerHeight={0}*/}
                          {/*leftView={ <TouchableOpacity onPress={press.onPress(this.selectRegion)} style={[styles.line,styles.middle,{width:Display.w1(80),paddingLeft:Display.w1(16)}]}>*/}
                              {/*<TextView numberOfLines={1} ellipsizeMode={"tail"} style={[styles.fontDeep14,styles.paddingRight4]}>{this.state.city ? this.state.city.name : "选择"}</TextView>*/}
                              {/*<ArrowDown width={10} height={6} stroke={"#323232"}/>*/}
                          {/*</TouchableOpacity>}*/}
                          {/*titleView={<View style={[styles.padding4, {width:constant.WINDOW.width - 150, height:Display.w1(36)}]}><SearchBar search={this.search}/></View>}*/}
                          {/*rightView={rigthView}*/}
                {/*/>*/}
                {this.headView()}
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent ={this.footView}
                    ListEmptyComponent ={<NomalEmpty noticeString={"努力加载完成，但列表空空如也"} />}
                    removeClippedSubviews={true}
                    ref={scrollView => this.scrollView = scrollView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                />
                <QuickNavigation
                    ref={(ref)=>{
                        this.quickNRef = ref;
                    }}
                    routerType={SwitchConstant.MERCHANT_SEARCH}
                    navigation={this.props.navigation}/>
            </View>
        );
    }
}
export default MerchantRecommendSearch;
