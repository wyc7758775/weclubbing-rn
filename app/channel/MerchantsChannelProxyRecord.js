import NavView from "../core/NavView";
import TextView from "../component/TextView";
import React from 'react';
import MultiView from "../component/multiview";
import {View, DeviceEventEmitter, RefreshControl, Image, TouchableOpacity, FlatList} from "react-native";
import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import ButtonText from "../component/ButtonText";
import Display from "../core/Display";
import ProxyRecordItem from "./ProxyRecordItem";

import constant from "../core/constant";
import TitleBar from "../component/TitleBar";
import NomalEmpty from "../empty/NomalEmpty";

class MerchantsChannelProxyRecord extends NavView {

    constructor(props) {
        super(props);

        this.data = (props.navigation.state.params || {}).data || {};

        this.state = {
            status:"content",
            list:[],
            isEmptyList:false,
        };
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        console.warn('哈哈')
        //收到监听
        this.listenerTask = DeviceEventEmitter.addListener('GroupForAgencyApply',this.load);
        this.load();
    }

    componentWillUnmount(){
        // 移除监听
        this.listenerTask.remove();
    }

    load = () => {
        if (this.isRefreshing){
            return;
        }

        this.isRefreshing = true;
        this.pageIndex = 0;
        let hh = api.d.user.storeCode;
        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            storeCode:this.data.product.storeCode,
            agentCode:this.data.agent.code,
            statuses:JSON.stringify([1,2,3]),
            productStatuses:JSON.stringify([1]),
        };

        api.productAgentMyPage(params, this.loadSuccess, this.loadError);

        this.setState({status:'loading', isEmptyList:false});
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

        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            storeCode:this.data.product.storeCode,
            agentCode:this.data.agent.code,
            statuses:JSON.stringify([1,2,3]),
            productStatuses:JSON.stringify([1]),
        };

        api.productAgentMyPage(params, this.loadSuccess, this.loadError);
        this.setState({status:'loading', isEmptyList:false});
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
            var isEmptyList = list.length > 0 ? false : true;
            this.setState({list:list, status:'content', isEmptyList:isEmptyList});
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

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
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

    flatListItem=(data)=>{
        var item = data.item;
        return(
            <View style={{marginTop:Display.w1(15), marginLeft:Display.w1(15), marginRight:Display.w1(15)}} key={item.index}>
                <ProxyRecordItem data={item} onPress={this.load}/>
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }


    renderContentView = () => {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(15)}}/>;
        return (
            <View style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={"代理记录"} />
                {
                    !this.state.isEmptyList ?
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            ListFooterComponent={more}
                            scrollEventThrottle={50}
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            onScroll={this._onScroll.bind(this)}
                        />
                        :
                        <View style={[styles.flex, styles.centerView]}>
                            <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>
                        </View>
                }
            </View>

        )
    }

    render() {

        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default MerchantsChannelProxyRecord;
