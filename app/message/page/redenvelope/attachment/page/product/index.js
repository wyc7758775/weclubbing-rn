import NavView
    from "../../../../../../core/NavView";
import {
    FlatList,
    Image,
    Platform,
    RefreshControl,
    TouchableOpacity,
    View
} from "react-native";
import api from "../../../../../../core/api";
import Display from "../../../../../../core/Display";
import LiveGoodsItem from "../../../../../../liveplay/LiveGoodsItem";
import styles from "../../../../../../core/styles";
import ButtonText from "../../../../../../component/ButtonText";
import NomalEmpty from "../../../../../../empty/NomalEmpty";
import React from "react";
import AttachmentProductItem from "./view/AttachmentProductItem";
import press from "../../../../../../core/press";
import TextView from "../../../../../../component/TextView";
import Toast from "react-native-root-toast";
import TextInput from "../../../../../../component/textinput";

export default class AttachmentProductManager extends NavView {

    constructor(props) {
        super(props);

        this.merchantsCode = null;
        if (props.merchantsCode) {
            this.merchantsCode =  props.merchantsCode;
        }

        this.callbackData = null;
        if (props.callbackData) {
            this.callbackData =  props.callbackData;
        }

        this.goodsIndex = -1;
        this.goodsIndex = props.goodsIndex;

        this.state = {
            categoryCode:null,
            status: 'content',
            goodsList: [],
            selectedIndex:this.goodsIndex,
            selectedData:null,
            searchkey:'',
        }

        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.goodsMore = false;

        this.pageIndex = 0;
        this.pageLimit = 10;

    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){

    }

    load = () => {
        if (this.isRefreshing && this.merchantsCode == null){
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;
        let eventParams = {};
        //分类
        if (this.state.categoryCode !== null) {
            eventParams.categoryCode = this.state.categoryCode;
        }
        eventParams.storeCode = this.merchantsCode;
        eventParams.pageIndex = this.pageIndex;
        eventParams.pageLimit = this.pageLimit;
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            eventParams.excludedProductTypeCodes = JSON.stringify(['virtual']);
            eventParams.hidden = 0;
        }
        if (this.state.searchkey != '') {
            eventParams.keyword = this.state.searchkey;
        }
        api.internalRewardEventPage(eventParams, this.eventPageSuccess, this.eventPageError);
        this.setState({status:'loading'});
    };

    loadMore = () => {
        if(!this.goodsMore && this.merchantsCode == null){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        let eventParams = {};
        //分类
        if (this.state.categoryCode !== null) {
            eventParams.categoryCode = this.state.categoryCode;
        }
        eventParams.storeCode = this.merchantsCode;
        eventParams.pageIndex = this.pageIndex;
        eventParams.pageLimit = this.pageLimit;
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            eventParams.excludedProductTypeCodes = JSON.stringify(['virtual']);
            eventParams.hidden = 0;
        }
        api.internalRewardEventPage(eventParams, this.eventPageSuccess, this.eventPageError);
        this.setState({status:'loading'});
    };

    eventPageSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.goodsList;
            if (data && data.list) {
                if(this.pageIndex <= 1){
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }
            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.goodsMore = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;

            for(var i = 0;i<list.length;i++){
                list[i]['index'] = i;
            }

            // if (list.length > 0 && list.length >= this.goodsIndex){
            //     this.state.selectedData = list[this.goodsIndex];
            // }

            if(list.length == 0){
                this.setState({goodsList:list, status:'nothing'});
            }else{
                this.setState({goodsList:list, status:'content'});
            }

        }else{
            this.goodsMore = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    };

    eventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    selectedCallback =(data)=>{
        this.setState({selectedIndex:data.index,selectedData:data.itemData})
    }

