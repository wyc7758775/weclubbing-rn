'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, ListView, TouchableOpacity, Image, Platform, Dimensions, DeviceEventEmitter} from 'react-native';

import {TabNavigator} from 'react-navigation';

import press from "../core/press";
import api from "../core/api";
import styles from "../core/styles";
import NavView from '../core/NavView';
import TitleBar from "../component/TitleBar";
import TitleBarW from '../component/TitleBarW';
import MainHomeCity from "../MainHomeCity";
import Display from '../core/Display';
import util from "../core/util";

import SearchBar from "./SearchBar";
import constant from "../core/constant";
import ButtonText from "../component/ButtonText";
import TextView from "../component/TextView";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

class SearchBusinessCard extends NavView {

    constructor(props) {
        super(props);

        this.ds = new ListView.DataSource({rowHasChanged: (r1, r2) => r1 !== r2});
        this.merchantCityId = api.d.city ? api.d.city.id : 1;
        let list = api.d.searchRecords;
        if (!list) {
            list = [];
        }
        let hot = api.d.searchHotList;
        if (!hot) {
            hot = [];
        }
        this.state = {
            list: list,
            hot: hot,
            city: api.d.city,
        };

        this.city = api.d.city;

    }

    componentDidMount() {
        this.listenerCity = DeviceEventEmitter.addListener('citySelected', this.cityEvent);
        api.searchHotHistory('store', this.infoSearchSuccess, this.infoSearchError);
    }

    componentWillUnmount() {
        // 移除监听
        this.listenerCity.remove();
    }

    infoSearchSuccess = (status, resultCode, message, data) => {
        api.save('searchHotList', data, (error) => {
            this.setState({hot: data});
        });
    }

    infoSearchError = (status, resultCode, message, data) => {

    }


    cityEvent = (e) => {
        this.merchantCityId = api.d.city ? api.d.city.id : 1;
    }
    
    search = (value) => {
        if (value == null) return;
        value = value.trim();
        if (value.length == 0) return;
        let list = api.d.searchRecords;
        if (!list) {
            list = [];
        }
        var l = [];
        if (!list.includes(value)) {
            l.push(value);
        }
        for (var i = 0; i < 11 && i < list.length; i++) {
            l.push(list[i]);
        }
        api.save('searchRecords', l, (error) => {
            this.setState({list: l});
        });
        api.d.search = value;
        api.d.searchCity = this.city;
        this.changeView('SearchMerchantBusinessCard', {selectedTab: 'SearchBusinessCardPage', city: this.city});
    }

    clear = () => {
        api.save('searchRecords', [], (error) => {
            this.setState({list: []});
        });
    };

    selectRegion = () => {
        this.openView('CitySelect', {onSelect: this.selectCity});
    };

    selectCity = (city) => {
        if (city) {
            this.setState({city: city});
            this.city = city;
        }
    };

