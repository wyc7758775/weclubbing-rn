'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    DeviceEventEmitter,
    RefreshControl,
    TouchableOpacity,
    Image,
    AppRegistry
} from 'react-native';

import Toast from "react-native-root-toast";
import TextView from "./component/TextView";
import api from "./core/api";
import styles from "./core/styles";
import NavView from './core/NavView';
import MultiView from "./component/multiview";
import TitleBar from "./component/TitleBar";
import ScrollView from "./component/scrollview";
import Divider from "./component/Divider";
import Display from "./core/Display";
import AddressItem from "./AddressItem";
import util from "./core/util";
class MineAddress extends NavView {

    constructor(props) {
        super(props);

        this.getAddress = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.getAddress)
        {
            this.getAddress = this.props.navigation.state.params.getAddress;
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
            Address:[],
            startTime:startTime,
            endTime:endTime,
        };
    }

    componentDidMount() {

        this.reloadEventl = DeviceEventEmitter.addListener('Haddress',this.reLoad);
        this.reLoad();
    }

    componentWillUnmount(){

        this.reloadEventl.remove();
    }


      //上拉刷新
      _onRefresh(){

        if(this.state.isLoadMore || this.state.isRefreshing){
            return;
        }
        this.reLoad();
    }

    reLoad = () => {

        if (this.state.isRefreshing){
            return;
        }
        this.setState({
            isRefreshing:true
        });
        this.setState({ status:"loading"});
        api.customeraddresslist(this.loadSuccess, this.loadError);
        api.load('shippingAddress01',this.historyData);
    }

    loadSuccess= (status, resultCode, message, data) => {

        if(data.length>0){
            this.setState({data:data});
            this.setState({status:'content',data:data, isLoadMore:false, isRefreshing:false});
        }else{
            this.setState({status:'empty',isLoadMore:false, isRefreshing:false,more:false});
        }
    }

    loadError= (status, resultCode, message, data) => {
        Toast.show('获取地址列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content', isLoadMore:false, isRefreshing:false});
    }

    historyData  = (error, data) => {
        if (data && data['shipAddress'] && data['shipAddress'].length > 0){
            let  arr = data['shipAddress'];
            this.setState({Address:arr});
        }else {
            util.addressProvinceCityArea((data)=>{
                let d = [];
                let txd = data;
                if(txd && txd['shipAddress']){
                    d =  txd['shipAddress'];
                }
                this.setState({Address:d});
            });
        }
    }

    logout = () => {
        this.setState({ status:"loading"});
        api.logout(this.logoutFunc);
    };

    btnSetPayPassword=()=>{
        this.setState({status:'loading'});
        api.personalHavePin(this.checkPinExistSuccess, this.checkPinExistError);
    }

    checkPinExistError=(status, resultCode, message, data)=>{
        this.setState({status:"content"});
        Toast.show("加载失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    //点击如果传入有回调函数就回调返回地址，不然就进入详情
    touchAddress = (data) =>{
        if(this.getAddress){
            this.getAddress(data);
            this.exitView();
        }else{
            //进入地址详情
        }
    }

    theeditor = (data) => {
        if (this.state.Address.length > 0){
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"NewAddress", options:{title:'编辑地址', editorData:data,Address:this.state.Address}});
        }
    }

    renderContentView = () => {

        var arr = [];
        let list = this.state.data;
        var str = this.state.isRefreshing ? "正在加载..." : "点击加载更多";
        let length = list ? list.length : 0;
        for (var i = 0; i < length; i++) {
            let item = list[i];
            arr.push(<AddressItem key={'item'+i} onPress={this.touchAddress}  theEditor={this.theeditor} data={item} checkNew={true}/>);
            arr.push(<Divider backgroundColor ={"#eee"} key={'line'+i} height={1}/>);
        }

        return (
            <View style={[styles.container]}>

                <ScrollView style={[styles.container,{backgroundColor:"#ffffff"}]}
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.state.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }

                            scrollEventThrottle={50}
                >
                    <View style={[{paddingRight:Display.w1(15),paddingLeft:Display.w1(15),marginTop:Display.w1(10)}]}>
                        {arr}
                    </View>
                </ScrollView>

            </View>
        );
    };

    render() {
        var rightView =
            <View>
               <TouchableOpacity
                   onPress={() => {
                       if (this.state.Address.length > 0){
                           this.openView("NewAddress",{Address:this.state.Address});
                       }
                   }}
                   style={{paddingRight:Display.w1(16)}}
                    >
                    <TextView style={[styles.fontDeep16]}>新增地址</TextView>
               </TouchableOpacity>
            </View>
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView="收货地址" rightView={rightView}/>
                <MultiView status={this.state.status} emptyImgSource={require("./img/empty/merchantNomalEmpty.png")} renderContentView={this.renderContentView} />
            </View>
        );
    }

 }
export default MineAddress;
