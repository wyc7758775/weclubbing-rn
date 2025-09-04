/**
 * 2021.5.28 删除了仓储的注释的部分内容
 */
import React from 'react';
import {
    View,
    RefreshControl,
    ScrollView,
    TouchableOpacity, Image
} from 'react-native';
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import api from "../core/api";
import Display from "../core/Display";
import TextView from "../component/TextView";
import constant from "../core/constant";
import PermissionEnterIcons from "./PermissionEnterIcons";
import ArrowRight from "../component/ArrowRight";
import Divider from "../component/Divider";
import IMMerchantClerksManager from "../huanxinim/IMMerchantClerksManager";
import ShareInvitationStaff from "../ShareInvitationStaff";
import util from "../core/util";
import PermissionOrderDeliver from "./PermissionOrderDeliver";
import PermissionOrderUnDeliver from "./PermissionOrderUnDeliver";
import PopupWindow from "../component/PopupWindow";
import * as press from "../core/press";
import Toast from "react-native-root-toast";
import ProductSourceList from "../group/ProductSourceList";
import ActivityAndProductNew from "../pages/goodsManage/selfSell/ActivityAndProductNew";
import ProductSourceNew from "../channel/ChannelSourceManagement/ProductSourceNew";
import configureStore from '../core/redux/store/Store';

class PermissionMerchantManager extends NavView {

