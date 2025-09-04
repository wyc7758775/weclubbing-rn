"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    RefreshControl,
    FlatList,
    Easing,
    TouchableOpacity, Image, ScrollView
} from 'react-native';

import * as Animatable from 'react-native-animatable';

import styles from "../core/styles";
import NavView from '../core/NavView';
import Divider from "../component/Divider";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview/index";
import FooterView from "../component/FooterView";

;
import MerChantBankListItem from "../MerChantBankListItem";
import TextView from "../component/TextView";
import ArrowDown from "../component/ArrowDown";
import press from "../core/press";
import api from "../core/api";
import * as Display from "../core/Display";
import constant from "../core/constant";
import IndustryConstant from "../industry/IndustryConstant";
import storage from "../core/storage";
import NomalEmpty from "../empty/NomalEmpty";
import util from "../core/util";

class MerChantRankList extends NavView {

    constructor(props) {
        super(props);
        var type = "local";
        if (this.props.navigation.state.params && this.props.navigation.state.params.type) {
            type = this.props.navigation.state.params.type;
        }

        this.state = {
            list: [],
            isRefreshing: false,
            city: api.d.city,
            type: type,      //local(本地),province(省份),county（全国）
            status: 'content',
            isEmptyList: false,
            provinces: [],
            citys: [],
            bShowAnimated: false,
            selectProvincesIndex: -1,
        };
        this.showTop = false;
        this.more = true;
        this.isLoadMore = false;
        this.tagCode = IndustryConstant.ROOT_TAG;
        this.pageIndex = 0;
        this.pageLimit = 20;
        this.merchantCityId = api.d.city ? api.d.city.id : 1;
        //orderBy:distance,hot,time 排序方式
        this.orderBy = "hot";
        this.firstTime = (new Date()).getTime();
        this.listIdMap = {};
        storage.getItem(
            "merchantBankList",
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
        this.provinceCitysMap = {};
    }

    static defaultProps = {
        type: null,
    };

    props: {
        type: any,
    };

    componentDidMount() {
        this.getProvinces();
        this.load();
    }

    componentWillUnmount() {
    }


    load = () => {
        if (this.isLoadMore || this.state.status == "loading" || this.state.isRefreshing) {
            return;
        }
        this.toTop();
        this.setState({status: "loading"});
        if (this.FooterView) {
            this.FooterView.setInit();
        }
        this.pageIndex = 0;
        this.firstTime = (new Date()).getTime();
        this.loadApi();
    };


    loadMore = () => {
        if (this.state.isRefreshing) {
            return;
        }
        this.isLoadMore = true;
        if (this.FooterView) {
            this.FooterView.setLoadding(true);
        }
        this.loadApi();
    };

    loadApi = () => {
        var params = {};
        params.type = this.state.type;
        params.tagCode = this.tagCode;
        params.skip = this.pageIndex * this.pageLimit;
        params.limit = this.pageLimit;
        params.orderBy = this.orderBy;
        params.firstTime = this.firstTime;
        if (this.state.type == 'province') {
            params.provinceId = this.merchantCityId;
        } else if (this.state.type == 'local') {
            params.merchantCityId = this.merchantCityId;
        }

        api.merchantList(params, this.loadSuccess, this.loadError);
    }

    loadSuccess = (status, resultCode, message, data) => {
        var list = this.state.list;
        this.listIdMap = {};
        if (data) {
            if (this.pageIndex < 1) {
                list = data;
                for (var i = 0; i < data.length; i++) {
                    var item = data[i];
                    if (this.listIdMap[item.id] == null || this.listIdMap[item.id] == undefined) {
                        this.listIdMap[item.id] = item;
                    }
                }
                storage.setItem(
                    "merchantBankList",
                    JSON.stringify(list),
                    (error) => {
                    }
                );
            } else {
                list = list.concat(data);
            }
            this.pageIndex = this.pageIndex + 1;
            this.more = data.length == this.pageLimit;
        }

        if (this.FooterView) {
            this.FooterView.setEnd(!this.more);
        }
        if (list.length > 0) {
            this.setState({status: 'content', list: list, isEmptyList: false, isRefreshing: false, isLoadMore: false});
        } else {
            this.setState({status: 'content', list: [], isEmptyList: true, isRefreshing: false, isLoadMore: false});
        }
        this.isLoadMore = false;
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status: 'content', isRefreshing: false, isEmptyList: false, isLoadMore: false});
        this.isLoadMore = false;
        if (this.FooterView) {
            this.FooterView.setLoadding(false);
        }
    };

    getProvinces = () => {
        api.provinceList("01", this.dataSuccess, this.dataError);
    }

    getCitys = (pcode) => {
        if (pcode) {
            if (!this.provinceCitysMap[pcode]) {
                api.provinceList(
                    pcode,
                    (status, resultCode, message, data) => {
                        if (data) {
                            for (var i = 0; i < data.length; i++) {
                                data[i].pcode = pcode;
                            }
                            this.setState({citys: data});
                        }
                    }
                    , this.dataError);
            } else {
                this.setState({citys: this.provinceCitysMap[pcode]});
            }
        }
    }

    dataSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({provinces: data});
            this.getCitys(data[0].code);
        }
    }

    dataError = (status, resultCode, message, data) => {

    }

    select = (item) => {
        if (item) {
            util.touchRouterWechat(item.code,'home',{userId: item.userId, code: item.code})
            //this.openView("GuideRealEstate", {userId: item.userId, code: item.code});
        }
    };

    selectTag = (tag) => {

    };


    //上拉刷新
    _onRefresh = () => {
        if (this.isLoadMore || this.state.isRefreshing) {
            return;
        }

        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll = (event) => {
        if (this.isLoadMore || !this.more) {
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.loadMore();
        }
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
    }

    _keyExtractor = (item, index) => {
        return "merchant" + item.code + "index" + index;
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

    flatListItem = (data) => {
        var item = data.item;
        var width = constant.WINDOW.width - 2 * Display.w(40);
        var height = (constant.WINDOW.width - 2 * Display.w(40)) * 0.5;
        return (
            <View style={{marginTop: data.index == 0 ? Display.w1(12) : Display.w1(8)}}>
                <MerChantBankListItem rankIndex={data.index + 1} width={width} height={height}
                                      rankType={this.state.type} key={'a' + item.id} margin={Display.w(40)}
                                      onPress={this.select} data={item}/>
            </View>
        )
    }


    selectRegion = () => {
        this.setState({bShowAnimated: !this.state.bShowAnimated});
    };

    selectCity = (city, type) => {
        if (city) {
            if (type == 'local') {
                this.merchantCityId = city.id;
            } else if (type == 'province' && this.state.provinces[this.state.selectProvincesIndex]) {
                this.merchantCityId = this.state.provinces[this.state.selectProvincesIndex].id;
            } else if (type == 'county') {
                this.merchantCityId = null;
            }
            this.setState({city: city, type: type, bShowAnimated: false}, this.load);
        }
    };

    changeOrderList = (type) => {
        this.setState({type: type}, this.load);
    }

    selectProvince = (item) => {
        this.setState({selectProvincesIndex: item.num});
        this.getCitys(item.code);
    }

    makeZoomInTranslation = (translationType, pivotPoint) => {
        const modifier = Math.min(1, Math.max(-1, pivotPoint));
        return {
            easing: Easing.bezier(0.175, 0.885, 0.32, 1),
            0: {
                opacity: 0,
                scaleY: 0,
                [translationType]: modifier * 1000,
            },
            0.4: {
                opacity: 0,
                scaleY: 0.8,
                [translationType]: pivotPoint,
            },
            1: {
                opacity: 1,
                scaleY: 1,
                [translationType]: 0,
            },
        };
    }

    getProviceItemView = (item, index) => {
        if (!item) {
            return null;
        }

        let itemView = <View style={[styles.center, {
            backgroundColor: this.state.selectProvincesIndex == index ? '#ffffff' : '#F6F6F6',
            width: Display.w1(131),
            height: Display.w1(48),
            paddingLeft: Display.w1(16)
        }]}>
            <TextView
                style={[this.state.selectProvincesIndex == index ? styles.fontBlue14 : styles.fontDeep14]}>{item.name}</TextView>
        </View>

        return (
            this.state.selectProvincesIndex == index ?
                <View key={"prov" + index}>
                    {itemView}
                    <View style={[styles.centerView, styles.absolute, {left: 0, top: 0, height: '100%'}]}>
                        <View style={{
                            height: Display.w1(24),
                            width: Display.w1(4),
                            backgroundColor: global_mainColor.mainColor
                        }}/>
                    </View>
                </View>
                :
                <TouchableOpacity key={"prov" + index} activeOpacity={0.9}
                                  onPress={press.onPress(this.selectProvince, {num: index, code: item.code})}>
                    {itemView}
                </TouchableOpacity>
        )
    }

    getCitysItemView = (item, index) => {
        if (!item) {
            return null;
        }

        let isSelect = false;
        let type = '';
        if (this.state.selectProvincesIndex == -1) {
            type = 'county'
            if (this.state.type == 'county' && this.merchantCityId === null) {
                isSelect = true;
            }
        } else if (item.id === null) {
            type = 'province'
            if (this.state.provinces[this.state.selectProvincesIndex] && this.state.provinces[this.state.selectProvincesIndex].id == this.merchantCityId) {
                isSelect = true;
            }
        } else {
            if (this.state.city && this.state.city.id == item.id) {
                isSelect = true;
            }
            type = 'local'
        }

        let itemView = <View style={[styles.editLine, {
            backgroundColor: '#ffffff',
            width: '100%',
            height: Display.w1(48),
            paddingLeft: Display.w1(12)
        }]}>
            {
                isSelect ?
                    <Image style={{
                        width: Display.w1(18),
                        height: Display.w1(18),
                        marginRight: Display.w1(4),
                        tintColor: global_mainColor.mainColor
                    }} source={require('../img/icon/location.png')}/>
                    : null
            }
            <TextView style={[isSelect ? styles.fontBlue14 : styles.fontDeep14]}>{item.name}</TextView>
        </View>

        return (
            isSelect ?
                <View key={"city" + index}>
                    {itemView}
                </View>
                :
                <TouchableOpacity key={"city" + index} activeOpacity={0.9} onPress={() => {
                    this.selectCity(item, type);
                }}>
                    {itemView}
                </TouchableOpacity>
        )
    }

    //筛选的框
    rankConditionView = () => {
        if (!this.state.bShowAnimated) {
            return null;
        }

        var provincesList = this.state.provinces;
        var arrProvice = [];
        arrProvice.push(this.getProviceItemView({name: '全国', code: null}, -1))
        for (var i = 0; i < provincesList.length; i++) {
            var item = provincesList[i];
            arrProvice.push(this.getProviceItemView(item, i))
        }
        var w = (constant.WINDOW.width * 2 / 3 - 32) / 2;
        var arrCitys = [];

        if (this.state.selectProvincesIndex == -1) {
            arrCitys.push(this.getCitysItemView({name: '全国', id: null}, -1));
        } else {
            let provinceName = provincesList[this.state.selectProvincesIndex] && provincesList[this.state.selectProvincesIndex].name ? provincesList[this.state.selectProvincesIndex].name : '全省';
            let provinceName1 = '全省';
            if (provinceName == '广西') {
                provinceName1 = '广西壮族自治区'
            } else if (provinceName == '内蒙古') {
                provinceName1 = '内蒙古自治区'
            } else if (provinceName == '西藏') {
                provinceName1 = '西藏自治区'
            } else if (provinceName == '新疆') {
                provinceName1 = '新疆维吾尔自治区'
            } else if (provinceName == '宁夏') {
                provinceName1 = '宁夏回族自治区'
            } else if (provinceName == '北京' || provinceName == '上海' || provinceName == '重庆' || provinceName == '天津') {
                provinceName1 = provinceName + '市'
            } else {
                provinceName1 = provinceName + '省'
            }
            if(provinceName != '北京' && provinceName != '上海' && provinceName != '重庆' && provinceName != '天津'){
                arrCitys.push(this.getCitysItemView({name: provinceName1, id: null}, -1));
            }

            for (var i = 0; i < this.state.citys.length; i++) {
                arrCitys.push(this.getCitysItemView(this.state.citys[i], i));
            }
        }

        return (
            <View style={[styles.absolute, {top: Display.w1(124), backgroundColor: '#00000060', height: '100%'}]}>
                <Animatable.View animation={this.makeZoomInTranslation('translateY', -60)}>
                    <View style={[styles.line, {
                        height: Display.w1(410),
                        borderBottomLeftRadius: 12,
                        borderBottomRightRadius: 12,
                        overflow: 'hidden'
                    }]}>
                        <View style={{backgroundColor: '#F6F6F6', width: Display.w1(131)}}>
                            <ScrollView showsVerticalScrollIndicator={false}>
                                {arrProvice}
                            </ScrollView>
                        </View>
                        <View style={{backgroundColor: '#FFF', width: Display.w1(244)}}>
                            <ScrollView showsVerticalScrollIndicator={false}>
                                {arrCitys}
                            </ScrollView>
                        </View>
                    </View>
                </Animatable.View>
                <TouchableOpacity style={styles.flex} onPress={press.onPress(this.selectRegion)}/>
            </View>
        )
    }

    renderMerchantList = () => {
        return (
            <View style={{
                flex: 1,
                backgroundColor: "#F6F6F6",
                marginTop: -Display.w1(16),
                borderTopLeftRadius: 12,
                borderTopRightRadius: 12
            }}>
                {
                    !this.state.isEmptyList ?
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            ListFooterComponent={this.footView}
                            removeClippedSubviews={true}
                            showsVerticalScrollIndicator={false}
                            ref={scrollView => this.scrollView = scrollView}
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.state.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            onScroll={this._onScroll.bind(this)}
                            scrollEventThrottle={50}
                        >
                        </FlatList> :
                        <NomalEmpty noticeString={"努力加载完成，但列表空空如也"}/>
                }
            </View>
        );
    }

    renderRankView = () => {
        let cityName = '';
        if (this.state.type == 'local') {
            cityName = this.state.city && this.state.city.name;
        } else if (this.state.type == 'province' && this.state.provinces[this.state.selectProvincesIndex]) {
            cityName = this.state.provinces[this.state.selectProvincesIndex] && this.state.provinces[this.state.selectProvincesIndex].name;
        } else if (this.state.type == 'county') {
            cityName = '全国';
        }
        return (
            <View style={[styles.line, styles.centerView, {width: '100%'}]}>
                <TouchableOpacity onPress={press.onPress(this.selectRegion)} style={[styles.editLine]}>
                    <TextView
                        style={{fontSize: 14, color: "#D9EDFF", marginRight: Display.w1(4)}}>{'按企业热度排序'}</TextView>
                    <TextView style={{fontSize: 14, color: "#D9EDFF", marginRight: Display.w1(4)}}>{'·'}</TextView>
                    <TextView style={{fontSize: 14, color: "#D9EDFF", marginRight: Display.w1(4)}}>{cityName}</TextView>
                    <Image style={{width: Display.w1(8), height: Display.w1(8)}}
                           source={require('../img/mainhome/down.png')}/>
                </TouchableOpacity>
            </View>
        );
    }

    renderContentView = () => {
        let title = <Image style={{width: Display.w1(120), height: Display.w1(27), resizeMode: 'contain'}}
                           source={require('../img/mainhome/rank_merchant_title.png')}/>;
        return (
            <View style={{backgroundColor: 'transparent', flex: 1}}>
                <View style={{height: Display.w1(140)}}>
                    <View style={[styles.absolute, {width: '100%', height: '100%', top: 0}]}>
                        <Image style={{width: Display.w1(375), height: Display.w1(140)}}
                               source={require('../img/mainhome/merchant_rank_bg.png')}></Image>
                    </View>
                    <TitleBar statusBarIsWhite={true} leftView={this.getBackView('bgWhite')} titleView={title}
                              backgroundColor={'transparent'}/>
                    {this.renderRankView()}
                </View>
                {this.renderMerchantList()}
                {this.rankConditionView()}
            </View>
        );
    }
    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        if (this.state.topHeight == 0) {
            this.setState({topHeight: y + height});
        }
    }

    render() {
        return (
            <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")}
                       renderContentView={this.renderContentView}/>
        );
    }
}

export default MerChantRankList;
