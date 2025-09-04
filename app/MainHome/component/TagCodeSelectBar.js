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
import IndustryConstant from "../../industry/IndustryConstant";

class TagCodeSelectBar extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            selectTagIndex:0,
            tagCodes:[],
        }

        this.initTagList();
    }

    static defaultProps = {
        tagOnPress:null,
        rootCode:IndustryConstant.ROOT_TAG,
    };

    props : {
        tagOnPress: PropTypes.func,
        rootCode: PropTypes.string,
    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    initTagList = () => {
        if(!api.d.tagMerchantList || this.props.rootCode !== IndustryConstant.ROOT_TAG){
            this.loadTagList();
            return;
        }
        var tagList = api.d.tagMerchantList && api.d.tagMerchantList.subs ? api.d.tagMerchantList.subs : [];
        var list = [];
        list.push({code:null, name:'全部'});
        for (var i = 0; i < tagList.length; i++) {
            list.push({code:tagList[i].code, name:tagList[i].name});
        }
        this.state.tagCodes = list;
        // this.setState({tagCodes:list, selectTagIndex:selectTagIndex});
    }

    loadTagList = () => {
        var params = {};
        params.rootCode = this.props.rootCode;
        api.taskTagList(params, this.infoTagsSuccess, this.infoTagsError);
    };

    infoTagsSuccess = (status, resultCode, message, data) => {
        if(status == 200 && data){
            api.save('tagMerchantList', data, this.save);
        } else {
            this.setState({status:'content'});
        }
    };

    infoTagsError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    };

    save = () => {
        var tagList = api.d.tagMerchantList && api.d.tagMerchantList.subs ? api.d.tagMerchantList.subs : [];
        var list = [];
        list.push({code:null, name:'全部'});
        for (var i = 0; i < tagList.length; i++) {
            list.push({code:tagList[i].code, name:tagList[i].name});
        }
        this.setState({tagCodes:list});
    }

    btnSortTag = (index) =>{
        //立即更新selectTagIndex
        this.state.selectTagIndex = index;
        var list = [];
        //刷新FlatList
        for (var i = 0; i < this.state.tagCodes.length; i++) {
            list.push({code:this.state.tagCodes[i].code, name:this.state.tagCodes[i].name});
        }
        this.setState({selectTagIndex:index, tagCodes:list});

        if (this.tagTopList) {
            var params = {};
            params.animated = true;
            params.index = index > 0 ?  index-1 :0 ;
            params.viewPosition = 0;
            this.tagTopList.scrollToIndex(params);
        }
        this.props.tagOnPress && this.props.tagOnPress(this.state.tagCodes[index]);
    }

    openDetail = (data) =>{
        if(data){
            this.openView('MerchantProduct',{data:data});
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

    openAllTypes = () => {
        this.openView('MerChantBankTagListSelect', {
            tagParams:{rootCode:this.props.rootCode},
            onPress:(tag)=>{
                if (tag) {
                    for (var i = 0; i < this.state.tagCodes.length; i++) {
                        if (tag.code == this.state.tagCodes[i].code) {
                            this.btnSortTag(i);
                            return;
                        }
                    }
                }
            }});
    }

    render() {
        return (
            <View style={[styles.center, {height:Display.w1(36), paddingLeft:Display.w1(20), paddingRight:Display.w1(36), backgroundColor:'#ffffff'}]}>
                <FlatList
                    ref={scrollView => this.tagTopList = scrollView}
                    renderItem={this.flatListItem}
                    data={this.state.tagCodes}
                    keyExtractor={this._keyExtractor}
                    scrollEventThrottle={50}
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}
                />
                {
                    this.state.tagCodes && this.state.tagCodes.length ?
                        <TouchableOpacity style={[styles.absolute, styles.centerView, {right:0, height:Display.w1(36), width:Display.w1(36)}]} activeOpacity={1}
                                          onPress={press.onPress(this.openAllTypes)}
                        >
                            <Image style={{width:Display.w1(13), height:Display.w1(13)}} source={require('../../img/icon/allType.png')}/>
                        </TouchableOpacity>
                        :null
                }
            </View>
        );

    }

}

export default TagCodeSelectBar;

