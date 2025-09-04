"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, DeviceEventEmitter, Image, ScrollView, FlatList, Dimensions, RefreshControl} from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import NavView from "../core/NavView";
import util from "../core/util";
import press from "../core/press";
import TextView from "../component/TextView";
import MultiView from "../component/multiview/index";
import ButtonText from "../component/ButtonText";
import ImageCache from "../component/ImageCache";
import TitleBar from "../component/TitleBar";
import constant from "../core/constant";
import NomalEmpty from "../empty/NomalEmpty";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//直播间关联企业列表
class LiveRoomRelationStoreList extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            selectTagCode:'all',
            selectMerchant:this.props.curSelectMerchant,
        };
    }

    componentDidMount() {

    }
    componentWillUnmount(){

    }

    static defaultProps = {
        list:[],
        tagNameList:[],
        onPressSelect:null,
        curSelectMerchant:null,
        curScreenOrt:'PORTRAIT',        //当前屏幕显示模式 'PORTRAIT'竖屏
        type:'share',                            //样式
    };

    props : {
        list:any,
        tagNameList:any,
        onPressSelect:PropTypes.func,
        curSelectCode:PropTypes.string,
        curScreenOrt:PropTypes.string,
        type:PropTypes.string,
    };

    //行业分类选择
    getTagNameListView = () => {
        var bVertical = this.props.curScreenOrt == 'PORTRAIT';

        var map = {};
        if (this.props.list) {
            for (var i = 0; i < this.props.list.length; i++) {
                var item = this.props.list[i].merchant;
                if (item) {
                    if (!map[item.tagCode]) {
                        map[item.tagCode] = item.tagName;
                    }
                }
            }
        }

        var tagCodeList = [];
        var notSelectTextColor = bVertical ? "#37424d" : "#ffffff"
        var bSelectAll = this.state.selectTagCode === 'all';
        tagCodeList.push(<TouchableOpacity key={'code:all'} style={{marginRight:Display.w1(17)}}
                                           onPress={press.onPress(()=>{this.setState({selectTagCode:'all'});})}>
            <View style={styles.flex}/>
            <TextView style={{fontSize:bSelectAll ? 16 : 14, color: bSelectAll ? global_mainColor.mainColor : notSelectTextColor}}>{'全部'}</TextView>
            <View style={[styles.right, styles.middle, {height:Display.w1(8)}]}>
                {
                    bSelectAll ? <View style={{height:Display.w1(2), width:Display.w1(16), borderRadius: 10, backgroundColor: global_mainColor.mainColor}}/> : null
                }
            </View>
        </TouchableOpacity>)
        for(var i in map) {
            if (map[i]) {
                var bSelect = false;
                if (this.state.selectTagCode === i) {
                    bSelect = true;
                }
                let tagCode = i;
                tagCodeList.push(<TouchableOpacity key={'code:'+tagCode} style={{marginRight:Display.w1(17)}}
                                                   onPress={press.onPress(()=>{this.setState({selectTagCode:tagCode});})}>
                    <View style={styles.flex}/>
                    <TextView style={{fontSize:bSelect ? 16 : 14, color: bSelect ? global_mainColor.mainColor : notSelectTextColor}}>{map[i]}</TextView>
                    <View style={[styles.right, styles.middle, {height:Display.w1(8)}]}>
                        {
                            bSelect ? <View style={{height:Display.w1(2), width:Display.w1(16), borderRadius: 10, backgroundColor: global_mainColor.mainColor}}/> : null
                        }
                    </View>
                </TouchableOpacity>)
            }
        }

        return (
            <View>
                {
                    this.props.curScreenOrt == 'PORTRAIT' ?
                        <View style={{height:Display.w1(78), backgroundColor:'#fff', borderTopLeftRadius:12, borderTopRightRadius:12,}}>
                            <View style={[styles.middle, {width:'100%', marginTop:Display.w1(16)}]}>
                                <TextView style={{fontSize: 11, color: global_mainColor.mainColor}}>选择要以哪家企业身份分享直播间</TextView>
                            </View>
                            <ScrollView style={{marginHorizontal:Display.w1(16), marginTop:Display.w1(16)}} horizontal={true} showsHorizontalScrollIndicator={false}>
                                {
                                    tagCodeList
                                }
                            </ScrollView>
                        </View>
                        :
                        <View style={{height:Display.w1(78), backgroundColor:'#2a2a2a'}}>
                            <View style={[styles.middle, {width:'100%', marginTop:Display.w1(16)}]}>
                                <TextView style={{fontSize: 11, color: global_mainColor.mainColor}}>选择要以哪家企业身份分享直播间</TextView>
                            </View>
                            <ScrollView style={{marginHorizontal:Display.w1(16), marginTop:Display.w1(16)}} horizontal={true} showsHorizontalScrollIndicator={false}>
                                {
                                    tagCodeList
                                }
                            </ScrollView>
                        </View>
                }
            </View>
        );
    }

    selectItem = (index) => {
        if (this.props.list && this.props.list[index] && this.props.list[index].merchant && this.props.onPressSelect) {
            if (this.state.selectMerchant && this.state.selectMerchant.code) {
                //已选企业
                if (this.state.selectMerchant.code !== this.props.list[index].merchant.code) {
                    this.setState({selectMerchant:this.props.list[index].merchant}, ()=>{
                        this.props.onPressSelect(this.props.list[index].merchant);
                    });
                }
                else {
                    this.props.onPressSelect(this.props.list[index].merchant);
                    //取消选择
                    // this.setState({selectMerchant:null}, ()=>{
                    //     this.props.onPressSelect(null);
                    // });
                }
            }else {
                //未选企业
                this.setState({selectMerchant:this.props.list[index].merchant}, ()=>{
                    this.props.onPressSelect(this.props.list[index].merchant);
                });
            }
        }
    }

    getGoodsTypeView = (arr) => {
        var bVertical = this.props.curScreenOrt == 'PORTRAIT';
        return (
            <View style={{backgroundColor:bVertical ? '#fff' : '#000', width:'100%', flex:1}}>
                <ScrollView style={{flex:1, paddingVertical:Display.w1(16)}}>
                    {arr}
                </ScrollView>
            </View>
        );
    }

    getShareTypeView = (arr) => {
        var titleStr = '';
        if (this.state.selectMerchant) {
            if (this.props.type == 'singleShow') {
                titleStr = '查看'+this.state.selectMerchant.name+'的商品列表'
            }else {
                titleStr = '分享'+this.state.selectMerchant.name+'的直播间'
            }
        }else {
            titleStr = '选择企业'
        }


        return (
            <View style={{backgroundColor:'#f6f6f6', width:Display.w1(343), height: ( screenH - 400 ), borderRadius: 12}}>
                <View style={[styles.centerView, {paddingVertical:Display.w1(16), backgroundColor:'#fff', borderTopLeftRadius: 12, borderTopRightRadius: 12}]}>
                    {
                        this.state.selectMerchant ?
                            <TextView style={{fontSize:16, color:global_mainColor.mainColor, maxWidth:Display.w1(263)}} numberOfLines={1}>{titleStr}</TextView>
                            :null
                    }
                </View>
                <ScrollView style={{flex:1, paddingBottom:Display.w1(16)}}>
                    {arr}
                    <View style={{width:'100%',height: 16}}/>
                </ScrollView>
            </View>
        );
    }

    getShareTypeItem = (index, item) => {
        let bSelect = false;
        if (this.state.selectMerchant && this.state.selectMerchant.code == item.merchant.code) {
            bSelect = true;
        }
        var bVertical = this.props.curScreenOrt == 'PORTRAIT';

        return (
            <TouchableOpacity key={'index'+index} onPress={press.onPress(this.selectItem, index)}>
                <View style={[styles.editLine, {marginTop:Display.w1(8), marginLeft:Display.w1(16), width:Display.w1(311), height:Display.w1(64), paddingHorizontal:Display.w1(8),
                    borderRadius:8, backgroundColor:bVertical ? '#fff' : '#2a2a2a', borderWidth:bSelect ? 1 : 0, borderColor:global_mainColor.mainColor}]}>
                    {
                        item.merchant.bgUrls && item.merchant.bgUrls.length > 0 ?
                            <View style={{marginRight:Display.w1(6)}}>
                                <ImageCache width={Display.w1(32)} height={Display.w1(32)} thumbnailRatio={2} source={api.toSource(item.merchant.bgUrls[0])} borderRadius={4}/>
                            </View>
                            :null
                    }
                    <View style={{marginLeft:Display.w1(8)}}>
                        <TextView style={{fontSize:11, color:bVertical ? '#323232' : '#fff', width:Display.w1(200)}} numberOfLines={1}>{item.merchant.name}</TextView>
                        <View style={[styles.editLine, {marginTop:Display.w1(3)}]}>
                            <TextView style={{fontSize:10, color:'#a0a0a0', maxWidth:Display.w1(200), marginRight:Display.w1(4)}} numberOfLines={1}>{item.clerk.name ? item.clerk.name : ''}</TextView>
                            {
                                item.clerk.role == 0 ?
                                    <View style={{borderRadius:24, paddingHorizontal:Display.w1(5), borderWidth: 1, borderColor: "#808080"}}>
                                        <TextView style={{fontSize:10, color:'#808080'}}>{'共享合伙人'}</TextView>
                                    </View>
                                    :null
                            }
                            {
                                item.clerk.role == 1 ?
                                    <View style={{borderRadius:24, paddingHorizontal:Display.w1(5), borderWidth: 1, borderColor: "#ffb74d"}}>
                                        <TextView style={{fontSize:10, color:'#ffb74d'}}>{'事业合伙人'}</TextView>
                                    </View>
                                    :null
                            }
                        </View>
                    </View>
                    {/*行业标签*/}
                    {/*<View style={[styles.absolute, {paddingHorizontal:4, borderTopRightRadius: 8, borderBottomLeftRadius: 8, backgroundColor:global_mainColor.mainColor, right:bSelect ? -1 : 0, top:bSelect ? -1 : 0}]}>*/}
                    {/*<TextView style={{fontSize:10, color: "#ffffff"}}>{item.merchant.tagName}</TextView>*/}
                    {/*</View>*/}
                </View>
            </TouchableOpacity>
        );
    }

    getGoodsTypeItem = (index, item) => {
        let bSelect = false;
        if (this.state.selectMerchant && this.state.selectMerchant.code == item.merchant.code) {
            bSelect = true;
        }
        var bVertical = this.props.curScreenOrt == 'PORTRAIT';

        return (
            <TouchableOpacity key={'index'+index} onPress={press.onPress(this.selectItem, index)}>
                <View style={[styles.editLine, {marginTop:bVertical ? 0 : Display.w1(8), marginLeft:bVertical ? Display.w1(8) : Display.w1(16), width:bVertical ? Display.w1(359) : Display.w1(264), height:bVertical ? Display.w1(81) : Display.w1(64), paddingHorizontal:Display.w1(8),
                    borderRadius:8, backgroundColor:bVertical ? '#fff' : '#2a2a2a', borderWidth:bSelect ? 1 : 0, borderColor:global_mainColor.mainColor
                }]}>
                    {
                        item.merchant.bgUrls && item.merchant.bgUrls.length > 0 ?
                            <View style={{marginRight:Display.w1(6)}}>
                                <ImageCache width={Display.w1(32)} height={Display.w1(32)} thumbnailRatio={2} source={api.toSource(item.merchant.bgUrls[0])} borderRadius={4}/>
                            </View>
                            :null
                    }
                    <View style={{marginLeft:Display.w1(8)}}>
                        <TextView style={{fontSize:11, color:bVertical ? '#323232' : '#fff', width:Display.w1(200)}} numberOfLines={1}>{item.merchant.name}</TextView>
                        <View style={[styles.editLine, {marginTop:Display.w1(3)}]}>
                            <TextView style={{fontSize:10, color:'#a0a0a0', maxWidth:Display.w1(200), marginRight:Display.w1(4)}} numberOfLines={1}>{item.clerk.name ? item.clerk.name : ''}</TextView>
                            {
                                item.clerk.role == 0 ?
                                    <View style={{borderRadius:24, paddingHorizontal:Display.w1(5), borderWidth: 1, borderColor: "#808080"}}>
                                        <TextView style={{fontSize:10, color:'#808080'}}>{'共享合伙人'}</TextView>
                                    </View>
                                    :null
                            }
                            {
                                item.clerk.role == 1 ?
                                    <View style={{borderRadius:24, paddingHorizontal:Display.w1(5), borderWidth: 1, borderColor: "#ffb74d"}}>
                                        <TextView style={{fontSize:10, color:'#ffb74d'}}>{'事业合伙人'}</TextView>
                                    </View>
                                    :null
                            }
                        </View>
                    </View>
                    {/*行业标签*/}
                    {/*<View style={[styles.absolute, {paddingHorizontal:4, borderTopRightRadius: 8, borderBottomLeftRadius: 8, backgroundColor:global_mainColor.mainColor, right:bSelect ? -1 : 0, top:bSelect ? -1 : 0}]}>*/}
                    {/*<TextView style={{fontSize:10, color: "#ffffff"}}>{item.merchant.tagName}</TextView>*/}
                    {/*</View>*/}
                </View>
                {
                    bVertical ? <View style={{backgroundColor:'#BBBBBB', height:0.5, width:Display.w1(343), marginLeft:Display.w1(16)}}/> :null
                }
            </TouchableOpacity>
        );
    }

    render() {
        var arr = [];
        for (var i = 0; i < this.props.list.length; i++) {
            var item = this.props.list[i];
            let index = i;
            if (item && item.merchant && item.clerk && (this.state.selectTagCode == 'all' || this.state.selectTagCode == item.merchant.tagCode)) {
                if (this.props.type == 'share' || this.props.type == 'singleShow') {
                    arr.push(
                        this.getShareTypeItem(index, item)
                    );
                }else if (this.props.type == 'goods') {
                    arr.push(
                        this.getGoodsTypeItem(index, item)
                    );
                }
            }
        }

        return (
            <View style={{flex:1}}>
                {
                    this.props.type == 'share' || this.props.type == 'singleShow' ?
                        this.getShareTypeView(arr)
                        :
                        null
                }
                {
                    this.props.type == 'goods' ?
                        this.getGoodsTypeView(arr)
                        :
                        null
                }
            </View>
        );
    };
}

export default LiveRoomRelationStoreList;
