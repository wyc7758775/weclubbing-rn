import NavView from "../core/NavView";
import TextView from "../component/TextView";
import React from 'react';
import MultiView from "../component/multiview";
import {View, DeviceEventEmitter, RefreshControl, Image, TouchableOpacity, FlatList} from "react-native";
import styles from "../core/styles";
import api from "../core/api";
import Toast from "react-native-root-toast";
import Display from "../core/Display";
import util from "../core/util";
import FooterView from "../component/FooterView";
import MerchantOrderItem from "../order/MerchantOrderItem";
import constant from "../core/constant";
import TitleBar from "../component/TitleBar";
import MerchantOrderDetail from "../order/MerchantOrderDetail";
import PermissionOrderItem from "./PermissionOrderItem";
import EmptyConstant from "../empty/EmptyConstant";
import NomalEmpty from "../empty/NomalEmpty";

class PermissionOrderUnUsed extends NavView {

    constructor(props) {
        super(props);
        this.permissionCode = null;
        var params = this.props.navigation.state.params;
        if (params && params.permissionCode){
            this.permissionCode = params.permissionCode;
        }

        var endTime =null;
        var startTime = null;
        this.startTime =startTime;
        this.endTime=endTime;
        this.state = {
            status:"content",
            isLoadMore:false,
            more:true,
            isRefreshing: false,
            data:[],
            pageIndex:1,
            pageLimit:20,
            startTime:startTime,
            endTime:endTime,
        };
    }

    componentDidMount() {
        //收到监听
        this.taskReloadl = DeviceEventEmitter.addListener('taskMerchantManage', this.taskReloadEvent);
        // this.listenerTask = DeviceEventEmitter.addListener('supplyTask',this.taskEvent);
        this.reLoad();
    }

    componentWillUnmount(){
        // 移除监听
        this.taskReloadl.remove();
        // this.listenerTask.remove();
    }

    loadSuccess = (status, resultCode, message, data) => {
        var index = this.state.pageIndex
        if(data){
            index = this.state.pageIndex+1;
            if(this.FooterView){
                this.FooterView.setEnd(!(data.index < data.page));
            }

        }
        if(data && data.list.length>0){
            this.setState({status:'content', pageIndex:index,data:data.list, more:data.index < data.page, isLoadMore:false, isRefreshing:false});
        }else{
            this.setState({status:'content',data:[],isLoadMore:false, isRefreshing:false,more:false});
            if(this.FooterView){
                this.FooterView.setEnd(false);
            }
        }
    }

    loadError = (status, resultCode, message, data) => {
        Toast.show('获取订单列表失败！'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'error', isLoadMore:false, isRefreshing:false});
    }

    reLoad = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.setState({
            isRefreshing:true
        });
        var pageIndex = 1;
        this.setState({status:'content', pageIndex:pageIndex});

        var params = {};
        params.storeCode = this.permissionCode;
        params.statuses = JSON.stringify([2]);
        params.typeCodes = JSON.stringify(["service", "logistics"]);
        params.statusCode = 'waiting';
        params.addressType = 'merchant';
        params.pageIndex = pageIndex;
        params.pageLimit = this.state.pageLimit;
        api.customer_order_store_page(params, this.loadSuccess, this.loadError);
    }

    loadMore = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.setState({
            isLoadMore:true,
        });
        this.setState({status:'content'});
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }

        var params = {};
        params.storeCode = this.permissionCode;
        params.statuses = JSON.stringify([2]);
        params.statusCode = 'waiting';
        params.typeCodes = JSON.stringify(["service", "logistics"]);
        params.addressType = 'merchant';
        params.pageIndex = this.state.pageIndex;
        params.pageLimit = this.state.pageLimit;
        api.customer_order_store_page(params, this.loadMoreSuccess, this.loadMoreError);
    }

    loadMoreSuccess= (status, resultCode, message, data) => {
        if(data){
            var mdata = this.state.data;
            for(var i = 0;i< data.list.length;i++){
                mdata.push(data.list[i]);
            }
            if(this.FooterView){
                this.FooterView.setLoadding(false);
                this.FooterView.setEnd(!(data.index < data.page));
            }
        }

        var index = this.state.pageIndex+1;
        this.setState({status:'content',data:mdata,pageIndex:index, more:data.index < data.page, isLoadMore:false, isRefreshing:false});

    }
    loadMoreError= (status, resultCode, message, data) => {
        Toast.show('获取订单列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content', isLoadMore:false, isRefreshing:false});
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    }

    taskReloadEvent = (e) => {
        this.setState({status:'content'});
        this.reLoad();
    };
    taskEvent = (e) => {
        this.setState({status:'content'});
        this.reLoad();
    };
    select = (task) => {
        if(task && task.code){
            this.openView("MerchantOrderDetail",{orderCode:task.code, permissionCode:this.permissionCode});
        }
    };

    list = (task) => {
    };

    //上拉刷新
    _onRefresh(){
        if(this.state.isLoadMore || this.state.isRefreshing){
            return;
        }
        this.reLoad();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isLoadMore || !this.state.more  ||this.state.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }
    diaLogHide = (data) =>{
        this.currentHideItem = data;
        util.AlertDialog('提示', '是否确认删除订单',this.hideTask);
    }
    hideTask = () =>{
        if (this.currentHideItem) {
            var itemData = this.currentHideItem;
            api.customer_order_hide(itemData.code, this.hideOrderSuccess,this.hideOrderError);
        }
    }
    hideOrderSuccess = (status, resultCode, message, data) =>{
        Toast.show('删除成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.reLoad();
    }

    hideOrderError = (status, resultCode, message, data) =>{
        Toast.show('删除失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    flatListItem=(data)=>{
        var item = data.item;
        return(
            <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}}>
                <PermissionOrderItem key={'da' + item.id} onPress={this.select} permissionCode={this.permissionCode} data={item} submitCheckJuan={this.submitCheckJuan} submitExpress = {this.submitExpress} checkNew={true} hideFunc = {this.diaLogHide} isEnd={true}/>
            </View>
        )


    }

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    //提交物流信息
    submitExpress = (data) =>{
        if(data && data.code){
            this.openView("SubmitLogisticsNumber",{orderCode:data.code,type:0});
        }

    }

    //提交验证券码
    submitCheckJuan = (data) =>{
        if(data && data.code){
            this.openView("Scan",{orderCode:data.code,type:1});
        }
    }

    renderContentView = () => {
        return (
            <View style={[styles.container,{paddingTop:Display.w1(16),backgroundColor:"#f4f4f4"}]}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.data}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent ={this.footView}
                    ListEmptyComponent={
                        <View style={[styles.middle,styles.center,{height:constant.WINDOW.width,width:constant.WINDOW.width}]}>
                            <NomalEmpty emptyType={EmptyConstant.EMPTY_ORDER}></NomalEmpty>
                        </View>
                    }
                    ref={scrollView => this.scrollView = scrollView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                >
                </FlatList>
            </View>

        )
    }

    render() {

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={"未使用"}/>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}
export default PermissionOrderUnUsed;