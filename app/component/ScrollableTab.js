/**
 * @author YASIN
 * @version [React-Native Pactera V01, 2017/9/5]
 * @date 2017/9/5
 * @description index
 */
import React, {
    Component
} from 'react';

import PropTypes from 'prop-types';
import styles from '../core/styles'

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Dimensions,
    TouchableOpacity,
    Animated,
} from 'react-native';
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

import DefaultTabBar from './DefaultTabBar';
import Display from "../core/Display";
import ScrollableTabBar from "./ScrollableTabBar"

const leftTagItemHight = Display.w1(48);
const rightTagLineHight = Display.w1(41);

export default class ScrollableTab extends Component {

    static defaultProps = {
        onPress:null,
        onPressLong:null,
        data:null,
        select:null,
        bShowSelectAll:false,
    }
    props : {
        onPress:PropTypes.func,
        data:any,
        select:PropTypes.func,
        bShowSelectAll:PropTypes.bool,
        onPressLong:PropTypes.func,
    }

    // 构造
    constructor(props) {
        super(props);
        this.scrollView = null;
        this.titleData = [];
        this.pageHeightArr = [];
        this.ScrollableTabBar = null;
        this.defaultTabBar = null;

        //点击左侧菜单时赋值
        this.scrollToIndex = -1;
    }

    componentDidMount(){
    }

    // goToPage = (newPageIndex, oldPageIndex) => {
    //     var Height = this.pageHeightArr[newPageIndex];
    //     this.scrollToIndex = newPageIndex;
    //     // if (!this.bScrollBottom){
    //     //     this.scrollToIndex = newPageIndex;
    //     // }else{
    //     //     //下往上滑
    //     //     if (newPageIndex < oldPageIndex){
    //     //         this.scrollToIndex = newPageIndex;
    //     //     }else{
    //     //         this.scrollToIndex = -1;
    //     //     }
    //     //     // this.scrollToIndex = -1;
    //     // }
    //     this.scrollView.scrollTo(
    //         {
    //             y: Height,
    //             animated: true,
    //         }
    //     )
    // }

    // scrollTo 不触发
    _onMomentumScrollBegin = (event) => {
        this.scrollToIndex = -1
    }
    _onMomentumScrollEnd = (event) => {
        this.scrollToIndex = -1
    }
    _onScrollBegin = (event) => {
        this.scrollToIndex = -1
    }
    _onScrollEnd = (event) => {
        this.scrollToIndex = -1
    }

    goToPage = (newPageIndex, oldPageIndex) => {
        var Height = this.pageHeightArr[newPageIndex];
        this.scrollToIndex = newPageIndex;
        this.scrollView.scrollTo(
            {
                y: Height,
                animated: true,
            }
        )
    }

