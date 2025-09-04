"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    DeviceEventEmitter,
    RefreshControl,
    FlatList,
    Platform,
    PanResponder,
    TouchableOpacity,
    UIManager,
    findNodeHandle,
    Image
} from 'react-native';

import Toast from "react-native-root-toast";

import NavView from '../core/NavView';

import api from "../core/api";
import styles from "../core/styles";
import Display from "../core/Display";

import ButtonText from "../component/ButtonText";
import MultiView from "../component/multiview/index";
import TextView from "../component/TextView";

import MerchantClerkBriefItem from "./MerchantClerkBriefItem";
import constant from "../core/constant";
import Pinyin from "../component/Pinyin";
import util from "../core/util";
import ScrollView from '../component/scrollview/index';

const SECTIONHEIGHT = Display.w1(30);
const ROWHEIGHT = Display.w1(120);
const WordHeight = 15;
var totalheight = [];//每个字母对应的总高度
var defaultLetter = ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"];

//我的收藏
class MerchantClerkFavoritePersonMine extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:'content',
            skip:0,
            limit:10,
            list:[],
            cunrrentIndex:-1,
            isRefreshing: false,
            isLoadMore:false,
            letters: [],    //字母列表
            loadIndex:26,
            lettersViewBottom:0,
            showIndex:false,
        };
        this.count = 0;
        this.currentIndex = -1;

        //this.initData();
    }

    componentWillMount(){
        this._panResponder = PanResponder.create({
            // 要求成为响应者,外部封装一层解决手势冲突
            onStartShouldSetPanResponder: this.onStartShouldSetPanResponder,
            onMoveShouldSetPanResponder: this.onMoveShouldSetPanResponder,
            onPanResponderMove: this.onLetterScroll,
            onPanResponderRelease: this.onLetterRelease,
        });
    }

    componentDidMount() {
        this.load();
        this.reloadEventl = DeviceEventEmitter.addListener('cardCollectionSuccess',this.reLoad);
        this.timer = setInterval(this.counter,1000);
    }

    initData = () => {
        //数据源按字母分类
        this.dataList = {"A":[],"B":[],"C":[],"D":[],"E":[],"F":[],"G":[],"H":[],"I":[],"J":[],"K":[],"L":[]
            ,"M":[],"N":[],"O":[],"P":[],"Q":[],"R":[],"S":[],"T":[],"U":[],"V":[],"W":[],"X":[],"Y":[],"Z":[]};

        //字母所在FlatList里的index
        this.dataListIndex = {"A":-1,"B":-1,"C":-1,"D":-1,"E":-1,"F":-1,"G":-1,"H":-1,"I":-1,"J":-1,"K":-1,"L":-1
            ,"M":-1,"N":-1,"O":-1,"P":-1,"Q":-1,"R":-1,"S":-1,"T":-1,"U":-1,"V":-1,"W":-1,"X":-1,"Y":-1,"Z":-1};
    }

    componentWillUnmount(){
        // 移除监听
        this.reloadEventl.remove();

        if(this.timer){
            clearInterval(this.timer);
        }
    }

    reLoad = () => {
        this.load();
    }

    onStartShouldSetPanResponder=(e)=>{
        this._movePosY(e.nativeEvent.pageY);
        return true;
    }
    onMoveShouldSetPanResponder = (evt, gestureState) =>{
        return true;
    }

    onLetterScroll = (e) =>{
        this._movePosY(e.nativeEvent.pageY);
    }

    onLetterRelease =(e)=> {
        this.currentIndex = -1;
        //this.setState({showLettersBg:false});
    }
    _movePosY = (pageY)=> {
        //Display.w1(48): 底部导航栏高度
        var screenH = constant.WINDOW.height;
        if(Platform.OS == 'android'){
            screenH = api.d.ScreenHeight ? api.d.ScreenHeight : constant.WINDOW.height;
        }
        if(screenH - pageY > this.state.lettersViewBottom + Display.w1(48)){
            var dh = Math.ceil((screenH - pageY - this.state.lettersViewBottom - Display.w1(48))/WordHeight);
            if(Platform.OS == 'android'){
                dh = Math.ceil((screenH - pageY - this.state.lettersViewBottom - Display.w1(48))/WordHeight);
            }

            if(dh <= this.state.letters.length){
                var index = this.state.letters.length - dh;
                if(this.currentIndex != index){
                    if(index>=0){
                        this.currentIndex = index;
                        // console.log("word = "+this.state.letters[index]);
                        this._scrollTo(index, this.state.letters[index]);
                        this.count = 0;
                    }
                }
            }
        }
    }

    _scrollTo =(index, letter)=> {
        if (this._flatListView) {
            if(Platform.OS === 'android'){
                this._flatListView.scrollTo({
                    animated:false,
                    x:0,
                    y:totalheight[letter] ? totalheight[letter]:0,
                });
            }else{
                this._flatListView.scrollToPosition(0,totalheight[letter]?totalheight[letter]:0);
            }

        }
        this.setState({showIndex:true, cunrrentIndex:index});
    }

    counter=()=>{
        if(this.count<0){
            if(this.state.showIndex){
                this.setState({showIndex:false});
            }
        }else{
            this.count = this.count -1;
        }
    }

    load = () => {
        if (!api.d.user){
            return;
        }
        if (this.state.isRefreshing){
            return;
        }
        this.setState({
            isRefreshing:true
        });
        var skip = 0;
        this.setState({status:'content', skip:skip});
        var params = {};
        params.userId = api.d.user.id;
        params.skip = skip;
        params.limit = this.state.limit;
        params.orderBy = 'name';
        api.getClerkFavoriteList(params, this.loadSuccess, this.loadError);
    };

    loadMore = () => {
        if (!api.d.user){
            return;
        }
        if (this.state.isLoadMore){
            return;
        }
        this.setState({
            isLoadMore:true
        });
        var skip = this.state.skip + this.state.limit;
        this.setState({status:'loading', skip:skip});
        var params = {};
        params.userId = api.d.user.id;
        params.skip = skip;
        params.limit = this.state.limit;
        params.orderBy = 'name';
        api.getClerkFavoriteList(params, this.loadSuccess, this.loadError);
    };

    loadSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
		if(!data){
			data = [];
		}
		if(this.state.skip == 0){
			list = data;
		} else {
			if(data.length){
                list = list.concat(data);
            }
        }

        this.initData();

        for(var i = 0;i < list.length;i++){
		    if(list[i].clerk){
                var name = list[i].clerk.name.split("");
                var key = Pinyin.getCamelChars(name[0]);
                if(this.dataList[key]){
                    this.dataList[key].push(list[i]);
                }else{
                    this.dataList[key] = [];
                    this.dataList[key].push(list[i]);
                }
            }
		}

        //删除无用的key
        for(var key in this.dataList){
            if(this.dataList[key] && this.dataList[key].length == 0){
                delete this.dataList[key];
            }
        }



        let sectionIDs = Object.keys(this.dataList);
        //console.warn(sectionIDs)
        var totolL = 0;
        let totolHeight = 0;
		let rowIDs = sectionIDs.map(sectionID => {
            let thisRow = [];
            let count = this.dataList[sectionID].length;
            for (let ii = 0; ii < count; ii++) {
                thisRow.push(ii);
            }
            //记录添加index
            if (count > 0) {
                totolL = totolL + count + 1;
                this.dataListIndex[sectionID] = totolL - count;
                var eachheight = SECTIONHEIGHT + ROWHEIGHT * thisRow.length;
                totalheight[sectionID] = totolHeight;
                totolHeight = totolHeight + eachheight;
            }
            return thisRow;
        });

        this.setState({
            letters: sectionIDs,
        });

        // this.setState({status:'content', skip:list.length, list : list, more:data.length == this.state.limit, isLoadMore:false, isRefreshing:false});
        this.setState({status:'content', skip:list.length, list : list, more:false, isLoadMore:false, isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content', isLoadMore:false, isRefreshing:false});
        Toast.show('获取关注列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    select = (data) =>{
        if(data){
            // this.openView("MerchantCardHolderDetails",{data:data});
            if(data.clerk && api.d.user && data.clerk.userId == api.d.user.id){
                var obj = data.clerk;
                if(data.merchant && data.merchant.bgUrls && data.merchant.bgUrls.length>0){
                    obj.merchantBgUrls = data.merchant.bgUrls;
                }
                //util.onPressMerchantCardDetails(obj);
                util.touchRouterWechat(obj.merchantCode,'clerk',obj);
            }else if (data.clerk) {
                var obj = data.clerk;
                //this.openView("WorkCard",{id:obj.id,merchantCode: obj.merchantCode,allowUnfollow:true,isMind:false});
                util.touchRouterWechat(obj.merchantCode,'clerk',{id:obj.id,merchantCode: obj.merchantCode,allowUnfollow:true,isMind:false});
            }
        }
    }

    onLayoutFlatlist = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        if (this.state.lettersViewBottom == 0){
            var lettersViewBottom = (height - 26 * WordHeight) / 2;
            this.setState({lettersViewBottom:lettersViewBottom});
        }
    }

    //上拉刷新
    _onRefresh = () => {
        if(this.state.isLoadMore || this.state.isRefreshing){
            return;
        }
        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isLoadMore || !this.state.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    flatListItem=(data)=>{
        var itemData = data;
        if (itemData.title) {
            return (
                <View style={{height:Display.w1(30)}}>
                    <TextView style={{marginLeft:Display.w1(15), marginBottom:Display.w1(10), fontSize:16, color:'#a0a0a0'}}>{itemData.title}</TextView>
                </View>
            );
        }else if (itemData.item) {
            return (
                <View style={{height:Display.w1(120)}}>
                    <MerchantClerkBriefItem data={itemData.item} width={Display.w1(326)} moreTouch={this.moreTouch} onPress={this.select}/>
                </View>
            );
        }else {
            return null;
        }
    }

    _renderRightLetters=(letter, index)=> {
        return (
            <View key={'letter_idx_' + index}>
                <View style={{ height: WordHeight,
                    width: WordHeight,
                    justifyContent: 'center',
                    alignItems: 'center'}}>
                    <TextView style={{ textAlign: 'center', fontSize: 12, color: global_mainColor.mainColor}}>{letter}</TextView>
                </View>
            </View>
        );
    }

    renderContentView = () => {
        var str = this.state.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.state.more ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;

        let sectionsList =[];
        let viewArr = [];
        let sectionIDs = this.dataList ?  Object.keys(this.dataList):[];
        for(let i = 0; i < sectionIDs.length; i++){
            //单次加载限制
            let itemList = this.dataList[sectionIDs[i]];
            if (itemList.length > 0) {
                viewArr.push(
                    <View key={'title'+i}>
                       { this.flatListItem({title:sectionIDs[i]})}
                    </View>

                );
                sectionsList.push({title:sectionIDs[i]});
            }
            for(let j = 0; j < itemList.length; j++){
                let itemId = itemList[j] && itemList[j].id ? itemList[j].id : j;
                viewArr.push(
                    <View key={'item'+itemId}>
                        { this.flatListItem({item:itemList[j]})}
                    </View>

                );
                sectionsList.push({item:itemList[j]});
            }
        }
        this.sectionsList = sectionsList;

        return (
            <View style={styles.container} onLayout={this.onLayoutFlatlist}>
                <ScrollView
                    ref={listView => this._flatListView = listView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    removeClippedSubviews={Platform.OS === 'android'}
                    showsVerticalScrollIndicator ={false}
                    ListHeaderComponent={<View style={{height:Display.w1(15)}}/>}
                    ListFooterComponent ={more}
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                >
                    {viewArr}
                    {
                        viewArr && viewArr.length == 0?
                            <View style={[styles.middle,styles.center,{height:constant.WINDOW.width,width:constant.WINDOW.width}]}>
                                <Image source={require("../img/empty/clerkEmpty.png")} style={{width:Display.w1(110),height:Display.w1(110)}}></Image>
                                <View style={[{margin:Display.w1(16)}]}>
                                    <TextView style={[styles.fontNomal14]}>您的名片收藏空空如也</TextView>
                                </View>
                            </View>:null
                    }
                </ScrollView>
                <View {...this._panResponder.panHandlers} style={{position: 'absolute',
                    bottom: this.state.lettersViewBottom,
                    right:Display.w1(8),
                    backgroundColor:'transparent',
                    justifyContent: 'flex-start',
                    alignItems: 'flex-start'}}>
                    {this.state.letters && this.state.letters.length > 0 ? this.state.letters.map((letter, index) => this._renderRightLetters(letter, index)):null}
                </View>
                <View style={[styles.absolute,{top:'50%'}]}>
                    {
                        this.state.showIndex ?
                            <View style={[styles.line,styles.middle,styles.center,{width:constant.WINDOW.width}]}>
                                <TextView style={[styles.padding12,{backgroundColor:"#A0A0A0",fontSize:26,color:"#ffffff"}]}>{this.state.cunrrentIndex == -1? "定位":this.state.letters[this.state.cunrrentIndex]}</TextView>
                            </View>:null
                    }
                </View>
            </View>
        );
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }
}

export default MerchantClerkFavoritePersonMine;
