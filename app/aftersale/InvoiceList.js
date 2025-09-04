import React from 'react';
import NavView from "../core/NavView";
import press from "../core/press";
import {View, ListView, Image, RefreshControl, TouchableOpacity} from "react-native";
import styles from "../core/styles";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

import Display from "../core/Display";
import Divider from "../component/Divider";
import ScrollView from "../component/scrollview";
import api from "../core/api";
import Toast from "react-native-root-toast";
import FeedbackListItem from "./FeedbackListItem";
import FooterView from "../component/FooterView";
import constant from "../core/constant";
import FeedbackDetail from "./FeedbackDetail";
import ButtonSubmit from "../component/ButtonSubmit";
import InvoiceAdd from "./InvoiceAdd";
import UserView from "../core/UserView";
import InvoiceListItem from "./InvoiceListItem";
import NomalEmpty from "../empty/NomalEmpty";
/**
 * 发票列表
 * action lhf
 * date 2019-12-11 16:23:50
 */
class InvoiceList extends NavView{
    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
        this.storceCode = null;
        this.state = {
            status:'init',
            pageIndex:1,
            pageLimit:20,
            list:[],
            more:false,
            isRefreshing: false,
            isLoadMore:false,
        };

        this.itemOnPress = (props.navigation.state.params || {}).itemOnPress || null;

    }
    componentDidMount() {
        this.load();
        //this.ActivityOpacity = DeviceEventEmitter.addListener('AddSuccess',this.load);
    }

    componentWillUnmount() {
        //this.ActivityOpacity.remove();
    }

    load = () => {
        if(api.d.user && api.d.user.merchantCode){
            this.setState({status: 'loading'});
            //api.logisticstemplatepage(1,api.d.user.merchantCode, this.codeSuccess, this.loadError);
            this.setState({status:'content',isRefreshing:false});
        }
    };

    loadMore = () => {
        if(api.d.user && api.d.user.merchantCode){
            this.isLoadMore = true;
            this.FooterView.setLoadding(true)

            //api.logisticstemplatepage(this.state.pageIndex+1,api.d.user.merchantCode, this.codeMoreSuccess, this.loadError);
            this.setState({status:'content',isRefreshing:false});
        }
    };

    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.setState({isRefreshing:true},this.load);
    }
    /**
     * 滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(this.isLoadMore || this.more){
            return;
        }
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }


    //获取数据成功
    codeSuccess = (status, resultCode, message, data) => {
        var list = [];
        this.more = true;
        if (data && data.list) {
            list = list.concat(data.list);
            this.more = data.list.length != data.limit;
        }

        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(this.more)
        }
        this.isLoadMore = false;
        this.setState({status:'content',isRefreshing:false});
    };

    //获取数据成功
    codeMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        this.more = true;
        if (data && data.list) {
            list = list.concat(data.list);
            this.more = data.list.length != data.limit;
        }

        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(this.more)
        }
        this.isLoadMore = false;
        this.setState({status:'content',isRefreshing:false});

    };
    //获取失败
    loadError = (status, resultCode, message, data) => {
        this.isLoadMore = false;
        this.setState({status:'content',isRefreshing:false});
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        Toast.show('暂无数据！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };

    selectItem =(data)=>{
        if (this.itemOnPress && data) {
            this.itemOnPress(data);
           // this.exitView();
        }else{
            //this.openView("FeedbackDetail",{item:data});
            Toast.show(data, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
    }

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    renderContentView = () => {
        var list = this.state.list;
        var views = [];
        for(var i = 0;i<3;i++){
            let index = i;
            let item = '公司名称'+[i];
            views.push(<InvoiceListItem onPress={this.selectItem} data={item} key={"item"+index}/>);
        }
        var footView = this.footView();

        var empty = null;
        if(list.length == 0 && this.state.status !='loading'){
            empty=
                <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
        }

        return (
             <View style={styles.container}>
                 <Divider backgroundColor ={"#E5E5E5"} height={Display.w1(1)} key={"l1"}/>
                 <ScrollView style={[{backgroundColor:'#ffffff',paddingTop:Display.w1(15),marginBottom:Display.w1(80)}]}
                        refreshControl={
                            <RefreshControl
                                refreshing={this.state.isRefreshing}
                                onRefresh={this._onRefresh.bind(this)}
                            />

                        }
                         scrollEventThrottle={50}
                        onScroll={this._onScroll.bind(this)}
                        showsVerticalScrollIndicator={false}
                 >
                     {views}
                    {/* {empty}
                     {footView}*/}
                </ScrollView>
                 <View style={[styles.absolute,styles.centerView,{marginBottom:Display.w1(10),paddingLeft:Display.w1(15),paddingRight:Display.w1(15),backgroundColor:'#ffffff',width:constant.WINDOW.width,bottom:0,height:Display.w1(60)}]}>
                     <ButtonSubmit label="申请开票" onPress={press.onPress(() => {  this.openView("InvoiceAdd")})}/>
                 </View>
            </View>
        );
    };


    render(){

        return(
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView="发票服务"/>
                <UserView view={this.renderContentView} />

            </View>
        )
    }
}
export default InvoiceList;