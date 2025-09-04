'use strict';
import React from 'react';
import {
    View,
    TouchableOpacity,
    Image,
} from 'react-native';

import press from "../core/press";
import api from "../core/api";
import styles from "../core/styles";
import Display from "../core/Display";
import NavView from '../core/NavView';
import TextView from "../component/TextView";
import Divider from "../component/Divider";
import TitleBar from "../component/TitleBar";
import constant from "../core/constant";
import SearchBar from "../search/SearchBar";
import * as util from "../core/util";
import * as Username from "../Username";
import ZSList, { DefaultSkeleton } from '../component/ZSList'
import Toast from 'react-native-root-toast';

class MerchantClerkSearch extends NavView {

    constructor(props) {
        super(props);
        this.go_back_key = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.go_back_key) {
            this.go_back_key = this.props.navigation.state.params.go_back_key;
        }

        this.state = {
            list: [],
            search: "",
        }
        this.selectData = null;
        this.searchCode = "";
    }


    load = (pageIndex) => {
        return new Promise((resolve, reject) => {
            if (pageIndex === 0) {
                pageIndex = 1
            }
            api.merchantFilterList('country', null, (pageIndex - 1) * 20, 20, this.searchCode, null,
                (status, resultCode, message, data) => {
                    resolve(data)
                }, (status, resultCode, message, data) => {
                    reject(message)
                }, "365store")

        })
    }

    requestNetworkData = async (pageIndex) => {
        try {
            const _result = await this.load(pageIndex)

            return new Promise(resolve => {
                resolve(_result)
            })
        } catch (e) {
            Toast.show(e, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM })
            return new Promise(resolve => {
                resolve([])
            })
        }
    }

    search = (s) => {
        this.searchCode = s;
        this.zsListRef && this.zsListRef.initRequestNetworkData()
        // this.load();
    }

    select = (data) => {
        if (data) {
            this.selectData = data;
            var name = Username.merchantName(data);
            util.AlertDialog("提示", "申请为 " + name + " 的企业合伙人？", this.comfirm);
        }

    }

    comfirm = () => {
        this.openView("MerchantClertApply", { data: this.selectData, go_back_key: this.props.navigation.state.key });
    }

    topView = () => {
        return (
            <View style={[styles.line, styles.middle, { padding: Display.w1(16) }]}>
                <TextView style={[styles.fontBlue16]}>搜索企业并添加名片</TextView>
            </View>
        )
    }
    flatListItem = (data) => {
        var item = data.item;
        var dis = item.lng ? util.distance(item.lng, item.lat, api.d.lng, api.d.lat) : "";
        var name = Username.merchantName(item);
        if (item) {
            return (
                <View style={{ marginHorizontal: Display.w1(16) }}>
                    <Divider backgroundColor={"#eeeeee"} key={'d' + item.id} />
                    <TouchableOpacity onPress={press.onPress(this.select, item)} style={[styles.line, styles.middle, { height: Display.w1(60) }]}>
                        <View>
                            <View style={[styles.center, { width: constant.WINDOW.width - Display.w1(32) }]}>
                                <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontTitle16]}>{name}</TextView>
                                <View style={[styles.line, styles.paddingBottom4]}>
                                    <View style={[styles.line, styles.middle, { flex: 3 }]}>
                                        <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontNomal12]}>{item.addr}</TextView>
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <View style={[styles.line, styles.middle]}>
                                            <View style={{ flex: 1 }}></View>
                                            <Image style={{ tintColor: "#A0A0A0", width: 10, height: 10 }} source={require("../img/home/locationIcon.png")}></Image>
                                            <View style={{ width: 4 }}></View>
                                            <TextView style={[styles.fontNomal12]}>{dis}</TextView>
                                        </View>
                                    </View>

                                </View>
                            </View>

                        </View>
                    </TouchableOpacity>

                </View>

            )
        }
    }

    skeletonView = () => {
        return <DefaultSkeleton type={'成为合伙人'} />
    }

    render() {

        return (
            <View style={styles.container}>
                <TitleBar dividerHeight={0}
                    leftView={this.getBackView()}
                    titleView={<View style={[styles.padding4, styles.left10, { width: constant.WINDOW.width - Display.w1(100), height: 40 }]}><SearchBar search={this.search} /></View>}
                />
                <ZSList
                    ref={ref => this.zsListRef = ref}
                    initItemHeight={Display.w1(62)}
                    renderIndexPath={this.flatListItem}
                    requestNetworkData={this.requestNetworkData}
                    renderHeader={this.topView}
                    skeletons={[this.skeletonView]}
                />
            </View >
        );
    }

}

export default MerchantClerkSearch;
