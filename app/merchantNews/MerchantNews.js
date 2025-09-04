'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';

import {
    View, Image, TouchableOpacity, ImageBackground, ListView, FlatList, Dimensions, Linking, DeviceEventEmitter
} from 'react-native';

import Toast from "react-native-root-toast";

import NavView from '../core/NavView';
import api from "../core/api"
import Display from "../core/Display";
import press from "../core/press";

import NomalEmpty from "../empty/NomalEmpty";

import FooterView from "../component/FooterView";
import TextView from "../component/TextView";

import MerchantNewsItem from "./MerchantNewsItem";
import styles from "../core/styles";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//企业主页动态
class MerchantNews extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            list:[],
            newTypeArr:[],
            selectTypeIndex:0,
        };

        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.bInitData = false;
        this.bShow = this.props.bShow;
    }

    static defaultProps = {
        data:null,
        code:null,
        bShow:false,
        onPressRefresh:null,
        onPressShare:null,
        onPressSetStatus:null,
        backgroundColor:'transparent',
        itemMarginLeft: Display.w1(16)
    };

    props : {
        code:any,
        data:any,
        bShow:PropTypes.bool,
        onPressRefresh:PropTypes.func,
        onPressShare:PropTypes.func,
        onPressSetStatus:PropTypes.func,
        backgroundColor:PropTypes.string,
        itemMarginLeft: PropTypes.any
    };

    componentDidMount() {
        this.listenerTypeDel = DeviceEventEmitter.addListener('merchantNewReLoad', () => {
            this.load()
            this.loadTypesList();
        });
        this.initData();
    }

    componentWillUnmount() {
        this.listenerTypeDel.remove();
    }

    shouldComponentUpdate(nextProps, nextState) {
        this.bShow = nextProps.bShow;
        if (nextProps.bShow) {
            if (this.bShow && !this.bInitData) {
                this.initData();
            }
        }
        return true;
    }

    initData = () => {
        if (!this.bShow) {
            return;
        }
        this.bInitData = true;
        this.load();
        this.loadTypesList();
    }

    load = () => {
        if (!this.bShow) {
            return;
        }
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        if (this.props.onPressRefresh) {
            this.props.onPressRefresh(this.isRefreshing);
        }
        this.pageIndex = 1;

        if (this.props.onPressSetStatus) {
            this.props.onPressSetStatus('loading');
        }

        this.loadApi();
    }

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

        if (this.props.onPressSetStatus) {
            this.props.onPressSetStatus('loading');
        }
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }

        this.loadApi();
        //this.setState({status:'loading'});
    };

    loadApi = () => {
        var newParams = {};
        newParams.pageIndex = this.pageIndex;
        newParams.pageLimit = this.pageLimit;
        newParams.scope = 'merchant';
        newParams.includePlatform = true;
        newParams.setMerchant = true;
        newParams.merchantCode = this.props.code;
        newParams.hidden = 1;
        if (this.state.selectTypeIndex > 0 && this.state.newTypeArr[this.state.selectTypeIndex]) {
            newParams.type = this.state.newTypeArr[this.state.selectTypeIndex].type;
        }
        api.bizUserMerchantNewPage(newParams, this.merchantNewSuccess, this.merchantNewError);
    }

    merchantNewSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1) {
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }
            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if(this.FooterView){
                this.FooterView.setEnd(!this.more);
            }
            this.setState({list:list});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if(this.FooterView){
                this.FooterView.setLoadding(false);
            }
        }
        if (this.props.onPressRefresh) {
            this.props.onPressRefresh(this.isRefreshing);
        }
        if (this.props.onPressSetStatus) {
            this.props.onPressSetStatus('content');
        }
    };

    merchantNewError = (status, resultCode, message, data) => {
        console.log('失败了哦', data, message)
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        if (this.props.onPressRefresh) {
            this.props.onPressRefresh(this.isRefreshing);
        }
        if (this.props.onPressSetStatus) {
            this.props.onPressSetStatus('content');
        }
        Toast.show("获取动态列表失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    loadTypesList = () => {
        api.bizUserMerchantNewPublishedTypeList({merchantCode:this.props.code, hidden:1}, this.loadTypesSuccess, this.loadTypesError);
    };

    loadTypesSuccess = (status, resultCode, message, data) => {
        var newList = data ? data : [];
        var list = [];
        if (newList.length) {
            list.push({type:'all', typeName:'全部'});
        }
        var selectTypeIndex = this.state.selectTypeIndex;

        for (var i = 0; i < newList.length; i++) {
            if (this.type && this.type == newList[i].type) {
                selectTypeIndex = i + 1;
            }
            list.push({type:newList[i].type, typeName:newList[i].typeName});
        }
        if (!list[selectTypeIndex]) {
            selectTypeIndex = 0;
        }
        this.setState({newTypeArr:list, selectTypeIndex:selectTypeIndex});
    };

    loadTypesError = (status, resultCode, message, data) => {
    };

    btnSortType = (index) =>{
        let list = [];
        for (var i = 0; i < this.state.newTypeArr.length; i++) {
            list.push(this.state.newTypeArr[i]);
        }
        this.setState({selectTypeIndex:index, newTypeArr:list}, this.load);

        if (this.tagTopList) {
            var params = {};
            params.animated = true;
            params.index = index;
            params.viewPosition = 0;
            this.tagTopList.scrollToIndex(params);
        }
    }

    footView=()=>{
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }

        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    renderItem = (item) => {
        if (item) {
            return (
                <View key={'dy'+item.index} style={{marginBottom:Display.w1(12), marginLeft: this.props.itemMarginLeft}}>
                    <MerchantNewsItem data={item.item} bShowBuyButton={true}/>
                </View>
            );
        }
    }

    _keyExtractorTop=(item, index)=>{
        return "index"+item.id;
    }

    renderTypeItem=(data)=>{
        if (data) {
            var item = data.item;
            let bSelect = data.index == this.state.selectTypeIndex;
            let index = data.index;
            return <TouchableOpacity style={[styles.centerView, {height:Display.w1(28), width: Display.w1(130), minWidth: Display.w1(72), paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:14,
                marginRight:Display.w1(12), backgroundColor:bSelect ? global_mainColor.mainColor : "#ffffff",
            }]} onPress={press.onPress(this.btnSortType, index)}>
                <TextView style={{fontSize:12, color: bSelect ? "#ffffff" : "#202020"}} numberOfLines={1}>{item.typeName}</TextView>
            </TouchableOpacity>
        }
    }

    renderTypeScrollView = () => {
        return (
            <FlatList
                ref={scrollView => this.tagTopList = scrollView}
                renderItem={this.renderTypeItem}
                keyExtractor={this._keyExtractorTop}
                data={this.state.newTypeArr}
                scrollEventThrottle={50}
                horizontal={true}
                showsHorizontalScrollIndicator={false}
            />
        );
    }

    renderHeadView = () => {
        return (
            <View>
                {
                    this.state.newTypeArr.length > 0 ?
                        <View style={{paddingHorizontal:Display.w1(16), marginBottom:Display.w1(12), width:'100%'}}>
                            {this.renderTypeScrollView()}
                        </View>
                        :
                        <View style={{height:Display.w1(12)}}/>
                }
            </View>
        )
    }

    //列表的key
    _keyExtractor = (item, index) => ("dym"+item.id+ "index"+index);

    render() {
        if (!this.bShow) {
            return null;
        }

        return (
            <View style={{overflow: 'hidden',backgroundColor:this.props.backgroundColor}}>
                <FlatList
                    ListHeaderComponent={this.renderHeadView}
                    ListFooterComponent={this.footView}
                    ListEmptyComponent={() => {
                        return (
                            <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>
                        )
                    }}
                    renderItem={this.renderItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    showsVerticalScrollIndicator={false}
                    scrollEventThrottle={50}
                />
            </View>
        );
    }

}

export default MerchantNews;
