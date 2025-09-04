/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    TextInput,
    AppRegistry,
    Text,
    View,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    FlatList, RefreshControl, DeviceEventEmitter
} from "react-native";
import NavView from "../core/NavView";
import styles from "../core/styles";
import TextView from "../component/TextView";
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import ImageCache from "../component/ImageCache";
import api from "../core/api";
import util from "../core/util";
import MultiView from "../component/multiview";
import TeamSalesmanDetails from "./TeamSalesmanDetails";
import ButtonText from "../component/ButtonText";
import IndustryConstant from "../industry/IndustryConstant";
import NomalEmpty from "../empty/NomalEmpty";
class AgentManagerList extends NavView {


    constructor(props) {
        super(props);
        this.state={
            status:"content",
            list:[],
            isLoadMore:false,
            isRefreshing:false,
            more:false,
        }

        this.pageIndex = 0;
        this.pageLimit = 20;
    }

    static defaultProps = {
        height: 1,
        backgroundColor: '#FFFFFF',
        margin: 0,
    };

    props: {
        backgroundColor: any,
        height: PropTypes.number,
        margin: PropTypes.number,
    };

    load=()=>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;

        var newParams = {};
        newParams.skip = this.pageIndex;
        newParams.limit = this.pageLimit;
        newParams.userId =  api.d.user ? api.d.user.id:"";
        newParams.userCode = api.d.user ? api.d.user.code:"";

