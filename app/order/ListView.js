import PropTypes from 'prop-types';
import React from 'react';

import {View, RefreshControl, DeviceEventEmitter, FlatList} from "react-native";
import Toast from "react-native-root-toast";

import styles from "../core/styles";
import NavView from "../core/NavView";
import api from "../core/api";
import orderApi from "./services/orderApi";

import OrderEmpty from "../empty/OrderEmpty";
import FooterView from "../component/FooterView";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import EmptyConstant from "../empty/EmptyConstant";
import NomalEmpty from "../empty/NomalEmpty";

export default class ListView extends NavView {

    constructor(props) {
        super(props)

        this.state = {
            list:[],
            status:"content",
        }

        this.isLoadMore = false
        this.more = true
        this.isRefreshing = false
        this.pageIndex = 1
        this.pageLimit = 8
    }

    static defaultProps = {
        renderItem:null,
        keyExtractor:null,
        list:[],
        loadApiFunc:null,
        ListHeaderComponent:null,
        _onRefresh: null
    };

    props : {
        renderItem:PropTypes.func,
        keyExtractor:PropTypes.func,
        list:any,
        loadApiFunc:PropTypes.func,
        ListHeaderComponent:any,
        _onRefresh: any
    };

    componentDidMount() {
        // 收到监听
        this.orderReloadListener = DeviceEventEmitter.addListener('taskMerchantManage', this.reLoad);
        this.reLoad();
    }

    componentWillUnmount(){
        // 移除监听
        this.orderReloadListener.remove();
    }

    reLoad = () => {
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;
        this.setState({status:'content'});
        this.loadApi();

        //更新红点
        MessagePushServiceReceive.messageReq();
    }

    loadMore = () => {
        if (this.isRefreshing){
            return;
        }
        this.isLoadMore = true;
        this.pageIndex = this.pageIndex + 1;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.loadApi();
    }

    loadApi = () => {
        if (this.props.loadApiFunc) {
            this.props.loadApiFunc({pageIndex:this.pageIndex, pageLimit:this.pageLimit, loadSuccess:this.loadSuccess, loadError:this.loadError});
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        if(data){
            let list = this.state.list;
            if (data.list) {
                if(data.index <= 1){
                    list = data.list;
                    if (list.length === 0) {
                        this.FooterView.setHidden()
                    }
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }

            this.isLoadMore = false;
            this.isRefreshing = false;
            this.more = data.index < data.page;

            if(this.FooterView){
                this.FooterView.setLoadding(false);
                this.FooterView.setEnd(!this.more);
            }

            this.setState({status:'content', list:list});
        } else{
            this.isLoadMore = false;
            this.isRefreshing = false;
            this.more = false;
            this.setState({list:[]});
            if(this.FooterView){
                this.FooterView.setLoadding(false);
            }
        }
    }

    loadError = (status, resultCode, message, data) => {
        Toast.show('获取订单列表失败！'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
        this.isLoadMore = false;
        this.isRefreshing = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    }
    hiddenFooter = () => {
        this.FooterView && this.FooterView.setHidden()
    }
    getData = () => {
        return this.state.list;
    }

    setListData = (list) => {
        this.setState({list:list});
    }

    footView=()=>{
        return(
            <FooterView ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    //上拉刷新
    _onRefresh(){
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.props._onRefresh && this.props._onRefresh()
        this.reLoad();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.isLoadMore || !this.more  ||this.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }
    comBackTop = () => {
        if (this.scrollView) {
            this.scrollView.scrollToOffset({ y: 0, animated: true });
        }
    }

    render() {

        return (
            <View style={[styles.container, { backgroundColor: '#f4f4f4' }]}>
                <FlatList
                    renderItem={this.props.renderItem}
                    data={this.state.list}
                    keyExtractor={this.props.keyExtractor}
                    ListFooterComponent ={this.footView}
                    ListHeaderComponent ={this.props.ListHeaderComponent}
                    ref={scrollView => this.scrollView = scrollView}
                    scrollIndicatorInsets={{right:1}}
                    ListEmptyComponent={
                        <NomalEmpty emptyType={EmptyConstant.EMPTY_ORDER}></NomalEmpty>
                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                />
            </View>
        );
    }
}
