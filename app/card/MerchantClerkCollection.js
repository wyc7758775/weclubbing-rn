import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { View, Image, TouchableOpacity, StyleSheet, FlatList, RefreshControl, DeviceEventEmitter } from "react-native";

import styles from "../core/styles";
import press from "../core/press";
import api from "../core/api";
import TextView from "../component/TextView";
import Display from "../core/Display";
import constant from "../core/constant";
import Toast from "react-native-root-toast";
import ActionAdd from "../component/ActionAdd";

import NewFlatList from '../component/new-FlatList'
import {
    ListExchangeClerks
} from './detail/apis/index'

class MerchantClerkCollection extends Component<{}> {

    constructor(props) {
        super(props)

        this.state = {
            list: [],
            selectIndex: 0,
            index: 1,
            refreshing: false,
        }

    }

    static defaultProps = {
        data: null,
        onPress: null,
        onSelect: null,
        onCancel: null,
        width: Display.w1(340),
        height: Display.w1(100),
    };

    static props = {
        data: PropTypes.any,
        onPress: PropTypes.func,
        onSelect: PropTypes.func,
        onCancel: PropTypes.func,
        width: PropTypes.number,
        height: PropTypes.number,
    };

    componentDidMount() {
        this.getApiExchangeClerks()
    }

    onPressDetails = (index) => {
        this.setState({ selectIndex: index });
    }

    getApiExchangeClerks = async () => {
        try {
            const data = await ListExchangeClerks({
                index: this.state.index
            })
            if (!data) {
                throw '数据异常'
            }
            this.clerkListSuccess(data)
            this.setState({
                refreshing: 0,
                status: "content"
            })
        } catch (erro) {
            console.warn(erro)
        }
    }

    clerkListSuccess = (data) => {
        var arr = [];
        if (data) {
            arr = [];
            for (var i = 0; i < data.length; i++) {
                if (data[i].status == 1 && data[i].merchantCode && data[i].merchantCode != "temporary") {
                    arr.push(data[i]);
                }
            }
            let tempList = this.state.refreshing !== 1 ? arr : [...this.state.list, ...arr]
            this.setState({ list: tempList })
        } else {
            this.setState({ list: [] })
        }
    }

    _keyManagerExtractor = (item, index) => {
        return "managerClerk" + item.merchantCode + "index" + index;
    }

    _onRefresh = () => {
        this.setState({
            index: 1,
            refreshing: false,
        }, () => {
            this.getApiExchangeClerks()
        })
    }

    _onEndReached = () => {
        const { index } = this.state

        this.setState({
            index: index + 1,
            refreshing: 1
        }, () => {
            this.getApiExchangeClerks()
        })
    }

