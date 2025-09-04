import React from 'react';
import NavView from "../core/NavView";
import press from "../core/press";
import {View, ListView, Image, RefreshControl,DeviceEventEmitter, TouchableOpacity} from "react-native";
import styles from "../core/styles";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

import Display from "../core/Display";
import Divider from "../component/Divider";
import ScrollView from "../component/scrollview";
import api from "../core/api";
import FeedbackListItem from "./FeedbackListItem";
import FooterView from "../component/FooterView";
import constant from "../core/constant";
import FeedbackDetail from "./FeedbackDetail";
import ButtonSubmit from "../component/ButtonSubmit";
import FeedbackAdd from "./FeedbackAdd";
import UserView from "../core/UserView";
import NomalEmpty from "../empty/NomalEmpty";

/**
 * 意见反馈列表
 * author lhf
 * date 2019-12-10 11:23:50
 */
class FeedbackList extends NavView{
    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
        this.state = {
            status:'init',
            pageIndex:1,
            pageLimit:20,
            datalist:[],
            more:false,
            isRefreshing: false,
            isLoadMore:false,
        };

        this.itemOnPress = (props.navigation.state.params || {}).itemOnPress || null;

    }
    componentDidMount() {
        this.load();
        this.ActivityOpacity = DeviceEventEmitter.addListener('ActivityAddSuccess',this.load);
    }

    componentWillUnmount() {
        this.ActivityOpacity.remove();
    }

    load = () => {
        if(api.d.user){
            this.setState({status: 'loading'});
            var  params=[];
            params.index=this.state.pageIndex;
            params.limit=this.state.pageLimit;
            api.get_back_list(params,this.loadSuccess, this.loadError);
            this.setState({status:'content',isRefreshing:false});
        }
    };

    loadMore = () => {
        if(api.d.user){
            this.isLoadMore = true;
            this.FooterView.setLoadding(true)
            var  params=[];
            params.index=this.state.pageIndex+1;
            params.limit=this.state.pageLimit;
            api.get_back_list(params,this.codeMoreSuccess, this.loadError);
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
    loadSuccess = (status, resultCode, message, data) => {
        var list = [];
        this.more = true;
        if (data) {
            list = list.concat(data);
            this.more = data.length != this.state.pageLimit;
        }

        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(this.more)
        }
        this.isLoadMore = false;
        this.setState({status:'content',isRefreshing:false,datalist:list});
    };

    //获取数据成功
    codeMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        this.more = true;
        if (data) {
            list = list.concat(data);
            this.more = data.length != this.state.pageLimit;
        }
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(this.more)
        }
        this.isLoadMore = false;

        var index=this.state.pageIndex+1;
        this.setState({status:'content',datalist : list,pageIndex:index,isRefreshing:false});

    };
    //获取失败
    loadError = (status, resultCode, message, data) => {

        this.isLoadMore = false;
        this.setState({status:'content',isRefreshing:false});
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        //Toast.show('暂无数据！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };

    selectItem =(data)=>{
        if (this.itemOnPress && data) {
            this.itemOnPress(data);
           this.exitView();
        }else{
            // console.warn(data);
            this.openView("FeedbackDetail",{id:data.id});
        }
    }

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }

    renderContentView = () => {

        // if(this.state.datalist.length==0||this.state.datalist==undefined){return}
        var list = this.state.datalist;
        var views = [];
        if(list.length>0){
            for(var i = 0;i<list.length;i++){
                let index = i;
                let item = list[i];
                views.push(<FeedbackListItem onPress={this.selectItem} data={item} key={"item"+index}/>);
                views.push(<View style={{backgroundColor:"#eeeeee", height:Display.w1(2), margin:Display.w1(5)}} key={"line"+i}/>);

            }
        }

        var footView = this.footView();

        var empty = null;
        if(list.length == 0 && this.state.status !='loading'){
            empty=
                <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
        }

        return (
             <View style={styles.container}>
                 <View style={{backgroundColor:"#eeeeee", height:Display.w1(2)}} key={"11"}/>
                 <ScrollView style={[{backgroundColor:'#FFFFFF',marginBottom:Display.w1(80)}]}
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
                     {empty}
                     {footView}
                </ScrollView>
                 <View style={[styles.absolute,styles.centerView,{marginBottom:Display.w1(10),paddingLeft:Display.w1(15),paddingRight:Display.w1(15),backgroundColor:'#ffffff',width:constant.WINDOW.width,bottom:0,height:Display.w1(60)}]}>
                     <ButtonSubmit label="我要说一下" onPress={press.onPress(() => {  this.openView("FeedbackAdd",{type:this.state.type})})}/>
                 </View>
            </View>
        );
    };


    render(){

        return(
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView="意见反馈"/>
                <UserView view={this.renderContentView} />

            </View>
        )
    }
}
export default FeedbackList;