"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    FlatList,
    Dimensions,
    RefreshControl,
} from 'react-native';
import {createMaterialTopTabNavigator} from "react-navigation";
import Toast from "react-native-root-toast";

import MultiView from "../../component/multiview";
import ButtonText from "../../component/ButtonText";
import TextView from "../../component/TextView";
import ImageCache from "../../component/ImageCache";
import PopupTips from "../../component/PopupTips";

import styles from "../../core/styles";
import api from "../../core/api";
import Display from "../../core/Display";
import NavView from "../../core/NavView";
import * as util from "../../core/util";
import MerchantTypePermission from "../../core/util/MerchantTypePermission";
import constant from "../../core/constant";
import * as press from "../../core/press";

import MerchantsChannelRelevantOnSaleItem from "../MerchantsChannelRelevantOnSaleItem";
//import AnalyticsUtil from "../../AnalyticsUtil";
import NomalEmpty from "../../empty/NomalEmpty";
import AgentGoodsPageItem from "../../pages/goodsManage/agent/AgentgoodsPageItem";
import ArrowRight from "../../component/ArrowRight";
import MessagePushServiceReceive from "../../noticemessege/MessagePushServiceReceive";
import MerchantTypeConstant from "../../core/util/MerchantTypeConstant";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


class RelevantGroupSalse extends NavView {

    constructor(props) {
        super(props);

        this.data = api.d.relevantData;
        this.storeCode = null;
        if (api.d.user && api.d.user.merchantCode) {
            this.storeCode = api.d.user.merchantCode;
        }

        this.permissionData = null;
        this.permissionCode = null;
        var params = this.props.navigation.state.params;
        if (params && params.permissionData) {
            this.permissionData = params.permissionData;
            this.permissionCode = params.permissionCode;
        }


        this.state = {
            status: 'content',
            list: [],
            isRefreshing: false,
            typeCode: null,
            selectItemIndex: -1,
        }
        this.pageIndex = 1;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.typeCode = null;
        this.refMap = {};
    }

    componentDidMount() {
        this.load()
    }

    changeType = (type) => {
        this.setState({typeCode: type});
        this.typeCode = type;
        this.load();
    }


    //上拉刷新
    _onRefresh() {
        if (this.state.isLoadMore) {
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll = (event) => {
        if (this.isLoadMore || !this.more || this.state.isRefreshing) {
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

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        )
    }

    renderHeadrView = () => {
        return (
            <View style={{height: Display.w1(15)}}></View>
        )
    }
    renderContentView = () => {
        let str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ?
            <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> :
            <View style={[styles.centerView]}>
                {
                    this.state.list.length > 0 ?
                        <TextView style={[styles.fontNomal14, {padding: Display.w1(15)}]}>没有更多数据了</TextView> : null
                }

            </View>;
        return (
            <View style={[styles.container, {backgroundColor: '#F6F6F6'}]}>
                {/* null/original/inreward/universalRebate  */}
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    ListHeaderComponent={this.renderHeadrView}
                    keyExtractor={this._keyExtractor}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                !this.state.isRefreshing ?
                                    <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/> : null
                            }

                        </TouchableOpacity>
                    }
                    // numColumns={2}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    ListFooterComponent={more}
                    onScroll={this._onScroll.bind(this)}
                />
                <PopupTips ref={(ref) => {
                    this.tipRef = ref;
                }}/>
            </View>
        )
    }

    flatListItem = (data) => {
        if (data) {
            var item = data.item;
            var bShowOp = false;
            let index = data.index;
            if (this.state.selectItemIndex == index) {
                bShowOp = true;
            }

            var bHead = false;
            // if (this.state.list[index - 1]) {
            //     if (this.state.list[index - 1].product.storeCode == item.product.storeCode) {
            //         bHead = true;
            //     }
            // }
            let bFoot = false;
            if (this.state.list[index + 1]) {
                if (this.state.list[index + 1].storeCode == item.storeCode) {
                    bFoot = true;
                }
            }
            return (
                <View key={data.index + '+' + item.id}
                      style={{
                          backgroundColor: 'white',
                          width: Display.w1(343),
                          paddingTop: Display.w1(12),
                          marginLeft: Display.w1(16),
                          borderRadius: Display.w1(10),
                          marginTop: Display.w1(12)
                      }}>
                    {/*<MerchantsChannelRelevantOnSaleItem data={item} sourceType={'agent'} onPressDetail={() => {*/}
                    {/*    if (this.state.selectItemIndex == index) {*/}
                    {/*        this.setState({selectItemIndex: -1});*/}
                    {/*    } else {*/}
                    {/*        this.setState({selectItemIndex: index});*/}
                    {/*    }*/}
                    {/*}} bShowOperationView={bShowOp} cancelAgent={this.cancelProductAgent}/>*/}
                    {this.cancleAgentView(item)}
                    {
                        item.events && item.events.length > 0 ?
                            item.events.map((eventItem, eventIndex) => {
                                return <View key={eventIndex}>
                                    <AgentGoodsPageItem
                                        currentGoodStatus={'代理在售'}
                                        merchantData={this.permissionData}
                                        permissionData={this.permissionData}
                                        permissionCode={this.permissionCode}
                                        data={eventItem}
                                        bHaveHead={bHead}
                                        bHaveFoot={bFoot}
                                        onPress={this.load}
                                        ref={(ref) => {
                                            this.refMap[eventIndex] = ref;
                                        }}
                                    />
                                </View>
                            }) : null

                    }

                </View>
            )
        }
    }
    // 特殊：代理在售
    cancleAgentView = (data) => {
        let agentBg = data.agentUrls && data.agentUrls[0] ? data.agentUrls[0]: data.storeUrls[0]? data.storeUrls[0]: ''
        return (
            <View style={[styles.line, styles.middle,
                {
                    marginBottom: Display.w1(12),
                    width: Display.w1(343),
                    paddingHorizontal: Display.w1(12)
                }
            ]}>
                <Image style={{
                    width: Display.w1(18),
                    height: Display.w1(18),
                    borderRadius: Display.w1(9)
                }}
                       source={api.toSource(agentBg)}/>
                <TouchableOpacity style={[styles.line, styles.middle]}
                                  onPress={press.onPress(this.openProductStore, data)}>
                    <TextView
                        style={{
                            fontSize: 12,
                            color: '#323232',
                            marginLeft: Display.w1(10),
                            marginRight: Display.w1(4),
                            maxWidth: Display.w1(120)
                        }} ellipsizeMode={"tail"} numberOfLines={1}>{data.agentName}</TextView>
                    <ArrowRight width={Display.w1(6)} height={Display.w1(9)} stroke={'#c7c7c7'}/>
                </TouchableOpacity>
                <View style={styles.flex}/>
                <TouchableOpacity style={[styles.line, styles.middle]}
                                  onPress={press.onPress(this.cancelProductAgent, data)}>
                    <Image style={{
                        width: Display.w1(18),
                        height: Display.w1(18),
                        borderRadius: Display.w1(9),
                        marginRight: Display.w1(3)
                    }}
                           source={require('../../img/huanxinIM/IMFailureprompted.png')}/>
                    <TextView style={{fontSize: 11, color: '#FF2D55'}}>取消代理权</TextView>
                </TouchableOpacity>
            </View>
        )
    }

