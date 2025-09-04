'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import { View, TouchableOpacity, Platform, FlatList,StatusBar} from 'react-native';
import Toast from "react-native-root-toast";

import styles from "./core/styles";
import util from "./core/util";
import NavView from './core/NavView';
import press from "./core/press";
import api from "./core/api"
import Display from "./core/Display";
import MediaView from "./component/MediaView";
import TextView from "./component/TextView";
import ArrowLeft from "./component/ArrowLeft";
import {createMaterialTopTabNavigator} from "react-navigation";
import Divider from "./component/Divider";

var AlbumList = [];
var AlbumEnvList = [];
var AlbumOtherList = [];

class MerchantAlbumClassifyPage3 extends NavView {
    constructor(props) {
        super(props);
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    flatListItem=(data)=>{
        if (data) {

            let urls = AlbumOtherList ? AlbumOtherList : [];
            let fileList = [];
            let index = 0;

            for(var i = 0; i < urls.length; i ++){
                if(urls[i] != 'empty') {
                    var url = urls[i].trim();
                    if (url.length > 0) {
                        var uri = api.toUrl(url);
                        fileList.push(uri);
                        index++;
                    }
                }
            }


            if (data.item == 'empty') {
                return(
                    <View key={data.index}>
                        <View style={{width:Display.w1(110), height:Display.w1(110), margin:Display.w1(3)}}/>
                    </View>
                )
            }else {
                // var list = [data.item];
                return(
                    <View key={data.index}>
                        <MediaView width={Display.w1(110)} height={Display.w1(110)} borderWidth={Display.w1(3)} source={api.toSource(data.item)}
                                   list={fileList} data={data.index} index={data.index}
                        />
                    </View>
                )

            }
        }
    }

    render() {
        if (AlbumOtherList.length == 2) {
            AlbumOtherList.push('empty');
        }else if (AlbumOtherList.length == 1) {
            AlbumOtherList.push('empty');
            AlbumOtherList.push('empty');
        }

        return (
            <View>
                <Divider height={0.5} backgroundColor={'#eeeeee'}/>
                <View style={[styles.centerView, {padding:Display.w1(12)}]}>
                    {/*<Divider height={0.5} backgroundColor={'#eeeeee'}/>*/}
                    <FlatList
                        style={{borderWidth:0}}
                        renderItem={this.flatListItem}
                        data={AlbumOtherList}
                        keyExtractor={this._keyExtractor}
                        scrollEventThrottle={50}
                        numColumns={3}
                    >
                    </FlatList>
                </View>
            </View>
        );
    }
}

class MerchantAlbumClassifyPage2 extends NavView {
    constructor(props) {
        super(props);
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    flatListItem=(data)=>{
        if (data) {
            let urls = AlbumEnvList ? AlbumEnvList : [];
            let fileList = [];
            let index = 0;

            for(var i = 0; i < urls.length; i ++){
                if(urls[i] != 'empty') {
                    var url = urls[i].trim();
                    if (url.length > 0) {
                        var uri = api.toUrl(url);
                        fileList.push(uri);
                        index++;
                    }
                }
            }

            if (data.item == 'empty') {
                return(
                    <View key={data.index}>
                        <View style={{width:Display.w1(110), height:Display.w1(110), margin:Display.w1(3)}}/>
                    </View>
                )
            }else {
                return(
                    <View key={data.index}>
                        <MediaView width={Display.w1(110)} height={Display.w1(110)} borderWidth={Display.w1(3)} source={api.toSource(data.item)}
                                   list={fileList} data={data.index} index={data.index}
                        />
                    </View>
                )
            }
        }
    }

    render() {
        if (AlbumEnvList.length == 2) {
            AlbumEnvList.push('empty');
        }else if (AlbumEnvList.length == 1) {
            AlbumEnvList.push('empty');
            AlbumEnvList.push('empty');
        }

        return (
            <View>
                <Divider height={0.5} backgroundColor={'#eeeeee'}/>
                <View style={[styles.centerView, {padding:Display.w1(12)}]}>
                    {/*<Divider height={0.5} backgroundColor={'#eeeeee'}/>*/}
                    <FlatList
                        style={{borderWidth:0}}
                        renderItem={this.flatListItem}
                        data={AlbumEnvList}
                        keyExtractor={this._keyExtractor}
                        scrollEventThrottle={50}
                        numColumns={3}
                    >
                    </FlatList>
                </View>
            </View>
        );
    }
}

class MerchantAlbumClassifyPage1 extends NavView {
    constructor(props) {
        super(props);
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    flatListItem=(data)=>{
        if (data) {
            let urls = AlbumList ? AlbumList : [];
            let fileList = [];
            let index = 0;

            for(var i = 0; i < urls.length; i ++){
                if(urls[i] != 'empty') {
                    var url = urls[i].trim();
                    if (url.length > 0) {
                        var uri = api.toUrl(url);
                        fileList.push(uri);
                        index++;
                    }
                }
            }

            if (data.item == 'empty') {
                return(
                    <View key={data.index}>
                        <View style={{width:Display.w1(110), height:Display.w1(110), margin:Display.w1(3)}}/>
                    </View>
                )
            }else {
                // var list = [data.item];
                return(
                    <View key={data.index}>
                        <MediaView width={Display.w1(110)} height={Display.w1(110)} borderWidth={Display.w1(3)} source={api.toSource(data.item)}
                                   list={fileList} data={data.index} index={data.index}
                        />
                    </View>
                )
            }
        }
    }

    render() {
        if (AlbumList.length == 2) {
            AlbumList.push('empty');
        }else if (AlbumList.length == 1) {
            AlbumList.push('empty');
            AlbumList.push('empty');
        }

        return (
            <View>
                <Divider height={0.5} backgroundColor={'#eeeeee'}/>
                <View style={[styles.centerView, {padding:Display.w1(12)}]}>
                    <FlatList
                        style={{borderWidth:0}}
                        renderItem={this.flatListItem}
                        data={AlbumList}
                        keyExtractor={this._keyExtractor}
                        scrollEventThrottle={50}
                        numColumns={3}
                    >
                    </FlatList>
                </View>
            </View>
        );
    }
}

class MerchantAlbum extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            AlbumAllLength:0,
            AlbumEnvLength:0,
            AlbumOtherLength:0,
        };

