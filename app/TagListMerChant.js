'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {DeviceEventEmitter,View,} from 'react-native';

import Toast from "react-native-root-toast";

import styles from "./core/styles";
import api from "./core/api";
import util from "./core/util";
import NavView from './core/NavView';

import TitleBar from "./component/TitleBar";
import MultiView from "./component/multiview";
import ScrollableTab from "./component/ScrollableTab";

class TagListMerChant extends NavView {

    constructor(props) {
        super(props);
        this.state ={
            status:"content",
            tagMerchantList:[],
        };

        let params = this.props.navigation.state.params;
        this.titleBarStr = "经营行业";
        if(params) {
            this.selectFunc = params.select;
            this.bIsExitViewAfterSelect = params.bIsExitViewAfterSelect;
            this.bOnlyOffice = params.bOnlyOffice;
            this.bNotOffice = params.bNotOffice;
            this.titleBarStr = params.title ? params.title : "经营行业";
        }
    }

    select = (item) => {
        if(this.selectFunc) {
            this.selectFunc(item);
        }
        if (this.bIsExitViewAfterSelect) {
            this.exitView();
        }
    };

    componentDidMount() {
        this.info();
    }

    componentWillUnmount(){
    }

    info = () => {
        this.setState({status:'loading'});
        api.taskTagMerchantList(this.infoSuccess, this.infoError);
    };

    save = (error) => {
        this.setState({status:'content'});
    };

    infoSuccess = (status, resultCode, message, data) => {
        if(status == 200 && data){
            this.setState({tagMerchantList:data});
        }
        this.setState({status:'content'});
    };

    infoError = (status, resultCode, message, data) => {
        Toast.show("获取分类列表失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    };

    renderContentView = () => {
        var tabMerchantList = this.state.tagMerchantList;
        if (this.bOnlyOffice && tabMerchantList && tabMerchantList.subs) {
            var subs = [];
            for (var i = 0; i < tabMerchantList.subs.length; i++) {
                if (tabMerchantList.subs[i].code == 'official') {
                    subs.push(tabMerchantList.subs[i]);
                }
            }
            tabMerchantList.subs = subs;
        }else if (this.bNotOffice && tabMerchantList && tabMerchantList.subs) {
            var subs = [];
            for (var i = 0; i < tabMerchantList.subs.length; i++) {
                if (tabMerchantList.subs[i].code !== 'official') {
                    subs.push(tabMerchantList.subs[i]);
                }
            }
            tabMerchantList.subs = subs;
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={this.titleBarStr}/>
                <ScrollableTab data={tabMerchantList} onPress={this.select}/>
            </View>
        )
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }
}

export default TagListMerChant;