    _onScroll(event) {
        if (!this.defaultTabBar){
            return;
        }

        //点击左侧菜单滚动的情况
        if (this.scrollToIndex != -1) {
            return;
        }

        let y = Math.floor(event.nativeEvent.contentOffset.y*10)/10;
        let height = Math.floor(event.nativeEvent.layoutMeasurement.height*10)/10;
        let contentH = Math.floor(event.nativeEvent.contentSize.height*10)/10;

        for (var i = 0; i <= this.pageHeightArr.length ; i++){
            if (this.pageHeightArr[i] == y){
                if (this.scrollToIndex == -1){
                    this.defaultTabBar.onChangeTabSelect(i);
                }
                break;
            }else if (this.pageHeightArr[i] < y){
                //i最后一项
                if (i == this.pageHeightArr.length){
                    if (this.scrollToIndex == -1){
                        this.defaultTabBar.onChangeTabSelect(i);
                    }
                    break;
                }else if(this.pageHeightArr[i + 1] > y){
                    if (this.scrollToIndex == -1){
                        this.defaultTabBar.onChangeTabSelect(i);
                    }
                    break;
                }
            }
        }
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    // _onScroll(event) {
    //     if (!this.defaultTabBar){
    //         return;
    //     }
    //
    //     let y = Math.floor(event.nativeEvent.contentOffset.y*10)/10;
    //     let height = Math.floor(event.nativeEvent.layoutMeasurement.height*10)/10;
    //     let contentH = Math.floor(event.nativeEvent.contentSize.height*10)/10;
    //     this.curScrollEvent += 1;
    //
    //     if (y + height >= contentH - 3) {
    //         this.scrollToIndex = -1;
    //         this.bScrollBottom = true;
    //         if (this.curScrollEvent >= this.scrollEventNum){
    //             this.curScrollEvent = 0;
    //             console.log('aa = '+this.curScrollEvent);
    //         }
    //         return;
    //     }
    //
    //     // let y = event.nativeEvent.contentOffset.y;
    //     // let height = event.nativeEvent.layoutMeasurement.height;
    //     // let contentH = event.nativeEvent.contentSize.height;
    //     this.bScrollBottom = false;
    //     //滑动到底部
    //     if (y + height >= contentH){
    //         this.bScrollBottom = true;
    //     }
    //
    //     for (var i = 0; i <= this.pageHeightArr.length ; i++){
    //         if (this.pageHeightArr[i] == y){
    //             if (this.scrollToIndex == -1){
    //                 this.defaultTabBar.onChangeTabSelect(i);
    //             }
    //             else if (this.scrollToIndex == i || (y + height >= contentH)){
    //                 //滚动到指定位置
    //                 this.scrollToIndex = -1;
    //             }
    //             break;
    //         }else if (this.pageHeightArr[i] < y){
    //             //i最后一项
    //             if (i == this.pageHeightArr.length){
    //                 if (this.scrollToIndex == -1){
    //                     this.defaultTabBar.onChangeTabSelect(i);
    //                 }
    //                 else if (this.scrollToIndex == i || (y + height >= contentH)){
    //                     this.scrollToIndex = -1;
    //                 }
    //                 break;
    //             }else if(this.pageHeightArr[i + 1] > y){
    //                 //允许误差有0.1
    //                 // var aa = contentH * 10 - 1;
    //                 // var y100 = y * 10;
    //                 // var h100 = height * 10;
    //                 var aa = contentH - 3;
    //                 var y100 = y;
    //                 var h100 = height;
    //                 if (this.scrollToIndex == -1){
    //                     this.defaultTabBar.onChangeTabSelect(i);
    //                 }
    //                 //滚动到指定index或滚到底
    //                 else if (this.scrollToIndex == i || (y100 + h100 >= aa)){
    //                     this.scrollToIndex = -1;
    //                 }
    //                 break;
    //             }
    //         }
    //     }
    //     if (this.curScrollEvent >= this.scrollEventNum){
    //         this.scrollToIndex = -1;
    //         this.curScrollEvent = 0;
    //     }
    // }

    _SetPageHeightArr(){
        if (this.props.data && this.props.data.subs && this.ScrollableTabBar){
            var userTags = this.props.data.subs;
            this.pageHeightArr = [];
            this.pageHeightArr.push(0);
            var totalHeight = 0;
            for (var i = 0; i < userTags.length; i++){
                var item = userTags[i];
                if (item && item.subs && item.subs.length > 0){
                    var lineNum = parseInt(item.subs.length / this.ScrollableTabBar.pageLineSize);
                    var mo = parseInt(item.subs.length % this.ScrollableTabBar.pageLineSize);
                    if (mo > 0){
                        lineNum += 1;
                    }
                    var Height = this.ScrollableTabBar.getSubsViewHeight(lineNum);

                    totalHeight += Height;
                    this.pageHeightArr.push(totalHeight);
                }
            }
        }
    }

    render() {
        if (this.props.data && this.props.data.subs){
            var userTags = this.props.data.subs;
            this.titleData = [];
            for (var i = 0; i < userTags.length; i++){
                var item = userTags[i];
                if (item && item.subs && item.subs.length > 0){
                    this.titleData.push(item);
                }
            }
        }

        return (
            <View style={[styles.line, styles.flex]}>
                <View style={{backgroundColor:'#fff'}}>
                    {this._renderTitleView()}
                </View>
                <View style={{flex:1}}>
                    <ScrollView style={[styles.container, {backgroundColor:'#fff'}]}
                        ref={(ref) => {
                            this.scrollView = ref;
                        }}
                        onScroll={this._onScroll.bind(this)}
                        scrollEventThrottle={2}
                        alwaysBounceVertica={false}
                        onMomentumScrollBegin={this._onMomentumScrollBegin.bind(this)}
                        onMomentumScrollEnd={this._onMomentumScrollEnd.bind(this)}
                        onScrollEndDrag={this._onScrollEnd.bind(this)}
                        onScrollBeginDrag={this._onScrollBegin.bind(this)}
                        bounces={false}
                        showsVerticalScrollIndicator={false}
                    >
                        <ScrollableTabBar data={this.props.data} onPress={this.props.onPress} onPressLong={this.props.onPressLong}
                            select={this.props.select} bShowSelectAll={this.props.bShowSelectAll} titleBarHight={rightTagLineHight}
                            ref={(ScrollableTabBar) => {
                                this.ScrollableTabBar = ScrollableTabBar;
                                this._SetPageHeightArr();
                            }}
                        />
                    </ScrollView>
                </View>
            </View>
        );
    }

    _renderTitleView(){
        return (
            <DefaultTabBar
                data={this.titleData}
                onPress={this.goToPage}
                itemHeight={leftTagItemHight}
                ref={(ref) => {
                    this.defaultTabBar = ref;
                }}
            />
        );
    }
}
