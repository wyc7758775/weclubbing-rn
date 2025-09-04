import React, { createContext, PureComponent } from 'react';

import {
    View,
    Image,
    RefreshControl,
    DeviceEventEmitter,
    FlatList,
    Dimensions,
    Platform, TouchableOpacity,
    Animated
} from 'react-native';

import PropTypes from 'prop-types';

import constant from "../core/constant";
import Display from "../core/Display";
import api from "../core/api";
import util from "../core/util";
import NavView from "../core/NavView";
import press from "../core/press";
import storage from "../core/storage";
import styles from "../core/styles";

import MerchantHomeAds from "./component/MerchantHomeAds";
//import AnalyticsUtil from "../AnalyticsUtil";
import IndustryConstant from "../industry/IndustryConstant";
import MerchantHomeLiveRecommed from "../merchant/MerchantHomeLiveRecommed";
import MerchantDragonListItem from "../MerchantDragonListItem";

import FooterView from "../component/FooterView";
import TextView from "../component/TextView";
import ZSList from '../component/ZSList'
import SwitchNavigate from "../switch/SwitchNavigate";
import SearchBar from "./component/SearchBar";
import NomalEmpty from "../empty/NomalEmpty";

import MerchantLivesPageItem from "../merchant/MerchantLivesPageItem";
import MerChantHomeActivity from "./component/MerChantHomeActivity";
import MerchantDragonList from "../MerchantDragonList";
import MainRelatedbusinesses from "../MainRelatedbusinesses";
import service from "./services/mainHomeApi";
import MainHomeSpecialEventItem from "./MainHomeSpecialEventItem";
import Toast from "react-native-root-toast";
import MainHomeTabView from "./component/MainHomeTabView";

import MainHomeVideoItem from "./MainHomeVideoItem";

// import LimitedTimeDiscountsActivity from "./component/LimitedTimeDiscountsActivity";

export const {Provider, Consumer} = React.createContext();

const screenW = Dimensions.get('screen').width;
const screenH = Dimensions.get('screen').height;

const ceilingViewH = Display.w1(40);

export default class MainHome extends NavView{
    constructor(props) {
        super(props);
        this.state = {
            videoViewItemMap: {},
            productTypeCode: null,
            filterBarVisible: false,
            type: 'local',
            count: 0,
            shareShow: false,
            status:'content',
            defInitDataList:[],
            numColumns:2,
            itemOfferLeft:Display.w1(12),
            bannerHeight: Display.w1(178) + Display.w1(93) + Display.w1(16) + Display.w1(88) + Display.w1(8),
            isLoadingContent: true,
        };
        api.d.MainHomeTabProps = this.props;
        //加载缓存
        storage.getItem(
            "productHomeList",
            (error, str) => {
                let data = null;
                try {
                    if (str) {
                        data = JSON.parse(str);
                        data.forEach((item => {
                          item.height = util.getDragonListItemHeight(item, true) + Display.w1(10);
                        }))
                        this.setState({defInitDataList:data});
                    }
                } catch (e) {
                }
            }
        );

        this.listTypePage = {
            'event':{},
            'special':{},
            'live':{},
        };
        this.listContentSize = 0;
        this.nativeOffset = null;


        //配置首页tab
        this.tabArr = [
            {animateOffset:new Animated.Value(1), name:'商品列表', renderItem: this.renderEventItem, requestNetworkData: this.loadEventTabData},
            {animateOffset:new Animated.Value(0), name:'推荐好物', renderItem: this.renderSpecialItem, requestNetworkData: this.loadSpecialTabData},
            {animateOffset:new Animated.Value(0), name:'视频广场', renderItem: this.renderVideoItem, requestNetworkData: this.loadVideoTabData},
            {animateOffset:new Animated.Value(0), name:'直播间', renderItem: this.renderLiveItem, requestNetworkData: this.loadLivesTabData},
        ];

        //配置骨架item
        this.skeletons = [
            this.renderSkeletonEvent,
            this.renderSkeletonEvent,
            this.renderSkeletonShortVideo,
            this.renderSkeletonLive,
        ]
        // if (api.d.mainHomeVideoShow == 1) {
        //     this.tabArr.splice(2, 0, {animateOffset:new Animated.Value(0), name:'视频广场', renderItem: this.renderVideoItem, requestNetworkData: this.loadVideoTabData});
        //     this.skeletons.splice(2, 0, this.renderSkeletonShortVideo);
        // }
    }

