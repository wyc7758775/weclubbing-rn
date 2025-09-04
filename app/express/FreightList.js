import React from 'react';
import NavView from "../core/NavView";
import press from "../core/press";
import {
    View,
    TouchableOpacity,
    Clipboard,
    ListView,
    Image,
    DeviceEventEmitter,
    RefreshControl,
    FlatList, Platform
} from "react-native";
import styles from "../core/styles";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

import Display from "../core/Display";
import AddFreight from "./AddFreight";
import Divider from "../component/Divider";
import ScrollView from "../component/scrollview";
import api from "../core/api";
import Toast from "react-native-root-toast";
import ActionBar from "../component/ActionBar";
import FreightListItem from "./FreightListItem";
import UpdateFreight from "./UpdateFreight";
import PopupTips from "../component/PopupTips";
import LogisticsDetail from "../logistics/LogisticsDetail";
import FooterView from "../component/FooterView";
import NomalEmpty from "../empty/NomalEmpty";

/**
 * 运费列表
 * action lhf
 * date 2019-11-18 10:23:50
 */
class FreightList extends NavView{
    //初始化定义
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
            titledata:"",
        };

        this.merchantData = null;
        if(props.navigation.state.params && props.navigation.state.params.merchantData){
            this.merchantData = props.navigation.state.params.merchantData;
        }

        this.itemOnPress = (props.navigation.state.params || {}).itemOnPress || null;

    }
    componentDidMount() {
        this.load();
        this.ActivityOpacity = DeviceEventEmitter.addListener('ActivityAddSuccess',this.load);
    }

    componentWillUnmount() {
        this.ActivityOpacity.remove();
    }

    deleteSuccess =(status, resultCode, message, data)=>{
        this.load();
        this.setState({status:'content'});
    }

    deleteError =(status, resultCode, message, data)=>{
        this.setState({status:'content'});
    }
    //编辑模板
    editeExpress =(data)=> {
        try{
            if(data && data.code) {
                let d = JSON.parse(JSON.stringify(data));
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"UpdateFreight", options:{data:d,isupdate:true,merchantData:this.merchantData}});
            }
        }catch (e) {

        }

    }
    //复制模板
    copyNewExpress =(data)=> {
        try{
            if(data && data.code) {
                let d = JSON.parse(JSON.stringify(data));
                DeviceEventEmitter.emit('NavView',{func:'navigate', name:"UpdateFreight", options:{data:d,isupdate:false,merchantData:this.merchantData}});
            }
        }catch (e) {

        }

    }
    //删除物流模板
    expressDelete =(data)=>{
        if(data && data.code){
            this.delData = data;
            api.logisics_before_delete(data.code,(status, resultCode, message, data)=>{
                var title = '您要删除的运费模板正在被';
                if(data){
                    var num = data;
                    if(num>0){
                        title = "您要删除的运费模板正在被"+num+"个仓储使用，"
                    }
                }
                if(this.tipNotice){
                    this.tipNotice.show("模板删除提醒",
                        title+"如果删除模板对应的在售商品将全部变为 '默认全部包邮'。",
                        "坚持删除",
                        "取消",
                        ()=>{
                            this.tipNotice.close();
                        },
                        ()=>{
                            this.tipNotice.close();
                            this.setState({status:'loading'});
                            api.logisics_delete(this.delData.code,this.deleteSuccess,this.deleteError);
                        });
                }
            },(status, resultCode, message, data)=>{
                if(this.tipNotice){
                    this.tipNotice.show("模板删除提醒",
                        "您要删除该物流模板，如果删除模板对应的在售商品将全部变为 '默认全部包邮'。",
                        "坚持删除",
                        "取消",
                        ()=>{
                            this.tipNotice.close();
                        },
                        ()=>{
                            this.tipNotice.close();
                            this.setState({status:'loading'});
                            api.logisics_delete(this.delData.code,this.deleteSuccess,this.deleteError);
                        });
                }
            })



        }
    }

    load = () => {
        //权限处理
        if(this.merchantData && this.merchantData.code){
            // this.setState({status: 'loading'});
            api.logisticstemplatepage(1,this.merchantData.code, this.loadSuccess, this.loadError);
        }else if(api.d.user && api.d.user.merchantCode){
            // this.setState({status: 'loading'});
            api.logisticstemplatepage(1,api.d.user.merchantCode, this.loadSuccess, this.loadError);
        }
    };

    loadMore = () => {
        if(this.merchantData && this.merchantData.code){
            this.isLoadMore = true;
            api.logisticstemplatepage(this.state.pageIndex+1,this.merchantData.code, this.codeMoreSuccess, this.loadError);
        }else if(api.d.user && api.d.user.merchantCode){
            this.isLoadMore = true;
            api.logisticstemplatepage(this.state.pageIndex+1,api.d.user.merchantCode, this.codeMoreSuccess, this.loadError);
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

        if (data && data.list) {
            for(var i=0;i<data.list.length;i++){
                list.push(data.list[i]);
            }
            this.more = data.list.length != data.limit;
            this.isLoadMore = false;
        }
        this.setState({status:'content',list : list, isRefreshing:false});
    };

    //获取数据成功
    codeMoreSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        this.more = true;
        if (data && data.list) {
            var item = [];
            for(var i=0;i<data.list.length;i++){
                item.push(data.list[i]);
            }
            list = list.concat(item);
            this.more = data.list.length != data.limit;
            this.isLoadMore = false;
        }
        this.setState({status:'content',pageIndex: this.state.pageIndex+1, list : list, isRefreshing:false});
    };
    //获取失败
    loadError = (status, resultCode, message, data) => {
        this.isLoadMore = false;
        this.setState({status:'content',isRefreshing:false});
        Toast.show('暂无数据,可新增运费模板！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };
    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }
    selectItem =(data)=>{
        if (this.itemOnPress && data) {
            this.itemOnPress(data);
            this.exitView();
        }else{
            this.openView("LogisticsDetail",{code:data.code});
        }
    }


    flatListItem = (data) => {
        if(data){
            let item=data.item;
            return(
                <View>
                    <View style={{height:Display.w1(10),backgroundColor:"#eeeeee"}}/>
                    <FreightListItem editeExpress={this.editeExpress} copyNewExpress={this.copyNewExpress} onPress={this.selectItem} expressDelete={this.expressDelete} data={item}/>
                </View>
            )
        }
    }
    renderContentView = () => {
        return (
             <View style={styles.container}>
                 <FlatList
                     renderItem={this.flatListItem}
                     data={this.state.list}
                     keyExtractor={this._keyExtractor}
                     ListEmptyComponent={
                         <TouchableOpacity style={[styles.centerView]}>
                             {
                                 !this.state.isRefreshing ?
                                     <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/> : null
                             }

                         </TouchableOpacity>
                     }
                     removeClippedSubviews={Platform.OS === 'android'}
                     showsVerticalScrollIndicator={false}
                     numColumns={1}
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
    };

    render(){
        var rightView =
            <TouchableOpacity
                onPress={press.onPress( () => {
                    if(this.merchantData){
                        this.openView('AddFreight',{merchantData:this.merchantData});
                    }else{
                        this.openView('AddFreight');
                    }

                })}
                style={{paddingRight:Display.w1(16)}}
            >
                <TextView style={[styles.fontBlue16]}>新增模板</TextView>
            </TouchableOpacity>;
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView="运费模板" rightView={rightView}/>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView} />
                <PopupTips ref={(ref)=>{this.tipNotice=ref}}></PopupTips>
            </View>
        );
        // return(
        //     <MultiView status={this.state.status} renderContentView={this.renderView} />
        // )
    }
}
export default FreightList;
