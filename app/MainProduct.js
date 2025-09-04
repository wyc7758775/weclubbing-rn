/**
 @activeName: 修改
 @description: shareModule替换旧版分享
 @author: 吴雨村
 @time: 2020-08-31 10:17:27
 * */
import React from 'react';

import NavView from "./core/NavView";
import styles from "./core/styles";
import {
    View,
    RefreshControl,
    DeviceEventEmitter,
    FlatList,
    TouchableOpacity,
    Image, Platform, StatusBar
} from 'react-native';

import Display from "./core/Display";
import api from "./core/api";
import FooterView from "./component/FooterView";
import TextView from "./component/TextView";
import press from "./core/press";
import MerChantFilter from "./MerChantFilter";
import MultiView from "./component/multiview";
import constant from "./core/constant";
import StatusBarIOS from "./component/StatusBar";
import StatusBarAndroid from "./component/StatusBarAndroid";
import MainProductHomeAds from "./MainProductHomeAds";
import MainProductHomeRecommend from "./MainProductHomeRecommend";
import MerchantDragonListItem from "./MerchantDragonListItem";
import ButtonText from "./component/ButtonText";
import TextInput from "./component/textinput";
import ShareMerchantProduct from "./ShareMerchantProduct";
import ShoppingCartEnter from "./shoppingcart/ShoppingCartEnter";
import SourcePLazaHomeAds from "./group/SourcePLazaHomeAds";
//import AnalyticsUtil from "./AnalyticsUtil";
import IndustryConstant from "./industry/IndustryConstant";
import storage from "./core/storage";
import util from "./core/util";
import NomalEmpty from "./empty/NomalEmpty";
import ShareModule from "./component/shareModule";
import MerchantTypeConstant from "./core/util/MerchantTypeConstant";

class MainProduct extends NavView {
    constructor(props) {
        super(props);
        this.state = {
            list: [],
            isRefreshing: false,
            listRefreshing: false,
            pingbiRefresh: false,
            filterBarVisible: false,
            orderBy: "distance",
            type: 'local',
            productTypeCode: null,
            search: '',
            shareShow: false,
            bgColor: "#3e7dd6",
        };

        if (api.d.biddingChannelEnable) {
            this.bidLoadFinish = true;
        }
        /////
        this.filter = null;
        this.tag = null;
        this.tagIds = [];

        this.pageLimit = 14;
        this.pageIndex = 1;
        this.more = false;
        this.isLoadMore = false;

        this.distance = null;
        this.score = null;
        this.sex = null;

        this.sortField = null;
        this.sortOrder = null;
        this.listIdMap = {};
        this.type = "local";
        this.tagCode = IndustryConstant.ROOT_TAG;
        this.pageIndex = 0;
        this.pageLimit = 20;
        this.merchantCityId = api.d.city ? api.d.city.id : 1;
        //orderBy:distance,hot,time 排序方式
        this.orderBy = "distance";
        this.productData = null;
        this.screenH = constant.WINDOW.width;

        this.refProductItemMap = {};
        //加载缓存
        storage.getItem(
            "productHomeList",
            (error, str) => {
                let data = null;
                try {
                    if (str) {
                        data = JSON.parse(str);
                        this.setState({list: data});
                    }
                } catch (e) {
                }
            }
        );

    }

    componentDidMount() {
        ///加载结束事件监听
        this.listenerCity = DeviceEventEmitter.addListener('citySelected', this.cityEvent);
        this.productListToTopListener = DeviceEventEmitter.addListener('MainHomeProductListToTop', this.toTop);
        this.setState({status: 'loading'});
        this.load();

        //监听状态栏颜色
        this._navListener = this.props.navigation.addListener("didFocus", () => {
            StatusBar.setBarStyle("light-content");
        });
        this._navBlurListener = this.props.navigation.addListener("didBlur", () => {
            StatusBar.setBarStyle("dark-content");
        });
    }

    componentWillUnmount() {
        // 移除监听
        this.listenerCity.remove();
        this.productListToTopListener.remove();
        if (this.cartTimer) {
            clearTimeout(this.cartTimer)
        }
        if (Platform.OS === 'android') {
            this._navListener && this._navListener.remove();
            this._navBlurListener && this._navBlurListener.remove();
        }

    }

    locationEvent = (e) => {
        if (this.lat == null || this.lat == undefined) {
            this.lng = api.d.lng;
            this.lat = api.d.lat;
            this.load();
        }
    }

