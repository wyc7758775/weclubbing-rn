'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';
import {
    View,
    DeviceEventEmitter,
    TouchableOpacity,
    FlatList,
    RefreshControl,
    Image,
    Dimensions,
    Platform,
} from 'react-native';

import Toast from "react-native-root-toast";
import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import NavView from '../core/NavView';
import util from '../core/util';

import MultiView from "../component/multiview/index";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import ArrowRight from "../component/ArrowRight";
import PopupWindow from "../component/PopupWindow";
import constant from "../core/constant";
import Display from "../core/Display";
import MerchantClerkListItem from "./MerchantClerkListItem";
import MerchantClerkSearch from "./MerchantClerkSearch";
import MerchantClertDetail from "./MerchantClertDetail";
import MerchantClerkApplyList from "./MerchantClerkApplyList";
import MerchantClertApply from "./MerchantClertApply";
import ShapeAdd from "../component/ShapeAdd";
import ImageCache from "../component/ImageCache";
import MerchantClerkMineCompany from "./MerchantClerkMineCompany";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";
import MerchantTypePermission from "../core/util/MerchantTypePermission";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//我的名片夹
class MerchantClerk extends NavView {
    constructor(props) {
        super(props);
        this.state = {
            status: "content",
            city: api.d.city,
            list: [],
            isRefreshing: false,
            showEdit: false,
            editArr: ["编辑", "分享"],
            shareShow: false,
            listManager: [],
            wHeight: constant.WINDOW.height,
            heightTop: Display.w1(150),
            showCard: false,
            showMerchantCard: false,
            applyList: [],
            staffCount: 0,
            mineCount: 0,
        };
        this.skip = 0;
        this.limit = 20;
        this.more = true;
        this.isLoadMore = false;
        this.firtLoad = true;

    }

    static defaultProps = {
        bIsMainAddon: false,
    };

    props: {
        bIsMainAddon: PropTypes.bool,
    };

    componentDidMount() {
        this.refreshListener = DeviceEventEmitter.addListener('MerchantClerkEdit', this.refresh);
        this.delListener = DeviceEventEmitter.addListener('MerchantClerkDel', this.refresh);
        this.acptListener = DeviceEventEmitter.addListener('MerchantClerkAccept', this.refresh);
        this.setState({status: "loading"});
        this.clerkApply = DeviceEventEmitter.addListener('clerkApply', this.refresh);
        this.clerkApplyAgree = DeviceEventEmitter.addListener('clerkApplyAgree', this.refresh);
        this.clerkApplyDisagree = DeviceEventEmitter.addListener('clerkApplyDisagree', this.refresh);
        // 解决有时候苹果不刷新问题
        this.mainCardRefresh = DeviceEventEmitter.addListener('MainCardRefresh', this.refresh);

        this.load();
    }

    componentWillUnmount() {
        this.refreshListener.remove();
        this.delListener.remove();
        this.acptListener.remove();

        this.clerkApply.remove();
        this.clerkApplyAgree.remove();
        this.clerkApplyDisagree.remove();

        this.mainCardRefresh.remove();
    }


    refresh = (e) => {
        this.load();
        if (Platform.OS == "android" && this.state.status != "loading" && this.state.isRefreshing == false) {
            this.setState({isRefreshing: true});
        }
    }

    load = () => {
        if (this.state.status == "loading" || this.state.isRefreshing) {
            return;
        }
        this.more = true;
        this.skip = 0;
        //api.clerk_mine_list(this.skip,this.limit,this.clerkListSuccess,this.clerkListError);
        var params = {};
        params.filter = null;
        api.getClerkMineListByFilter(params, this.clerkListSuccess, this.clerkListError);
        //获取我的名片数量
        api.clerk_user_mine_count(this.clerkMineSuccess, this.clerkMineError);
        if (api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA) {
            api.clerk_apply_list(0, 10, this.clerkApplyListSuccess, this.clerkApplyListError);
            //获取职员数量
            api.clerk_user_count(api.d.user.merchantCode, this.clerkStaffSuccess, this.clerkStaffError);
        }
    };