        api.team_count_get_page_list_by_userId(newParams, this.merchantNewSuccess, this.merchantNewError);

    }
    loadMore = () => {
        if(this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }

        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        var newParams = {};
        newParams.skip = this.pageIndex * this.pageLimit;
        newParams.limit = this.pageLimit;
        newParams.userId =  api.d.user ? api.d.user.id:"";
        newParams.userCode = api.d.user ? api.d.user.code:"";
        this.setState({isLoadMore:true});
        api.team_count_get_page_list_by_userId(newParams, this.merchantNewSuccess, this.merchantNewError);

    };
    merchantNewSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.list;
            if (data) {
                if(this.pageIndex <= 0){
                    var arr = [];
                    for(var i = 0;i<data.length;i++){
                        var item = data[i];
                        if(item.clerk && item.clerk.status && item.clerk.status==1 && item.clerk.merchantCode && item.clerk.merchantCode !='temporary'){
                            arr.push(item);
                        }
                    }
                    list = arr;
                } else if(data.length){
                    var arr = [];
                    for(var i = 0;i<data.length;i++){
                        var item = data[i];
                        if(item.clerk && item.clerk.status && item.clerk.status==1 && item.clerk.merchantCode && item.clerk.merchantCode !='temporary'){
                            arr.push(item);
                        }
                    }
                    list = list.concat(arr);
                }
            }
            this.more = data.length != this.pageLimit;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({isRefreshing:false,isLoadMore:false,more:this.more,list:list, status:'content'});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({isRefreshing:false,more:this.more,isLoadMore:false,status:'content'});
        }
    };

    merchantNewError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({isRefreshing:false,more:this.more,isLoadMore:false,status:'content'});
    }


    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.setState({isRefreshing:true});
        this.load();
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
    //列表的key
    _keyExtractor = (item, index) => ("item"+index);


    componentDidMount() {
        this.updateClerkRole = DeviceEventEmitter.addListener('updateClerkRole',this.load);
        this.setState({status:'loading'});
        this.load();

    }
    componentWillUnmount(){
        this.updateClerkRole && this.updateClerkRole.remove();
    }

    teamItem = (data) =>{
        let item = data.item;
        if(!data || !item){
            return <View/>
        }

        let clerk = item.clerk;
        let name= clerk ? clerk.name:"";
        // if(name && name.length>8){
        //     name = name.substring(0,7)+"..";
        // }
        let company=clerk? clerk.merchantName:"";
        let source=clerk ?clerk.headimg:"";
        let role = "共享合伙人";
        if(clerk && clerk.role == 1){
            role = "事业合伙人";
        }
        if(clerk && clerk.role == 2){
            role = "企业管理";
        }
        let orderCount = item.orderCount;
        let bonusSum = 0;
        if(item.bonusSum){
            bonusSum = util.fen2yuan(item.bonusSum);
        }
        let employees = item.employees;

        return(
            <TouchableOpacity onPress={
                ()=>{
                    if(role == "事业合伙人"){
                        this.openView("TeamManagerDetails",{data:item})
                    }else{
                        this.openView("TeamSalesmanDetails",{data:item})
                    }
                    }
            } style={{marginTop:Display.w1(15),marginRight:Display.w1(15),marginLeft:Display.w1(15),padding:Display.w1(15),width:Display.w1(345),height:Display.w1(122),backgroundColor:'#ffffff',borderRadius:3}}>
                <View style={[styles.middle,{flex:1, flexDirection:'row'}]}>
                    <ImageCache source={source} borderRadius={3} width={Display.w1(45)} height={Display.w1(45)}/>
                    <View style={[{flex:1, flexDirection: "column", marginLeft: 10}]}>
                        <View style={[styles.middle,{flexDirection:'row'}]}>
                            <Text numberOfLines={1} style={[styles.fontDeepMid14]}>{name}</Text>
                            <Image source={require("../img/merchant/manager.png")} style={{marginLeft:Display.w1(6), width:Display.w1(12), height:Display.w1(12)}}/>
                            <Text style={[styles.fontBlueMin12,{marginLeft:4}]}>{role}</Text>
                            {
                                role == "事业合伙人"?
                                    <View style={[styles.line,styles.middle]}>
                                        <Text style={{fontSize: 10, color: "#a0a0a0"}}>(旗下共享合伙人：</Text>
                                        <Text style={[styles.fontBlueMin12]}>{employees}人</Text>
                                        <Text style={{fontSize: 10, color: "#a0a0a0"}}>）</Text>
                                    </View>:null
                            }
                        </View>
                        <Text style={[styles.fontNomal10,{marginTop:Display.w1(6)}]}>{company}</Text>
                    </View>
                </View>
                <View style={{width:Display.w1(315), height: 1, backgroundColor: "#f4f4f4",marginTop:Display.w1(15)}}/>
                <View style={{flexDirection:'row', marginTop:15}}>
                    <View style={{flex:1,flexDirection:'row'}}>
                        <Text style={{fontSize: 11, color: "#a0a0a0"}}>累计本月销售：</Text>
                        <Text style={{fontSize: 11,color:"#ffa201"}}>{orderCount}单</Text>
                    </View>
                    <Text style={{fontSize: 11, color: "#a0a0a0", marginLeft:79}}>累计本月收益：</Text>
                    <Text style={{fontSize:11,color:"#ffa201"}}>{bonusSum}元</Text>
                </View>
            </TouchableOpacity>
        );
    }


    renderView = ()=> {
        var str = this.state.isLoadMore ? "正在加载" : "查看更多";
        let more = !this.state.more && this.state.list.length>0 ? <View style={[styles.center, styles.middle,{marginTop:Display.w1(10)}]}><ButtonText onPress={this.loadMore} label={str}/></View> :
            <View style={[styles.centerView,{marginTop:Display.w1(10)}]}>
                {
                    this.state.list.length>0 ?
                        <TextView style={[styles.fontNomal14,{padding:4}]}>没有更多数据了</TextView>:null
                }
            </View>;

        var rightView = <TouchableOpacity onPress={()=>{
            this.openView('HtmlContent',{content:{title:'团队说明',url:IndustryConstant.link_groupIntroduce}});
        }} style={[styles.line,styles.middle,{padding:Display.w1(15)}]}>
            <Image source={require("../img/icon/help.png")} style={{tintColor:"#C0C0C0",width:Display.w1(14),height:Display.w1(14)}}></Image>
            <TextView style={[styles.fontDeep14,{marginLeft:4}]}>团队说明</TextView>
        </TouchableOpacity>
        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TitleBar titleView={"业务团队管理"} leftView={this.getBackView()} rightView={rightView}></TitleBar>
                <FlatList
                    ListFooterComponent ={more}
                    renderItem={this.teamItem}
                    data={this.state.list}
                    removeClippedSubviews={true}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                this.state.status != "loading" ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>:null
                            }
                        </TouchableOpacity>
                    }
                    keyExtractor={this._keyExtractor}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                />
            </View>
        );
    }

    render(){
        return(
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
            </View>
        );
    }
}
export default AgentManagerList;

