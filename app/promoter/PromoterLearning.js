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
    Dimensions,
    ScrollView,
    RefreshControl,
   } from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import util from "../core/util";
import UserView from "../core/UserView";

import VideoCache from "../component/VideoCache";
import ImageCache from "../component/ImageCache";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import ButtonText from "../component/ButtonText";
import PlayVideoView from "../PlayVideoView";

const screenW = Dimensions.get('window').width;

class PromoterLearning extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            status:'',
            list:[],
            promoterList:[],
            allList:[],
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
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

        if (api.d.user && api.d.user.promoter && api.d.user.promoter == 1) {
            api.promoter_biz_doc_page_filter("promoter", this.pageIndex, this.pageLimit, null, this.loadSuccess, this.loadError);
        }else{
            api.promoter_biz_doc_page_filter("all", this.pageIndex, this.pageLimit, null, this.loadSuccess, this.loadError);
        }
        this.setState({status:'loading'});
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

        if (api.d.user && api.d.user.promoter && api.d.user.promoter == 1) {
            api.promoter_biz_doc_page_filter("promoter", this.pageIndex, this.pageLimit, null, this.loadSuccess, this.loadError);
        }else{
            api.promoter_biz_doc_page_filter("all", this.pageIndex, this.pageLimit, null, this.loadSuccess, this.loadError);
        }
        this.setState({status:'loading'});
    }

    loadSuccess =(status, resultCode, message, data)=> {
        if (data) {
            var list = this.state.list;
            var promoterList = this.state.promoterList;
            var allList = this.state.allList;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                    promoterList = [];
                    allList = [];
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }

            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({list:list, promoterList:promoterList, allList:allList, status:'content'});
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

    selectImage = (url) => {
        if (url) {
            this.openView("MediaPageView",{list:[url], index:0});
        }
    }

    selectVideo = (data) => {
        if (data) {
            this.openView('PlayVideoView', {source:{uri:data.url}, titleStr:data.titleStr});
        }
    }

    getVideoListView = (videoListData) => {
        var fileArr = [];

        for (var i = 0; i < videoListData.length;) {
            var dataArr = [];
            var cache = null;
            for (var j = 0; j < 2; j++) {
                let item = videoListData[i];
                if (!item) {
                    i++;
                    break;
                }
                let index = i;
                if (util.isAudio(item.url)) {
                    cache = <TouchableOpacity key={"video"+index} style={{paddingLeft:10}} onPress={press.onPress(this.selectVideo, {url:item.url, titleStr:item.title})}>
                        <VideoCache width={(screenW - 30)/2} height={(screenW - 30)/2} source={api.toSource(item.url)} muted={true} showPoster={true} repeat={false} autoPlay={false} resizeMode="cover"/>
                        <View style={[styles.centerView,{marginTop:5}]}>
                            <TextView style={{fontSize:14, width:(screenW - 30)/2}}>{item.title}</TextView>
                        </View>
                    </TouchableOpacity>
                } else if(util.isVideo(item.url)){
                    cache = <TouchableOpacity key={"video"+index} style={{paddingLeft:10}} onPress={press.onPress(this.selectVideo, {url:item.url, titleStr:item.title})}>
                        <View>
                            <ImageCache width={(screenW - 30)/2} height={(screenW - 30)/2} source={api.toSource(util.videoShotImg(item.url))} borderRadius={2}/>
                            <View style={[styles.center,styles.middle,styles.absolute,{width:(screenW - 30)/2, height:(screenW - 30)/2}]}>
                                <Image style={{width:Display.w1(60),height:Display.w1(60),borderRadius:2}} source={require("../img/merchant/videoDefault.png")}></Image>
                            </View>
                        </View>
                        <View style={[styles.centerView,{marginTop:5}]}>
                            <TextView style={{fontSize:14, width:(screenW - 30)/2}}>{item.title}</TextView>
                        </View>
                    </TouchableOpacity>
                }else if(util.isImage(item.url)){
                    cache = <TouchableOpacity key={"image"+i} style={{paddingLeft:10}} onPress={press.onPress(this.selectImage, item.url)}>
                        <ImageCache source={item.url} width={(screenW - 30)/2} height={(screenW - 30)/2}/>
                        <View style={[styles.centerView,{marginTop:5}]}>
                            <TextView style={{fontSize:14, width:(screenW - 30)/2}}>{item.title}</TextView>
                        </View>
                    </TouchableOpacity>
                }
                dataArr.push(cache);
                i++;
            }
            var lineView = <View key={i} style={[styles.line, {marginTop:Display.w1(10)}]}>
                {
                    dataArr
                }
            </View>
            fileArr.push(lineView);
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
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="学习园地"/>
                <ScrollView style={[styles.container,{backgroundColor:"#ffffff"}]}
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
                            this.getVideoListView(this.state.list, 'all')
                            :
                            null
                    }
                    {more}
                </ScrollView>
            </View>
        );
    }

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView view={this.renderView} />
        );
    }
}
export default PromoterLearning;