    componentDidMount() {
        ///加载结束事件监听
        this.listenerCity = DeviceEventEmitter.addListener('citySelected', this.cityEvent);
        // this.locationChange = DeviceEventEmitter.addListener('firstLocationChange',this.locationEvent);
        this.RecommendListToTopListener = DeviceEventEmitter.addListener('MainHomeToTop', this.toTop);
        this.listenUserInfo = DeviceEventEmitter.addListener('getUserWorkSuccess', ()=>{ this.setState({ status: 'content' }); })
        this.listenLogout = DeviceEventEmitter.addListener('Logout', ()=>{ this.setState({ status: 'content' }); })
    }

    componentWillUnmount() {
        // 移除监听
        this.listenerCity && this.listenerCity.remove();
        this.RecommendListToTopListener && this.RecommendListToTopListener.remove();
        this.listenUserInfo && this.listenUserInfo.remove();
        this.listenLogout && this.listenLogout.remove();
        // this.locationChange.remove();
    }

    loadEventTabData = async (pageIndex) => {
        try {
            const pageSize = 20;
            var params = {};
            params.pageIndex = pageIndex;
            params.pageLimit = pageSize;
            params.productTypeCode = this.state.productTypeCode;
            if (this.state.productTypeCode == 'logistics') {
                params.addressType = 'user';
            }
            if (this.state.productTypeCode == 'service') {
                params.sortType = "distance";
                params.sortOrder = 'asc';
            } else {
                params.sortType = "weight";
                params.sortOrder = 'desc';
            }
            var code = IndustryConstant.ROOT_TAG;
            var tagCodes = [code];
            params.tagCodes = code ? JSON.stringify(tagCodes) : null;
            params.lng = api.d.lng;
            params.lat = api.d.lat;
            // 为了苹果过审，先隐藏全民赚佣
            if (Platform.OS === "ios") {
                if (api.d.event_hidden == 1) {
                    params.typeCodes = JSON.stringify(["original"]);
                    params.excludedProductTypeCodes = JSON.stringify(['virtual']);
                    params.hidden = 1;
                } else {
                    params.typeCodes = JSON.stringify(["original", "universalRebate"]);
                }
            } else {
                params.typeCodes = JSON.stringify(["original", "universalRebate"]);
            }

            params.locationCityId = api.d.locationCity ? api.d.locationCity.id : null;

            const resoult = await service.eventFastPageAsync(params);
            this.setState({isLoadingContent: false});
            if (resoult) {
                const {status, resultCode, message, data, success} = resoult;
                if (success) {
                    if (data && data.list) {
                        let list = data.list;
                        if (data.index <= 1) {
                            //保存本地数据
                            storage.setItem(
                                "productHomeList",
                                JSON.stringify(data.list),
                                (error) => {
                                }
                            );
                        }
                        // if (data.index == 1) {
                        //     let map = {};
                        //     let listData = [];
                        //     let itemHeight = Display.w1(10) + Display.w1(274);
                        //     for (let i = 0; i < list.length; i++) {
                        //         let id = list[i].id;
                        //         let rowNum = Math.floor(i / 2);
                        //         map[id] = {index: i, height: rowNum * itemHeight};
                        //         listData.push(list[i]);
                        //     }
                        //     this.listTypePage['event'] = {map, listData};
                        // }else {
                        //     let itemHeight = Display.w1(10) + Display.w1(274);
                        //     let pageHeight = (pageIndex - 1) * itemHeight * 10
                        //     let baseIndex = pageIndex * 20;
                        //     let map = this.listTypePage['event'].map;
                        //     let listData = this.listTypePage['event'].listData;
                        //     for (let i = 0; i < list.length; i++) {
                        //         let id = list[i].id;
                        //         let rowNum = Math.floor(i / 2);
                        //         map[id] = {index: baseIndex + i, height: pageHeight + rowNum * itemHeight};
                        //         listData.push(list[i]);
                        //     }
                        // }
                        return new Promise((resole, reject) => {
                            list.forEach(item => {
                              item.height = util.getDragonListItemHeight(item, true) + Display.w1(10);
                            })

                            resole(list)
                        })
                    }
                }else {
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return new Promise(resolve => {
                      resolve(this.data.defInitDataList)
                    })
                }
            }
        } catch (e) {
          return new Promise(resolve => {
            resolve(this.data.defInitDataList)
          })
        }
    }
    loadLivesTabData = async (pageIndex) => {
        const pageSize = 20;
        try {
            let params = {};
            params.type = "local";
            params.tagCode = IndustryConstant.ROOT_TAG;
            params.skip = (pageIndex - 1) * pageSize;
            params.limit = pageSize;
            params.orderBy = "hot"; // hot distance
            //params.merchantCityId = api.d.city ? api.d.city.id:1;
            params.lng = api.d.lng;
            params.lat = api.d.lat;
            params.firstTime = (new Date()).getTime();
            const resoult = await service.merchantLiveListAsync(params);
            this.setState({isLoadingContent: false});
            if (resoult) {
                const {status, resultCode, message, data, success} = resoult;
                if (success) {
                    let list = data;
                    return new Promise((resole, reject) => {
                        for (let i = 0; i < list.length; i++) {
                            list[i].height = Display.w1(10) + Display.w1(224);
                        }
                        resole(list)
                    })
                }else {
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    this.zsLitRed && this.zsLitRed.endRefresh();
                }
            }
        } catch (e) {
            this.zsLitRed && this.zsLitRed.endRefresh();
        }
    }

