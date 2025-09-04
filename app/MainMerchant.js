import React from 'react';

import NavView from "./core/NavView";
import styles from "./core/styles";
import {
    View,
    Image,
    RefreshControl,
    DeviceEventEmitter,
    FlatList,
    Platform, TouchableOpacity, Dimensions
} from 'react-native';
import constant from "./core/constant";
import Display from "./core/Display";
import api from "./core/api";
import util from "./core/util";
import FooterView from "./component/FooterView";
import TextView from "./component/TextView";
import press from "./core/press";
import MerChantFilter from "./MerChantFilter";
import MultiView from "./component/multiview";
import MerChantHomeActivity from "./MainHome/component/MerChantHomeActivity";
import Refresh from "./Refresh";
import MerchantHomeAds from "./MainHome/component/MerchantHomeAds";
import MerchantHomeRecommend from "./MerchantHomeRecommend";
import StatusBar from "./component/StatusBar";
import StatusBarAndroid from "./component/StatusBarAndroid";
import MainHomeCity from "./MainHomeCity";
import ShoppingCartEnter from "./shoppingcart/ShoppingCartEnter";
//import AnalyticsUtil from "./AnalyticsUtil";
import IndustryConstant from "./industry/IndustryConstant";
import MerchantHomeLiveRecommed from "./merchant/MerchantHomeLiveRecommed";
import storage from "./core/storage";
import CLargeList from "./component/LargeList";
import MerchantDragonListItem from "./MerchantDragonListItem";
import MerchantNewsItem from "./merchantNews/MerchantNewsItem";
import ShareModule from "./component/shareModule";

class MainMerchant extends NavView {
    constructor(props) {
        super(props);
        this.state = {
            list: [],
            isRefreshing: false,
            listRefreshing: false,
            filterBarVisible: false,
            type: 'local',
            count: 0,
            shareShow: false,
        };
        this.more = false;
        this.isLoadMore = false;

        this.pageIndex = 0;
        this.pageLimit = 20;

        this.topViewHeight = constant.WINDOW.height;

        this.isRefreshing = false;
        this.refProductItemMap = {};
        this.currentArray = []
        this.productData = null;

        //加载缓存
        storage.getItem(
            "productHomeList",
            (error, str) => {
                let data = null;
                try {
                    if (str) {
                        data = JSON.parse(str);
                        if (this.state.list && this.state.list.length == 0) {
                            this.setState({ list: data });
                        }
                    }
                } catch (e) {
                }
            }
        );
    }

    componentDidMount() {
        ///加载结束事件监听
        this.listenerCity = DeviceEventEmitter.addListener('citySelected', this.cityEvent);
        // this.locationChange = DeviceEventEmitter.addListener('firstLocationChange',this.locationEvent);
        this.RecommendListToTopListener = DeviceEventEmitter.addListener('MainHomeMerchantListToTop', this.toTop);
        this.loadEvents();
    }

    componentWillUnmount() {
        // 移除监听
        this.listenerCity && this.listenerCity.remove();
        this.RecommendListToTopListener && this.RecommendListToTopListener.remove();
        // this.locationChange.remove();
        if (this.cartTimer) {
            clearTimeout(this.cartTimer)
        }
    }

    loadEvents = () => {
        if (this.isRefreshing) {
            return;
        }
        this.isRefreshing = true;
        this.pageIndex = 1;
        this.setState({ isRefreshing: this.isRefreshing });
        if (this.FooterView) {
            this.FooterView.setInit();
        }
        this.loadEventsApi();
    }

    loadEventsMore = () => {
        if (this.isRefreshing) {
            return;
        }
        if (this.isLoadMore) {
            return;
        }
        if (!this.more) {
            return;
        }
        if (this.FooterView) {
            this.FooterView.setLoadding(true);
        }
        this.isLoadMore = true;
        this.pageIndex = this.pageIndex + 1;

        this.loadEventsApi();
    }

