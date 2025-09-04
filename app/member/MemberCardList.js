import React from 'react'
import {
    View,
    Dimensions,
    Image,
    TouchableOpacity,
    FlatList,
    Platform,
    RefreshControl,
} from "react-native"

import NavView from "../core/NavView"
import styles from "../core/styles"
import Display from "../core/Display"
import api from "../core/api"

import StatusBarAndroid from "../component/StatusBarAndroid";
import StatusBar from "../component/StatusBar";
import FooterView from "../component/FooterView";
import ArrowLeft from "../component/ArrowLeft";
import TextInput from "../component/textinput";
import TextView from "../component/TextView";

import MemberCardListItem from "./MemberCardListItem";
import memberApi from "./services/memberApi";
import storage from "../core/storage";

const screenW = Dimensions.get('window').width

class MemberCardList extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            list: [],
            search: '',
            isRefreshing: false,
            flatListHeight:Display.w1(200),
        };

        this.pageIndex = 1;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
    }

    componentDidMount() {
        this.load();
    }

    load = () => {
        if (this.state.isRefreshing){
            return;
        }
        this.pageIndex = 1;
        this.setState({isRefreshing:true}, this.loadApi);
    };

    loadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }

        this.loadApi();
    };

    loadApi = () => {
        if (api.d.user) {
            var params = {};
            params.index = this.pageIndex;
            params.limit = this.pageLimit;
            if (this.state.search) {
                params.filter = this.state.search;
            }
            params.userCode = api.d.user.code;
            memberApi.vip_store_card_user_list(params, this.loadSuccess, this.loadError);
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data && data.list) {
            var list = this.state.list;
            if (data.index <= 1) {
                list = data.list;
            } else if (data.list.length) {
                list = list.concat(data.list);
            }
            this.more = data.index < data.page;
            if (this.FooterView) {
                this.FooterView.setEnd(!this.more);
            }
            this.isLoadMore = false;
            this.setState({list: list});
        }else {
            this.more = false;
            this.isLoadMore = false;
            if(this.FooterView){
                this.FooterView.setLoadding(false);
            }
        }
        this.setState({status:'content', isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.more = false;
        this.isLoadMore = false;
        this.setState({status:'content', isRefreshing:false});
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
    };

    //上拉刷新
    _onRefresh(){
        if(this.isLoadMore || this.state.isRefreshing){
            return;
        }
        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isRefreshing || this.isLoadMore){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    search = (value) => {
        if(value == null)return;
        let tempStr = value.trim();
        if (value !== tempStr)
        {
            return;
        }
        this.load();
    }

    onLayoutFlatList = (e) => {
        let height = e.nativeEvent.layout.height;
        if (this.state.flatListHeight < height && height !== this.state.flatListHeight) {
            this.setState({flatListHeight: height})
        }
    }

    flatListItem=(data)=>{
        if (data) {
            var itemData = data.item;

            return (
                <MemberCardListItem data={itemData}/>
            );
        }
        return null;
    }

    _keyExtractor = (item, index) => {
        return "member" + item.id + index;
    }

    footView = () => {
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }

        return (
            <FooterView ref={(ref) => {
                this.FooterView = ref;
            }} callback={this.loadMore}></FooterView>
        )
    }

    headView = () => {
        return (
            <View style={{width:screenW, backgroundColor:'#fff'}}>
                <StatusBar/>
                <StatusBarAndroid/>
                <View style={[styles.editLine, {height:Display.w1(44)}]}>
                    <TouchableOpacity style={[styles.centerView, {height:'100%', paddingHorizontal:Display.w1(16)}]} onPress={this.exitView}>
                        <ArrowLeft stroke={'#37424D'}/>
                    </TouchableOpacity>
                    <TextView style={{fontSize:16, color:'#37424D', marginLeft:Display.w1(9), fontWeight:'500'}}>会员卡</TextView>
                    <View style={styles.flex}/>
                    <View style={[styles.editLine, {height:Display.w1(32), width:Display.w1(243), borderRadius:16, marginRight:Display.w1(16), backgroundColor:'#F6F6F6', paddingHorizontal:Display.w1(8)}]}>
                        <Image style={{width:Display.w1(14), height:Display.w1(14), tintColor:'#808080'}} source={require('../img/icon/search.png')}/>
                        <TextInput
                            onChangeText={(content) => {
                                this.setState({search:content},()=>{
                                    if (content == ''){
                                        this.search(content);
                                    }
                                });
                            }}
                            placeholder={'搜索公司名寻找会员卡'}
                            underlineColor="transparent"
                            value={this.state.search}
                            returnKeyType='search'
                            onSubmitEditing={(event)=>this.search(event.nativeEvent.text)}
                            style={[{fontSize:12, flex:1, color:'#a0a0a0', paddingLeft:Display.w1(4), height:Display.w1(40), paddingRight:Display.w1(4)}]}/>
                    </View>
                </View>
            </View>
        );
    }

    render() {
        return (
            <View style={{flex:1, backgroundColor:'#f6f6f6'}}>
                {this.headView()}
                <FlatList
                    onLayout={this.onLayoutFlatList}
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent={this.footView}
                    ListEmptyComponent ={
                        !this.state.isRefreshing ?
                            <View style={[styles.centerView, {height:this.state.flatListHeight}]}>
                                <Image source={require("../img/empty/merchantNomalEmpty.png")} style={{width:Display.w1(200), resizeMode:'contain'}}></Image>
                                <TextView style={{fontSize:14,color:global_mainColor.mainColor, marginTop:Display.w1(12)}}>{this.state.search ? '未查找到相关会员卡' : '你还没有获得任何会员卡'}</TextView>
                                {
                                    !this.state.search ?
                                        <TextView style={{fontSize:12,color:global_mainColor.mainColor, marginTop:Display.w1(8)}}>{'购买拥有会员系统的商品或成为该企业的合伙人'}</TextView>
                                        :null
                                }
                            </View>
                            :null
                    }
                    removeClippedSubviews={Platform.OS === 'android'}
                    scrollIndicatorInsets={{ right: 1 }}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                />
            </View>
        )
    }
}

export default MemberCardList;
