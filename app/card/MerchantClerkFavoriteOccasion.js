"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, DeviceEventEmitter, RefreshControl, FlatList, TouchableOpacity, Image} from 'react-native';
import Toast from "react-native-root-toast";

import NavView from '../core/NavView';

import api from "../core/api";
import styles from "../core/styles";
import Display from "../core/Display";
import UserView from "../core/UserView";
import util from "../core/util";

import ImageCache from "../component/ImageCache";
import ButtonText from "../component/ButtonText";
import MultiView from "../component/multiview/index";
import TextView from "../component/TextView";
import MerchantClerkOccasionDetail from "./MerchantClerkOccasionDetail";
import constant from "../core/constant";

class MerchantClerkFavoriteOccasion extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:'content',
            list:[],
            refresh:true,
        };

        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
        this.load();
        this.listener = DeviceEventEmitter.addListener('MerchantOccasionDel', this.load);
        this.listenerOccasionNew = DeviceEventEmitter.addListener('MerchantOccasionNew', this.load);
        this.listenerOccasionReLoad = DeviceEventEmitter.addListener('MerchantOccasionReLoad', this.load);
        this.listenerOccasionListHead = DeviceEventEmitter.addListener('OccasionListHeadReLoad', () => {this.setState({refresh:true});});
    }

    componentWillUnmount(){
        this.listener.remove();
        this.listenerOccasionNew.remove();
        this.listenerOccasionReLoad.remove();
        this.listenerOccasionListHead.remove();
    }

    load = () => {
        if (this.isRefreshing || this.state.status == "loading"){
            return;
        }
        if(api.d.user && api.d.user.id){
            this.isRefreshing = true;
            this.setState({status:'loading'});
            api.getJoinOccasionList(api.d.user.id, this.loadSuccess, this.loadError);
        }
    };

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.more = data.length == this.pageLimit;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({list:data,status:'content'});
        }else{
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    };


    loadError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
        Toast.show('获取场合列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    //上拉刷新
    _onRefresh(){
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.isLoadMore || !this.more || this.isRefreshing || this.state.status == "loading"){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            ///this.loadMore();
        }
    }

    getImageView (fileUrls) {
        if (!fileUrls) {
            return null;
        }
        var imageView = null;

        if (fileUrls.length == 1) {
            imageView = <ImageCache width={Display.w1(80)} height={Display.w1(80)} source={api.toSource(fileUrls[0])} resizeMode ={'cover'}/>
        }else if (fileUrls.length == 2){
            imageView = <View style={[styles.line]}>
                <ImageCache resizeMode ={'cover'} width={Display.w1(40)} height={Display.w1(80)} source={api.toSource(fileUrls[0])}/>
                <View style={{width:1}}/>
                <ImageCache resizeMode ={'cover'} width={Display.w1(40)} height={Display.w1(80)} source={api.toSource(fileUrls[1])}/>
            </View>
        }else if (fileUrls.length == 3){
            imageView = <View style={[styles.line]}>
                <ImageCache resizeMode ={'cover'} width={Display.w1(40)} height={Display.w1(80)} source={api.toSource(fileUrls[0])}/>
                <View style={{width:1}}/>
                <View>
                    <ImageCache  resizeMode ={'cover'} width={Display.w1(40)} height={Display.w1(40)} source={api.toSource(fileUrls[1])}/>
                    <View style={{height:1}}/>
                    <ImageCache  resizeMode ={'cover'} width={Display.w1(40)} height={Display.w1(40)} source={api.toSource(fileUrls[2])}/>
                </View>
            </View>
        }else if (fileUrls.length == 4){
            imageView = <View style={[styles.line]}>
                <View>
                    <ImageCache  resizeMode ={'cover'} width={Display.w1(40)} height={Display.w1(40)} source={api.toSource(fileUrls[0])}/>
                    <View style={{height:1}}/>
                    <ImageCache  resizeMode ={'cover'} width={Display.w1(40)} height={Display.w1(40)} source={api.toSource(fileUrls[1])}/>
                </View>
                <View style={{width:1}}/>
                <View>
                    <ImageCache  resizeMode ={'cover'} width={Display.w1(40)} height={Display.w1(40)} source={api.toSource(fileUrls[2])}/>
                    <View style={{height:1}}/>
                    <ImageCache  resizeMode ={'cover'} width={Display.w1(40)} height={Display.w1(40)} source={api.toSource(fileUrls[3])}/>
                </View>
            </View>
        }else if (fileUrls.length >= 5) {
            var ViewObj = [];
            for (var i = 0; i < Math.min(9, fileUrls.length);) {
                var imageViewArr = [];
                var lineLength = 3;
                for (var j = 0; j < lineLength; j++) {
                    if (!fileUrls[i]) {
                        i++;
                        break;
                    }
                    imageViewArr.push(
                        <ImageCache key={j} width={(Display.w1(80) - 4) / 3} height={(Display.w1(80) - 4) / 3} source={api.toSource(fileUrls[i])}/>
                    );
                    if (j < lineLength - 1) {
                        imageViewArr.push(
                            <View key={'a'+j} style={{width:1, backgroundColor: "#eeeeee"}}/>
                        );
                    }
                    i++;
                }
                var lineView = <View key={i} style={[styles.line]}>
                    {
                        imageViewArr
                    }
                </View>
                ViewObj.push(lineView);
                ViewObj.push(<View key={'b'+i} style={{height:1, backgroundColor: "#eeeeee"}}/>);
            }

            imageView = <View>
                    <View style={{height:1, backgroundColor: "#eeeeee"}}/>
                    {
                        ViewObj
                    }
                </View>
        }

        return (
            <View style={[styles.centerView, {width:Display.w1(80)+1, height:Display.w1(80)+1, backgroundColor: "#eeeeee", borderRadius:4}]}>
                {
                    imageView
                }
            </View>
        );
    }

    getHeadImagView = (groupId, headimg) => {
        if (!(api.d.OccasionListUserDataMap && api.d.OccasionListUserDataMap[groupId] && api.d.OccasionListUserDataMap[groupId].length > 0)) {
            return (
                <View>
                    {
                        headimg ?
                            <Image style={{width:Display.w1(80) + 1, height:Display.w1(80) + 1, borderRadius:4}} source={api.toSource(headimg)}/>
                            :
                            <View style={{width:Display.w1(80) + 1, height:Display.w1(80) + 1, borderRadius:4, backgroundColor: "#eeeeee"}}/>
                    }
                </View>
            );
        }

        var imageArr = api.d.OccasionListUserDataMap[groupId];
        var ViewObj = this.getImageView(imageArr);

        return (
            ViewObj
        );
    }

    _keyExtractor=(item, index)=>{
        if (item && item.situation) {
            return "id"+item.id+"time"+item.situation.modifiedTime;
        }
        return "index"+index;
    }

    flatListItem=(itemData)=>{
        var data = itemData.item;
        var situation = data.situation;
        if (!situation) {
            return null;
        }

        var isMineOccasion = false;
        if (situation.userId == api.d.user.id) {
            isMineOccasion = true;
        }

        var creatTimeStr = util.format(new Date(situation.createdTime), "YYYY年MM月DD日 HH:mm:ss");

        var headImagView = this.getHeadImagView(situation.id, situation.headimg);

        return (
            <TouchableOpacity onPress={()=>{this.openView("MerchantClerkOccasionDetail",{data:data})}} style={[styles.line, styles.middle, {marginTop:Display.w1(15), marginLeft:Display.w1(15), marginRight:Display.w1(15)}]} activeOpacity={1}>
                {
                    headImagView
                }
                <View style={{marginLeft:Display.w1(20), height:Display.w1(80)}}>
                    <TextView style={{width:Display.w1(245), fontSize:16, color:'#323232'}} ellipsizeMode={"tail"} numberOfLines={2}>{situation.groupName}</TextView>
                    <View style={styles.flex}/>
                    <View style={[styles.line, styles.bottom]}>
                        <View style={[styles.centerView, {paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderWidth:1, borderRadius:2, borderColor:"#a0a0a0"}]}>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{isMineOccasion ? '我创建的' : '我加入的'}</TextView>
                        </View>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:10, color:'#a0a0a0'}}>{creatTimeStr}</TextView>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

    renderContentView = () => {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;

        return (
            <FlatList style={[styles.container,{marginBottom:Display.w1(15)}]}
                renderItem={this.flatListItem}
                data={this.state.list}
                keyExtractor={this._keyExtractor}
                removeClippedSubviews={true}
                showsVerticalScrollIndicator ={false}
                // ListHeaderComponent ={this.topView}
               // ListFooterComponent ={more}
                ListEmptyComponent={
                  <View style={[styles.middle,styles.center,{height:constant.WINDOW.width,width:constant.WINDOW.width}]}>
                      <Image source={require("../img/empty/clerkEmpty.png")} style={{width:Display.w1(110),height:Display.w1(110)}}></Image>
                      <View style={[{margin:Display.w1(16)}]}>
                          <TextView style={[styles.fontNomal14]}>您的场合收藏空空如也</TextView>
                      </View>
                  </View>
                }
                refreshControl={
                    <RefreshControl
                        refreshing={this.isRefreshing}
                        onRefresh={this._onRefresh.bind(this)}
                    />
                }
                //onScroll={this._onScroll.bind(this)}
                scrollEventThrottle={50}
            />
        );
    };

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render = () => {
        return (
            <UserView view={this.renderView} />
        );
    };
}

export default MerchantClerkFavoriteOccasion;