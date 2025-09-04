import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    View,
    TouchableOpacity,
    Dimensions,
    ImageBackground,
    Image,
    FlatList,
    RefreshControl,
    Platform,
    Animated,
    DeviceEventEmitter
} from "react-native";
import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import ImageCache from "../../component/ImageCache";
import api from "../../core/api";
import TextView from "../../component/TextView";
import ArrowRight from "../../component/ArrowRight";
import ButtonText from "../../component/ButtonText";
import NomalEmpty from "../../empty/NomalEmpty";
import ShoppingCartEnterIcon from "../../shoppingcart/ShoppingCartEnterIcon";
import LiveRoomRelationStoreList from "../LiveRoomRelationStoreList";
import SendTheBabyItem from "../LiveGoodsItem";
import Orientation from "react-native-orientation";
import util from "../../core/util";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class LiveProductsView extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            shareShow: false,
            keyBoardHeight: 0,
            autoFocusInput: false,
            chatViewShow: false,
            autoIMChatInput: false,
            goodsViewShow: false,
            startPlay: false,
            resolutionType: 1,
            isFocus: false,
            liveTitle: '',
            liveImage: '',
            goodsList: [],
            liveList: [],
            chatroomData: null,
            livePalyUrl: null,
            infodata: null,
            numberCount: 0,
            typeCode: this.typeCode ? [this.typeCode] : null,

            status: 'content',
            contentText: '',
            manageUserId: null,
            dataSources: [],
            dataSourcesList: [],
            dataSourcesHistory: [],
            eventType: 0,
            curOrt: 'PORTRAIT', //默认竖屏 LANDSCAPE：横屏
            loadingName: '努力加载中...',

            merchantCode: null,
            showbottom: false,
            editorType: false,
            resolutionStatus: false,
            refreshLive: true,
            isPermissions: false,
            headimg: '',
            liveLoding: false,
            list: [],
            winWidth: screenW,
            winHeight: api.d.WHEIGHT,
            showEmpty: true,
            recording: false, //是否录音
            stop: false, //录音是否停止
            staff: -1,
            staffApply: -1,
            code: this.code,
            userId: this.userId,
            folderstatus: false,
            showMoreView: false,
            mapViewData: null,
            htmlMapViewstatus: false,
            filedata: null,
            filestatus: false,
            pan: new Animated.ValueXY(),
            relationStoreList: [],       //关联企业列表
            relationStoreListShow: false,   //关联企业选择列表
            curSelectRelationStore: null,        //当前选中的关联企业数据
            typeList: [],    //分类list
            categoryCode: null,
            goodsViewCurShowType: 'goods',       //商品view中显示的tab goods：全部商品， merchant：企业列表
            moveValue: new Animated.Value(0),
            chatBottom: 0,
            visible:false,
            merchanStatus:false,
            merchanData:null,
            isPointPlay:false, // 是否是点播
            openBarrage:true,
            playTypeData:null,
            endTitle:'直播已结束',
            showAlert:false,
            alertData:null,
        }

        this.id = 0;
        this.sendComplete = true;
        this.AudioType = 0;

        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;

        this.skip = 0;
        this.limit = 10000;
        this.liveTag = 0;
        this.touchEnble = null,
        this.goodsMore = false;
        api.d.search = '';
        this.presentState = false;
        this.mNetStatusEvent = null;
        this.mMessageEvent = null;
        this.chatCurrentPage = 1;

        this.dataSources = [];
        this.dataSourcesList = [];
        this.dataSourcesHistory = [];

        this.demandChange = 0; //记录点播状态
        this.openToMonitor = 0; // 是否监听直播回调，录播不监听
    }

    componentDidMount() {
        const { code } = this.props;
        //获取直播间关联企业
        this.state.curSelectRelationStore = null;
        if (api.d.user && api.d.user.id) {
            api.getProduct_agent_relationstorelist({
                userId: api.d.user.id,
                storeCode: code
            }, this.getRelationstorelistSuccess, this.getRelationstorelistError);
        }
        this.testStaff(code);
        this.loadEventTypeList();
        //this.reload();
    }

    load = () => {
        const { code } = this.props;
        if (code){
            if (this.isRefreshing) {
                return;
            }
            this.isRefreshing = true;
            this.pageIndex = 0;
            let eventParams = {};
            // 商家名片商品
            eventParams.storeCode = code;
            eventParams.pageIndex = this.pageIndex;
            eventParams.pageLimit = this.pageLimit;
            //分类
            if (this.state.categoryCode !== null) {
                eventParams.categoryCode = this.state.categoryCode;
            }
            //关系
            if (this.state.relationStoreList.length > 0 && this.state.curSelectRelationStore) {
                if (code != this.state.curSelectRelationStore.code) {
                    eventParams.productStoreCode = code;
                    eventParams.storeCode = this.state.curSelectRelationStore.code;
                }
            }
            if (Platform.OS === "ios" && api.d.event_hidden == 1) {
                eventParams.excludedProductTypeCodes = JSON.stringify(['virtual']);
                eventParams.hidden = 0;
            }
            api.internalRewardEventPage(eventParams, this.eventPageSuccess, this.eventPageError);
            this.setState({status: 'loading'});
        }
    };

    loadMore = () => {
        const { code } = this.props;
        if (code){
            if (!this.goodsMore) {
                return;
            }
            if (this.isLoadMore) {
                return;
            }
            this.pageIndex = this.pageIndex + 1;
            this.isLoadMore = true;

            let eventParams = {};
            // 商家名片商品
            eventParams.storeCode = code;
            eventParams.pageIndex = this.pageIndex;
            eventParams.pageLimit = this.pageLimit;
            //分类
            if (this.state.categoryCode !== null) {
                eventParams.categoryCode = this.state.categoryCode;
            }
            //关系
            if (this.state.relationStoreList.length > 0 && this.state.curSelectRelationStore) {
                if (code != this.state.curSelectRelationStore.code) {
                    eventParams.productStoreCode = code;
                    eventParams.storeCode = this.state.curSelectRelationStore.code;
                }
            }
            if (Platform.OS === "ios" && api.d.event_hidden == 1) {
                eventParams.excludedProductTypeCodes = JSON.stringify(['virtual']);
                eventParams.hidden = 0;
            }
            api.internalRewardEventPage(eventParams, this.eventPageSuccess, this.eventPageError);
            this.setState({status: 'loading'});
        }
    };

    eventPageSuccess = (status, resultCode, message, data) => {
        if (data) {
            let list = this.state.goodsList;
            if (data && data.list && data.list.length > 0) {
                console.warn(data.list.length)
                if (data.index <= 1) {
                    list = data.list;
                } else if (data.list.length) {
                    list = list.concat(data.list);
                }
            } else {
                if (data.index <= 1) {
                    list = [];
                }
            }
            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.goodsMore = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;

            for (var i = 0; i < list.length; i++) {
                list[i]['index'] = i;
            }

            if (list.length == 0) {
                this.setState({goodsList: list, status: 'nothing'});
            } else {
                this.setState({goodsList: list, status: 'content'});
            }

        } else {
            this.goodsMore = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status: 'content'});
        }
    };

    eventPageError = (status, resultCode, message, data) => {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status: 'content'});
    }

    //分类列表
    loadEventTypeList = () => {
        const { code } = this.props;
        if (code) {
            let params = {};
            params.storeCode = code;
            params.countEvent = 0;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            params.typeCodes = JSON.stringify(['inreward']);
            if (this.state.relationStoreList.length > 0 && this.state.curSelectRelationStore) {
                if (code != this.state.curSelectRelationStore.code) {
                    params.productStoreCode = code;
                    params.storeCode = this.state.curSelectRelationStore.code;
                }
            }
            api.eventType_eventTypeListget(params, this.loadEventTypeListSuccess, this.loadEventTypeListError);
        }
    }

    loadEventTypeListSuccess = (status, resultCode, message, data) => {
        if (data && data.typeList) {

            let categoryCode = null;
            let tempTypeList = [...[{name: '全部商品', code: null}], ...data.typeList, ...[{name: '其他', code: 0}]]
            if (tempTypeList.length > 0) {
                if (this.state.categoryCode !== null) {
                    for (var i = 0; i < tempTypeList.length; i++) {
                        if (this.state.categoryCode == tempTypeList[i].code) {
                            categoryCode = tempTypeList[i].code;
                            break;
                        }
                    }
                }
            }
            this.setState({typeList: tempTypeList, categoryCode: categoryCode});
        }
    }

    loadEventTypeListError = (status, resultCode, message, data) => {
    }

    getMerchantUserCode = () => {
        const { code } = this.props;
        this.load();
        this.loadEventTypeList();
        if (this.state.curSelectRelationStore) {
            api.merchantInfoEvent({merchantCode: this.state.curSelectRelationStore.code}, (status, resultCode, message, data) => {
                if (data && data.userCode) {
                    this.storeUserCode = data.userCode;
                }
            }, null);
        } else {
            if (code) {
                api.merchantInfoEvent({merchantCode: code}, (status, resultCode, message, data) => {
                    if (data && data.userCode) {
                        this.storeUserCode = data.userCode;
                    }
                }, null);
            }
        }
    }

    //检测是否是职员
    testStaff = (code) => {
        if (code) {
            if (api.d.user && api.d.user.id) {
                api.clerk_apply_check_status(code, api.d.user.id, (status, resultCode, message, data) => {
                    this.setState({staffApply: data});
                    //不是企业员工的话获取店家code
                }, () => {
                })

                //获取直播间关联企业
                // this.state.curSelectRelationStore = null;
                this.setState({
                    curSelectRelationStore: null
                })
                api.getProduct_agent_relationstorelist({
                    userId: api.d.user.id,
                    storeCode: code
                }, this.getRelationstorelistSuccess, this.getRelationstorelistError);
            }
        } else {
            if (api.d.user && api.d.user.id) {
                api.clerk_apply_check_status(code, api.d.user.id, (status, resultCode, message, data) => {
                    this.setState({staffApply: data});
                    //不是企业员工的话获取店家code
                }, () => {
                })
                //获取直播间关联企业
                // this.state.curSelectRelationStore = null;
                this.setState({
                    curSelectRelationStore: null
                })
                api.getProduct_agent_relationstorelist({
                    userId: api.d.user.id,
                    storeCode: code
                }, this.getRelationstorelistSuccess, this.getRelationstorelistError);
            }
        }

    }

    getRelationstorelistSuccess = (status, resultCode, message, data) => {
        if (data) {
            var list = [];
            for (var i = 0; i < data.length; i++) {
                if (api.d.user && api.d.user.id && data[i].merchant && api.d.user.id == data[i].merchant.userId) {
                    //自己的店排在最前面
                    list.splice(0, 0, data[i]);
                } else {
                    list.push(data[i]);
                }
            }

            this.setState({relationStoreList: list});

            //选择默认的店 要有商品
            let relationStore = null;
            if (list.length > 0) {
                for (let i = 0; i < list.length; i++) {
                    if (list[i].merchant && list[i].eventNum) {
                        relationStore = list[i].merchant;
                        break;
                    }
                }
            }
            this.setState({curSelectRelationStore: relationStore}, () => {
                this.getMerchantUserCode();
            });
        } else {
            this.getMerchantUserCode();
        }
    }

    getRelationstorelistError = (status, resultCode, message, data) => {
        this.getMerchantUserCode();
    }
    // showGoodsView = () => {
    //     this.setState({goodsViewShow: true, goodsViewCurShowType: 'goods'});
    // }

    reload = () => {
        this.loadEventTypeList();
        // this.load();
        this.getMerchantUserCode();
    }

    getRelationStoreListView = (data) => {
        const { winWidth, winHeight, curOrt, cancelGoodsView } = this.props;
        return (
            <LiveRoomRelationStoreList list={this.state.relationStoreList}
                                       curSelectMerchant={this.state.curSelectRelationStore}
                                       curScreenOrt={curOrt} type={data.type}
                                       onPressSelect={(merchantData) => {
                                           if (merchantData) {
                                               if (this.state.curSelectRelationStore && this.state.curSelectRelationStore.code) {
                                                   if (this.state.curSelectRelationStore.code !== merchantData.code) {
                                                       this.state.curSelectRelationStore = merchantData;
                                                       this.reload();
                                                   }
                                                   this.setState({goodsViewCurShowType:'goods'});
                                               }else {
                                                   this.state.curSelectRelationStore = merchantData;
                                                   this.reload();
                                                   this.setState({goodsViewCurShowType:'goods'});
                                               }
                                           }
                                       }}/>
        );
    }

    IsShowRelationStoreList = () => {
        //有两家店来选的时候才显示
        if (this.state.relationStoreList.length > 1) {
            return true;
        }
        return false;
    }

    goodsViewTitle = () => {
        const { winWidth, winHeight, curOrt, cancelGoodsView } = this.props;
        let cuWinWidth = curOrt == 'PORTRAIT' ? winWidth : Display.w1(296);
        let bShowRelationStoreList = this.IsShowRelationStoreList();
        if (bShowRelationStoreList) {
            return (
                <View style={{
                    width: cuWinWidth,
                    paddingHorizontal: Display.w1(16),
                    backgroundColor: curOrt == 'PORTRAIT' ? '#ffffff' : '#000000',
                    borderTopLeftRadius: curOrt == 'PORTRAIT' ? 12 : 0,
                    borderTopRightRadius: curOrt == 'PORTRAIT' ? 12 : 0,
                }}>
                    <View style={[styles.editLine, {height:Display.w1(48), marginTop:Display.w1(12)}]}>
                        {
                            this.state.curSelectRelationStore ?
                                <View style={[styles.editLine]}>
                                    <Image style={{width:Display.w1(20), height:Display.w1(20), borderRadius:4}} source={api.toSource(this.state.curSelectRelationStore.headimg)}/>
                                    <TextView style={{marginLeft:Display.w1(8), color:curOrt == 'PORTRAIT' ? '#37424D' : '#FFF', fontSize:16, maxWidth:curOrt == 'PORTRAIT' ? Display.w1(160) : Display.w1(120)}} numberOfLines={1}>{this.state.curSelectRelationStore.name}</TextView>
                                </View>
                                :null
                        }
                        <View style={styles.flex}/>
                        <TouchableOpacity style={[styles.editLine]} onPress={press.onPress(() => {
                            this.setState({goodsViewCurShowType: 'merchant'});
                        })}>
                            <TextView style={{fontSize:14, color:global_mainColor.mainColor, marginRight:Display.w1(4)}}>更换企业</TextView>
                            <ArrowRight/>
                        </TouchableOpacity>
                    </View>
                    <View style={{backgroundColor:'#EEEEEE', height:1, width:Display.w1(359)}}/>
                </View>
            );
        }else {
            return (
                <View style={{
                    width: cuWinWidth,
                    backgroundColor: curOrt == 'PORTRAIT' ? '#ffffff' : '#000000',
                    borderTopLeftRadius: curOrt == 'PORTRAIT' ? 12 : 0,
                    borderTopRightRadius: curOrt == 'PORTRAIT' ? 12 : 0,
                    height:Display.w1(12),
                }}/>
            )
        }
    }

    //上拉刷新
    _onRefresh() {
        if (this.isRefreshing) {
            return;
        }
        this.reload();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if (this.isRefreshing || this.isLoadMore) {
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.loadMore();
        }
    }

    _keyExtractor = (item, index) => {
        return "index" + index;
    }

    changeEventType = (code) => {
        this.setState({categoryCode: code}, () => {
            var index = 0;
            for (var i = 0; i < this.state.typeList.length; i++) {
                if (code == this.state.typeList[i].code) {
                    index = i;
                    break;
                }
            }
            if (this.categoryScrollView) {
                var params = {};
                params.animated = true;
                params.index = index;
                params.viewPosition = 0;
                this.categoryScrollView.scrollToIndex(params);
            }
            this.reload();
        });
    }

    flatListCategoryItem = (data) => {
        var item = data.item;
        let bSelect = this.state.categoryCode === item.code;
        return (
            <TouchableOpacity style={[styles.centerView, {
                height: Display.w1(28),
                maxWidth: Display.w1(150),
                minWidth: Display.w1(72),
                paddingLeft: Display.w1(10),
                paddingRight: Display.w1(10),
                borderRadius: 14,
                marginRight: Display.w1(12),
                backgroundColor: bSelect ? global_mainColor.mainColor : "#f4f4f4",
            }]} onPress={press.onPress(this.changeEventType, item.code)}>
                <TextView style={{fontSize: 12, color: bSelect ? "#ffffff" : "#202020"}}
                          numberOfLines={1}>{item.name}</TextView>
            </TouchableOpacity>
        );
    }

    renderTypeScrollView = () => {
        return (
            <FlatList horizontal={true} showsHorizontalScrollIndicator={false} style={{marginRight: Display.w1(36)}}
                      renderItem={this.flatListCategoryItem}
                      keyExtractor={(item, index) => {
                          return "index" + index + 'code' + item.code;
                      }}
                      data={this.state.typeList}
                      ListFooterComponent={
                          <View style={{height:Display.w1(20)}}/>
                      }
                      ListEmptyComponent={
                          <TouchableOpacity style={[styles.centerView]}>
                              {
                                  !this.isRefreshing ?
                                      <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/> : null
                              }

                          </TouchableOpacity>
                      }
                      onScrollToIndexFailed={()=>{}}
                      ref={(ref) => {
                          if (!this.categoryScrollView) {
                              this.categoryScrollView = ref
                          }
                      }}
            />
        );
    }

    getRoomClerkCode = () => {
        let clerk_node = null;
        if (this.state.staffApply == 0 || this.state.staffApply == 1 || this.state.staffApply == 2) {
            clerk_node = api.d.user.code;
        } else {
            clerk_node = this.storeUserCode;
        }
        return clerk_node;
    }

    selectedOnPress = (data) => {
        const { selectedOnPressCallback, code, chatroomId } = this.props;
        if (data) {
            selectedOnPressCallback && selectedOnPressCallback();
            let clerk_node = this.getRoomClerkCode();
            let scene = 'live';
            let sceneDT = code;
            if (data && data.product && data.product.typeCode && data.product.typeCode && data.code){
                let externData = data.product.typeCode === 'estate'?  {
                    eventCode: data.code,
                    clerk_code: clerk_node,
                }: {}
                let options = Object.assign({data: data,liveWH: {'winWidth': screenW, 'winHeight': screenH},clerk_node:clerk_node,scene:scene, sceneDT:sceneDT,}, externData )

                if(data.merchant){
                    util.touchRouterWechat(data.merchant.code, 'event', options);
                }else{
                    DeviceEventEmitter.emit('NavView', {
                        func: 'navigate',
                        name: util.judgeIsEstate(data.product.typeCode),
                        options: options
                    })
                }
                // DeviceEventEmitter.emit('NavView', {
                //     func: 'navigate',
                //     name: util.judgeIsEstate(data.product.typeCode),
                //     options: options
                // })
            }
        }
    }

    openAllTypes = () => {
        const { code } = this.props;
        if (code) {
            let merchantCode = code;
            if (this.state.relationStoreList.length > 0 && this.state.curSelectRelationStore) {
                if (code != this.state.curSelectRelationStore.code) {
                    merchantCode = this.state.curSelectRelationStore.code;
                }
            }
            let params = {};
            params.storeCode = merchantCode;
            params.countEvent = 1;
            params.excludeEmpty = 1;
            params.statuses = JSON.stringify([1]);
            params.productStatuses = JSON.stringify([1]);
            params.typeCodes = JSON.stringify(['inreward']);
            if (this.state.relationStoreList.length > 0 && this.state.curSelectRelationStore) {
                if (code != this.state.curSelectRelationStore.code) {
                    params.productStoreCode = code;
                    params.storeCode = this.state.curSelectRelationStore.code;
                }
            }
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantCardCategorySelectPage', options: {
                    merchantCode: merchantCode,
                    onPressItemFunc: this.changeEventType,
                    eventTypeParams: params,
                    bShowAllCategory: true,
                    bShowNoneCategory: true,
            }});
        }
    }

    flatListItem = (data) => {
        const { curOrt, sendOnPress } = this.props;
        if (data) {
            let item = data.item;
            return (
                <View key={data.index}>
                    <SendTheBabyItem data={item} onPress={this.selectedOnPress} sendOnPress={sendOnPress}
                                     curOrt={curOrt} shoppingCartOnPress={this.selectedOnPress}
                                     index={data.index} typeView={'paly'}/>
                    {
                        curOrt == 'PORTRAIT' ?
                            <View style={[styles.flex,{height: 1,backgroundColor: '#BBBBBB',marginLeft: Display.w1(16), marginRight: Display.w1(16), opacity: 0.34}]}/>
                            :
                            null
                    }
                </View>
            );
        }
    }

    goodsView = () => {
        const { winWidth, winHeight, curOrt, cancelGoodsView } = this.props;
        let cuWidth = curOrt == 'PORTRAIT' ? winWidth : Display.w1(296);
        let str = this.isLoadMore ? "正在加载" : "点击加载更多";
        let more = this.goodsMore ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore}
                                                                                             label={str}/></View> : null;
        return (
            <View style={[styles.flex]}>
                {
                    curOrt == 'PORTRAIT' ?
                        <TouchableOpacity style={[{width: cuWidth, flex: 1}]}
                                          onPress={press.onPress(cancelGoodsView)}>
                        </TouchableOpacity> : null
                }
                <View style={{height: curOrt == 'PORTRAIT' ? '75%' : '100%'}}>
                    {this.goodsViewTitle()}
                    {
                        this.state.goodsViewCurShowType == 'goods' ?
                            <View style={[{
                                width: cuWidth,
                                flex:1,
                                backgroundColor: '#ff6767'
                            }]}>
                                {
                                    this.state.typeList.length > 2 ?
                                        <View style={{backgroundColor: curOrt == 'PORTRAIT' ? '#ffffff' : '#000000'}}>
                                            <View style={{
                                                marginLeft: Display.w1(16),
                                                marginRight: Display.w1(16),
                                                marginVertical: Display.w1(13),
                                            }}>
                                                {this.renderTypeScrollView()}
                                                <TouchableOpacity style={[styles.absolute, {right: 0}]} activeOpacity={1}
                                                                  onPress={press.onPress(this.openAllTypes)}
                                                >
                                                    <View style={[styles.bottom, styles.center, {height: Display.w1(28)}]}
                                                    >
                                                        {
                                                            curOrt == 'PORTRAIT' ?
                                                                <Image
                                                                    style={{width: Display.w1(20), height: Display.w1(20)}}
                                                                    source={require('../../img/icon/allType.png')}/>
                                                                :
                                                                <Image style={{
                                                                    width: Display.w1(20),
                                                                    height: Display.w1(20),
                                                                    tintColor: '#fff'
                                                                }} source={require('../../img/icon/allType.png')}/>
                                                        }
                                                    </View>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                        : null
                                }
                                <View style={[styles.container, {backgroundColor: curOrt == 'PORTRAIT' ? '#ffffff' : '#000000'}]}>
                                    {
                                        this.state.status == "nothing" ?
                                            <NomalEmpty noticeString={'努力搜索完成，但列表空空如也'}/>
                                            :
                                            <FlatList
                                                removeClippedSubviews={true}
                                                renderItem={this.flatListItem}
                                                data={this.state.goodsList}
                                                keyExtractor={this._keyExtractor}
                                                ListFooterComponent={more}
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
                                </View>
                            </View>
                            : null
                    }
                    {
                        this.state.goodsViewCurShowType == 'merchant' ?
                            this.getRelationStoreListView({type: 'goods'})
                            : null
                    }
                </View>
                {
                    curOrt == 'PORTRAIT' ?
                        <View style={[styles.absolute, styles.middle, {bottom: Display.w1(76), right: Display.w1(10)}]}>
                            <ShoppingCartEnterIcon
                                width={Display.w1(58)} height={Display.w1(58)}
                                Image={
                                    <Image source={require("../../img/icon/liveShopCard.png")}
                                           style={{width: Display.w1(58), height: Display.w1(58)}}/>
                                }
                                redPostion={[-4, 36]}
                            />
                            {/*<View style={[styles.absolute, styles.centerView, {bottom: Display.w1(8), width: '100%'}]}>*/}
                            {/*    <TextView style={{fontSize: 10, color: global_mainColor.mainColor}} numberOfLines={1}>{'购物车'}</TextView>*/}
                            {/*</View>*/}
                        </View>
                        : null
                }
            </View>
        );
    }

    render() {
        const { winWidth, winHeight, curOrt, cancelGoodsView } = this.props;
        return (
            <View style={[styles.absolute, styles.line, {
                width: winWidth,
                height: winHeight,
                zIndex: 11
            }]}>
                <View style={[{
                    width: curOrt == 'PORTRAIT' ? winWidth : Display.w1(296),
                    height: winHeight
                }]}>
                    {
                        this.goodsView()
                    }
                </View>
                {
                    curOrt != 'PORTRAIT' ?
                        <TouchableOpacity style={[{
                            width: winWidth / 2,
                            height: winHeight,
                            zIndex: 11
                        }]} onPress={press.onPress(cancelGoodsView)}>

                        </TouchableOpacity> : null
                }
            </View>
        );
    }
}
export default LiveProductsView;

LiveProductsView.propTypes = {
    code:PropTypes.string,
    curOrt:PropTypes.string,
    winWidth:PropTypes.number,
    winHeight:PropTypes.number,
    cancelGoodsView:PropTypes.func,
    selectedOnPressCallback:PropTypes.func,
    sendOnPress:PropTypes.func,
    chatroomId:PropTypes.string,
}
LiveProductsView.defaultProps = {
    code:null,
    curOrt:'PORTRAIT',
    winWidth:screenW,
    winHeight:screenH,
    cancelGoodsView:null,
    selectedOnPressCallback:null,
    sendOnPress:null,
    chatroomId:''
}