    load = () => {
        if (this.isRefreshing) {
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 0;
        this.setState({isEmptyList: false});
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;

        params.productTypeCode = this.state.productTypeCode;

        if (this.state.productTypeCode == 'logistics') {
            params.addressType = 'user';
        }

        params.sortType = "weight";
        params.sortOrder = 'desc';

        var code = IndustryConstant.ROOT_TAG;
        var tagCodes = [code];
        params.tagCodes = code ? JSON.stringify(tagCodes) : null;
        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.keyword = this.state.search;
        // 为了苹果过审，先隐藏全民赚佣
        if (Platform.OS === "ios") {
            if (api.d.event_hidden == 1) {
                params.typeCodes = JSON.stringify(["original"]);
            } else {
                params.typeCodes = JSON.stringify(["original", "universalRebate"]);
            }
        } else {
            params.typeCodes = JSON.stringify(["original", "universalRebate"]);
        }

        params.locationCityId = api.d.locationCity ? api.d.locationCity.id : null;
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 1;
        }
        if (this.FooterView) {
            this.FooterView.setInit();
        }
        api.eventFastPage(params, this.eventPageSuccess, this.eventPageError);
    }

    loadMore = () => {
        if (!this.more) {
            return;
        }
        if (this.isLoadMore) {
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;
        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;
        params.productTypeCode = this.state.productTypeCode;

        if (this.state.productTypeCode == 'logistics') {
            params.addressType = 'user';
        }
        params.sortType = "weight";
        params.sortOrder = 'desc';

        var code = IndustryConstant.ROOT_TAG;
        var tagCodes = [code];
        params.tagCodes = code ? JSON.stringify(tagCodes) : null;

        params.lng = api.d.lng;
        params.lat = api.d.lat;
        params.keyword = this.state.search;
        if (Platform.OS === "ios") {
            if (api.d.event_hidden == 1) {
                params.typeCodes = JSON.stringify(["original"]);
            } else {
                params.typeCodes = JSON.stringify(["original", "universalRebate"]);
            }
        } else {
            params.typeCodes = JSON.stringify(["original", "universalRebate"]);
        }
        params.locationCityId = api.d.locationCity ? api.d.locationCity.id : null;
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            params.excludedProductTypeCodes = JSON.stringify(['virtual']);
            params.hidden = 1;
        }
        if (this.FooterView) {
            this.FooterView.setLoadding(true);
        }
        api.eventFastPage(params, this.eventPageSuccess, this.eventPageError);
        this.setState({isEmptyList: false});
    };