    constructor(props) {
        super(props);
        this.data = null;
        const params = this.props.navigation.state.params;
        if (params && params.data) {
            this.data = params.data;
        }
        console.log('0000:', this.data)
        this.state = {
            list: [],
            isRefreshing: false,
            clerkShow: false,
            showPopup: false,
            merchantData: null,
            permissions: params.permissions || []
        };

        this.screenH = constant.WINDOW.height;

    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount() {
    }

    static defaultProps = {
        type: null,
    };

    props: {
        type: any,
    };

    load = () => {
        if (this.data && api.d.user) {
            this.setState({status: 'loading'});
            api.biz_user_merchant_permission_list(this.data.code, api.d.user.id, this.loadSuccess, this.loadError);
            api.merchantInfo(this.data.code, this.infoSuccess, this.infoError);
        }
    };

    loadSuccess = (status, resultCode, message, data) => {
        this.setState({status: 'content'});
        if (data) {
            this.setState({list: data});
        }
    };
    loadError = (status, resultCode, message, data) => {
        this.setState({status: 'content'});
    };

    infoSuccess = (status, resultCode, message, data) => {
        console.log('1111:', data)
        if (data) {
            this.setState({merchantData: data});
        }

    }
    //上拉刷新
    _onRefresh = () => {
        if (this.isLoadMore || this.state.isRefreshing) {
            return;
        }
        this.load();
    }

    //仓储货源管理
    warehouseSourceItem = () => {
        return (
            <View style={{
                backgroundColor: "#ffffff",
                borderRadius: 6,
                paddingLeft: Display.w1(15),
                paddingRight: Display.w1(15),
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
                marginTop: Display.w1(15)
            }}>
                <View style={[styles.line, styles.middle, {height: Display.w1(55)}]}>
                    <Image style={{width: Display.w1(20), height: Display.w1(20), marginRight: Display.w1(10)}}
                           source={require('../img/merchant/permission/storageSource.png')}></Image>
                    <TextView style={[styles.fontBlue14]}>货源管理</TextView>
                </View>
                <View>
                    <Divider/>
                    <TouchableOpacity onPress={() => {
                        if (this.data && this.data.code) {
                            this.openView('MerchantsChannelSourceManagement', {
                                isShowProductStatusMenus: true,
                                permissionCode: this.data.code,
                                merchantData: this.state.merchantData
                            });
                        }
                    }} style={[styles.line, styles.middle, {height: Display.w1(60)}]}>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={[styles.fontDeepMid14, {marginRight: Display.w1(10)}]}>货源列表</TextView>
                        </View>
                        <View style={{flex: 1}}></View>
                        <ArrowRight strokeWidth={2} stroke={"#a0a0a0"}/>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }

    activityTypeSelect = (type, productType) => {
        if (this.state.merchantData) {
            if (productType == 'VirtualProduct') {
                this.openView('ActivityAndProductNewVirtual', {
                    activityType: type,
                    merchantData: this.state.merchantData
                })
            } else if (productType == 'EntityProduct') {
                this.openView('ActivityAndProductNew', {activityType: type, merchantData: this.state.merchantData});
            }
        } else {
            Toast.show('获取商家信息失败，已重新获取，请稍后再试！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            api.merchantInfo(this.data.code, this.infoSuccess, this.infoError);
        }

    }

    soldItem = () => {
        return (
            <View style={{
                backgroundColor: "#ffffff",
                borderRadius: 6,
                paddingLeft: Display.w1(15),
                paddingRight: Display.w1(15),
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
                marginTop: Display.w1(15)
            }}>
                <View style={[styles.line, styles.middle, {height: Display.w1(55)}]}>
                    <Image style={{width: Display.w1(20), height: Display.w1(20), marginRight: Display.w1(10)}}
                           source={require('../img/merchant/permission/saleManage.png')}></Image>
                    <TextView style={[styles.fontBlue14]}>商品管理</TextView>
                </View>
                <TouchableOpacity onPress={() => {
                    if (this.data && this.data.code) {
                        this.openView('PageSelfGoods', {
                            permissionData: this.state.merchantData,
                            permissionCode: this.data.code,
                            showTitle: true
                        });
                    }
                }} style={[styles.line, styles.middle, {height: Display.w1(60)}]}>
                    <View>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={[styles.fontDeepMid14, {marginRight: Display.w1(10)}]}>自卖商品</TextView>
                        </View>
                    </View>
                    <View style={{flex: 1}}></View>
                    <ArrowRight strokeWidth={2} stroke={"#a0a0a0"}/>
                </TouchableOpacity>

                <Divider/>
                <TouchableOpacity onPress={() => {
                    if (this.state.merchantData) {
                        this.openView('PageAgentGoods', {
                            permissionData: this.state.merchantData,
                            permissionCode: this.state.merchantData.code,
                            showTitle: true
                        });
                    }
                }} style={[styles.line, styles.middle, {height: Display.w1(60)}]}>
                    <View>
                        <View style={[styles.line, styles.middle]}>
                            <TextView style={[styles.fontDeepMid14, {marginRight: Display.w1(10)}]}>代理商品</TextView>
                        </View>
                    </View>
                    <View style={{flex: 1}}></View>
                    <ArrowRight strokeWidth={2} stroke={"#a0a0a0"}/>
                </TouchableOpacity>
            </View>
        )
    }

    orderItem = () => {

        return (
            <View style={{
                backgroundColor: "#ffffff",
                borderRadius: 6,
                paddingLeft: Display.w1(15),
                paddingRight: Display.w1(15),
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
                marginTop: Display.w1(15)
            }}>
                <View style={[styles.line, styles.middle, {height: Display.w1(55)}]}>
                    <Image style={{width: Display.w1(20), height: Display.w1(20), marginRight: Display.w1(10)}}
                           source={require('../img/merchant/permission/orderManage.png')}></Image>
                    <TextView style={[styles.fontBlue14]}>订单管理</TextView>
                    <View style={{flex: 1}}></View>
                    <TouchableOpacity onPress={() => {
                        if (this.data && this.data.code) {
                            this.openView('PermissionOrderFinish', {permissionCode: this.data.code});
                        }
                    }}>
                        <TextView style={[styles.fontDeepMid14]}>完成订单</TextView>
                    </TouchableOpacity>
                </View>
                <View style={[styles.line, {height: Display.w1(67)}]}>
                    <TouchableOpacity onPress={() => {
                        if (this.data && this.data.code) {
                            this.openView('OrderMerchantManagePage', {
                                permissionPageKey: 'orderManagerPayTab',
                                permissionCode: this.data.code
                            });
                        }
                    }} style={[styles.centerView, {flex: 1}]}>
                        <Image style={{width: Display.w1(27), height: Display.w1(27)}}
                               source={require('../img/merchant/permission/orderUnSend.png')}></Image>
                        <TextView style={[styles.fontDeep12, {marginTop: 5}]}>待发货</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => {
                        if (this.data && this.data.code) {
                            this.openView('OrderMerchantManagePage', {
                                permissionPageKey: 'orderManagerUnUsedTab',
                                permissionCode: this.data.code
                            });
                        }
                    }} style={[styles.centerView, {flex: 1}]}>
                        <Image style={{width: Display.w1(27), height: Display.w1(27)}}
                               source={require('../img/merchant/permission/orderUnUsed.png')}></Image>
                        <TextView style={[styles.fontDeep12, {marginTop: 5}]}>待核销</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => {
                        if (this.data && this.data.code) {
                            this.openView('OrderMerchantManagePage', {
                                permissionPageKey: 'orderManagerUnTakeTab',
                                permissionCode: this.data.code
                            });
                        }
                    }} style={[styles.centerView, {flex: 1}]}>
                        <Image style={{width: Display.w1(27), height: Display.w1(27)}}
                               source={require('../img/merchant/permission/orderUnTake.png')}></Image>
                        <TextView style={[styles.fontDeep12, {marginTop: 5}]}>待收货</TextView>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => {
                        if (this.data && this.data.code) {
                            this.openView('OrderMerchantManagePage', {
                                permissionPageKey: 'orderManagerIssueTab',
                                permissionCode: this.data.code
                            });
                        }
                    }} style={[styles.centerView, {flex: 1}]}>
                        <Image style={{width: Display.w1(27), height: Display.w1(27)}}
                               source={require('../img/merchant/permission/orderServer.png')}></Image>
                        <TextView style={[styles.fontDeep12, {marginTop: 5}]}>退款售后</TextView>
                    </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={() => {
                    this.openView("Scan", {type: 1});
                }} style={[styles.line, styles.middle, {height: Display.w1(60)}]}>
                    <View style={[styles.line, styles.middle]}>
                        <TextView style={[styles.fontDeepMid14, {marginRight: Display.w1(10)}]}>券码核销</TextView>
                    </View>
                    <View style={{flex: 1}}></View>
                    <ArrowRight strokeWidth={2} stroke={"#a0a0a0"}/>
                </TouchableOpacity>
            </View>
        )
    }

