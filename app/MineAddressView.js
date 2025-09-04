/**
 * Created by neal on 2017/6/7.
 */


/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 * @flow
 */

import React, {Component} from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    Dimensions,
    TouchableOpacity,
    InteractionManager,
    Platform,
    UIManager, DeviceEventEmitter
} from 'react-native';
import ScrollableTabView from 'react-native-scrollable-tab-view'
import DefaultTabBar from './AddDefaultTabBar'
import api from "./core/api"
import AREA_JSON from './area.json';
import press from "./core/press"
import TextView from './component/TextView';
import Toast from "react-native-root-toast";
import PropTypes from "prop-types";
import util from "./core/util";
const {height, width} = Dimensions.get('window');

export default class MineAddressView extends Component {

    static defaultProps = {
        commitFun: function (value) {
            Toast.show(value, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            console.log(value);
            //this.exitView();
        },
        dissmissFun: function () {
            if(this.props.onClose){
                this.props.onClose();
            }
        },

        lastAddress: [{
            label: "北京",
            value: "01001"
        }, {
            label: "北京市",
            value: "01001001"
        }, {
            label: "北京市",
            value: "01001001001"
        }]
    };
    props : {
        onClose:PropTypes.func
    };


    constructor(props) {
        super(props);

        if (Platform.OS === 'android') {
            UIManager.setLayoutAnimationEnabledExperimental(true)
        }
        const {lastAddress} = props;
        let selectAddress = this.initAddress(lastAddress);
        this.state = {
            selectAddress,
        }


        this.tabView = null;
        this.tempIndex = 0;
    }

    componentDidMount() {
        this.downloadList();
    }

    componentWillUnmount(){
    }

    downloadList(pcode) {
        api.addressCitylist(pcode,this.loadSuccess, this.loadError);
    }

    loadSuccess= (status, resultCode, message, data) => {
    }
    loadError= (status, resultCode, message, data) => {
    }

    initAddress(lastAddress) {
        const {Address} = this.props;
        let addressArr = Address ? Address : AREA_JSON;
        let selectAddress = [
            {
                value: null,
                label: null,
                children: addressArr,
            }, {
                value: null,
                label: null,
                children: null,
            }, {
                value: null,
                label: null,
                children: null,
            }];
        let array = null;

        function fun(array, value) {
            for (let item of array) {
                if (item.value === value) {
                    return item;
                }
            }
        }


        selectAddress = selectAddress.map((item, index) => {
            let result = fun(array ? array : addressArr, lastAddress[index].value);
            if (result && result.children) {
                array = result.children;
            }
            return result;
        });
        return selectAddress
    }


    /**
     * 列表行
     * @param item
     * @param i
     * @returns {XML}
     */
    renderListItem(item, i, j) {
        let itemStyle = styles.itemStyle;
        let textStyle = styles.itemText;
        let {selectAddress} = this.state;
        if (item.label === selectAddress[i].label) {
            // itemStyle = [itemStyle, {borderColor: '#b4282d', borderBottomWidth: 1}];
            textStyle = [textStyle, {color: '#5084FF'}]
        }
        return (
            <View key={j}>
             <TouchableOpacity
                style={itemStyle}
                onPress={() => {
                    this.pressItem(item, i)
                }}
            >
                <TextView style={[textStyle]}>{item.label}</TextView>
            </TouchableOpacity>
            </View>

        )
    }

    /**
     * 点击列表事件
     * @param item 选中数据
     * @param i 选中行数
     */
    pressItem(item, i) {
        try {
            let {selectAddress} = this.state;
            const initObj = {
                value: null,
                label: null,
                children: null,
            }
            let tempIndex = 0;
            if (i === 0) {
                selectAddress[0] = item;
                selectAddress[1] = initObj;
                selectAddress[2] = initObj;
                tempIndex = 1
            } else if (i === 1) {
                selectAddress[1] = item;
                selectAddress[2] = initObj;
                tempIndex = 2
            } else {
                selectAddress[2].value = item.value;
                selectAddress[2].label = item.label;
                tempIndex = 2
            }
            this.setState({selectAddress});
            this.tempIndex = tempIndex;
            // InteractionManager.runAfterInteractions(() => {
            //
            // })
            // if(this.tabView && this.tabView.goToPage){
            //     console.warn('qiehuan===',this.tempIndex);
            //     this.tabView.goToPage(this.tempIndex);
            // }
            if(this.defaultTabBar  && this.defaultTabBar.onPressHandler){
                this.defaultTabBar.onPressHandler(this.tempIndex);
            }
        }catch (e) {

        }
    }

    commitFun = () => {
        try {
            if (this.props.commitFun && this.state.selectAddress) {
                for (var i = 0; i < this.state.selectAddress.length; i++) {

                    var item = this.state.selectAddress[i];

                    if (!item || (item && (item.value === null || item.value === undefined))) {
                        if (i == 0) {
                            Toast.show('请选择省', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                            return;
                        }else if (i == 1) {
                            Toast.show('请选择市', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                            return;
                        }else if (i == 2) {
                            if (this.state.selectAddress[1].children.length > 0) {
                                Toast.show('请选择区', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                                return;
                            }
                        }
                    }
                }

                this.props.commitFun(this.state.selectAddress)
            }
        }catch (e) {

        }

    }

    render() {
        // const {selectAddress} = this.state;
        const {Address} = this.props;
        let addressArr = Address ? Address : AREA_JSON;
        return (
            <View style={styles.container}>
                <View style={{margin: 10,width: width, flexDirection: 'row'}}>
                    <TouchableOpacity onPress={() => {
                        this.props.dissmissFun && this.props.dissmissFun()
                    }}>
                        <TextView style={{fontSize:16}}>取消</TextView>
                    </TouchableOpacity>
                    <View style={{flex: 1}}></View>
                    <TouchableOpacity style={{left:-20}} onPress={press.onPress(this.commitFun)}>
                        <TextView style={{color: '#5084FF',fontSize:16}}>确定</TextView>
                    </TouchableOpacity>
                </View>
                <ScrollableTabView
                    ref={(tabView) => {
                        this.tabView = tabView;
                    }}
                    // tabBarBackgroundColor='#fff'
                    // tabBarPosition='bottom'||'top'
                    tabBarActiveTextColor='#5084FF'
                    tabBarInactiveTextColor='#333'
                    tabBarUnderlineStyle={{backgroundColor: '#5084FF',height: 1.5,}}
                    renderTabBar={() => <DefaultTabBar ref={(tabBar) => {
                        this.defaultTabBar = tabBar;
                    }}/>}
                >
                    {this.state.selectAddress.map((obj, i) => {
                        if (obj) {
                            let array = (i === 0) ? addressArr : this.state.selectAddress[i - 1].children;
                            if (array) {
                                return (
                                    <ScrollView
                                        key={i}
                                        tabLabel={obj.label || '请选择'}
                                        style={[styles.scrollStyleList,{borderWidth:0}]}
                                    >
                                        {array && array.map((obj2, j) => {
                                            return this.renderListItem(obj2, i, j)
                                        })}
                                    </ScrollView>
                                )
                            }
                        }

                    })}
                </ScrollableTabView>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5FCFF',
    },
    scrollStyleList: {
        width: width,
    },
    itemStyle: {
        width: width,
        height: 40,
        justifyContent: 'center',
    },
    itemText: {
        paddingLeft: 10,
        fontSize: util.displayFontSizeLock(15),
        color: '#333333'
    },
});