    select = () => {
        if (this.props.onSelect) {
            if (this.state.list[this.state.selectIndex]) {
                this.props.onSelect(this.state.list[this.state.selectIndex]);
            } else {
                if (this.state.list.length == 0) {
                    Toast.show("没有可交换的名片", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                } else {
                    Toast.show("请选择需要交换的名片", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
                }

            }
        }
    }

    cancel = () => {
        if (this.props.onCancel) {
            this.props.onCancel();
        }
    }

    titleView = () => {
        return (
            <View style={[styles.line, styles.center, styles.middle, { height: Display.w1(30) }]}>
                <TextView style={[styles.fontTitle16]}>选择和TA交换的名片</TextView>
            </View>
        )
    }
    flatListManagerItem = (data) => {
        var item = data.item;

        let mName = "我的名字";
        if (item && item.name) {
            mName = item.name;
        }

        var role = "职位";
        if (item && item.position) {
            role = item.position;
        }
        var company = "";
        if (item.data && item.merchantName) {
            company = item.merchantName;
        }
        if (company == null || company == undefined || company == "") {
            if (item && item.company) {
                company = item.company;
            }
        }

        var headimg = require("../img/sharePageBg.jpg");
        if (item && item.headimg) {
            headimg = api.toSource(item.headimg);
        }

        var phone = "号码";
        if (item && item.phone) {
            phone = item.phone;
        }

        var merchantCode = "";
        if (item && item.merchantCode) {
            merchantCode = item.merchantCode;
        }

        var isSelcted = false;
        if (item && item.selected != null && item.selected != undefined) {
            isSelcted = item.selected;
        }

        if (item.isBottom) {
            return this.bottomItemView()
        }

        if (item) {
            return (
                <TouchableOpacity
                    key={data.index}
                    ref={(ref) => { this.clerkView = ref; }}
                    onPress={press.onPress(this.onPressDetails, data.index)} activeOpacity={0.9} style={[styles.line, styles.middle, {
                        height: Display.w1(100),
                        borderRadius: Display.w1(12),
                        borderWidth: isSelcted ? 1 : 0,
                        borderColor: isSelcted ? global_mainColor.mainColor : '#eeeeee',
                        backgroundColor: '#fff',
                        shadowOffset: {
                            width: 0,
                            height: 1
                        },
                        shadowColor: "rgba(0, 0, 0, 0.16)",
                        shadowRadius: 2,
                        shadowOpacity: 1,
                        elevation: 2,
                        marginLeft: Display.w1(8), marginRight: Display.w1(8),
                        marginTop: Display.w1(6),
                        marginBottom: Display.w1(10),
                        paddingLeft: Display.w1(10), paddingRight: Display.w1(10),
                    }]}>
                    <View style={[styles.line]}>
                        <Image style={{ width: Display.w1(60), height: Display.w1(60), borderRadius: Display.w1(30) }} source={headimg} />
                        <View style={{ height: Display.w1(60), marginLeft: Display.w1(10), flex: 1 }}>
                            <View style={[styles.line, styles.middle]}>
                                <View style={[styles.flex]}>
                                    <TextView style={{ fontSize: 16, color: '#323232' }} ellipsizeMode={"tail"} numberOfLines={1}>{mName}</TextView>
                                </View>
                                <TextView style={[styles.fontNomal12]}>{phone}</TextView>
                            </View>
                            <View style={styles.flex} />
                            <TextView style={{ width: Display.w1(230), fontSize: 12, color: '#a0a0a0' }} ellipsizeMode={"tail"} numberOfLines={1}>{role}</TextView>
                            <View style={styles.flex} />
                            <TextView style={{ width: Display.w1(230), fontSize: 12, color: '#a0a0a0' }} ellipsizeMode={"tail"} numberOfLines={1}>{company}</TextView>
                        </View>
                    </View>

                    {
                        isSelcted ?
                            <View style={[styles.absolute, { top: Display.w1(4), right: Display.w1(4) }]}>
                                <Image source={require('../img/icon/hook.png')} style={{ width: Display.w1(20), height: Display.w1(20) }} />
                            </View>
                            :
                            null
                    }
                </TouchableOpacity>
            )
        }
    }
    flatListView = () => {
        let arr = []
        for (let i = 0; i < this.state.list.length; i++) {
            var item = this.state.list[i];
            if (i == this.state.selectIndex) {
                item.selected = true;
            } else {
                item.selected = false;
            }
            arr.push(item);
        }
        arr.push({ isBottom: true })
        return (
            <NewFlatList
                data={arr}
                removeClippedSubviews={true}
                renderItem={this.flatListManagerItem}
                pageSize={this.state.index}
                refreshing={this.state.refreshing}
                onRefresh={this._onRefresh}
                onEndReached={this._onEndReached}
                keyExtractor={this._keyManagerExtractor}
                isShowFooterInNoMore={false}
            />
        )
    }
    bottomItemView = () => {
        return (
            <TouchableOpacity
                style={[styles.centerView, curStyles.bottomBox]}
                activeOpacity={1}
                onPress={() => { DeviceEventEmitter.emit('NavView', { func: 'navigate', name: "MerchantClerkSearch" }) }}
            >
                <View style={[styles.centerView, styles.flex, { width: Display.w1(310), borderColor: '#eeeeee', borderRadius: 6, borderWidth: 0, borderStyle: 'dashed' }]}>
                    <ActionAdd stroke={'#2E6DFF'} strokeWidth={Display.w1(3)} width={Display.w1(20)} height={Display.w1(20)} padding={0} onPress={this.btnNewClerkTemp} />
                    <TextView style={{ marginTop: Display.w1(15), fontSize: 12, color: '#a0a0a0' }}>新增名片，新增名片需企业通过审核后方能交换</TextView>
                </View>
            </TouchableOpacity>
        )
    }
    bottomButtonView = () => {
        return (
            <View style={[styles.line, styles.middle, styles.center, styles.absolute, { width: Display.w1(330), bottom: Display.w1(12), left: 0 }]}>
                <TouchableOpacity onPress={this.cancel} style={[styles.centerView, { width: Display.w1(150), height: Display.w1(42), borderRadius: Display.w1(21), backgroundColor: "#A0A0A0" }]}>
                    <TextView style={[styles.fontWhite16]}>取消交换</TextView>
                </TouchableOpacity>
                <TouchableOpacity onPress={this.select} style={[styles.centerView, { width: Display.w1(150), height: Display.w1(42), borderRadius: Display.w1(21), backgroundColor: global_mainColor.mainColor, marginLeft: Display.w1(11) }]}>
                    <TextView style={[styles.fontWhite16]}>确定交换</TextView>
                </TouchableOpacity>
            </View>
        )
    }

    render() {
        return (
            <View style={[curStyles.wrap, styles.relative]}>
                {this.titleView()}
                {this.flatListView()}
                {this.bottomButtonView()}
            </View>
        );
    }
}

export default MerchantClerkCollection

const curStyles = StyleSheet.create({
    wrap: {
        backgroundColor: '#ffffff',
        borderRadius: 6,
        width: Display.w1(330),
        height: constant.WINDOW.height * 2 / 3,
        shadowColor: "rgba(0, 0, 0, 0.16)",
        shadowOffset: {
            width: 0,
            height: 1
        },
        shadowRadius: 2,
        shadowOpacity: 1,
        paddingTop: Display.w1(12),
        elevation: 5,
    },
    bottomBox: {
        backgroundColor: '#ffffff', height: Display.w1(100), borderRadius: Display.w1(12),
        marginTop: Display.w1(6), marginBottom: Display.w1(20), marginLeft: Display.w1(8), marginRight: Display.w1(8),
        padding: Display.w1(5),
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.6,
        shadowRadius: 6,
        elevation: 5,
    }
})