    clerkItem = () => {

        return (
            <View style={{
                backgroundColor: "#ffffff",
                borderRadius: 6,
                paddingLeft: Display.w1(15),
                paddingRight: Display.w1(15),
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
                marginTop: Display.w1(15)
            }}>
                <View style={[styles.line, styles.middle, {height: Display.w1(55)}]}>
                    <Image style={{width: Display.w1(20), height: Display.w1(20), marginRight: Display.w1(10)}}
                           source={require('../img/merchant/permission/clerkMain.png')}></Image>
                    <TextView style={[styles.fontBlue14]}>名片管理</TextView>
                </View>
                <View style={[styles.line, {height: Display.w1(67)}]}>
                    <TouchableOpacity onPress={() => {
                        this.setState({clerkShow: true});
                    }} style={[styles.centerView, {flex: 1}]}>
                        <Image style={{width: Display.w1(27), height: Display.w1(27)}}
                               source={require('../img/merchant/permission/clerkInvate.png')}></Image>
                        <TextView style={[styles.fontDeep12, {marginTop: 5}]}>邀请合伙人</TextView>
                    </TouchableOpacity>
                    {/*<TouchableOpacity style={[styles.centerView,{flex:1}]}>*/}
                    {/*<Image style={{width:Display.w1(27),height:Display.w1(27)}} source={require('../img/merchant/permission/clerkChat.png')}></Image>*/}
                    {/*<TextView style={[styles.fontDeep12,{marginTop:5}]}>企业群聊</TextView>*/}
                    {/*</TouchableOpacity>*/}
                    <TouchableOpacity onPress={() => {
                        if (this.data && this.data.code) {
                            this.openView('MerchantClerkApplyList', {permissionCode: this.data.code});
                        }
                    }} style={[styles.centerView, {flex: 1}]}>
                        <Image style={{width: Display.w1(27), height: Display.w1(27)}}
                               source={require('../img/merchant/permission/clerkApply.png')}></Image>
                        <TextView style={[styles.fontDeep12, {marginTop: 5}]}>合伙人申请</TextView>
                    </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={() => {
                    if (this.data && this.data.code) {
                        this.openView('IMMerchantClerksManager', {permissionCode: this.data.code, showHead: true});
                    }

                }} style={[styles.line, styles.middle, {height: Display.w1(60)}]}>
                    <View style={[styles.line, styles.middle]}>
                        <TextView style={[styles.fontDeepMid14, {marginRight: Display.w1(10)}]}>旗下精英</TextView>
                    </View>
                    <View style={{flex: 1}}></View>
                    <ArrowRight strokeWidth={2} stroke={"#a0a0a0"}/>
                </TouchableOpacity>
            </View>
        )
    }