    render() {
        var l1 = [];
        var l2 = [];
        var l3 = [];
        var list = this.state.list;
        if (list) {
            for (var i = 0; i < list.length; i++) {
                var item = list[i];
                var r =
                    <View key={"item" + item + i} style={[styles.marginRight8, styles.marginLeft8, styles.marginTop8]}>
                        <TouchableOpacity style={[{
                            borderRadius: 6,
                            backgroundColor: "#EFEFEF",
                            paddingRight: Display.w1(10),
                            paddingLeft: Display.w1(10),
                            paddingBottom: Display.w1(3),
                            paddingTop: Display.w1(3)
                        }]} onPress={press.onPress(this.search, item)}>
                            <TextView style={[styles.fontNomal14]}>{item}</TextView>
                        </TouchableOpacity>
                    </View>
                if (i < 4) {
                    l1.push(r);
                } else if (i < 8) {
                    l2.push(r);
                } else {
                    l3.push(r);
                }
            }
        }
        var h1 = [];
        var h2 = [];
        var h3 = [];
        var hlist = this.state.hot;
        if (hlist) {
            for (var hi = 0; hi < hlist.length; hi++) {
                var hitem = hlist[hi];
                var hr = <View key={"item" + hitem.keyword + hi}
                               style={[styles.marginRight8, styles.marginLeft8, styles.marginTop8]}>
                    <TouchableOpacity style={[{
                        borderRadius: 6,
                        backgroundColor: "#EFEFEF",
                        paddingRight: Display.w1(10),
                        paddingLeft: Display.w1(10),
                        paddingBottom: Display.w1(3),
                        paddingTop: Display.w1(3)
                    }]} onPress={press.onPress(this.search, hitem.keyword)}>
                        <TextView style={[styles.fontNomal14]}>{hitem.keyword}</TextView>
                    </TouchableOpacity>
                </View>
                if (hi < 4) {
                    h1.push(hr);
                } else if (hi < 8) {
                    h2.push(hr);
                } else {
                    h3.push(hr);
                }
            }
        }

        var rigthView = <TouchableOpacity onPress={this.exitView}
                                          style={[styles.line, styles.middle, {paddingRight: Display.w1(15)}]}>
            <TextView style={[styles.fontNomal14]}>取消</TextView>
        </TouchableOpacity>

        let rightView = <View style={[styles.padding2, {
            width: constant.WINDOW.width - Display.w1(50),
            height: Display.w1(36)
        }]}><SearchBar placeholderString={'输入已收藏的姓名或企业名'} search={this.search}/></View>
        return (
            <View style={styles.container}>
                {/* <TitleBar dividerHeight={0}  titleView={<View style={[styles.padding4,{width:constant.WINDOW.width - 100, height:44}]}>
                <SearchBar search={this.search}/></View>} rightView={this.getPressView("取消", this.exitView)} /> */}
                {/*<TitleBar dividerHeight={0}*/}
                {/*          titleView={leftView}*/}
                {/*          rightView={rigthView}*/}
                {/*/>*/}

                <TitleBarW dividerHeight={0} leftView={this.getBackView()} rightView={rightView} rightStyle={{paddingRight: Display.w1(16)}}/>
                <View style={[styles.line, styles.middle, styles.margin16]}>
                    <TextView style={[styles.marginLeft6, styles.fontTitle18]}>历史记录</TextView>
                    <View style={[styles.flex]}/>
                    <TouchableOpacity onPress={press.onPress(this.clear)} style={{padding: this.props.padding}}>
                        <View style={[styles.line, styles.middle]}>
                            <Image style={{width: 16, height: 16}}
                                   source={require('../img/search/empty_seach_normal.png')}/>
                            <TextView style={[styles.marginLeft6, styles.fontSize16, styles.marginRight8, {
                                fontSize: 14,
                                color: '#999999'
                            }]}> 清空</TextView>
                        </View>
                    </TouchableOpacity>
                </View>
                <View style={[{height: 150}]}>
                    <View style={[styles.line, styles.middle, styles.margin6]}>
                        <TextView> </TextView>{l1}
                    </View>
                    <View style={[styles.line, styles.middle, styles.margin6]}>
                        <TextView> </TextView>{l2}
                    </View>
                    <View style={[styles.line, styles.middle, styles.margin6]}>
                        <TextView> </TextView>{l3}
                    </View>
                </View>
                {/*<View style={[styles.line, styles.middle, styles.margin6,styles.paddingTop30]}>*/}
                {/*<TextView style={[styles.marginLeft8,styles.fontTitle18]}>热门搜索</TextView>*/}
                {/*<View style={[styles.flex]}/>*/}
                {/*</View>*/}
                {/*<View style={[styles.line, styles.middle, styles.margin6]}>*/}
                {/*<TextView> </TextView>{h1}*/}
                {/*</View>*/}
                {/*<View style={[styles.line, styles.middle, styles.margin6]}>*/}
                {/*<TextView> </TextView>{h2}*/}
                {/*</View>*/}
                {/*<View style={[styles.line, styles.middle, styles.margin6]}>*/}
                {/*<TextView> </TextView>{h3}*/}
                {/*</View>*/}
            </View>
        );
    }

}

export default SearchBusinessCard;