    loadSpecialTabData = async (pageIndex) => {
        const pageSize = 20;
        try {
            var params = {};
            params.pageIndex = pageIndex;
            params.pageLimit = pageSize;
            const resoult = await service.eventFastSpecialPageAsync(params);
            this.setState({isLoadingContent: false});
            if (resoult) {
                const {status, resultCode, message, data, success} = resoult;
                if (success) {
                    let list = data.list;
                    return new Promise((resole, reject) => {
                        for (let i = 0; i < list.length; i++) {
                            let item = list[i];
                            item.height = util.getDragonListItemHeight(item, true) + Display.w1(10);
                        }
                        resole(list)
                    })
                }else {
                    this.zsLitRed && this.zsLitRed.endRefresh();
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }
        } catch (e) {
            this.zsLitRed && this.zsLitRed.endRefresh();
        }
    }

    loadVideoTabData = async (pageIndex) => {
        const pageSize = 20;
        try {
            var params = {};
            params.index = pageIndex;
            params.limit = pageSize;
            params.sortType = "hot";
            params.sortOrder = 'desc';
            params.statuses = util.jsonStringify([1]);
            const resoult = await service.getVideoListAsync(params);
            this.setState({isLoadingContent: false});
            if (resoult) {
                const {status, resultCode, message, data, success} = resoult;
                if (success) {
                    let list = data.list;
                    list.forEach((item) => {
                        item.height = Display.w1(378);
                    })
                    return new Promise(resole => {
                        resole(list)
                    })
                }else {
                    console.warn('end success')
                    this.zsLitRed && this.zsLitRed.endRefresh();
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            }
        } catch (e) {
            console.warn('end catch')
            this.zsLitRed && this.zsLitRed.endRefresh();
        }
    }

    cityEvent = (e) => {
        this.toTop();
    }

    dwSortType = (typeStr) => {
        this.setState({productTypeCode: typeStr}, this.loadEvents);
    }

    openLiveDetail = (data) => {
        if (data){
            util.QueryEnterpriseLiveBroadcastList(data,0);
        }
    }

    toTop = () => {
       this.zsLitRed && this.zsLitRed.scrollToTop();
    }

    changeColor = (color1, color2) => {
        if (this.homeBg) {
            this.homeBg.changeColor(color1, color2);
        }
    }

    _onBannerLayout = (e) => {
        let {height} = e.nativeEvent.layout;
        this.setState({bannerHeight: height - ceilingViewH});
    }

    topView = () => {
        return (
            <React.Fragment>
                <View onLayout={this._onBannerLayout}>
                    <MerchantHomeAds changeColor={this.changeColor}/>
                    <View style={{backgroundColor: global_mainColor.backgroundColor}}>
                        <MerChantHomeActivity/>
                        <TouchableOpacity style={{paddingHorizontal: Display.w1(12), paddingTop: Display.w1(16), paddingBottom:Display.w1(8)}} onPress={() => {
                            this.openView('TeamRecruitSquareExample')
                        }}>
                            <Image style={{width: Display.w1(351), height: Display.w1(88)}}
                                   source={require('../img/mainhome/banner.png')}/>
                        </TouchableOpacity>
                        <MainHomeTabView onPressChangeTab={this.changeTab} height={ceilingViewH} tabArr={this.tabArr}/>
                    </View>
                </View>
            </React.Fragment>
        )
    }

    compareMap = (map1, map2) => {
        if (map1 && map2) {
            for (let index in map1) {
                if (!map2[index]) {
                    return false;
                }
            }
            for (let index in map2) {
                if (!map1[index]) {
                    return false;
                }
            }
            return true;
        }
        return true;
    }

    onViewableItemsChanged = ({viewableItems, changed}) => {
        if (this.state.showListType == 'event' && viewableItems && viewableItems.length) {
            let videoViewItemMap = {};
            let playCount = 0;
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
                        videoViewItemMap[viewableItems[i].index] = true;
                        playCount++;
                    }
                    if (playCount >= 2) {
                        break;
                    }
                }
            }


            if (!this.compareMap(this.state.videoViewItemMap, videoViewItemMap)) {
                this.setState({videoViewItemMap:videoViewItemMap});
            }
        }
    }

    renderSkeletonEvent = () => {
        return (
            <View style={{
                marginTop:Display.w1(8),
                width: screenW / 2 - Display.w1(12),
                marginHorizontal: Display.w1(8),
                height: Display.w1(304),
                borderRadius: Display.w1(12),
                marginBottom: Display.w1(8),
                backgroundColor: '#eeeeee',
                overflow: 'hidden'
            }}>
                <View style={{
                    position: 'absolute',
                    width: '100%',
                    height: Display.w1(120),
                    backgroundColor: '#ffffff',
                    bottom: 0,
                    left: 0
                }}/>
            </View>
        );
    }

    renderSkeletonShortVideo = () => {
        return (
            <View style={{
                marginTop:Display.w1(8),
                width: screenW - Display.w1(24),
                height: Display.w1(365),
                borderRadius: Display.w1(12),
                marginLeft: Display.w1(12),
                backgroundColor: '#ffffff',
                overflow: 'hidden'
            }}>
                <View style={{width: '100%', height: Display.w1(263), backgroundColor: '#eee'}}/>
                <View style={[styles.center, styles.flex]}>
                    <View style={[styles.editLine, {height:Display.w1(70), paddingHorizontal:Display.w1(8)}]}>
                        <View style={{width: Display.w1(70), height: Display.w1(70), backgroundColor: '#eee', borderRadius:8}}/>
                        <View style={{marginLeft:Display.w1(8)}}>
                            <View style={{width:Display.w1(150), height: Display.w1(10), backgroundColor: '#eee', borderRadius:Display.w1(5)}}/>
                            <View style={{width:Display.w1(80), height: Display.w1(10), backgroundColor: '#eee', borderRadius:Display.w1(10), marginTop:Display.w1(8)}}/>
                            <View style={{width:Display.w1(150), height: Display.w1(10), backgroundColor: '#eee', borderRadius:Display.w1(5), marginTop:Display.w1(8)}}/>
                        </View>
                    </View>
                </View>
            </View>
        );
    }

    renderSkeletonLive = () => {
        return (
            <View style={{
                marginTop:Display.w1(8),
                borderRadius:12,
                width:Display.w1(168),
                height:Display.w1(224),
                marginHorizontal: Display.w1(12),
                marginBottom: Display.w1(8),
                backgroundColor: '#eeeeee',
                overflow: 'hidden'
            }}>
            </View>
        );
    }

    changeTab = (index) => {
        if (this.zsLitRed) {
            this.zsLitRed.switchTags(index);
        }
        if (this.tabArr[index] && this.tabArr[index].name == '视频广场') {
            this.setState({numColumns:1, itemOfferLeft:0});
        }else {
            this.setState({numColumns:2, itemOfferLeft:Display.w1(12)});
        }
    }

    renderEventItem = (item, index) => {
        const listData = this.zsLitRed ? this.zsLitRed.getData():[item];
        return (
            <View style={{marginTop:Display.w1(8)}}>
                <MainHomeDragonListItem checkVideo={true} listData={listData} data={item} listTypePage={this.listTypePage} index={index}/>
            </View>
        );
    }

    renderLiveItem = (item, index) => {
        return (
            <View style={{marginTop:Display.w1(8)}}>
                <MerchantLivesPageItem data={item} onPress={this.openLiveDetail}/>
            </View>
        )
    }
    renderSpecialItem = (item, index) => {
        const listData = this.zsLitRed ? this.zsLitRed.getData():[item];
        return (
            <View style={{marginTop:Display.w1(8)}}>
                <MainHomeDragonListItem checkVideo={true} productListType={'product_special'} listData={listData} data={item} index={index}/>
            </View>
        )
    }

    renderVideoItem = (item, index) => {
        const listData = this.zsLitRed ? this.zsLitRed.getData():[item];
        return (
            <View style={{marginTop:Display.w1(8)}}>
                <MainHomeVideoItem listData={listData} data={item} index={index}/>
            </View>
        )
    }

    render() {
        return (
            <View style={{backgroundColor:global_mainColor.backgroundColor,flex:1}}>
                <Provider value={this.state.videoViewItemMap}>
                    <SearchBar/>
                    <ZSList
                        wrapStyles={{minHeight: 500}}
                        isShowOffset={true}
                        ref={(ref) => this.zsLitRed = ref}
                        type={'waterfallList'}
                        initData={this.state.defInitDataList}
                        renderItem={this.renderEventItem}
                        renderHeader={this.topView}
                        shrinkHeight={this.state.bannerHeight}
                        requestNetworkData={this.loadEventTabData}
                        itemOfferLeft={this.state.itemOfferLeft}
                        numColumns={this.state.numColumns}
                        onRefreshCallBackFunction={()=>{DeviceEventEmitter.emit('merchantHomeReload');}}
                        isLoadingContent={this.state.isLoadingContent}
                        waterfallItemStyles={{
                            justifyContent: 'center',
                            backgroundColor: global_mainColor.backgroundColor
                        }}
                        children={this.tabArr}
                        skeletons={this.skeletons}
                        hiddenNoMore={true}
                    />
                </Provider>
                <SwitchNavigate navigation={this.props.navigation}/>
            </View>
        )
    }
}