    flatListItem=(data)=>{
        if (data) {
            let item = data.item;
            let itemIndex = data.index;
            return (
                <View key={data.index} style={{
                    marginTop:itemIndex == 0 ? Display.w1(8) : 0,
                    marginLeft:Display.w1(12),
                    marginRight:Display.w1(12),
                }}>
                    <AttachmentProductItem
                        data={item}
                        itemIndex={itemIndex}
                        selectedIndex={this.state.selectedIndex}
                        sendOnPress={this.sendOnPress}
                        shoppingCartOnPress={this.shoppingCartOnPress}
                        pushMerchandise={this.onSsendFolder}
                        index={data.index}
                        typeView={'push'}
                        selectedCallback={this.selectedCallback}
                    />
                </View>
            );
        }
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    //上拉刷新
    _onRefresh(){
        if(this.isRefreshing){
            return;
        }
        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.isRefreshing || this.isLoadMore){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    confirmAdd =()=>{
        if (this.state.selectedIndex != -1) {
            if (this.callbackData) {
                this.callbackData({item:this.state.selectedData,selectedIndex:this.state.selectedIndex});
            }
        } else {
            Toast.show('请选择一个商品', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
    }

    search = (value) => {
        if(value == null)return;
        let tempStr = value.trim();
        if (value !== tempStr)
        {
            return;
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.load();
    }

    render() {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多";
        let more = this.goodsMore ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : null;
        return (
            <View style={[styles.container,{backgroundColor:'#F8F8F8'}]}>
                <View style={[styles.centerView,{width:'100%',height:Display.w1(58),backgroundColor:'#fff',paddingLeft: Display.w1(24), paddingRight: Display.w1(24)}]}>
                    <View style={[styles.editLine, {height:Display.w1(32),borderRadius:16, backgroundColor:'#F8F8F8', paddingHorizontal:Display.w1(12)}]}>
                        <Image style={{width:Display.w1(16), height:Display.w1(16), tintColor:'#858C96'}} source={require('../../../../../../img/icon/search.png')}/>
                        {/*<TextView style={{fontSize:11, color:'#fff', marginLeft:Display.w1(5)}}>搜索企业</TextView>*/}
                        <TextInput
                            onChangeText={(content) => {
                                if (content != '') {
                                    this.setState({searchkey:content});
                                } else {
                                    this.setState({searchkey:''},()=>{
                                        this.pageIndex = 0;
                                        this.pageLimit = 10;
                                        this.load();
                                    });
                                }
                            }}
                            placeholder={'搜索商品'}
                            placeholderTextColor={'#bfc0c0'}
                            underlineColor="transparent"
                            value={this.state.searchkey}
                            returnKeyType='search'
                            onSubmitEditing={(event)=>this.search(event.nativeEvent.text)}
                            style={[{fontSize:12, color:'#27292B', width:"100%", marginLeft:Display.w1(5), height:Display.w1(40), }]}/>
                    </View>
                </View>
                {
                    this.state.status == "nothing" && this.state.goodsList.length == 0?
                        <NomalEmpty noticeString={'努力搜索完成，但列表空空如也'}/>
                        :
                        <FlatList
                            removeClippedSubviews={true}
                            renderItem={this.flatListItem}
                            data={this.state.goodsList}
                            keyExtractor={this._keyExtractor}
                            ListFooterComponent ={more}
                            scrollEventThrottle={50}
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            onScroll={this._onScroll.bind(this)}
                        />
                }
                {
                    this.state.goodsList.length > 0 ?
                        <View style={[styles.centerView,{width:'100%',height:Display.w1(68)}]}>
                            <TouchableOpacity style={[styles.centerView, {width:Display.w1(168), height:Display.w1(44),backgroundColor:global_mainColor.mainColor, borderRadius:22}]}
                                              onPress={press.onPress(this.confirmAdd)}
                            >
                                <TextView style={{fontSize:14,color:'#FFFFFF'}}>{'确认添加'}</TextView>
                            </TouchableOpacity>
                        </View> : null
                }
            </View>
        );
    }
}