    eventPageSuccess = (status, resultCode, message, data) => {
        if (data) {
            var arr = this.state.list;
            let array = data.list;
            if (data && data.list) {
                if (data.index <= 1) {
                    array = data.list;
                } else if (data.list.length) {
                    array = arr.concat(data.list);
                }
            }
            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            var isEmptyList = array.length > 0 ? false : true;
            this.setState({list: array, status: 'content', isRefreshing: false, isEmptyList: isEmptyList});
            if (this.FooterView) {
                this.FooterView.setLoadding(false);
                this.FooterView.setEnd(!this.more);
            }
        } else {
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status: 'content'});
            if (this.FooterView) {
                this.FooterView.setLoadding(false);
            }
        }
    };

    eventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status: 'content', isRefreshing: false,});
        if (this.FooterView) {
            this.FooterView.setLoadding(false);
        }
    };

    cityEvent = (e) => {
        this.toTop();
        this.load();
    }

    reload = () => {
        this.load();
        DeviceEventEmitter.emit("mainProductReload");
    }

    dwSortType = (typeStr) => {
        if (typeStr == 'logistics') {
            //操作埋点
            //AnalyticsUtil.eventCount('produce_logistics');
        } else if (typeStr == 'service') {
            //操作埋点
            //AnalyticsUtil.eventCount('produce_shop');
        }

        this.state.productTypeCode = typeStr;
        this.setState({productTypeCode: typeStr, isRefreshing: true}, this.load);
    }

    //上拉刷新
    _onRefresh() {
        if (this.state.isRefreshing) {
            return;
        }

        this.reload();
    }

    _onScroll(event) {

        if (this.state.isRefreshing || this.isLoadMore) {
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        if (y > Display.w1(400)) {
            if (this.homeAds) {
                this.homeAds.setAutoplay(false);
            }
        } else {
            if (this.homeAds) {
                this.homeAds.setAutoplay(true);
            }
        }
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.loadMore();
        }
    }

    onScroollBegin = () => {
        if (this.shopCart) {
            this.shopCart.hideCard();
        }
    }

    onScroollEnd = () => {
        if (this.shopCart) {
            this.shopCart.showCard();
        }
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;

    }

    toTop = () => {
        if (this.scrollView) {
            this.scrollView.scrollToOffset(
                {
                    y: 0,
                    animated: true,
                }
            );
        }
        if (this.cartTimer) {
            clearTimeout(this.cartTimer)
        }
        this.cartTimer = setTimeout(() => {
            if (this.shopCart) {
                this.shopCart.showCard();
            }
        }, 1400)

    }

    changeColor = (color) => {
        this.setState({bgColor: color});
    }

    _topViewOnLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.topViewHeight = height;
    }

    topView = () => {
        let hidden = true;
        if (Platform.OS === "ios" && api.d.event_hidden == 1) {
            hidden = false;
        }
        return (
            <View onLayout={this._topViewOnLayout}>
                {/*轮播图广告*/}
                {
                    hidden ?
                        <MainProductHomeAds ref={(ref) => {
                            this.homeAds = ref;
                        }} selectedColor={this.state.bgColor}
                                            changeColor={this.changeColor}></MainProductHomeAds> : null
                }
                {/*猜你想购*/}
                <MainProductHomeRecommend/>
                {/*企业货源广场*/}
                {
                    Platform.OS === "ios" && api.d.event_hidden == 1 ?
                        null : <SourcePLazaHomeAds/>
                }
                <View style={[styles.line, styles.middle, {marginTop: Display.w1(15), paddingLeft: Display.w1(15)}]}>
                    <TextView style={[styles.fontTitle16]}>精选好货</TextView>
                </View>
                <View style={[styles.line, styles.middle, {
                    paddingTop: Display.w1(10),
                    paddingBottom: Display.w1(15),
                    paddingLeft: Display.w1(15)
                }]}>
                    <TouchableOpacity style={[styles.centerView, {
                        width: Display.w1(80),
                        height: Display.w1(28),
                        borderRadius: 4,
                        backgroundColor: this.state.productTypeCode == null ? "#d5def6" : "#eeeeee"
                    }]} onPress={press.onPress(this.dwSortType, null)}>
                        <TextView
                            style={this.state.productTypeCode == null ? [styles.fontBlue14] : [styles.fontNomal14]}>全部商品</TextView>
                    </TouchableOpacity>
                    <View style={{width: Display.w1(15)}}></View>
                    <TouchableOpacity style={[styles.centerView, {
                        width: Display.w1(80),
                        height: Display.w1(28),
                        borderRadius: 4,
                        backgroundColor: this.state.productTypeCode == "service" ? "#d5def6" : "#eeeeee"
                    }]} onPress={press.onPress(this.dwSortType, "service")}>
                        <TextView
                            style={this.state.productTypeCode == 'service' ? [styles.fontBlue14] : [styles.fontNomal14]}>到店商品</TextView>
                    </TouchableOpacity>
                    <View style={{width: Display.w1(15)}}></View>
                    <TouchableOpacity style={[styles.centerView, {
                        width: Display.w1(80),
                        height: Display.w1(28),
                        borderRadius: 4,
                        backgroundColor: this.state.productTypeCode == "logistics" ? "#d5def6" : "#eeeeee"
                    }]} onPress={press.onPress(this.dwSortType, "logistics")}>
                        <TextView
                            style={this.state.productTypeCode == 'logistics' ? [styles.fontBlue14] : [styles.fontNomal14]}>物流商品</TextView>
                    </TouchableOpacity>
                </View>
            </View>
        )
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
    _keyExtractor = (item, index) => {
        if(item && item.code){
            return "mainProduct" + item.code + 'index'+index;
        }
        return "mainProduct" + index;
    }

    onPressShare = (data) => {
        this.productData = data;
        this.setState({shareShow: true});
    }

    flatListItem = (data) => {
        if (data) {
            var item = data.item;
            return (
                <View key={data.index} style={{marginLeft: Display.w1(15), marginBottom: Display.w1(20)}}>
                    <MerchantDragonListItem AnalyticsTypeStr={'produce_selected'} data={item} onPressShare={this.onPressShare}
                                            ref={(ref) => {
                                                if (ref && item.id) {
                                                    this.refProductItemMap[item.id] = ref;
                                                }
                                            }}
                    />
                </View>
            );
        }
    }

    select = (item) => {
        if (item) {
            //this.openView("GuideRealEstate", {userId: item.userId, code: item.code});
            util.touchRouterWechat(item.code,'home',{userId:item.userId, code:item.code});
        }
    };

    _onContainLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }
    renderView = () => {
        //分享参数
        var title = this.productData ? this.productData.title : "商品名称";
        var infoContent = this.productData && this.productData.description ? this.productData.description : "商品详情";
        var shareImg = '';
        if (this.productData && this.productData.fileJson) {
            try {
                var file = JSON.parse(this.productData.fileJson)
                shareImg = file.illustration[0];
            } catch (e) {
            }
        }
        return (
            <View onLayout={this._onContainLayout} style={[styles.container, {backgroundColor: "#f4f4f4"}]}>
                <View style={{backgroundColor: this.state.bgColor, width: constant.WINDOW.width}}>
                    <StatusBarIOS isWhite={true}/>
                    <StatusBarAndroid isWhite={true}/>
                    <View style={[styles.line, styles.middle, {
                        height: Display.w1(45),
                        marginLeft: Display.w1(15),
                        marginRight: Display.w1(15)
                    }]}>
                        <TextView style={[{fontSize: 20, color: "#ffffff", fontWeight: '500'}]}>甄选商品</TextView>
                        <View style={[styles.line, styles.middle, {
                            flex: 1,
                            marginRight: Display.w(15),
                            marginLeft: Display.w1(15)
                        }]}>
                            <TouchableOpacity onPress={() => {
                                this.openView("SearchHistory", {searchPage: "product"});
                                //操作埋点
                                //AnalyticsUtil.eventCount('search_home_produce');
                            }} style={[styles.line, styles.middle, {
                                marginLeft: Display.w1(10),
                                borderRadius: 30,
                                flex: 1,
                                height: Display.w1(28),
                                backgroundColor: "#f4f4f4a0"
                            }]}>
                                <Image source={require('./img/search.png')} style={[{
                                    marginLeft: Display.w1(15),
                                    width: 16,
                                    height: 16,
                                    tintColor: '#ffffff'
                                }]}/>
                                <View style={{width: Display.w1(6)}}></View>
                                <TextView style={[styles.fontWhite14]}>寻找你喜欢的...</TextView>

                            </TouchableOpacity>
                            <TouchableOpacity activeOpacity={0.6} style={[styles.centerView, {
                                paddingLeft: Display.w1(20),
                                height: Display.w1(28)
                            }]} onPress={press.onPress(() => {
                                DeviceEventEmitter.emit('NavView', {
                                    func: 'navigate',
                                    name: "Scan",
                                    options: {inputType: 1}
                                });
                            })}>
                                <Image source={require('./img/merchant/saoyisao.png')}
                                       style={[{tintColor: "#ffffff", width: Display.w1(20), height: Display.w1(20)}]}/>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListHeaderComponent={this.topView}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                !this.isRefreshing ?
                                    <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/> : null
                            }

                        </TouchableOpacity>
                    }
                    ListFooterComponent={this.footView}
                    removeClippedSubviews={Platform.OS === 'android'}
                    // showsVerticalScrollIndicator={false}
                    scrollIndicatorInsets={{ right: 1 }}
                    numColumns={2}
                    ref={scrollView => this.scrollView = scrollView}
                    onMomentumScrollEnd={this.onScroollEnd}
                    //onScrollEndDrag = {this.onScroollEnd}
                    onMomentumScrollBegin={this.onScroollBegin}
                    //onScrollBeginDrag = {this.onScroollBegin}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                />
                {
                    this.state.filterBarVisible ?
                        <View style={[styles.absolute, {top: 0}]}>
                            <MerChantFilter ref={filterBar => this.filterBar = filterBar}></MerChantFilter>
                        </View> : null
                }
                {
                    this.state.shareShow && this.productData && this.productData.merchant ?
                        <ShareModule
                            titleString={title}
                            descriptionString={infoContent}
                            imgUrl={shareImg}
                            isShow={this.state.shareShow}
                            type={'shopProduct'}
                            data={this.productData}
                            bottomArray={[ '海报', '微信', '朋友圈', '链接']}
                            eventCode={this.productData.code}
                            activityType={this.productData.typeCode}
                            userId={this.productData.merchant.userId}
                            merchantCode={this.productData.merchant.code}
                            onPressShareSuccess={this.eventAttend}
                            cancle={() =>  this.setState({ shareShow: false })}/>: null
                }
            </View>
        );
    }


    render() {
        return (
            <React.Fragment>
                <MultiView status={this.state.status} renderContentView={this.renderView}/>
                <View style={[styles.absolute, {right: 10, bottom: Display.w1(22)}]}>
                    <ShoppingCartEnter ref={(ref) => {
                        this.shopCart = ref;
                    }}></ShoppingCartEnter>
                </View>
            </React.Fragment>
        );
    }
}

export default MainProduct;
