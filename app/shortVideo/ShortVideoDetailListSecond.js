'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {PureComponent} from 'react';
import {DeviceEventEmitter, View} from 'react-native';
import NavView from '../core/NavView';
import styles from '../core/styles';
import Display from '../core/Display';
import api from '../core/api';
import shortVideoApi from './services/api';
import {connect} from "react-redux";
import PlayerList from "../component/playerlist";
import MerchantShortVideoHome from "./MerchantShortVideoHome";
import util from "../core/util";
import service from "../MainHome/services/mainHomeApi";
import Toast from "react-native-root-toast";
import constant from "../core/constant";
import TitleBar from "../component/TitleBar";
import radar from "../component/radar";

//短视频详情列表
class ShortVideoDetailListSecond extends NavView {

    constructor(props) {
        super(props);
        let data = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.data){
            data = this.props.navigation.state.params.data;
        }
        this.index = 0;
        if (this.props.navigation.state.params && this.props.navigation.state.params.index){
            this.index = this.props.navigation.state.params.index;
        }

        this.pageLimit = 10;
        if (this.props.navigation.state.params && this.props.navigation.state.params.pageLimit){
            this.pageLimit = this.props.navigation.state.params.pageLimit;
        }

        //是否还有更多数据
        this.moreData = true;

        this.pageIndex = 1;
        if(data && data.length > 0 && this.pageLimit){
            this.pageIndex =  Math.ceil(data.length/this.pageLimit)+1;
            //如果不是整数就是没有数据了
            //this.moreData = this.pageIndex-1 != data.length/this.pageLimit
        }

        //ui类型：C端UI布局，B端UI布局：buss
        this.uiType = 'C';
        if (this.props.navigation.state.params && this.props.navigation.state.params.uiType){
            this.uiType = this.props.navigation.state.params.uiType;
        }

