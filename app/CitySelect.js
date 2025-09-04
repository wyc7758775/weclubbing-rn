'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {DeviceEventEmitter, View, Image, TouchableOpacity, Platform, SafeAreaView} from 'react-native';
import styles from "./core/styles";
import api from "./core/api";
import NavView from './core/NavView';
import TitleBarW from "./component/TitleBarW";
import CityIndexListView from "./component/CityIndexListView";
import {createMaterialTopTabNavigator} from "react-navigation";
import CityProvinceListView from "./component/CityProvinceListView";
import TextView from "./component/TextView";
import TextInput from "./component/textinput";
import constant from "./core/constant";
import Pinyin from "./component/Pinyin";
import ScrollView from "./component/scrollview";
import Divider from "./component/Divider";
import press from "./core/press";
import Refresh from "./Refresh";
import RequestPermissionAndroid from "./RequestPermissionAndroid";
import Display from './core/Display';
import util from "./core/util";

class CitySelect extends NavView {

    constructor(props) {

        super(props);

        let onSelect = null;

        if (this.props.navigation.state.params) {
            if (this.props.navigation.state.params.onSelect) {
                onSelect = this.props.navigation.state.params.onSelect;
            }
        }
        this.onSelect = onSelect;
        this.searResult = [];

        this.state = {
            status: "content",
            topHeight: 0,
            searchCity: "",
        };

        Refresh.location();
        if (Platform.OS === 'android') {
            RequestPermissionAndroid.checkLocationPermissions();
        }

    }

    select = (e) => {
        let item = e.city;
        this.selectCity(item);
    }

    selectCity = (city) => {
        if (this.onSelect) {
            this.onSelect(city);
        } else {
            let item = city;
            if (item) {
                api.d.city = item;
                DeviceEventEmitter.emit('citySelected', item);
                if (!api.d.locationCity || api.d.locationCity.name != api.d.city.name) {
                    if (api.d.historyCity == null) {
                        api.d.historyCity = [];
                    }
                    let add = true;
                    for (let i = 0; i < api.d.historyCity.length; i++) {
                        if (api.d.historyCity[i].name == api.d.city.name) {
                            add = false;
                            break;
                        }
                    }
                    if (add) {
                        api.d.historyCity.push(api.d.city);
                    }
                    if (api.d.historyCity.length > 2) {
                        api.d.historyCity.shift();
                    }
                    api.save('historyCity', api.d.historyCity);
                }
            }
        }
        this.exitView();
    }

    componentDidMount() {
        this.listener = DeviceEventEmitter.addListener('cityOnSelect', this.select);
    }

    componentWillUnmount() {
        this.listener.remove();
    }

    searchCity = (value) => {

        this.setState({searchCity: value});
        this.searResult = [];
        if (!value) {
            return;
        }
        let cityList = api.d.cityList;
        let text = value;
        let reg = /^[\u4E00-\u9FA5]+$/;
        let regPiny = /[a-z]/i;
        //判断是否是中文
        if (reg.test(text)) {
            for (let i = 0; i < cityList.length; i++) {
                let item = cityList[i].name;
                let num = item.indexOf(text);
                if (num > -1) {
                    if (item == text) {
                        this.searResult = [];
                        this.searResult.push(cityList[i]);
                        break;
                    } else {
                        if (num == 0) {
                            this.searResult.splice(0, 0, cityList[i]);
                        } else {
                            this.searResult.push(cityList[i]);
                        }
                    }
                }
            }
        } else if (regPiny.test(text)) { //是否全部是拼音
            for (let i = 0; i < cityList.length; i++) {
                let item = cityList[i].name;
                let pinyin = Pinyin.getFullChars(item);
                let text1 = text.toLowerCase();
                pinyin = pinyin.toLowerCase();
                let num = pinyin.indexOf(text1);
                if (num > -1) {
                    if (item == text) {
                        this.searResult = [];
                        this.searResult.push(cityList[i]);
                        break;
                    } else {
                        if (num == 0) {
                            this.searResult.splice(0, 0, cityList[i]);
                        } else {
                            this.searResult.push(cityList[i]);
                        }
                    }
                }

            }
        }

    }

