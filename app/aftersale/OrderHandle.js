import React from 'react';
import NavView from "../core/NavView";
import {View, Image, RefreshControl, DeviceEventEmitter, FlatList, TouchableOpacity} from "react-native";
import styles from "../core/styles";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";

import Display from "../core/Display";
import api from "../core/api";
import Toast from "react-native-root-toast";
import FooterView from "../component/FooterView";
import constant from "../core/constant";
import util from "../core/util";
import MessagePushServiceReceive from "../noticemessege/MessagePushServiceReceive";
import CustomerOrderItem from "../order/CustomerOrderItem";
import TitleBar from "../component/TitleBar";
import CustomerOrderDetail from "../order/CustomerOrderDetail";
import EmptyConstant from "../empty/EmptyConstant";
import NomalEmpty from "../empty/NomalEmpty";

/**
 * 售后
 * author lhf
 * date 2020-3-03 10:23:50
 */
class OrderHandle extends NavView{
    constructor(props) {
        super(props);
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
        this.refItemArr = [];
    }

    componentDidMount() {
        //收到监听
        this.listenerTask = DeviceEventEmitter.addListener('taskMerchantManage',this.taskEvent);
        this.reLoad();
    }

    componentWillUnmount(){
        // 移除监听
        this.listenerTask.remove();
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
            this.setState({status:'content',isLoadMore:false,data:[], isRefreshing:false,more:false});
            if(this.FooterView){
                this.FooterView.setLoadding(false);
                this.FooterView.setEnd(false);
            }
        }
    }

    loadError = (status, resultCode, message, data) => {
        Toast.show('获取订单列表失败！'+message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content', isLoadMore:false, isRefreshing:false});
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
        api.customer_order_my_page([4, 5],pageIndex,this.state.pageLimit,this.loadSuccess, this.loadError);
    }

    loadMore = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.setState({
            isLoadMore:true,
        });
        this.setState({status:'content'});
        var startDT = this.startTime ?  (this.startTime+" 00:00:00") :null;
        var endDT = this.endTime ? (this.endTime +" 23:59:59"):null;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }

        api.customer_order_my_page([4,5],this.state.pageIndex,this.state.pageLimit, this.loadMoreSuccess, this.loadMoreError);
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

    taskEvent = (e) => {
        this.setState({status:'content'});
        this.reLoad();
    };
    select = (task, index) => {
        if(task && task.code){
            this.openView("CustomerOrderDetail",{orderCode:task.code});
            if (this.refItemArr[index]) {
                var item = this.refItemArr[index];
                task.isCustomerReaded = 1;
                item.setState({
                        isNew: false
                    }
                );
            }
            // api.customer_order_set_read(task.code, ()=>{
            //     MessagePushServiceReceive.messageReq();
            //     // MessagePushServiceReceive.orderUserSetRead('orderUserAfterSaleCount');
            // });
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
    ///展示二维码
    showCode=(data)=>{
        this.setState({comfirmData:data,showQrcode:true});
    }
    diaLogHide = (data) =>{
        this.currentHideItem = data;
        util.AlertDialog('提示', '是否确认删除订单',this.hideTask);
    }
    hideTask = () =>{
        if (this.currentHideItem) {
            var itemData = this.currentHideItem;
            if (itemData.isCustomerReaded == 0) {
                api.customer_order_set_read(itemData.code, ()=>{
                    MessagePushServiceReceive.messageReq();
                    api.customer_order_hide(itemData.code, this.hideOrderSuccess,this.hideOrderError);
                });
            }else {
                api.customer_order_hide(itemData.code, this.hideOrderSuccess,this.hideOrderError);
            }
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
        let index = data.index;
        return(
            <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}}>
                <CustomerOrderItem key={'da' + item.id} AnalyticsTypeIMStr={'order_aftersale_im'} ref={(ref)=>{this.refItemArr[index] = ref}} onPress={()=>{this.select(item, index);}} data={item} submitExpress={this.takeComfirmExpress} showCode={this.showCode} checkNew={true} hideFunc = {this.diaLogHide} isEnd={true}/>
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

    renderContentView = () => {
        return (
            <View style={[{paddingTop:Display.w1(16)}]}>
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
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TitleBar leftView={this.getBackView()} titleView="退款售后"/>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onErrorPress={this.reLoad} onEmptyPress={this.reLoad}  renderContentView={this.renderContentView} />
                {
                    this.state.showQrcode ?
                        <PopupWindow mOpacity={1} visible={this.state.showQrcode} onClose={this.closeCode}>
                            <TouchableOpacity activeOpacity={1} style={[styles.center,styles.middle,styles.padding16,{backgroundColor:"#ffffff",borderRadius:8}]}>
                                <View style={[{backgroundColor:"#ffffff"}]}>
                                    <View style={[styles.padding8,styles.center,styles.middle]}>
                                        <TextView style={[{color:"#323232",fontSize:18}]}>消费二维码</TextView>
                                    </View>
                                    <View style={[styles.paddingTop8,styles.paddingBottom8,styles.paddingRight16,styles.paddingLeft16]}>
                                        <QRCode
                                            value={this.state.comfirmData ? JSON.stringify(this.state.comfirmData.code):"00"}
                                            size={constant.WINDOW.width*0.5}
                                            bgColor={"#000000"}
                                            fgColor={"#ffffff"}
                                            ecl='H'
                                        >
                                        </QRCode>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        </PopupWindow>
                        :
                        null
                }
            </View>
        );
    }

}
export default OrderHandle;