    loadMore = () => {

    };

    /**
     * 获取职员数量
     * @param status
     * @param resultCode
     * @param message
     * @param data
     */
    clerkStaffSuccess = (status, resultCode, message, data) => {
        if (data != null && data != undefined) {
            this.setState({staffCount: data});
        }
    }
    clerkStaffError = (status, resultCode, message, data) => {
    }

    /**
     * 获取自己的名片数量
     * @param status
     * @param resultCode
     * @param message
     * @param data
     */
    clerkMineSuccess = (status, resultCode, message, data) => {
        if (data != null && data != undefined) {
            this.setState({mineCount: data});
        }
    }

    clerkMineError = (status, resultCode, message, data) => {
    }

    clerkApplyListSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({applyList: data});
        } else {
            this.setState({applyList: []});
        }
    }

    clerkApplyListError = (status, resultCode, message, data) => {
    }


    clerkListSuccess = (status, resultCode, message, data) => {
        var arr = [];
        if (data) {
            arr = [];
            var hotArr = [];
            for (var i = 0; i < data.length; i++) {
                if (data[i].merchantCode && data[i].merchantCode != "temporary") {
                    arr.push(data[i]);
                }
            }
            //按热度排序
            var s;
            for (var i = 1; i < arr.length; i++) {
                for (var j = i; j > 0; j--) {
                    if (arr[j].shares > arr[j - 1].shares) {
                        s = arr[j];
                        arr[j] = arr[j - 1];
                        arr[j - 1] = s;
                    }
                }
            }
            api.d.mineMerchantClerkList = arr;
            this.setState({list: arr, status: "content", isRefreshing: false});
        } else {
            this.setState({status: "content", list: [], isRefreshing: false});
        }
        this.firtLoad = false;
    };

    clerkListError = (status, resultCode, message, data) => {
        this.isLoadMore = false;
        this.firtLoad = false;
        this.setState({status: "content", isRefreshing: false});
        Toast.show("获取不到数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    submit = () => {
        this.openView("MerchantClerkSearch", {go_back_key: this.props.navigation.state.key});
    };

    select = (data) => {
        if (data && data.userId && data.userId != api.d.user.id) {
            this.openView("MerchantCardHolderDetails", {data: data});
        } else {
            this.openView("MerchantClertDetail", {data: data, isMine: true});
        }
    }

    moreTouch = (data, imgUrl) => {
        if (data) {
            this.editData = data;
            if (imgUrl) {
                this.clerkImgUrl = imgUrl;
            } else {
                this.clerkImgUrl = data.merchantBgUrls ? data.merchantBgUrls[0] : "";
            }
            this.setState({showEdit: true});
        }

    }
    footView = () => {
        return (
            <TouchableOpacity onPress={() => {
                this.openView("MerchantClerkMineCompany")
            }} style={[styles.middle, styles.center, {height: Display.w1(40)}]}>
                <TextView style={[styles.fontNomal14]}>查看全部名片</TextView>
            </TouchableOpacity>
        )
    }

    _keyExtractor = (item, index) => {
        return "mainMerchant" + item.merchantCode + "index" + index;
    }

    _keyManagerExtractor = (item, index) => {
        return "managerClerk" + item.merchantCode + "index" + index;
    }

    flatListItem = (data) => {
        var item = data.item;
        if (item) {
            return (
                <View>
                    <MerchantClerkListItem key={'a' + item.id} moreTouch={this.moreTouch} onPress={this.select}
                                           data={item} bShowRole={true}/>
                </View>
            )
        }
    }

    flatListManagerItem = (data) => {
        var item = data.item;
        if (item) {
            return (
                <View>
                    <MerchantClerkListItem key={'manager' + item.id} moreTouch={this.moreTouch} onPress={this.select}
                                           data={item} bShowRole={true}/>
                </View>
            )
        }
    }

    _onRefresh() {
        if (this.state.isRefreshing) {
            return;
        }
        this.load();
        if (Platform.OS == "android" && this.state.status != "loading" && this.state.isRefreshing == false) {
            this.setState({isRefreshing: true});
        }
    }


    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        // if(this.state.isRefreshing || !this.more){
        //     return;
        // }
        // let y = event.nativeEvent.contentOffset.y;
        // let height = event.nativeEvent.layoutMeasurement.height;
        // let contentHeight = event.nativeEvent.contentSize.height;
        // if(y+height>=contentHeight-20){
        //     this.loadMore();
        // }
    }

    mechantClerkTop = (data) => {
        if (data) {
            let mName = "我的名字";
            if (data.name) {
                mName = data.name;
            }
            var role = "职位";
            if (data.position) {
                role = data.position;
            }
            var company = "";
            if (data.merchantName) {
                company = data.merchantName;
            }
            var addr = "";
            if (data.addr) {
                addr = data.addr;
            }
            if (data.merchantAddr) {
                if (addr == "") {
                    addr = data.merchantAddr;
                }
            }
            var headimg = require("../img/home/user.png");
            if (data.headimg) {
                headimg = api.toSource(data.headimg);
            }
            var phone = "号码";
            if (data.phone) {
                phone = data.phone;
            }
            return (
                <TouchableOpacity style={[styles.line, styles.middle, {
                    height: Display.w1(100),
                    paddingLeft: Display.w1(10),
                    paddingRight: Display.w1(10),
                }]} onPress={() => {
                    this.openView("MerchantClertDetail", {data: data, isMine: true})
                }}>
                    <View style={[styles.line]}>
                        {
                            data.headimg ?
                                <ImageCache width={Display.w1(60)} height={Display.w1(60)} borderRadius={4}
                                            source={headimg}/>
                                : <Image style={{
                                    tintColor: "#A0A0A0",
                                    width: Display.w1(60),
                                    height: Display.w1(60),
                                    borderRadius: 4
                                }} source={headimg}/>

                        }
                        <View style={{height: Display.w1(60), marginLeft: Display.w1(10), flex: 1}}>
                            <View style={[styles.line, styles.middle]}>
                                <TextView style={{width: Display.w1(150), fontSize: 16, color: '#323232'}}
                                          ellipsizeMode={"tail"} numberOfLines={1}>{mName}</TextView>
                                <View style={[styles.flex]}></View>

                                {
                                    data && data.merchantStatus == 3 ?
                                        <View>
                                            <TextView style={[styles.fontNomal14]}>企业已过期</TextView>
                                        </View> :
                                        <View>
                                            {
                                                data.status == 2 ?
                                                    <TextView style={[styles.fontRed14]}>审核中</TextView> :
                                                    <TouchableOpacity onPress={() => {
                                                        this.openView("MerchantClerkQrcode", {data: data})
                                                    }}>
                                                        <Image source={require("../img/icon/Hpqrcode.png")} style={{
                                                            width: Display.w1(24),
                                                            height: Display.w1(24)
                                                        }}></Image>
                                                    </TouchableOpacity>
                                            }
                                        </View>
                                }

                            </View>
                            <View style={styles.flex}/>
                            <TextView style={{width: Display.w1(230), fontSize: 12, color: '#a0a0a0'}}
                                      ellipsizeMode={"tail"} numberOfLines={1}>{role}</TextView>
                            <View style={styles.flex}/>
                            <TextView style={{width: Display.w1(230), fontSize: 12, color: '#a0a0a0'}}
                                      ellipsizeMode={"tail"} numberOfLines={1}>{company}</TextView>
                        </View>
                    </View>
                </TouchableOpacity>
            )
        }
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        this.setState({status: "content"});
        if (data) {
            this.openView("MerchantClertApply", {data: data, isManage: true});
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
        this.setState({status: "content"});
    }

    addMerchantClerk = () => {
        if (api.d.user && api.d.user.merchantCode) {
            this.setState({status: "loading"})
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        }
    }

    createOccasion = () => {
        if (this.state.list && this.state.list.length > 0) {
            var list = this.state.list;
            var isCreate = true;
            for (var i = 0; i < list.length; i++) {
                if (list[i] && list[i].merchantCode != "temporary") {
                    isCreate = false;
                    break;
                }
            }
            if (isCreate) {
                if (api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA) {
                    this.setState({showMerchantCard: true});
                } else {
                    this.setState({showCard: true});
                }

            } else {
                this.openView("MerchantClerkOccasionNew")
            }
        } else {
            if (api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA) {
                this.setState({showMerchantCard: true});
            } else {
                this.setState({showCard: true});
            }
        }

    }

    merchantClerkView = () => {

        // if(this.firtLoad){
        //     return <View/>
        // }
        var mcount = this.state.mineCount;
        var totalCount = 0;
        var manageView = <TouchableOpacity onPress={this.addMerchantClerk}
                                           style={[styles.middle, styles.center, {height: Display.w1(100)}]}>
            <View style={{justifyContent: 'center', alignItems: 'center', top: 0, bottom: 0, left: 0, right: 0,}}>
                <ShapeAdd width={Display.w1(36)} height={Display.w1(36)} stroke='#999999'/>
            </View>
            <View style={[{margin: Display.w1(16)}]}>
                <TextView style={[styles.fontNomal14]}>请设置您的管理名片</TextView>
            </View>
        </TouchableOpacity>
        var arr = [];
        if (this.state.list && this.state.list.length > 0) {
            for (var i = 0; i < this.state.list.length; i++) {
                if (api.d.user && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA && api.d.user.merchantCode == this.state.list[i].merchantCode) {
                    manageView = this.mechantClerkTop(this.state.list[i]);
                    mcount = mcount - 1;
                } else {
                    arr.push(this.state.list[i]);
                }
                totalCount = totalCount + 1;
            }
        }

        var arrShare = [];
        if (arr.length > 5) {
            for (var i = 0; i < 5; i++) {
                arrShare.push(arr[i]);
            }
        } else {
            arrShare = arr;
        }

        var managerClerk =
            <View style={[styles.centerView, {
                width: Display.w1(345), height: Display.w1(160)
                , marginBottom: Display.w1(16)
                , shadowColor: "rgba(0, 0, 0, 0.16)",
                borderRadius: 6,
                borderColor: "#eeeeee",
                backgroundColor: '#fff',
                shadowOffset: {
                    width: 0,
                    height: 1
                },
                shadowRadius: 2,
                shadowOpacity: 1,
                elevation: 5,
            }]}>
                {manageView}
                <View style={[styles.line, styles.middle, {height: Display.w1(50)}]}>
                    <TouchableOpacity onPress={() => {
                        this.openView("MerchantClerkManager")
                    }} style={[styles.line, styles.middle, styles.center, {flex: 1}]}>
                        <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                               source={require("../img/merchant/elite.png")}></Image>
                        <View style={{width: Display.w1(6)}}></View>
                        <TextView style={[styles.fontBlue14]}>团队成员({this.state.staffCount})</TextView>
                    </TouchableOpacity>
                    <View style={{backgroundColor: "#eeeeee", width: 1, height: Display.w1(30)}}></View>
                    <TouchableOpacity onPress={() => {
                        this.openView("MerchantClerkApplyList", {show: 'show'})
                    }} style={[styles.line, styles.middle, styles.center, {flex: 1}]}>
                        <Image style={{width: Display.w1(20), height: Display.w1(20)}}
                               source={require("../img/merchant/apply_list.png")}></Image>
                        <View style={{width: Display.w1(6)}}></View>
                        <TextView style={[styles.fontBlue14]}>申请列表</TextView>
                        {
                            this.state.applyList.length > 0 ?
                                <View style={[{
                                    backgroundColor: "#fb5c56",
                                    width: Display.w1(8),
                                    height: Display.w1(8),
                                    borderRadius: Display.w1(4)
                                }]}></View> : null
                        }
                    </TouchableOpacity>
                </View>
            </View>;

        //顶部view
        var headView = <View>
            <TouchableOpacity onPress={() => {
                this.openView("MerchantClerkMineCompany")
            }} style={[styles.line, styles.middle, {margin: Display.w1(16)}]}>
                <View style={{flex: 1}}>
                    <TextView style={[styles.fontTitle18]}>管理名片</TextView>
                </View>
                <TextView style={[styles.fontNomal14]}>全部名片({totalCount})</TextView>
                <View style={{width: Display.w1(10)}}></View>
                <ArrowRight/>
            </TouchableOpacity>
            <View style={[styles.line, styles.centerView]}>
                {managerClerk}
            </View>
            <View style={[styles.line, styles.middle, {margin: Display.w1(16)}]}>
                <TextView style={[styles.fontTitle18]}>其他名片</TextView>
            </View>
        </View>
        return (
            <View>
                <FlatList
                    renderItem={this.flatListManagerItem}
                    data={arrShare}
                    ListHeaderComponent={headView}
                    keyExtractor={this._keyManagerExtractor}
                    ListFooterComponent={arr.length > 5 ? this.footView : null}
                    ListEmptyComponent={
                        <View style={[styles.middle, styles.center, {width: constant.WINDOW.width}]}>
                            <Image source={require("../img/empty/clerkEmpty.png")}
                                   style={{width: Display.w1(120), height: Display.w1(120)}}></Image>
                            <View style={[{margin: Display.w1(16)}]}>
                                <TextView style={[styles.fontNomal14]}>暂无其他名片！</TextView>
                            </View>
                        </View>
                    }
                    ref={scrollView => this.scrollView = scrollView}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    //onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                >
                </FlatList>
            </View>
        )
    }

    personalClerkView = () => {
        var arrShare = [];
        if (this.state.list.length > 5) {
            for (var i = 0; i < 5; i++) {
                arrShare.push(this.state.list[i]);
            }
        } else {
            arrShare = this.state.list;
        }
        var headView = <View>
            <TouchableOpacity onPress={() => {
                this.openView("MerchantClerkMineCompany")
            }} style={[styles.line, styles.middle, {margin: Display.w1(16)}]}>
                <View style={{flex: 1}}>
                    <TextView style={[styles.fontTitle18]}>我的名片({this.state.list.length})</TextView>
                </View>
                <TextView style={[styles.fontNomal14]}>全部名片</TextView>
                <View style={{width: Display.w1(10)}}></View>
                <ArrowRight/>
            </TouchableOpacity>
        </View>


        return (
            <View>
                <FlatList
                    renderItem={this.flatListItem}
                    data={arrShare}
                    ListHeaderComponent={headView}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent={this.state.list.length > 5 ? this.footView : null}
                    ref={scrollView => this.scrollView = scrollView}
                    ListEmptyComponent={
                        <View style={[styles.middle, styles.center, {width: constant.WINDOW.width}]}>
                            <Image source={require("../img/empty/clerkEmpty.png")}
                                   style={{width: Display.w1(120), height: Display.w1(120)}}></Image>
                            <View style={[{margin: Display.w1(16)}]}>
                                <TextView style={[styles.fontNomal14]}>您还没加入或入驻一家企业或机构哦</TextView>
                            </View>
                            <TouchableOpacity onPress={() => {
                                this.openView("MerchantClerkSearch")
                            }} style={[styles.centerView, {margin: Display.w1(20)}]}>
                                <View style={[styles.centerView, {
                                    width: Display.w1(240),
                                    height: Display.w1(36),
                                    backgroundColor: global_mainColor.mainColor,
                                    shadowColor: global_mainColor.mainColor,
                                    borderRadius: 6,
                                }]}>
                                    <TextView style={[styles.fontWhite18]}>添加名片</TextView>
                                </View>
                            </TouchableOpacity>
                        </View>
                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    //onScroll={this._onScroll.bind(this)}
                    scrollEventThrottle={50}
                >
                </FlatList>
            </View>
        )
    }

    _onLayout1 = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({wHeight: height});
    }
    _onLayout2 = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.setState({heightTop: height});
    }

    renderContentView = () => {
        var title = "我的名片夹";
        var clerkView = this.personalClerkView();
        if (MerchantTypePermission.isMerchantCheckIn()) {
            clerkView = this.merchantClerkView();
        }
        var rightView = <TouchableOpacity
            style={[styles.paddingTop4, styles.paddingBottom4, styles.paddingRight8, styles.paddingLeft8]}
            onPress={press.onPress(() => {
                this.openView("Scan", {inputType: 1})
            })} activeOpacity={0.6}>
            <Image source={require('../img/scan.png')}
                   style={[{marginRight: 5, width: 18, height: 18, tintColor: '#323232'}]}/>
        </TouchableOpacity>

        return (
            <View onLayout={this._onLayout1} style={styles.container}>
                <View onLayout={this._onLayout2}>
                    {
                        this.props.bIsMainAddon ?
                            <TitleBar dividerHeight={0} titleView={title} rightView={rightView}/>
                            :
                            <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={title}
                                      rightView={rightView}/>
                    }
                    <View style={[styles.centerView, {width: constant.WINDOW.width, marginTop: Display.w1(10)}]}>
                        <TouchableOpacity onPress={() => {
                            this.openView("SearchBusinessCard")
                        }} style={[styles.centerView, {
                            borderRadius: 30,
                            width: Display.w1(330),
                            height: Display.w1(30),
                            backgroundColor: '#f4f4f4'
                        }]}>
                            <View style={[styles.line]}>
                                <View style={{width: Display.w1(6)}}></View>
                                <Image source={require('../img/search.png')}
                                       style={[{width: 16, height: 16, tintColor: '#323232'}]}/>
                                <View style={{width: Display.w1(6)}}></View>
                                <TextView style={[styles.fontNomal14]}>搜索名片信息</TextView>
                            </View>
                        </TouchableOpacity>
                    </View>
                    <View style={[styles.centerView, styles.line, styles.middle, {
                        marginBottom: Display.w1(16),
                        marginTop: Display.w1(26)
                    }]}>
                        <TouchableOpacity onPress={() => {
                            this.openView("MerchantClerkFavorite")
                        }} style={[styles.middle, styles.center, {width: Display.w1(86)}]}>
                            <Image source={require("../img/merchant/clerk_collection.png")}
                                   style={{width: Display.w1(36), height: Display.w1(36)}}/>
                            <View style={[styles.line, styles.marginTop4, styles.center, {width: Display.w1(86)}]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={2}
                                          style={[styles.fontDeep12]}>收藏夹</TextView>
                            </View>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => {
                            this.openView("MerchantClerkBrowsingHistory")
                        }} style={[styles.middle, styles.center, {width: Display.w1(86)}]}>
                            <Image source={require("../img/merchant/clerk_occasion.png")}
                                   style={{width: Display.w1(36), height: Display.w1(36)}}/>
                            <View style={[styles.line, styles.marginTop4, styles.center, {width: Display.w1(86)}]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={2}
                                          style={[styles.fontDeep12]}>浏览记录</TextView>
                            </View>
                        </TouchableOpacity>
                        {/* <TouchableOpacity onPress={this.createOccasion} style={[styles.middle,styles.center,{width:Display.w1(86)}]}>
                            <Image source={require("../img/merchant/clerk_changhe.png")} style={{width:Display.w1(36),height:Display.w1(36)}}/>
                            <View style={[styles.line,styles.marginTop4,styles.center,{width:Display.w1(86)}]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={2} style={[styles.fontDeep12]}>创建场合</TextView>
                            </View>
                        </TouchableOpacity> */}
                        <TouchableOpacity onPress={() => {
                            this.openView("MerchantClerkSearch")
                        }} style={[styles.middle, styles.center, {width: Display.w1(86)}]}>
                            <Image source={require("../img/merchant/clerk_apply.png")}
                                   style={{width: Display.w1(36), height: Display.w1(36)}}/>
                            <View style={[styles.line, styles.marginTop4, styles.center, {width: Display.w1(86)}]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={2}
                                          style={[styles.fontDeep12]}>申请名片</TextView>
                            </View>
                        </TouchableOpacity>
                    </View>
                    <View style={{
                        width: constant.WINDOW.width,
                        height: Display.w1(10),
                        backgroundColor: "#f4f4f4"
                    }}></View>
                </View>

                <View style={{height: this.state.wHeight - this.state.heightTop}}>
                    {clerkView}
                </View>

                {
                    this.state.showCard ?
                        <PopupWindow onClose={() => {
                            this.setState({showCard: false})
                        }} visible={this.state.showCard} mOpacity={1} backgroundColor="#40404030">
                            <View style={[styles.absolute, styles.middle, styles.center, {
                                height: Display.w1(369),
                                width: constant.WINDOW.width
                            }]}>
                                <ImageCache thumbnailRatio={1} resizeMode={"contain"} width={Display.w1(300)}
                                            height={Display.w1(369)}
                                            source={api.toSource("https://weclubbing.oss-cn-shenzhen.aliyuncs.com/static/weclubbing/images/tips.png")}></ImageCache>
                                <View style={[styles.absolute, styles.line, styles.middle, {bottom: Display.w1(2)}]}>
                                    <View style={[styles.line, styles.middle]}>
                                        <TouchableOpacity onPress={() => {
                                            this.setState({showCard: false});
                                            this.openView("MerchantClerkSearch");
                                        }} style={[styles.middle, styles.center]}>
                                            <Image style={{
                                                resizeMode: "contain",
                                                width: Display.w1(120),
                                                height: Display.w1(65)
                                            }} source={require("../img/merchant/settledApply.png")}></Image>
                                        </TouchableOpacity>
                                        <View style={{width: Display.w1(30)}}></View>
                                        <TouchableOpacity onPress={() => {
                                            this.setState({showCard: false});
                                            util.merchantCheckInPage();
                                        }} style={[styles.middle, styles.center]}>
                                            <Image style={{
                                                resizeMode: "contain",
                                                width: Display.w1(120),
                                                height: Display.w1(65)
                                            }} source={require("../img/merchant/settledButton1.png")}></Image>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </PopupWindow> : null
                }

                {
                    this.state.showMerchantCard ?
                        <View style={{
                            position: 'absolute',
                            backgroundColor: '#ffffff',
                            borderRadius: 6,
                            top: (constant.WINDOW.height - 150) / 2,
                            right: (constant.WINDOW.width - Display.w(1000)) / 2,
                            shadowColor: "#000000",
                            shadowOffset: {width: 4, height: 4},
                            shadowOpacity: 1,
                            shadowRadius: 6,
                            elevation: 10,
                        }}>
                            <View style={[{width: Display.w(1000), height: 150}]}>
                                <View style={[styles.centerView, {marginTop: 10}]}>
                                    <TextView>提示</TextView>
                                </View>
                                <View style={[styles.centerView, styles.flex, {
                                    paddingLeft: Display.w1(10),
                                    paddingRight: Display.w1(10)
                                }]}>
                                    <TextView style={{fontSize: 14, color: '#323232'}}>{'创建场合需要申请名片，是否添加名片？'}</TextView>
                                </View>
                                <View style={[styles.line, {marginBottom: 10}]}>
                                    <View style={[styles.flex, styles.centerView]}>
                                        <TouchableOpacity style={[styles.centerView, {
                                            backgroundColor: '#a0a0a0',
                                            width: Display.w(350),
                                            height: 30,
                                            borderRadius: 3
                                        }]}
                                                          onPress={press.onPress(() => {
                                                              this.setState({showMerchantCard: false});
                                                          })}>
                                            <TextView style={{color: '#ffffff'}}>取消</TextView>
                                        </TouchableOpacity>
                                    </View>
                                    <View style={[styles.flex, styles.centerView]}>
                                        <TouchableOpacity style={[styles.centerView, {
                                            backgroundColor: global_mainColor.mainColor,
                                            width: Display.w(350),
                                            height: 30,
                                            borderRadius: 3
                                        }]}
                                                          onPress={() => {
                                                              this.setState({showMerchantCard: false});
                                                              this.addMerchantClerk();
                                                          }}>
                                            <TextView style={{color: '#ffffff'}}>添加</TextView>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        </View>
                        :
                        null
                }
            </View>
        );
    };

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    };
}


export default MerchantClerk;