    _onLayout1 = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        api.d.WHEIGHT = height;
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        if (this.state.topHeight == 0) {
            this.setState({topHeight: y + height});
        }
    }

    render() {
        let Tab = createMaterialTopTabNavigator(
            {
                CityIndexListView: {
                    screen: CityIndexListView,
                    navigationOptions: {
                        tabBarLabel: ({tintColor}) => {
                            return (
                                tintColor != "#ffffff" ?
                                    <View style={[styles.center, styles.middle]}>
                                        <TextView style={[styles.fontTitle18]}>城市列表</TextView>
                                        <View style={{
                                            borderRadius: 8,
                                            marginTop: 3,
                                            height: 3,
                                            width: 20,
                                            backgroundColor: global_mainColor.mainColor
                                        }}></View>
                                    </View> :
                                    <View style={[styles.center, styles.middle]}>
                                        <TextView style={[styles.fontTitleLight16]}>城市列表</TextView>
                                        <View style={{
                                            borderRadius: 8,
                                            marginTop: 3,
                                            height: 3,
                                            width: 20,
                                            backgroundColor: "#ffffff"
                                        }}></View>
                                    </View>
                            )
                        },

                    }
                },
                CityProvinceListView: {
                    screen: CityProvinceListView,
                    navigationOptions: {
                        tabBarLabel: ({tintColor}) => {
                            return (
                                tintColor != "#ffffff" ?
                                    <View style={[styles.center, styles.middle]}>
                                        <TextView style={[styles.fontTitle18]}>省市列表</TextView>
                                        <View style={{
                                            borderRadius: 8,
                                            marginTop: 3,
                                            height: 3,
                                            width: 20,
                                            backgroundColor: global_mainColor.mainColor
                                        }}></View>
                                    </View> :
                                    <View style={[styles.center, styles.middle]}>
                                        <TextView style={[styles.fontTitleLight16]}>省市列表</TextView>
                                        <View style={{
                                            borderRadius: 8,
                                            marginTop: 3,
                                            height: 3,
                                            width: 20,
                                            backgroundColor: "#ffffff"
                                        }}></View>
                                    </View>
                            )
                        },
                    }
                }
            },
            {
                initialRouteName: 'CityIndexListView',
                tabBarPosition: 'top',
                animationEnabled: false,
                swipeEnabled: false,
                backBehavior: 'none',
                tabBarOptions: {
                    tintColor: '#ffffff',
                    activeTintColor: '#bf95f4',
                    activeBackgroundColor: '#DFDFDF',
                    inactiveTintColor: '#ffffff',
                    inactiveBackgroundColor: '#DFDFDF',
                    showIcon: false,
                    showLabel: true,
                    indicatorStyle: {height: 0, backgroundColor: global_mainColor.mainColor},
                    style: {backgroundColor: 'transparent'},
                    labelStyle: {padding: 0, margin: 0, fontSize: 14, height: 66},
                    tabStyle: {padding: 10, margin: 0},
                    iconStyle: {width: 56, height: 56}
                },
            }
        );

        let arr = [];
        if (this.state.searchCity) {
            if (this.searResult.length == 0) {
                arr.push(
                    <View key={"empty"}
                          style={[styles.line, styles.middle, styles.center, {backgroundColor: "#ffffff"}]}>
                        <TextView style={[styles.nomalDFontColor, styles.padding6,]}>抱歉，未找到相关位置，可尝试修改后重试</TextView>
                    </View>
                );
            } else {
                for (let i = 0; i < this.searResult.length; i++) {
                    arr.push(
                        <TouchableOpacity activeOpacity={0.6}
                                          onPress={press.onPress(this.selectCity, this.searResult[i])}
                                          key={"result" + i}
                                          style={[styles.line, styles.middle, styles.paddingLeft10, {backgroundColor: "#ffffff"}]}>
                            <TextView
                                style={[styles.fontSize16, styles.nomalDFontColor, styles.padding12]}>{this.searResult[i].name}</TextView>
                        </TouchableOpacity>
                    );
                    arr.push(
                        <View key={"line" + i} style={[styles.marginLeft10]}>
                            <Divider backgroundColor={"#f4f4f4"}/>
                        </View>
                    )
                }
            }
        } else {
            arr = [];
        }

        let rightView =
            <View style={[styles.padding4, styles.line, styles.middle, {
                height: 34,
                width: constant.WINDOW.width - Display.w1(50),
                backgroundColor: "#F4F4F4",
                borderRadius: 30
            }]}>
                <Image source={require("./img/search.png")}
                       style={[{width: 16, height: 16, tintColor: '#A0A0A0'}]}></Image>
                <TextInput onChangeText={(value) => {
                    this.searchCity(value)
                }} placeholder="输入城市名或拼音" underlineColor='#32323200' value={this.state.searchCity}
                           style={[styles.padding10,{ flex: 1,
                               height: 40,
                               fontSize: util.displayFontSizeLock(16),
                               color:'#999999'}]}/>
            </View>

        return (
            <View onLayout={this._onLayout1} style={styles.container}>
                <View onLayout={this._onLayout}>
                    <TitleBarW leftView={this.getBackView()} rightView={rightView}
                               rightStyle={{paddingRight: Display.w1(16)}}/>
                </View>
                <Tab/>
                <View style={[{position: 'absolute', top: this.state.topHeight}]}>
                    {
                        this.state.searchCity ?
                            <View style={{
                                flexDirection: 'column',
                                width: constant.WINDOW.width,
                                height: constant.WINDOW.height,
                                backgroundColor: '#E5E5E5'
                            }}
                            >
                                <ScrollView style={[{backgroundColor: "#ffffff"}]} keyboardShouldPersistTaps="always">
                                    {arr}
                                </ScrollView>
                            </View> : null
                    }
                </View>
            </View>
        )
    };
}

export default CitySelect;
