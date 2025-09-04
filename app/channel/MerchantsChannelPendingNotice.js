"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import { TouchableOpacity, View, } from 'react-native';
import { createMaterialTopTabNavigator } from 'react-navigation';
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import UserView from "../core/UserView"
import MainTaskTabLabel from "../MainTaskTabLabel";
import Display from "../core/Display";
import api from "../core/api";
import MerchantTypePermission from "../core/util/MerchantTypePermission";
import MerchantTypeConstant from "../core/util/MerchantTypeConstant";

import MerchantsChannelApplicationAgency from "./MerchantsChannelApplicationAgency";
import MerchantsChannelPendingNoticeClerkApplyList from "./MerchantsChannelPendingNoticeClerkApplyList";
import MerchantOrderManagerNewTab from "../order/MerchantOrderManagerNewTab";
import List from '../pages/OrderMerchantManage/page/list'



class MerchantsChannelPendingNotice extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            merchant: true,
        }

        //string类型
        this.jumpTabName = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.jumpTabName) {
            this.jumpTabName = this.props.navigation.state.params.jumpTabName;
        }

        if(this.props.navigation && this.props.navigation.state.params && this.props.navigation.state.params.merchantCode){
            api.d.pendingNoticeMerchantCode = this.props.navigation.state.params.merchantCode;
        }else{
            api.d.pendingNoticeMerchantCode = null;
        }
    }

    isChannelStatus = () => {
        if (api.d.user && MerchantTypePermission.merchantHavePermission(api.d.user.merchantType, 'channel') && api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA) {
            return true;
        }
        return false;
    }

    renderView = () => {
        let tabName = 'waitHandleAllTab'
        if (this.jumpTabName) {
            if (this.jumpTabName == 'MerchantsChannelApplicationAgency') {
                if (api.d.user && this.isChannelStatus()) {
                    tabName = this.jumpTabName;
                }
            } else {
                tabName = this.jumpTabName;
            }
        }

        let pageMap = {
            waitHandleAllTab: {
                screen: List,
                initialRouteParams: this.props.navigation.state.params,
                navigationOptions: {
                    tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel labelWidth={100} tintColor={tintColor} message="" label='待处理订单' /> },
                }
            },
            MerchantsChannelPendingNoticeClerkApplyList: {
                screen: MerchantsChannelPendingNoticeClerkApplyList,
                initialRouteParams: this.props.navigation.state.params,
                navigationOptions: {
                    tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel tintColor={tintColor} message="" label='名片申请' /> },
                }
            },
        };

        if (api.d.user && this.isChannelStatus()) {
            pageMap = {
                waitHandleAllTab: {
                    screen: List,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel labelWidth={100} tintColor={tintColor} message="" label='待处理订单' /> },
                    }
                },
                MerchantsChannelApplicationAgency: {
                    screen: MerchantsChannelApplicationAgency,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel tintColor={tintColor} message="" label='代理申请' /> },
                    }
                },
                MerchantsChannelPendingNoticeClerkApplyList: {
                    screen: MerchantsChannelPendingNoticeClerkApplyList,
                    initialRouteParams: this.props.navigation.state.params,
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => { return <MainTaskTabLabel tintColor={tintColor} message="" label='名片申请' /> },
                    }
                },
            };
        }

        let TabMerchant = createMaterialTopTabNavigator(
            pageMap,
            {
                initialRouteName: tabName,
                tabBarPosition: 'top',
                animationEnabled: false,
                swipeEnabled: true,
                backBehavior: 'none',
                tabBarOptions: {
                    tintColor: '#ffffff',
                    activeTintColor: global_mainColor.mainColor,
                    activeBackgroundColor: '#DFDFDF',
                    inactiveTintColor: '#ffffff',
                    inactiveBackgroundColor: '#DFDFDF',
                    showIcon: false,
                    showLabel: true,
                    indicatorStyle: { height: 0, backgroundColor: '#bf95f4' },
                    style: { backgroundColor: 'transparent', height: Display.w(150), justifyContent: 'center', },
                    labelStyle: { padding: 8, margin: 8, fontSize: 16 },
                    tabStyle: { padding: 8, margin: 0 },
                    iconStyle: { width: 56, height: 56 }
                },
            }
        );

        return (
            <View style={styles.container}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={"待处理通知"} />
                <TabMerchant />
            </View>
        );

    }
    render() {
        return (
            <UserView view={this.renderView} isInnerView={true} />
        );
    }
}
export default MerchantsChannelPendingNotice;
