'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, DeviceEventEmitter, TouchableOpacity, FlatList, RefreshControl, Image, Dimensions} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import NavView from '../core/NavView';

import MultiView from "../component/multiview/index";
import TextView from "../component/TextView";
import DropDownMenu from "../component/DropDownMenu";
import PopupWindow from "../component/PopupWindow";
import constant from "../core/constant";
import Display from "../core/Display";
import FooterView from "../component/FooterView";
import MerchantClerkBriefItem from "../card/MerchantClerkBriefItem";
import MerchantClerkSearch from "../card/MerchantClerkSearch";
import MerchantClertEdit from "../card/MerchantClertEdit";
import ShareMerchantClerk from "../ShareMerchantClerk";
import util from '../core/util'
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
class SearchBusinessCardPage extends NavView {

    constructor(props) {
        super(props);


        this.state = {
            status:"content",
            city:api.d.city,
            list:[],
            isRefreshing:false,
            showEdit:false,
            editArr:["编辑","分享"],
            shareShow:false,
        };
        this.skip = 0;
        this.limit= 20;
        this.clerkImgUrl = "";
        this.more = true;
        this.isLoadMore = false;

    }

    componentDidMount() {
        this.listenerSearch = DeviceEventEmitter.addListener('search',this.refresh);
        this.load();
        console.warn("component")
    }
    componentWillUnmount(){
        this.listenerSearch.remove();
    }


    refresh=(e)=>{
        this.load();
    }

    load = () => {
        if (this.state.status == "loading" || this.state.isRefreshing){
            return;
        }
        // this.more = true;
        // this.state.isRefreshing = true;
        // this.setState({status:"loading"});
        // this.skip = 0;
        // api.clerk_mine_list(this.skip,this.limit,api.d.search,this.BrowsingListSuccess,this.BrowsingListError);
        api.clerk_clerksituation_getClerkSituationSearch(api.d.search,'clerk',this.BrowsingListSuccess,this.BrowsingListError);
    };


    loadMore = () => {
        if (this.isLoadMore || !this.more){
            return;
        }
        this.isLoadMore = true;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.skip = this.skip +1;
        api.clerk_mine_list(this.skip*this.limit,this.limit,api.d.search,this.BrowsingMoreListSuccess,this.BrowsingListError);

    };

    BrowsingListSuccess = (status, resultCode, message, data) => {
        var arr = [];
        if(data){
            arr = data;
            this.setState({list:arr,status:"content",isRefreshing:false});
        }else{
            this.setState({status:"content",list:[],isRefreshing:false});
        }
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(data.length != this.limit);
        }

        this.more = data.length == this.limit;
    };

    BrowsingMoreListSuccess = (status, resultCode, message, data) => {
        var arr = this.state.list;
        if(data){
            arr = arr.concat(data);
            this.setState({list:arr,status:"content",isRefreshing:false});
        }else{
            this.setState({status:"content",isRefreshing:false});
        }
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(data.length != this.limit);
        }
        this.isLoadMore = false;
        this.more = data.length == this.limit;
    };

    BrowsingListError = (status, resultCode, message, data) => {
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        this.isLoadMore = false;
        this.setState({status:"content"});
        Toast.show("获取不到数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    submit = () => {
        this.openView("MerchantClerkSearch",{go_back_key:this.props.navigation.state.key});
    };

    select = (data) =>{
        if (data) {
            //util.onPressMerchantCardDetails({ ...data, ...{ id: data.id} })
            util.touchRouterWechat(data.merchantCode,'clerk',{ ...data, ...{ id: data.id} });
        }
    }

    moreTouch =(data,imgUrl)=>{
        if(data){
            this.editData = data;
            if(imgUrl){
                this.clerkImgUrl = imgUrl;
            }else{
                this.clerkImgUrl = data.merchantBgUrls && data.merchantBgUrls[0] ? data.merchantBgUrls[0]:"";
            }
            this.setState({showEdit:true});
        }

    }

    showEidtOff = () =>{
        this.setState({showEdit:false});
    }

    showEditLineOff =(line)=>{

        if(line == 1){
            //分享
            this.setState({shareShow:true});
        }else if(line == 0){
            this.openView("MerchantClertEdit",{data:this.editData});
        }
        this.setState({showEdit:false});
    }

    shareClerk =()=>{
        this.setState({shareShow:false});
    }

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }
    _keyExtractor=(item, index)=>{
        return "mainMerchant"+item.merchantCode + "index"+index;
    }

    flatListItem=(data)=>{
        var item = data.item;
        if(item){
            return(
                <View>
                    <MerchantClerkBriefItem key={'a' + item.id} moreTouch={this.moreTouch} onPress={this.select} data={item} />
                </View>
            )
        }
    }

    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isRefreshing || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <View style={{marginTop:Display.w1(16)}}></View>
                {
                    this.state.list.length > 0 ?
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            ListFooterComponent ={this.footView}
                            ref={scrollView => this.scrollView = scrollView}
                            ListEmptyComponent={
                                <View style={[styles.middle,styles.center,{height:constant.WINDOW.width,width:constant.WINDOW.width}]}>
                                    <Image source={require("../img/empty/clerkEmpty.png")} style={{width:Display.w1(160),height:Display.w1(160)}}></Image>
                                    <View style={[{margin:Display.w1(16)}]}>
                                        <TextView style={[styles.fontNomal14]}>没有搜索到相关信息</TextView>
                                    </View>
                                </View>
                            }
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.state.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            onScroll={this._onScroll.bind(this)}
                            scrollEventThrottle={50}
                        >
                        </FlatList>:
                        <View>
                            <View style={[styles.middle,{marginTop:Display.w1(99),width:constant.WINDOW.width}]}>
                                <Image style={{width:Display.w1(160),height:Display.w1(160)}} source={require("../img/empty/clerkEmpty.png")}></Image>
                                <View style={{marginTop:Display.w1(30)}}>
                                    <TextView style={[styles.fontNomal16]}>没有搜索到相关信息</TextView>
                                </View>
                            </View>
                        </View>
                }


                {
                    this.state.showEdit ?
                        <PopupWindow visible={this.state.showEdit} onClose={this.showEidtOff} backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width, bottom:0}]}>
                                <DropDownMenu callback={this.showEditLineOff} mText = {this.state.editArr} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :
                        null
                }

                {
                    this.state.shareShow && this.editData?
                        <TouchableOpacity style = {[styles.absolute,{height:screenH, width:screenW,  backgroundColor:"#40404070"}]}  mOpacity={1} onPress={press.onPress(this.shareClerk)}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <ShareMerchantClerk titleString={this.editData.company+" "+this.editData.name} onPress={this.shareClerk} imgUrl={this.clerkImgUrl}  type="merchant_clerk" id={this.editData.id} userId={this.editData.userId}/>
                            </View>
                        </TouchableOpacity>: null
                }

            </View>
        );
    };

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    // render() {
    //     return (
    //         <UserView  view={this.renderView} />
    //     );
    // }

}


export default SearchBusinessCardPage;