    isChannelStatus = () => {
        if (api.d.user && MerchantTypePermission.merchantHavePermission(api.d.user.merchantType, 'channel') && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA) {
            return true;
        }
        return false;
    }

    // apis
    load = () => {
        if (api.d.user && this.isChannelStatus()) {
            if (!this.data) {
                return;
            }
            if (this.state.isRefreshing) {
                return;
            }
            this.setState({isRefreshing: true});
            this.pageIndex = 1;

            var merchantCode = null;
            if (api.d.user && api.d.user.merchantCode) {
                merchantCode = api.d.user.merchantCode;
            }
            if (this.data.permissionCode) {
                merchantCode = this.data.permissionCode
            }
            let params = {
                pageIndex: this.pageIndex,
                pageLimit: this.pageLimit,
                productCode: this.data.code,
                sourceType: 'agent',
                statuses: JSON.stringify([1]),
                storeCodeExc: merchantCode,
                typeCodes: this.typeCode ? JSON.stringify([this.typeCode]) : null,
            }
            api.getAgentEventPage(params, this.loadSuccess, this.loadError);
        }
    }

    loadMore = () => {
        if (api.d.user && this.isChannelStatus()) {
            if (!this.more) {
                return;
            }
            if (this.isLoadMore) {
                return;
            }
            this.pageIndex = this.pageIndex + 1;
            this.isLoadMore = true;
            var merchantCode = null;
            if (api.d.user && api.d.user.merchantCode) {
                merchantCode = api.d.user.merchantCode;
            }
            if (this.data.permissionCode) {
                merchantCode = this.data.permissionCode
            }
            let params = {
                pageIndex: this.pageIndex,
                pageLimit: this.pageLimit,
                storeCode: this.storeCode,
                statuses: JSON.stringify([1])
            }
            api.productAgentStorePage(params, this.loadSuccess, this.loadErro)
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        console.log('上架代理在售：', data)
        if (data) {
            var list = this.state.list;
            if (data && data.list) {
                if (data.index <= 1) {
                    list = data.list;
                } else if (data.list.length) {
                    list = list.concat(data.list);
                }
            }

            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isLoadMore = false;
            this.setState({list: list, isRefreshing: false, selectItemIndex: -1});
        } else {
            this.more = false;
            this.isLoadMore = false;
            this.setState({isRefreshing: false});
        }
    }

    loadError = (status, resultCode, message, data) => {
        this.more = false;
        this.isLoadMore = false;
        this.setState({isRefreshing: false});
    }
    // data active
    cancelProductAgent = (data) => {
        console.log(data)
        const { agentCode = null, productCode = null  } = data
        if (data &&  agentCode) {
            if (this.tipRef) {
                //操作埋点
                //AnalyticsUtil.eventCount('productSMgrSellAgentCel');
                this.tipRef.show("提示",
                    "是否取消该货源的代理",
                    "取消",
                    "确认",
                    () => {
                        this.setState({status: 'loading'});
                        api.productAgentReject({agentCode: agentCode, productCode: productCode},
                            (status, resultCode, message, data) => {
                                Toast.show('取消代理成功', {
                                    duration: Toast.durations.SHORT,
                                    position: Toast.positions.BOTTOM
                                });
                                this.setState({status: 'content'});
                                this.load();
                            },
                            (status, resultCode, message, data) => {
                                this.setState({status: 'content'});
                                Toast.show('取消代理失败' + message, {
                                    duration: Toast.durations.SHORT,
                                    position: Toast.positions.BOTTOM
                                });
                            }
                        );
                    },
                    () => {
                        this.tipRef.close();
                    });
            }
        }
    }
    // routers
    openProductStore = (data) => {
        if (api.d.user && data && data.agentCode) {
            this.openView('GuideRealEstate', {
                userId: api.d.user.id,
                code: data.agentCode,
            });

            // util.touchRouterWechat(data.agentCode,'home',  {
            //     userId: api.d.user.id,
            //     code: data.agentCode,
            // });

        }
    }
}

export default RelevantGroupSalse;
