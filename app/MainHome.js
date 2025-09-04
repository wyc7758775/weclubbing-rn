"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import { DeviceEventEmitter, Platform, StatusBar, View } from 'react-native';
import NavView from './core/NavView';
import MainMerchant from "./MainMerchant";
import api from "./core/api";
import Orientation from "react-native-orientation";
class MainHome extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            floatBtnPosIndex: 0,//位置index
        };
        this.CurrentPageIndex = 0;
        api.d.mainCheck = 0;
        api.d.MainHomeTabProps = this.props;
    }

    componentDidMount() {
        this.MainHomeToTopListener = DeviceEventEmitter.addListener('MainHomeToTop', this.MainHomeListToTop);
        //this.OrderTipNoticeShowListener = DeviceEventEmitter.addListener('OrderTipNoticeShow', this.floatBtnChangePos);
        Orientation.lockToPortrait();

    }

    componentWillUnmount() {
        this.MainHomeToTopListener.remove();
        if (Platform.OS === 'android') {
            this._navListener && this._navListener.remove();
        }
        // this.OrderTipNoticeShowListener.remove();
    }

    MainHomeListToTop = () => {
        if (this.CurrentPageIndex === 0) {
            DeviceEventEmitter.emit('MainHomeMerchantListToTop', null);
        } else {
            DeviceEventEmitter.emit('MainHomeTabsListToTop', null);
        }
    }

    navigationChange = (prevNav, nav, action) => {
        this.CurrentPageIndex = nav.index;
        api.d.mainCheck = nav.index;
        DeviceEventEmitter.emit('MainNavigationChange', null);
    }

    floatBtnOnPress = () => {
        var url = 'http://www.vicpalm.com/weclubbing/static/weclubbing/franchiser/franchiser.html';
        var title = '加盟商报名';
        this.openView("HtmlContent", { content: { url: url, title: title } });
    }

    btnSearch = () => {
        var page = 'SearchHistory';
        this.openView(page);
    }

    render() {
        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                <MainMerchant />
            </View>
        );
    }

}
export default MainHome;
