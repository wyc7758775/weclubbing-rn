/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    TouchableOpacity,
    Text,
    View, Image, RefreshControl, FlatList,
} from "react-native";
import NavView from "../core/NavView";
import styles from "../core/styles";
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import ImageCache from "../component/ImageCache";
import constant from "../core/constant";
import TextInput from "../component/textinput";
import TextView from "../component/TextView";
import Divider from "../component/Divider";
import storage from "../core/storage";
import ButtonText from "../component/ButtonText";
import api from "../core/api";
import Toast from "react-native-root-toast";
import NomalEmpty from "../empty/NomalEmpty";

class TeamUserRelationSearch extends NavView {
    constructor(props) {
        super(props);
        this.role = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.role)
        {
            this.role = this.props.navigation.state.params.role;
        }
        this.code = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.code)
        {
            this.code = this.props.navigation.state.params.code;
        }

        this.state={
            status:"content",
            search:'',
            history:[],
            list:[],
            init:true,
            isLoadMore:false,
            isRefreshing:false,
            soldStatus:"count_desc",
            bonusStatus:"price_esc",
            selectType:0,
            startTime:null,
            endTime:null,
            shareShow:false,
        }
        this.pageIndex = 1;
        this.pageLimit = 20;
        this.isLoadMore = false;
        this.selectType = 0;
        this.soldStatus = "count_desc";
        this.bonusStatus = "price_desc";
        this.startTime = null;
        this.endTime =  null;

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

    updateShareSuccess =(status, resultCode, message, data)=>{
        Toast.show('绑定成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.load();
    }
    updateShareError =(status, resultCode, message, data)=>{
        Toast.show('绑定失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }
    updateShareRelation = (userCode,targetCode) =>{
        if(userCode && targetCode){
            let params = {};
            params.targetUserCode = JSON.stringify([targetCode]);
            params.shareUserCode =  userCode;
            params.storeCode =api.d.user? api.d.user.merchantCode:"";
            api.user_upadte_share(params,this.updateShareSuccess,this.updateShareError);
        }else{
            Toast.show('操作失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }

    }

    load=()=>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;

        var newParams = {};
        newParams.pageIndex = this.pageIndex;
        newParams.pageLimit = this.pageLimit;
        newParams.storeCode = api.d.user ? api.d.user.merchantCode:"";
        newParams.searchKey = this.state.search;
        this.setState({isLoadMore:true});
        this.setState({isRefreshing:true});
        api.rebate_search_customer(newParams, this.merchantNewSuccess, this.merchantNewError);

    }
    loadMore = () => {
        if(this.more){
            return;
        }
        if (this.state.isLoadMore){
            return;
        }
        this.isLoadMore = true;
        var newParams = {};
        newParams.pageIndex = this.pageIndex;
        newParams.pageLimit = this.pageLimit;
        newParams.storeCode = api.d.user ? api.d.user.merchantCode:"";
        newParams.searchKey = this.state.search;
        this.setState({isLoadMore:true});
        api.rebate_search_customer(newParams, this.merchantNewSuccess, this.merchantNewError);

    };
    merchantNewSuccess = (status, resultCode, message, data) => {
        if (data) {
            let arr = [];
            var list = this.state.list;
            if (data.list) {
                if(data.index <= 1){
                    arr = data.list;
                }else{
                    arr = list.concat(data.list);
                }
            }
            this.more = data.list.length != data.limit;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.pageIndex = this.pageIndex + 1;
            this.setState({isRefreshing:false,isLoadMore:false,list:arr, status:'content',init:false});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({isRefreshing:false,isLoadMore:false,status:'content',init:false});
        }

    };

    merchantNewError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({isRefreshing:false,isLoadMore:false,status:'content'});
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
        if(this.isLoadMore || !this.more){
            return;
        }
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    componentDidMount() {
        this.getHistory();
    }
    componentWillUnmount(){

    }
    //列表的key
    _keyExtractor = (item, index) => ("list"+index);
    getHistory = () =>{
        //加载缓存，按分类加载
        storage.getItem(
            "teamUserSearch",
            (error, str) => {
                let data = null;
                try{
                    if (str) {
                        data = JSON.parse(str);
                        if(data){
                            this.setState({history:data});
                        }
                    }
                }catch(e){
                }
            }
        );
    }
    //搜索
    search = (data) =>{
        if(data){
            let history = this.state.history;
            let noSame = true;
            for(let i = 0;i<history.length;i++){
                if(history[i] === data){
                    noSame = false;
                }
            }
            if(noSame){
                history.push(data);
                storage.setItem(
                    "teamUserSearch",
                    JSON.stringify(history),
                    (error) => {
                    }
                );
            }

        }
        this.load();
    }

    //清除历史
    clearHistory = () =>{
        let history = [];
        storage.setItem(
            "teamUserSearch",
            JSON.stringify(history),
            (error) => {
                this.setState({history:[]});
            }
        );
    }

    recordItem = (data) =>{
        if(!data){
            return  null;
        }
        return(
            <TouchableOpacity onPress={()=>{
                this.setState({search:data},()=>{
                    this.search(data);
                })
            }} style={[styles.line,styles.middle,{height:Display.w1(30)}]}>
                <Image source={require('../img/search.png')} style={[{width:16,height:16, tintColor:'#bbbec1'}]}/>
                <TextView style={[styles.fontDeep12,{marginLeft:Display.w1(8)}]}>{data}</TextView>
            </TouchableOpacity>
        )
    }

    //搜索数据
    //订单销售item
    orderAgentItem = (data,targetCode) =>{
        if(!data){
            return null;
        }
        let source = data.headimg ? api.toSource(data.headimg):"";
        let name = data.nickname ? data.nickname :"";
        if(!name){
            name = data.name ? data.name :"";
        }
        let isBing = data.isBound && data.isBound ==1;
        let time = ""
        if(data.createdTime && data.createdTime.length>0){
            let d = data.createdTime.trim().split(/\s+/);
            time = d.length>0 ? d[0]:"";
        }
        return (
            <View style={[styles.line,styles.middle,{paddingTop:Display.w1(16),paddingBottom:Display.w1(16)}]}>
                <ImageCache source={source} borderRadius={3} width={Display.w1(32)}height={Display.w1(32)}></ImageCache>
                <View style={{marginLeft:Display.w1(8)}}>
                    <TextView style={[styles.fontDeep10,{width:Display.w1(120)}]}>{name}</TextView>
                    <TextView style={[styles.fontNomal12,{marginTop:Display.w1(4)}]}>{time}</TextView>
                </View>
                <View style={[{flex:1}]}></View>
                <TouchableOpacity onPress={()=>{
                    if(!isBing){
                        this.updateShareRelation(data.userCode,targetCode);
                    }
                }} style={[styles.centerView,{marginLeft:Display.w1(24),backgroundColor: isBing ?"#f1f2f5":global_mainColor.mainColor,width:Display.w1(68),height:Display.w1(26),borderRadius:Display.w1(13)}]}>
                    {
                        isBing ?
                            <TextView style={{fontSize:14,color:"#bbbec1"}}>已绑定</TextView>:
                            <TextView style={{fontSize:14,color:"#ffffff"}}>绑定</TextView>
                    }
                </TouchableOpacity>

            </View>
        )
    }

    getItem = (data) => {
        if(!data){
            return null;
        }
        let item = data.item;
        let index = data.index;
        if(!item){
            return null;
        }

        let source = item.headimg ? api.toSource(item.headimg):"";
        let name = item.nickname ? item.nickname :"";
        if(!name){
            name = item.name ? item.name :"";
        }
        let role = item.role ? item.role : -1;
        let roleName = "";
        if(role === 0){
            roleName = "共享合伙人"
        }else if(role == 1){
            roleName = "事业合伙人"
        }
        let orderAgents = [];
        if(item.boundUser){
            orderAgents.push(item.boundUser)
        }
        if(item.relevanceUsers && item.relevanceUsers.length>0){
            for(let i = 0;i<item.relevanceUsers.length;i++){
                orderAgents.push(item.relevanceUsers[i]);
            }
        }
        let agentViews = [];
        for(var i = 0;i<orderAgents.length;i++){
            let index = i;
            agentViews.push(
                <View style={{marginLeft:Display.w1(56)}} key={"agent"+index}>
                    {this.orderAgentItem(orderAgents[index],item.userCode)}
                    <Divider height={0.6}></Divider>
                </View>
            )
        }

        return (
            <View style={{backgroundColor:"#ffffff",marginTop:Display.w1(10)}}>
                <View style={[styles.line,styles.middle]}>
                    <ImageCache source={source} borderRadius={3} width={Display.w1(48)}height={Display.w1(48)}></ImageCache>
                    <View style={[styles.center,{width:Display.w1(200),height:Display.w1(48),marginLeft:Display.w1(8)}]}>
                        <View style={[styles.line,styles.middle,{width:Display.w1(200)}]}>
                            <TextView numberOfLines={1} style={[styles.fontDeep14,{width:Display.w1(200)}]}>{name}</TextView>
                        </View>
                        <TextView style={[styles.fontNomal12,{marginTop:Display.w1(12)}]}>{roleName}</TextView>
                    </View>
                </View>
                <View>
                    {agentViews}
                </View>
            </View>
        );
    }

    renderView =()=> {

        var history = this.state.history;
        var views = [];
        if(history){
            for(let i = 0;i<history.length;i++){
                views.push(
                    <View key={"history"+i}>
                        {this.recordItem(history[i])}
                    </View>
                );
            }
        }
        var str = this.state.isLoadMore ? "正在加载" : "查看更多";
        let more = !this.more && this.state.list.length>0 ? <View style={[styles.center, styles.middle,{marginTop:Display.w1(10)}]}><ButtonText onPress={this.loadMore} label={str}/></View> :
            <View style={[styles.centerView,{paddingTop:Display.w1(10)}]}>
                {
                    this.state.list.length>0 ?
                        <TextView style={[styles.fontNomal14,{padding:4}]}>没有更多数据了</TextView>:null
                }
            </View>;

        return (
            <View style={[styles.container,{marginLeft:Display.w1(16),marginRight:Display.w1(16)}]}>
                <View style={[styles.line,styles.middle,{marginTop:Display.w1(12),backgroundColor:"#f1f2f5",width:Display.w1(343),height:Display.w1(32),borderRadius:Display.w1(16)}]}>
                    <Image source={require('../img/search.png')} style={[{marginLeft:Display.w1(15),width:16,height:16, tintColor:'#bbbec1'}]}/>
                    <View style={{width:Display.w1(6)}}></View>
                    <TextInput
                        onChangeText={(content) => {
                            this.setState({search:content});
                        }}
                        placeholder="手机号/名称/企业名称"
                        placeholderTextColor={"#bbbec1"}
                        underlineColor="transparent"
                        value={this.state.search}
                        returnKeyType='search'
                        onSubmitEditing={(event)=>{
                            this.search(this.state.search);
                        }}
                        style={{
                            height: 40,
                            fontSize: 14,
                            padding:10,
                            flex:1,
                            color:'#323232',}}/>
                </View>
                {/*搜索历史*/}
                <View style={{marginTop:Display.w1(24)}}>
                    {
                        this.state.init ?
                            <View>
                                <View style={[styles.line,styles.middle,{height:Display.w1(30)}]}>
                                    <TextView style={[styles.fontDeep14]}>搜索历史</TextView>
                                    <View style={{flex:1}}>
                                    </View>
                                    <TouchableOpacity onPress={this.clearHistory} style={[styles.centerView,{padding:Display.w1(6)}]}>
                                        <TextView style={[styles.fontBlue12]}>清空</TextView>
                                    </TouchableOpacity>
                                </View>
                                {
                                    views.length == 0?
                                        <View style={{marginTop:Display.w1(16)}}>
                                            <TextView style={[styles.fontDeep12]}>暂无搜索历史</TextView>
                                        </View>:
                                        <View>
                                            {views}
                                        </View>
                                }
                            </View>:
                            <FlatList
                                ListFooterComponent ={more}
                                renderItem={this.getItem}
                                data={this.state.list}
                                removeClippedSubviews={true}
                                ListEmptyComponent={
                                    <TouchableOpacity style={[styles.centerView]} onPress={()=>{
                                        this.setState({shareShow:true});
                                    }}>
                                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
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
                    }


                </View>
            </View>
        );
    }

    render(){
        return(
            <View style={[styles.container]}>
                <TitleBar titleView={"搜索列表"} leftView={this.getBackView()}></TitleBar>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
            </View>
        );
    }
}
export default TeamUserRelationSearch;