class MainHomeDragonListItem extends PureComponent<{}> {
    static defaultProps = {
        data: null,
        index: 0,
        listTypePage: null,
        listData: [],
        checkVideo: false,
        productListType: 'product_home',
    };

    props: {
        data: any,
        index: any,
        listTypePage: any,
        listData: any,
        checkVideo: any,
        productListType: any,
    };

    render() {
        // let height = 0;
        // if (this.props.data && this.props.listTypePage['event'][this.props.data.id]) {
        //     height = this.props.listTypePage['event'][this.props.data.id];
        // }
        return (
            <Consumer>
                {
                    (videoViewItemMap) => {
                        let bPlayAniGif = false;
                        if (videoViewItemMap && videoViewItemMap[this.props.index]) {
                            bPlayAniGif = true;
                        }
                        return (
                            <MerchantDragonListItem productListType={this.props.productListType} checkVideo={this.props.checkVideo} listData={this.props.listData} AnalyticsTypeStr={'produce_selected'} data={this.props.data} index={this.props.index}
                                                    bPlayAniGif={bPlayAniGif} width={Display.w1(171)} isWaterfallList={true}
                            />
                        )
                    }
                }
            </Consumer>
        );
    }
}

//列表滚动变化监听配置
const VIEWABILITY_CONFIG = {
    minimumViewTime: 1000,
    viewAreaCoveragePercentThreshold: 80,       //百分比，item的可视(算上间距)百分比：100（100%可见）
    waitForInteraction: true,
};
