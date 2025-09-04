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

import Toast from "react-native-root-toast";

import NavView from "../core/NavView"
import styles from "../core/styles"
import Display from "../core/Display"
import api from "../core/api"
import press from "../core/press"
import util from "../core/util"

import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import FooterView from "../component/FooterView";
import ModelAlert from "../component/ModelAlert";

import NomalEmpty from "../empty/NomalEmpty";

import memberApi from "./services/memberApi";
import CouponListItem from "./CouponListItem";

const screenW = Dimensions.get('window').width

class MineCouponManager extends NavView {

    constructor(props) {
        super(props);

        this.storeCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.storeCode) {
            this.storeCode = this.props.navigation.state.params.storeCode;
        }

        this.state = {
            list:[],
            curTabName:'valid',     //valid, invalid, used
            isRefreshing: false,
            status: 'content',
        }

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
            if (this.storeCode) {
                params.storeCode = this.storeCode;
            }
            if (this.state.curTabName == 'valid') {
                params.status = util.jsonStringify(['1']);
            }else if (this.state.curTabName == 'used') {
                params.status = util.jsonStringify(['2']);
            }else if (this.state.curTabName == 'invalid') {
                params.status = util.jsonStringify(['3', '4']);
            }
            params.userCode = api.d.user.code;
            memberApi.vip_coupon_couponPageList(params, this.loadSuccess, this.loadError);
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

    flatListItem=(data)=>{
        if (data) {
            var itemData = data.item;

            return (
                <CouponListItem data={itemData}/>
            );
        }
        return null;
    }
    _keyExtractor = (item, index) => {
        return "member" + item.id;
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

    changeTab = (tabName) => {
        if (this.state.curTabName !== tabName) {
            this.setState({curTabName:tabName}, this.load);
        }
    }

    btnDelete = () => {
        if (this.state.list.length == 0) {
            Toast.show('没有可删除的优惠券', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.alertRef) {
            this.alertRef.show({
                description: '是否将已失效的券全部删除？',
                sureText: '确认删除',
                sureTextColor: '#FF3B30',
                onPressSure: this.deleteCouponList,
            });
        }
    }

    deleteCouponList = () => {
        if (api.d.user && this.storeCode) {
            let type = '';
            if (this.state.curTabName == 'used') {
                type = "used";
            }else if (this.state.curTabName == 'invalid') {
                type = "invalid";
            }
            let params = {};
            params.userCode = api.d.user.code;
            params.storeCode = this.storeCode;
            params.type = type;
            this.setState({status:'loading'});
            memberApi.vip_coupon_deleteInvalidCoupon(params, this.deleteInvalidCouponSuccess, this.deleteInvalidCouponError);
        }
    }

    deleteInvalidCouponSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content', list:[]});
    };

    deleteInvalidCouponError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    };

    renderContentView = () => {
        let rightView = null;
        if (this.state.curTabName == 'invalid' || this.state.curTabName == 'used') {
            rightView = <TouchableOpacity style={{paddingHorizontal:Display.w1(16)}} onPress={press.onPress(this.btnDelete)}>
                <Image style={{width:Display.w1(20), height:Display.w1(20)}} source={require('./img/icon_delete.png')}/>
            </TouchableOpacity>
        }

        let emptyListStr = '';
        if (this.state.curTabName == 'valid') {
            emptyListStr = "你还没有获得任何券";
        }else if (this.state.curTabName == 'used') {
            emptyListStr = "没有已使用的券";
        }else if (this.state.curTabName == 'invalid') {
            emptyListStr = "没有失效的券";
        }

        return (
            <View style={{flex:1, backgroundColor:'#f6f6f6'}}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={"我的券"} rightView={rightView}/>
                <View style={[styles.editLine, {height:Display.w1(36), backgroundColor:'#fff'}]}>
                    <TouchableOpacity style={[styles.centerView, styles.flex, {height:'100%'}]} onPress={press.onPress(this.changeTab, 'valid')}>
                        {
                            this.state.curTabName == 'valid' ?
                                <TextView style={{fontSize:14, color:global_mainColor.mainColor, fontWeight:'500'}}>{'可用券'}</TextView>
                                :<TextView style={{fontSize:14, color:'#37424D'}}>{'可用券'}</TextView>
                        }
                        <View style={[styles.centerView, {position: 'absolute', bottom:0, width:'100%'}]}>
                            <View style={{
                                width: Display.w1(16),
                                height: Display.w1(4),
                                borderRadius: 2,
                                backgroundColor: this.state.curTabName == 'valid' ? global_mainColor.mainColor : 'transparent',
                            }}/>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, styles.flex, {height:'100%'}]} onPress={press.onPress(this.changeTab, 'used')}>
                        {
                            this.state.curTabName == 'used' ?
                                <TextView style={{fontSize:14, color:global_mainColor.mainColor, fontWeight:'500'}}>{'已使用'}</TextView>
                                :<TextView style={{fontSize:14, color:'#37424D'}}>{'已使用'}</TextView>
                        }
                        <View style={[styles.centerView, {position: 'absolute', bottom:0, width:'100%'}]}>
                            <View style={{
                                width: Display.w1(16),
                                height: Display.w1(4),
                                borderRadius: 2,
                                backgroundColor: this.state.curTabName == 'used' ? global_mainColor.mainColor : 'transparent',
                            }}/>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.centerView, styles.flex, {height:'100%'}]} onPress={press.onPress(this.changeTab, 'invalid')}>
                        {
                            this.state.curTabName == 'invalid' ?
                                <TextView style={{fontSize:14, color:global_mainColor.mainColor, fontWeight:'500'}}>{'失效券'}</TextView>
                                :<TextView style={{fontSize:14, color:'#37424D'}}>{'失效券'}</TextView>
                        }
                        <View style={[styles.centerView, {position: 'absolute', bottom:0, width:'100%'}]}>
                            <View style={{
                                width: Display.w1(16),
                                height: Display.w1(4),
                                borderRadius: 2,
                                backgroundColor: this.state.curTabName == 'invalid' ? global_mainColor.mainColor : 'transparent',
                            }}/>
                        </View>
                    </TouchableOpacity>
                </View>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent={this.footView}
                    ListEmptyComponent ={
                        !this.state.isRefreshing ?
                            <NomalEmpty noticeString={emptyListStr}/>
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
                <ModelAlert ref={(ref) => {
                    this.alertRef = ref;
                }} title={'全部删除'}/>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }
}

export default MineCouponManager;