        this.code = null;
        if (this.props.navigation.state.params.code)
        {
            this.code = this.props.navigation.state.params.code;
        }
    }

    componentDidMount() {
        this.info();
    }

    componentWillUnmount() {
        AlbumList = [];
    }

    info = () => {
        if (this.code) {
            api.bizUserMerchantAlbumList(null, 0, 50, this.code, this.loadSuccess, this.loadError);
        }
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            AlbumList = [];
            var AlbumAllLength = 0;
            var AlbumEnvLength = 0;
            var AlbumOtherLength = 0;
            for (var i = 0; i < data.length; i++) {
                if (data[i].type == 'env') {
                    AlbumEnvLength += data[i].fileUrls.length;
                    AlbumEnvList = data[i].fileUrls;
                }else if (data[i].type == 'other') {
                    AlbumOtherLength += data[i].fileUrls.length;
                    AlbumOtherList = data[i].fileUrls;
                }
                AlbumAllLength += data[i].fileUrls.length;
                for (var j = 0; j < data[i].fileUrls.length; j++) {
                    AlbumList.push(data[i].fileUrls[j]);
                }
            }
            this.setState({AlbumAllLength:AlbumAllLength, AlbumEnvLength:AlbumEnvLength, AlbumOtherLength:AlbumOtherLength});
        }
    };

    loadError = (status, resultCode, message, data) => {
    };

    check = (src) => {
        var des = [];
        for(var i = 0; i < src.length; i ++){
            if(src[i]) {
                des.push(src[i]);
            }
            if(des && des.length >= 9){
                break;
            }
        }
        return des;
    };

    btnSave = () => {
        var params = {
            item:'album',
            value:JSON.stringify(this.state.list),
        }
        api.bizMerchantEditItem(params, this.bizMerchantEditItemSuccess, this.bizMerchantEditItemError);
    }

    bizMerchantEditItemSuccess = (status, resultCode, message, data) => {
        Toast.show('保存成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    bizMerchantEditItemError = (status, resultCode, message, data) => {
        Toast.show('保存失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    render() {
        let titleHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight() : StatusBar.currentHeight + Display.w1(6);
        let Tab = createMaterialTopTabNavigator(
            {
                page1: {
                    screen: MerchantAlbumClassifyPage1,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel: ({tintColor}) => {return (
                            tintColor =="#323232" ?
                                <View style={[styles.center,styles.middle, styles.flex]}>
                                    <TextView style={{fontSize:12, color:'#323232'}}>{'全部('+this.state.AlbumAllLength+')'}</TextView>
                                    <View style={{marginTop:3,height:3,width:20,backgroundColor:"#bf95f4"}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle, styles.flex]}>
                                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'全部('+this.state.AlbumAllLength+')'}</TextView>
                                    <View style={{marginTop:3,height:3,width:20,backgroundColor:"#ffffff"}}></View>
                                </View>

                        )},
                    }
                },
                page2: {
                    screen: MerchantAlbumClassifyPage2,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor =="#323232" ?
                                <View style={[styles.center,styles.middle, styles.flex]}>
                                    <TextView style={{fontSize:12, color:'#323232'}}>{'环境('+this.state.AlbumEnvLength+')'}</TextView>
                                    <View style={{marginTop:3,height:3,width:20,backgroundColor:"#bf95f4"}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle, styles.flex]}>
                                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'环境('+this.state.AlbumEnvLength+')'}</TextView>
                                    <View style={{marginTop:3,height:3,width:20,backgroundColor:"#ffffff"}}></View>
                                </View>
                        )},
                    }
                },
                page3: {
                    screen: MerchantAlbumClassifyPage3,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            tintColor =="#323232" ?
                                <View style={[styles.center,styles.middle, styles.flex]}>
                                    <TextView style={{fontSize:12, color:'#323232'}}>{'其它('+this.state.AlbumOtherLength+')'}</TextView>
                                    <View style={{marginTop:3,height:3,width:20,backgroundColor:"#bf95f4"}}></View>
                                </View>:
                                <View style={[styles.center,styles.middle, styles.flex]}>
                                    <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'其它('+this.state.AlbumOtherLength+')'}</TextView>
                                    <View style={{marginTop:3,height:3,width:20,backgroundColor:"#ffffff"}}></View>
                                </View>
                        )},
                    }
                }
            },
            {
                initialRouteName:'page1',
                tabBarPosition : 'top',
                animationEnabled : false,
                swipeEnabled : true,
                backBehavior: 'none',
                tabBarOptions : {
                    tintColor : '#A0A0A0',
                    activeTintColor : '#323232',
                    activeBackgroundColor : '#DFDFDF',
                    inactiveTintColor : '#A1A1A1',
                    inactiveBackgroundColor : '#DFDFDF',
                    showIcon : false,
                    showLabel : true,
                    indicatorStyle : {height:0,width:20,backgroundColor:'#bf95f4'},
                    style: {paddingTop:10, width:Display.w1(330),marginRight:Display.w1(22),marginLeft:Display.w1(22), backgroundColor:'transparent'},
                    // style: {paddingTop:8,paddingBottom:4,width:Display.w1(330),marginRight:Display.w1(22),marginLeft:Display.w1(22),backgroundColor: '#ffffff'},
                    // labelStyle:{padding:0, margin:0, fontSize:14,height:titleHeight},
                    tabStyle:{padding:0, margin:0},
                    iconStyle:{width:56, height:56}
                },
            }
        );

        return (
            <View style={styles.container}>
                {/*<TitleBar leftView={this.getBackView()} titleView={'企业相册'} rightView={rightView}/>*/}
                <View style={[styles.line, styles.middle, {marginTop:titleHeight+Display.w1(12), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                    <TouchableOpacity onPress={press.onPress(this.exitView)} style={[styles.absolute, {left:Display.w1(15), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <ArrowLeft stroke="#c7c7c7" width={Display.w1(10)} height={Display.w1(15)}/>
                    </TouchableOpacity>
                    <View style={styles.flex}/>
                    <TextView style={styles.fontTitle18}>企业相册</TextView>
                    <View style={styles.flex}/>
                </View>
                <Tab/>
            </View>
        );
    }

}

export default MerchantAlbum;