    dynamicItem = () => {
        return (
            <View style={{
                backgroundColor: "#ffffff",
                borderRadius: 6,
                paddingLeft: Display.w1(15),
                paddingRight: Display.w1(15),
                marginLeft: Display.w1(15),
                marginRight: Display.w1(15),
                marginTop: Display.w1(15)
            }}>
                <View style={[styles.line, styles.middle, {height: Display.w1(55)}]}>
                    <Image style={{width: Display.w1(20), height: Display.w1(20), marginRight: Display.w1(10)}}
                           source={require('../img/merchant/permission/dynamic.png')}></Image>
                    <TextView style={[styles.fontBlue14]}>企业展示</TextView>
                </View>
                <TouchableOpacity onPress={() => {
                    if (this.data && this.state.merchantData) {
                        this.openView('MerchantNewsManager', {
                            tagCode: null, code: this.data.code, permissionData: this.state.merchantData,
                            type: 'all'
                        })
                    }
                }
                }
                                  style={[styles.line, styles.middle, {height: Display.w1(60)}]}>
                    <View>
                        <TextView style={[styles.fontDeepMid14, {marginRight: Display.w1(10)}]}>动态列表</TextView>
                        <TextView style={[styles.fontNomal12, {marginTop: 5}]}>进入发布动态</TextView>
                    </View>
                    <View style={{flex: 1}}></View>
                    <ArrowRight strokeWidth={2} stroke={"#a0a0a0"}/>
                </TouchableOpacity>
            </View>
        )
    }
    renderContentView = () => {
        var orderItem = null;
        var clerkItem = null;
        var soldItem = null;
        var warehouseSourceItem = null;
        var dynamicItem = null;

        var permissions = this.state.list;
        for (var i = 0; i < permissions.length; i++) {
            var item = permissions[i];
            if (item.status && item.status == 1 && item.permission && item.permission == "biz:user:merchant:permission:customerorder:manage") {
                orderItem = this.orderItem();
            }
            if (item.status && item.status == 1 && item.permission && item.permission == "biz:user:merchant:permission:clerk:manage") {
                clerkItem = this.clerkItem();
            }

            if (item.status && item.status == 1 && item.permission && item.permission == "biz:user:merchant:permission:event:manage") {
                soldItem = this.soldItem();
            }

            if (item.status && item.status == 1 && item.permission && item.permission == "biz:user:merchant:permission:product:manage") {
                warehouseSourceItem = this.warehouseSourceItem();
            }

            if (item.status && item.status == 1 && item.permission && item.permission == "biz:user:merchant:permission:news:manage") {
                dynamicItem = this.dynamicItem();
            }
        }
        return (
            <View style={[styles.container, {backgroundColor: "#f4f4f4", marginBottom: Display.w1(15)}]}>
                <View style={[styles.line, styles.middle, {
                    width: constant.WINDOW.width,
                    paddingRight: Display.w1(15),
                    paddingLeft: Display.w1(15),
                    flexWrap: 'wrap',
                    height: Display.w1(50),
                    backgroundColor: "#ffffff"
                }]}>
                    <TextView style={[styles.fontDeepMid16]}>我的权限</TextView>
                    <View style={{flex: 1}}></View>
                    <View style={{flexWrap: 'wrap'}}>
                        <PermissionEnterIcons data={this.state.list}></PermissionEnterIcons>
                    </View>
                </View>
                <ScrollView>
                    {warehouseSourceItem}
                    {soldItem}
                    {orderItem}
                    {clerkItem}
                    {dynamicItem}
                </ScrollView>
            </View>
        );
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.screenH = height;
    }