        this.merchantCode = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantCode){
            this.merchantCode = this.props.navigation.state.params.merchantCode;
        }

        //是否正在加载
        this.loadingMore = false;

        //从哪个点击开始截取数组
        let dataNew = [];
        if(this.index > 0 && data.length -1 != this.index){
            dataNew = data.slice(this.index,data.length)
        }else if(data.length -1 == this.index){
            dataNew = [data[this.index]];
        }else{
            dataNew = data;
        }

        let { MerchantInfoReducer } = this.props;
        this.state={
            data:dataNew,
            merchant:MerchantInfoReducer ? MerchantInfoReducer : null,
            draftInfo:null,
        }
    }

    componentDidMount() {
        this.loadDraftInfo();
        if (this.state.data && this.state.data[this.index]) {
            this.radarCollect(this.state.data[this.index]);
        }
    }

    componentWillUnmount() {
        this.listenerReload && this.listenerReload.remove()
        this.listenerDraft && this.listenerDraft.remove()
    }

    loadDraftInfo = () => {
        if (!this.state.merchant) {
            return;
        }
        var params = {};
        params.merchantCode = this.state.merchant.code;
        params.isDraft = 0;
        shortVideoApi.getMerchantDraftVideoInfo(params, this.loadDraftInfoSuccess);
    }

    loadDraftInfoSuccess = (status, resultCode, message, data) => {
        this.setState({draftInfo:data});
    };

    radarCollect = (item) => {
        if (item && item.merchantCode && api.d.user && api.d.user.id) {
            let currentTimestamp = new Date().getTime();
            let params = {};
            params.merchantCode = item.merchantCode;
            params.userId = api.d.user.id;
            params.newsId = item.id;
            params.stayTime = 5000;
            params.h5Once = currentTimestamp;
            api.collect_pingNewsView(params, (status, resultCode, message, data) => {})
        }
    }

    //视频切换
    videoViewSwitch = (data) => {
        this.radarCollect(data);
    }

    openShortVideoHome = (item) => {
        if (item) {
            this.openView('MerchantShortVideoHome', {merchantCode:item.merchantCode})
        }
    }

    eventDetail = (data) => {
        if (data && data.orderEvent) {
            let event = data.orderEvent
            this.openView(util.judgeIsEstate(event.typeCode), {eventCode: event.code, typeCode: event.typeCode})
        }
    }

    edit = (data) => {
        if (data) {
            this.changeView('ShortVideoEdit', {merchantCode:data.merchantCode, data:data})
        }
    }

    deleteApi = (data) => {
        if (data) {
            let idString = '' + data.id;
            var params = {};
            params.ids = idString;
            shortVideoApi.shortVideoDelete(params, this.deleteSuccess, this.deleteError);
            this.setState({status:'loading'})
        }
    }

    deleteSuccess = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('shortVideoListRefresh');
        this.exitView();
    };

    deleteError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.LONG, position: Toast.positions.BOTTOM});
    };

    loadMoreList = () =>{
        //判断是否正在加载
        if(!this.loadingMore && this.moreData){
            //商品code 存在就加载吧端
            if(this.uiType == 'B'){
                this.loadingMore = true;
                this.loadVideoBData(this.pageIndex);
            }else {
                this.loadingMore = true;
                this.loadVideoCData(this.pageIndex);
            }
        }else if(!this.loadingMore){//如果没有数据了
            //提示列表加载结束
            if(this._refPlayerList){
                this._refPlayerList.loadEnd();
            }
            if(this._refPlayerList){
                this._refPlayerList.setMoreData(false);
            }
        }

    }

    //C端加载更多
    loadVideoCData = async (pageIndex) => {
        try {
            var params = {};
            params.index = pageIndex;
            params.limit =  this.pageLimit;
            // params.statuses = util.jsonStringify([1]);
            if (this.merchantCode) {
                params.merchantCode = this.merchantCode;
            }
            console.log(JSON.stringify(params))
            const resoult = await service.getVideoListAsync(params);
            if (resoult) {
                const {status, resultCode, message, data, success} = resoult;
                if (success) {
                    this.loadingMore = false;
                    let list = data.list;
                    //数据加载完了
                    if(list.length !=  this.pageLimit){
                        this.moreData = false;
                        if(this._refPlayerList){
                            this._refPlayerList.setMoreData(false);
                        }
                    }
                    //添加数据到视频列表
                    if(this._refPlayerList){
                        this.pageIndex = this.pageIndex + 1;
                        this._refPlayerList.addMoreSource(list);
                    }
                }else {
                    this.loadingMore = false;
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
                //提示列表加载结束
                if(this._refPlayerList){
                    this._refPlayerList.loadEnd();
                }
            }
        } catch (e) {
            //提示列表加载结束
            if(this._refPlayerList){
                this._refPlayerList.loadEnd();
            }
            this.loadingMore = false;
        }
    }

    //B端加载更多
    loadVideoBData = async (pageIndex) => {
        if (this.merchantCode === null) {
            this.loadingMore = false;
            return;
        }
        try {
            var params = {};
            params.pageIndex = pageIndex;
            params.pageLimit =  this.pageLimit;
            params.merchantCode = this.merchantCode;
            // params.statuses = '1';
            params.isDraft = 0;
            const resoult = await shortVideoApi.getMerchantVideoList(params);
            if (resoult) {
                const {status, resultCode, message, data, success} = resoult;
                if (success) {
                    this.loadingMore = false;
                    let list = data.list;
                    //数据加载完了
                    if(list.length !=  this.pageLimit){
                        this.moreData = false;

                        if(this._refPlayerList){
                            this._refPlayerList.setMoreData(false);
                        }
                    }
                    //添加数据到视频列表
                    if(this._refPlayerList){
                        this.pageIndex = this.pageIndex + 1;
                        this._refPlayerList.addMoreSource(list);
                    }
                }else {
                    this.loadingMore = false;
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
                //提示列表加载结束
                if(this._refPlayerList){
                    this._refPlayerList.loadEnd();
                }
            }
        } catch (e) {
            this.loadingMore = false;
            //提示列表加载结束
            if(this._refPlayerList){
                this._refPlayerList.loadEnd();
            }
        }
    }

    render() {
        return (
            <View style={{flex:1}}>
                <PlayerList
                    listType = {'second'}
                    changeCallBack={this.videoViewSwitch}
                    uiType={this.uiType}
                    data={this.state.data}
                    ref={(refView) => this._refPlayerList = refView}
                    exitView = {this.exitView}
                    initIndex={this.index}
                    onLoadMore={this.loadMoreList}
                    shortVideoHome={this.openShortVideoHome}
                    eventDetail={this.eventDetail}
                    deleteOnPress={this.deleteApi}
                    editOnPress={this.edit}
                    titleBar={<TitleBar leftView={this.getBackView('bgWhite')} backgroundColor={'transparent'}/>}
                />
            </View>
        );
    }
}

const mapStateToProps = (state) => {
    const { MerchantInfoReducer } = state
    return {
        MerchantInfoReducer:MerchantInfoReducer,
    }

}
export default connect(mapStateToProps)(ShortVideoDetailListSecond);
