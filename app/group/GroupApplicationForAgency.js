import NavView from "../core/NavView";
import React from 'react';
import {View, DeviceEventEmitter, RefreshControl, Image, ImageBackground, Dimensions, TouchableOpacity, FlatList} from "react-native";

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import constant from "../core/constant";
import Display from "../core/Display";

import TitleBar from "../component/TitleBar";
import ButtonText from "../component/ButtonText";
import MultiView from "../component/multiview";
import TextView from "../component/TextView";

import GroupApplicationForAgencyItem from "./GroupApplicationForAgencyItem";
import NomalEmpty from "../empty/NomalEmpty";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class GroupApplicationForAgency extends NavView {

    constructor(props) {
        super(props);

        //权限判断
        this.permissionCode = null;
        var params = this.props.navigation.state.params;
        if (params && params.permissionCode){
            this.permissionCode = params.permissionCode;
        }

        this.permissionData = null;
        if (params && params.permissionData){
            this.permissionData = params.permissionData;
        }

        this.storeCode = null;
        if(api.d.user && api.d.user.merchantCode){
            this.storeCode = api.d.user.merchantCode;
        }

        this.showTitle = null;
        if (params && params.showTitle){
            this.showTitle = params.showTitle;
        }
        if(this.permissionCode){
            this.storeCode = this.permissionCode;
        }

        this.state = {
            status:"content",
            list:[],
            isEmptyList:false,
        };
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        //收到监听
        this.listenerTask = DeviceEventEmitter.addListener('GroupForAgency',this.load);
        //this.setState({status:'loading'});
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
        this.pageIndex = 0;
        this.isRefreshing = true;

        var params = {
            pageIndex:this.pageIndex,
            pageLimit:this.pageLimit,
            agentCode:this.storeCode,
            statuses:JSON.stringify([1, 2]),
            notOnshelf:1,
        };

        api.productAgentMyStorePage(params, this.loadSuccess, this.loadError);
        this.setState({isEmptyList:false});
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
            agentCode:this.storeCode,
            statuses:JSON.stringify([1, 2]),
            notOnshelf:1,
        };

        api.productAgentMyStorePage(params, this.loadSuccess, this.loadError);
        this.setState({isEmptyList:false});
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

    btnNew = () => {
        if (api.d.user) {
            if (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE) {
                Toast.show('您的企业入驻时间已到期，暂时不能使用该功能', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }else{
                this.openView('GroupCommanderSourcePlaza');
            }
        }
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
            <View style={{marginTop:data.index > 0 ? Display.w1(15) : 0, marginLeft:Display.w1(15), marginRight:Display.w1(15)}} key={data.index}>
                <GroupApplicationForAgencyItem permissionData={this.permissionData} permissionCode={this.permissionCode} data={item} onPress={this.load}/>
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        if(item.id && item.modifiedTime){
            return "id"+item.id+"time"+item.modifiedTime;
        }else{
            return "index"+index;
        }
    }


    renderContentView = () => {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(88)}}/>;

        return (
            <View style={[styles.container,{paddingTop:Display.w1(16),backgroundColor:'#f6f7f8'}]}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent={more}
                    ListEmptyComponent={
                        this.state.isEmptyList == true ?
                            <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                            :
                            null
                    }
                    scrollEventThrottle={50}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                />
                <View style={[styles.absolute, {bottom:0}]}>
                    <ImageBackground style={[styles.middle, styles.right, {height:Display.w1(88), width:screenW}]} source={require('../img/merchant/group/LinearGradient.png')}
                    >
                        <TouchableOpacity style={[styles.centerView, {backgroundColor:global_mainColor.mainColor, borderRadius:Display.w1(44), marginBottom:Display.w1(12), width:Display.w1(343), height:Display.w1(44)}]} activeOpacity={1}
                                          onPress={press.onPress(this.btnNew)}
                        >
                            <TextView style={{color:'#ffffff', fontSize:16}}>前往企业货源广场</TextView>
                        </TouchableOpacity>
                    </ImageBackground>
                </View>

            </View>

        )
    }

    render() {

        return (
            <View style={[styles.container]}>
                {
                    this.showTitle ?
                        <TitleBar leftView={this.getBackView()} titleView={"代理申请"}/>:null
                }
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default GroupApplicationForAgency;