    render() {
        var name = '企业管理';
        var merchantCode = '';
        var imageUrl = '';
        var titleString = '诚邀您的加入'
        if (this.data && this.data.name) {
            name = this.data.name;
            titleString = name + "诚邀您的加入！"
        }
        if (this.data && this.data.code) {
            merchantCode = this.data.code;
        }
        if (this.data && this.data.bgUrls && this.data.bgUrls.length > 0) {
            imageUrl = util.resizeImg(this.data.bgUrls[0], 500, 400, "fill");
        } else (
            imageUrl = this.data.headimg
        )


        return (
            <View onLayout={this._onLayout} style={[styles.container, {backgroundColor: "#f4f4f4"}]}>
                <TitleBar leftView={this.getBackView()} dividerHeight={0} titleView={name}/>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")}
                           renderContentView={this.renderContentView}/>

                {
                    this.state.clerkShow && this.data ?
                        <TouchableOpacity style={[styles.absolute, {
                            height: this.screenH,
                            width: constant.WINDOW.width,
                            backgroundColor: "#40404070"
                        }]} mOpacity={1} onPress={() => {
                            this.setState({clerkShow: false})
                        }}>
                            <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                                <ShareInvitationStaff codeString={merchantCode} titleString={titleString}
                                                      onPress={() => {
                                                          this.setState({clerkShow: false})
                                                      }} imgUrl={imageUrl} role={3} type="merchant_clerk"
                                                      id={merchantCode} userId={api.d.user.id}/>
                            </View>
                        </TouchableOpacity> : null
                }

                {
                    this.state.showPopup ?
                        <PopupWindow visible={this.state.showPopup} mOpacity={1}
                                     backgroundColor="#40404030" onClose={() => {
                            this.setState({showPopup: false});
                        }}>
                            <View style={[styles.absolute, styles.line, {
                                width: constant.WINDOW.width,
                                height: Display.w1(150),
                                bottom: 0,
                                backgroundColor: "#f4f4f4",
                                borderTopLeftRadius: 3,
                                borderTopRightRadius: 3
                            }]}>
                                <TouchableOpacity style={[styles.flex, styles.centerView]} onPress={() => {
                                    this.openView('ActivityTypeAndProductTypeSelect', {onPress: this.activityTypeSelect});
                                    this.setState({showPopup: false});
                                }}>
                                    <Image style={{width: Display.w1(30), height: Display.w1(30)}}
                                           source={require("../img/merchant/SourceGoods.png")}/>
                                    <TextView style={{
                                        fontSize: 12,
                                        marginTop: Display.w1(10),
                                        color: "#323232"
                                    }}>新增仓储并发布</TextView>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.flex, styles.centerView]}
                                                  onPress={press.onPress(() => {
                                                      this.openView('ProductSourceList', {
                                                          permissionCode: this.data.code,
                                                          merchantData: this.state.merchantData
                                                      });
                                                      this.setState({showPopup: false});
                                                  })}>
                                    <Image style={{width: Display.w1(30), height: Display.w1(30)}}
                                           source={require("../img/merchant/SourceGoods.png")}/>
                                    <TextView style={{
                                        fontSize: 12,
                                        marginTop: Display.w1(10),
                                        color: "#323232"
                                    }}>从仓储选择</TextView>
                                </TouchableOpacity>
                            </View>
                        </PopupWindow>
                        : null
                }
            </View>
        );
    }
}

export default PermissionMerchantManager;