    loadEventsApi = () => {

        var params = {};
        params.pageIndex = this.pageIndex;
        params.pageLimit = this.pageLimit;

        params.productTypeCode = this.state.productTypeCode;

        if (this.state.productTypeCode == 'logistics') {
            params.addressType = 'user';
        }

        params.sortType = 'weight';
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
        api.eventFastPage(params, this.eventPageSuccess, this.eventPageError);
    }

    eventPageSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = this.state.list;
            if (data && data.list) {
                if (data.index <= 1) {
                    list = data.list;
                    //保存本地数据
                    storage.setItem(
                        "productHomeList",
                        JSON.stringify(list),
                        (error) => {
                        }
                    );

                } else if (data.list.length) {
                    list = list.concat(data.list);
                }
            }

            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({ list: list });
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
        if (this.FooterView) {
            this.FooterView.setLoadding(false);
        }
    };

    cityEvent = (e) => {
        this.toTop();
    }

    onRefreshReload = () => {
        // Refresh.location((city) => {
        // });
        this.loadEvents();
        DeviceEventEmitter.emit("merchantHomeReload");
    }

    //上拉刷新
    _onRefresh() {
        if (this.isRefreshing) {
            return;
        }
        this.onRefreshReload();
        if (this.homeLive) {
            this.homeLive.load();
        }
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    onTouchEnd = () => {
        this.currentArray = []
        if (this.shopCart) {
            this.shopCart.showCard();
        }
    }
    onMomentumScrollEnd = () => {
        this.currentArray = []
        if (this.shopCart) {
            this.shopCart.showCard();
        }
    }

    _onScroll(event) {
        let currentY = event.nativeEvent.contentOffset.y
        // this.currentArray.push(currentY)
        // let currentLength = this.currentArray.length
        // if (this.currentArray[0] > this.currentArray[currentLength]) {
        //     this.shopCart && this.shopCart.showCard()
        // } else {
        //     this.shopCart && this.shopCart.hideCard()
        // }
        //

        let y = event.nativeEvent.contentOffset.y
        if (y > 30) {
            if (this.titleHeadRef) {
                this.titleHeadRef.setNativeProps({ backgroundColor: global_mainColor.mainColor });
            }
        } else if (y > 2) {
            let color = global_mainColor.mainColor;
            let final = 255 / 30 * y;
            let tensix = final.toString(16);
            let transparent = color + tensix;
            if (this.titleHeadRef) {
                this.titleHeadRef.setNativeProps({ backgroundColor: transparent });
            }
        } else {
            if (this.titleHeadRef) {
                this.titleHeadRef.setNativeProps({ backgroundColor: 'transparent' });
            }
        }
        // 动态加载更多
        if (this.isRefreshing) {
            return;
        }
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.loadEventsMore()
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
        let { x, y, width, height } = e.nativeEvent.layout;
        if (y < 0 && !this.state.filterBarVisible) {
            this.setState({ filterBarVisible: true });
        }
        if (y > 0 && this.state.filterBarVisible) {
            this.setState({ filterBarVisible: false });
        }
    }

    toTop = () => {
        // this.scrollView && this.scrollView.scrollToEnd( this._onRefresh())
        if (this.scrollView) {
            // this.scrollView.scrollTo(
            //     {
            //         y: 0,
            //         x: 0,
            //     }
            // ).then(() => {
            //     this._onRefresh()
            // })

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

    _topViewOnLayout = (e) => {
        let { x, y, width, height } = e.nativeEvent.layout;
        this.topViewHeight = height;
    }

    changeColor = (color1, color2) => {
        if (this.homeBg) {
            this.homeBg.changeColor(color1, color2);
        }
    }

    topView = () => {
        return (
            <View onLayout={this._topViewOnLayout}>
                <MerchantHomeAds changeColor={this.changeColor}></MerchantHomeAds>
                <MerChantHomeActivity />
                <MerchantHomeLiveRecommed ref={(ref) => {
                    this.homeLive = ref;
                }}></MerchantHomeLiveRecommed>
                <MerchantHomeRecommend />
                {/*动态*/}
                <View style={[styles.line, styles.middle, {
                    paddingTop: Display.w1(16),
                    paddingBottom: Display.w1(21),
                    paddingLeft: Display.w1(16)
                }]}>
                    <TextView style={{fontSize:16, color:'#37424D'}}>商品直选</TextView>
                </View>
            </View>
        )
    }

    onViewableItemsChanged = ({viewableItems, changed}) => {
        if (viewableItems && this.refProductItemMap) {
            let viewItemMap = {};
            for (let i = 0; i < viewableItems.length; i++) {
                if (viewableItems[i] && viewableItems[i].item && viewableItems[i].index !== undefined && viewableItems[i].index !== null) {
                    let item = viewableItems[i].item;
                    var video = null;
                    var swiperList = [];
                    if (item.fileJson) {
                        var file = null;
                        try {
                            file = JSON.parse(item.fileJson)
                            swiperList = file.illustration;
                        } catch (e) {
                        }

                    }
                    if (swiperList && swiperList.length > 0 && util.isVideo(swiperList[swiperList.length - 1])) {
                        video = swiperList[swiperList.length - 1];
                    }
                    viewItemMap[item.id] = true;
                }
            }
            for (var key in this.refProductItemMap) {
                if (viewItemMap[key]) {
                    this.refProductItemMap[key].playVideo(true);
                }else {
                    this.refProductItemMap[key].playVideo(false);
                }
            }
        }

    }

    footView = () => {
        if (this.state.list && this.state.list.length == 0) {
            return null;
        }

        return (
            <FooterView ref={(ref) => {
                this.FooterView = ref;
            }} callback={this.loadEventsMore}></FooterView>
        )
    }
    _keyExtractor = (item, index) => {
        return "mainMerchant" + item.code + "index" + index;
    }

    flatListItem = (data) => {
        // if (data) {
        //     var item = data.item;
        //     var index = data.index;
        //     return (
        //         <View key={data.index} style={{marginLeft:(index + 1) % 2 == 0 ? Display.w1(7) : Display.w1(16), marginTop: index < 2 ? Display.w1(16) : Display.w1(8)}}>
        //             <MerchantDragonListItem AnalyticsTypeStr={'produce_selected'} data={item} onPressShare={this.onPressShare}
        //                                     ref={(ref) => {
        //                                         if (ref && item.id) {
        //                                             this.refProductItemMap[item.id] = ref;
        //                                         }
        //                                     }}
        //             />
        //         </View>
        //     );
        // }
        //动态item
        if (data) {
            return (
                <View key={data.index} style={{marginLeft: Display.w1(16), marginBottom: Display.w1(12)}}>
                    <MerchantNewsItem data={data.item} bShowBuyButton={true}
                                      onPressShowMore={() => {
                                          this.newsItemShowMore(data.item.id)
                                      }}
                                      ref={(ref) => {
                                          if (ref && data.item.id) {
                                              this.refNewsItemMap[data.item.id] = ref;
                                          }
                                      }}
                    />
                </View>
            )
        }
    }

    onPressShare = (data) => {
        this.productData = data;
        this.setState({shareShow: true});
    }

    select = (item) => {
        if (item) {
            //操作埋点
            //AnalyticsUtil.eventCount('business_index');
            //AnalyticsUtil.eventCount('T02_' + item.id);
            //this.openView("GuideRealEstate", { userId: item.userId, code: item.code });
            util.touchRouterWechat(item.code,'home',{userId:item.userId, code:item.code});

        }
    };

    _getItemLayout = (data, index) => {
        let [length, separator, header] = [(constant.WINDOW.width - 2 * Display.w(40)) * 0.46, Display.w1(10), this.topViewHeight];
        return { length, offset: (length + separator) * index + header, index };
    }

    btnSearch = () => {
        //操作埋点
        //AnalyticsUtil.eventCount('search_home_index');
        this.openView("SearchHistory");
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
            <View style={[styles.container, { backgroundColor: "#f4f4f4" }]}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListHeaderComponent={this.topView}
                    ListFooterComponent={this.footView}
                    removeClippedSubviews={Platform.OS === 'android'}
                    // showsVerticalScrollIndicator={false}
                    onMomentumScrollEnd={this.onScroollEnd}
                    onMomentumScrollBegin={this.onScroollBegin}
                    ref={scrollView => this.scrollView = scrollView}
                    scrollIndicatorInsets={{ right: 1 }}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                            progressViewOffset={Display.w1(70)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                    numColumns={2}
                    onViewableItemsChanged={this.onViewableItemsChanged}
                    viewabilityConfig={VIEWABILITY_CONFIG}
                />
                {
                    this.state.filterBarVisible ?
                        <View style={[styles.absolute, { top: 0 }]}>
                            <MerChantFilter ref={filterBar => this.filterBar = filterBar}></MerChantFilter>
                        </View> : null
                }
                <View
                    ref={(ref) => {
                        this.titleHeadRef = ref
                    }} style={[styles.absolute, { width: '100%', top: 0 }]}>
                    <StatusBar />
                    <StatusBarAndroid isWhite={true} />
                    <View style={[styles.line, styles.middle, {
                        height: Display.w1(46),
                        marginLeft: Display.w1(16),
                        marginRight: Display.w1(16)
                    }]}>
                        <View style={[styles.line, styles.middle, { marginRight: Display.w(10), flex: 1 }]}>
                            <View style={[styles.line, styles.middle]}>
                                <MainHomeCity />
                            </View>
                            <TouchableOpacity activeOpacity={0.6} onPress={this.btnSearch}
                                style={[styles.line, styles.flex, styles.center, styles.middle, {
                                    marginLeft: Display.w1(24),
                                    marginRight: Display.w1(10),
                                    borderRadius: 30,
                                    height: Display.w1(32),
                                    backgroundColor: '#ffffff'
                                }]}>
                                <View style={{ width: Display.w1(15) }}></View>
                                <Image source={require('./img/merchant/search.png')}
                                    style={[{ tintColor: "#a0a0a0", width: Display.w1(15), height: Display.w1(15) }]} />
                                <View style={{ width: Display.w1(6) }}></View>
                                <TextView style={[styles.fontNomal14]}>请输入查找内容</TextView>
                                <View style={{ flex: 1 }}></View>
                                <TouchableOpacity activeOpacity={0.6} style={[styles.centerView, {
                                    margin: Display.w1(10),
                                    width: Display.w1(28),
                                    height: Display.w1(28)
                                }]}
                                    onPress={press.onPress(() => {
                                        //操作埋点
                                        //AnalyticsUtil.eventCount('scan_home_index');
                                        DeviceEventEmitter.emit('NavView', {
                                            func: 'navigate',
                                            name: "Scan",
                                            options: { inputType: 1 }
                                        });
                                    })}>
                                    <Image source={require('./img/merchant/saoyisao.png')} style={[{
                                        tintColor: "#a0a0a0",
                                        width: Display.w1(17),
                                        height: Display.w1(17)
                                    }]} />
                                </TouchableOpacity>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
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
                            onPressShareSuccess={this.eventAttend}
                            cancle={() =>  this.setState({ shareShow: false })}/>: null
                }
            </View>
        )
    }


    render() {
        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
                <View style={[styles.absolute, { right: 10, bottom: Display.w1(22) }]}>
                    <ShoppingCartEnter ref={(ref) => {
                        this.shopCart = ref;
                    }}></ShoppingCartEnter>
                </View>
            </View>
        );
    }
}

export default MainMerchant;

//列表滚动变化监听配置
const VIEWABILITY_CONFIG = {
    minimumViewTime: 200,
    viewAreaCoveragePercentThreshold: 10,       //百分比，item的可视(算上间距)百分比：100（100%可见）
    waitForInteraction: true,
};