"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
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

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import util from "../core/util";
import UserView from "../core/UserView";

import constant from "../core/constant";
import VideoCache from "../component/VideoCache";
import FitImage from "../FitImage";
import Divider from "../component/Divider";
import ImageCache from "../component/ImageCache";
import TitleBar from "../component/TitleBar";
import ArrowRight from "../component/ArrowRight";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import MerchantDeLike from "../component/MerchantDeLike";
import LearningShare from "../share/LearningShare";
import LearningGardenItem
    from "./LearningGardenItem";
import HtmlContent
    from "../HtmlContent";
import MineLearningHtml
    from "./MineLearningHtml";


const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//学习园地
class MineLearningTypeImage extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.selectDoctorCallBack = this.props.navigation.state.params.data;
        }

        this.state = {
            status:'content',
            list:[],
            shareLearning:false,
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.shareData = null;
    }

    componentDidMount() {
        this.setState({status:'loading'});
        if (api.d.LearningTypeData){
            this.load();
        }

    }
    componentWillUnmount(){
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;
        let LearningTypeData = api.d.LearningTypeData ? api.d.LearningTypeData : null;
        if (LearningTypeData && LearningTypeData.id){
            let params = {};
            params.sid = LearningTypeData.id;
            params.index = this.pageIndex;
            params.limit = this.pageLimit;
            params.media = 'editor';
            api.biz_learn_public_get_list(params, this.loadSuccess, this.loadError);
        }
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

        let LearningTypeData = api.d.LearningTypeData ? api.d.LearningTypeData : null;
        if (LearningTypeData && LearningTypeData.id){
            let params = {};
            params.sid = LearningTypeData.id;
            params.index = this.pageIndex;
            params.limit = this.pageLimit;
            params.media = 'editor';
            api.biz_learn_public_get_list(params, this.loadSuccess, this.loadError);
        }
        this.setState({status:'loading'});
    }

    loadSuccess =(status, resultCode, message, data)=> {
        if (data) {
            var list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1){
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
            this.setState({list:list, status:list.length == 0 ?  'empty' : 'content'});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    }

    loadError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    //上拉刷新
    _onRefresh(){
        if(this.state.isLoadMore){
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        if(this.isLoadMore || !this.more || this.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    onPressShare =(data)=>{
        if (data) {
            this.shareData = data;
            this.setState({shareLearning:true});
        }
    }

    select = (data) => {
        if (data) {
            // this.openView('MineLearningHtml',{content:{title:data.title, url:data.url,data:data}});
            let url = util.jumpHTMLDetail(data);
            this.openView('MineLearningHtml',{content:{data:data,title:data.title, url:url}});
        }
    }

    getListView = (list) => {
        let fileArr = [];
        let width = constant.WINDOW.width - 2*Display.w1(15);
        let height = (constant.WINDOW.width - 2*Display.w1(15))*0.5;
        for (let i = 0; i < list.length; i++) {
            let index = i;
            let item = list[i];
            let cache = <View key={'a' + item.id}>
                <LearningGardenItem width={width} height={height} key={'id' + item.id} margin={Display.w1(15)} onPress={this.select} onPressShare={this.onPressShare} data={item} />
            </View>

            fileArr.push(cache);
        }
        return (
            <View>
                {
                    fileArr
                }
            </View>
        );
    }

    renderContentView = () => {
        let user = api.d.user;
        var str = this.isLoadMore ? "正在加载" : "点击加载更多";
        if(this.isRefreshing || this.state.status == 'loading'){
            str ="";
        }
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(20)}}/>;

        return (
            <View style={styles.container}>
                <ScrollView style={{backgroundColor:'#f4f4f4'}}
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            onScroll={this._onScroll.bind(this)}
                >
                    {
                        this.state.list.length > 0 ?
                            this.getListView(this.state.list)
                            :
                            null
                    }
                    {more}
                </ScrollView>
                {
                    this.state.shareLearning && this.shareData?
                        <TouchableOpacity style = {[styles.absolute,{height:'100%', width:'100%',  backgroundColor:"#40404070"}]}  mOpacity={1} onPress={()=>{this.setState({shareLearning:false})}}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <LearningShare id={this.shareData.id} type={'href'} url={this.shareData.url} titleString={this.shareData.title}  imgUrl={this.shareData.icon} shareData={this.shareData}
                                               onPress={()=>{this.setState({shareLearning:false})}}/>
                            </View>
                        </TouchableOpacity>: null
                }
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView} />
        );
    }
}
export default MineLearningTypeImage;
