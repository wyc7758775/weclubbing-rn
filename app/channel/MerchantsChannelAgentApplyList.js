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

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import util from "../core/util";
import UserView from "../core/UserView";
import ChannelSalesSourceItem from "./ChannelSourceManagement/ChannelSalesSourceItem";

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
import AgentApplyListItem from "./AgentApplyListIten";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


class MerchantsChannelAgentApplyList extends NavView {

    constructor(props) {
        super(props);

        this.show = null;
        if(this.props.navigation.state.params && this.props.navigation.state.params.show){
            this.show = this.props.navigation.state.params.show;
        }

        this.state = {
            status:'content',
            list:[],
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
            api.promoter_biz_doc_page_filter("promoter", this.pageIndex, this.pageLimit, 'audio', this.loadSuccess, this.loadError);
        }else{
            api.promoter_biz_doc_page_filter("all", this.pageIndex, this.pageLimit, 'audio',this.loadSuccess, this.loadError);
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
            api.promoter_biz_doc_page_filter("promoter", this.pageIndex, this.pageLimit, 'audio', this.loadSuccess, this.loadError);
        }else{
            api.promoter_biz_doc_page_filter("all", this.pageIndex, this.pageLimit, 'audio', this.loadSuccess, this.loadError);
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
            this.setState({list:list, status:'content'});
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
        if(this.isLoadMore){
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
            this.openView('MineLearningWordPlayerPage', {source:{uri:data.url}, icon:data.icon, titleStr:data.titleStr});
        }
    }

    getChannelListView = (list) => {
        var fileArr = [];

        for (var i = 0; i < list.length; i++)  {
            fileArr.push(<AgentApplyListItem state={'ApplyList'}/>);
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

        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(20)}}/>;

        return (
            <View style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                <TitleBar leftView={this.getBackView()} titleView={'申请列表'}/>
                <ScrollView style={[styles.container,{backgroundColor:'#f4f4f4'}]}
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
                            this.getChannelListView(this.state.list)
                            :
                            null
                    }
                    {more}
                </ScrollView>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
export default MerchantsChannelAgentApplyList;
