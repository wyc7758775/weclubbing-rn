"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    ListView,
    Image,
    View,
    TouchableOpacity,
    DeviceEventEmitter,
    Platform,
    FlatList
} from 'react-native';

import Toast from "react-native-root-toast";

import PropTypes from 'prop-types';

import api from "../../core/api";
import NavView from '../../core/NavView';
import constant from "../../core/constant";
import util from "../../core/util";
import Display from "../../core/Display";
import styles from "../../core/styles";
import press from "../../core/press";
import TextView from "../../component/TextView";

class TagCodeSubsSelectBar extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            selectTagIndex:0,
        }

    }

    static defaultProps = {
        tagOnPress:null,
        tagCodeParent:null,
    };

    props : {
        tagOnPress: PropTypes.func,
        tagCodeParent: any,
    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    getTagCodesData = () => {
        var tagList = this.props.tagCodeParent && this.props.tagCodeParent.subs ? this.props.tagCodeParent.subs : [];
        var list = [];
        list.push({code:null, name:'全部'});
        for (var i = 0; i < tagList.length; i++) {
            list.push({code:tagList[i].code, name:tagList[i].name});
        }
        return list;
    }

    btnSortTag = (index) =>{
        if (this.props.tagCodeParent && this.props.tagCodeParent.subs) {
            this.setState({selectTagIndex:index});

            if (this.tagTopList) {
                var params = {};
                params.animated = true;
                params.index = index;
                params.viewPosition = 0;
                this.tagTopList.scrollToIndex(params);
            }
            var tagCodes = this.getTagCodesData();
            this.props.tagOnPress && this.props.tagOnPress(tagCodes[index]);
        }
    }

    _keyExtractor=(item, index)=>{
        return "index"+index;
    }

    flatListItem=(data)=>{
        if (data) {
            var item = data.item;
            if (data.index == this.state.selectTagIndex) {
                return <TouchableOpacity style={[styles.centerView, {marginRight:Display.w1(20), height:'100%'}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{fontSize:14,fontWeight:"500", color:global_mainColor.mainColor}}>{item.name}</TextView>
                    <View style={[styles.absolute, styles.centerView, {bottom:0, width:'100%'}]}>
                        <View style={[{borderRadius:1,backgroundColor:global_mainColor.mainColor,width:Display.w1(16),height:Display.w1(2)}]}/>
                    </View>
                </TouchableOpacity>
            }else{
                return <TouchableOpacity style={[styles.center, {marginRight:Display.w1(20), height:'100%'}]} onPress={press.onPress(this.btnSortTag, data.index)}>
                    <TextView style={{fontSize:14 , color:'#000000'}}>{item.name}</TextView>
                </TouchableOpacity>
            }
        }
    }

    render() {
        var list = this.getTagCodesData();

        return (
            <View style={[styles.center, {height:Display.w1(48), paddingLeft:Display.w1(20), backgroundColor:'#ffffff'}]}>
                <FlatList
                    ref={scrollView => this.tagTopList = scrollView}
                    renderItem={this.flatListItem}
                    data={list}
                    keyExtractor={this._keyExtractor}
                    scrollEventThrottle={50}
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}
                />
            </View>
        );

    }

}

export default TagCodeSubsSelectBar;

