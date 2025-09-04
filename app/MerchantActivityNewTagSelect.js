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
import NavView from './core/NavView';

import TitleBar from "./component/TitleBar";
import MultiView from "./component/multiview";
import ScrollableTab from "./component/ScrollableTab";

class MerchantActivityNewTagSelect extends NavView {

    constructor(props) {
        super(props);
        this.state ={status:"content",
            list:[]};

        let params = this.props.navigation.state.params;
        if(params) {
            this.selectFunc = params.select;
            this.tagCode = params.tagCode;
        }

        this.list = null
        const { isShowTagCode = false } = params
        this.state = {
            isShowTagCode: isShowTagCode
        }

    }

    select = (item) => {
        if(this.selectFunc) {
            this.selectFunc(item);
            this.exitView();
        }
    };

    componentDidMount() {
        if (!api.d.tagMerchantList){
            this.info();
        }else if ((!this.tagCode || this.tagCode.length == 0) && api.d.user) {
            api.merchantInfo(api.d.user.merchantCode, this.merchantInfoSuccess, this.merchantInfoError);
        } else {
            this.getTagList();
        }
    }

    componentWillUnmount(){
    }
    merchantInfoSuccess = (status, resultCode, message, data) => {
        console.log('行业分类：', data)
        if (data) {
            this.tagCode = data.tagCode;
            this.getTagList();
        }
    }

    merchantInfoError = (status, resultCode, message, data) => {
    }

    info = () => {
        this.setState({status:'loading'});
        api.taskTagMerchantList(this.infoSuccess, this.infoError);
    };


    getTagList=()=>{
        if(api.d.tagMerchantList.subs && api.d.tagMerchantList.subs.length>0) {
            console.log(1)
            this.list = {};
            this.list.subs=[];
            var arrTags = api.d.tagMerchantList.subs;
            if (!this.tagCode || this.tagCode.length == 0 || this.state.isShowTagCode) {
                for (var i = 0; i < arrTags.length; i++) {
                    var item = arrTags[i];
                    if (item.code == 'official') {
                        continue;
                    }
                    var obj = {};
                    obj.id = item.id;
                    obj.code = item.code;
                    obj.name = item.name;
                    obj.icon = item.icon;
                    obj.subs = item.subs;
                    this.list.subs.push(obj);
                }
                this.setState({list:this.list});
            }else {
                for (var i = 0; i < arrTags.length; i++) {
                    var item = arrTags[i];
                    if (item.code == this.tagCode) {
                        var obj = {};
                        obj.id = item.id;
                        obj.code = item.code;
                        obj.name = item.name;
                        obj.icon = item.icon;
                        obj.subs = item.subs;
                        this.list.subs.push(obj);
                        this.setState({list:this.list});
                        break;
                    } else {
                        for (var k = 0; k < item.subs.length; k++) {
                            if (item.subs[k].code == this.tagCode) {
                                var obj = {};
                                obj.id = item.id;
                                obj.code = item.code;
                                obj.name = item.name;
                                obj.icon = item.icon;
                                obj.subs = item.subs;
                                this.list.subs.push(obj);
                                this.setState({list:this.list});
                                break;
                            }
                        }
                    }
                }
            }
        }
    }

    save = (error) => {
        this.setState({status:'content'});
        this.getTagList();
    };

    infoSuccess = (status, resultCode, message, data) => {
        console.log('行业一级类啊：', data)
        if(status == 200 && data){
            this.setState({status:'content'});
            api.save('tagMerchantList', data, this.save);
        } else {
            this.setState({status:'content'});
        }
    };

    infoError = (status, resultCode, message, data) => {
        Toast.show("获取分类列表失败！", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:'content'});
    };

    renderContentView = () => {
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView="经营行业"/>
                <ScrollableTab data={this.state.list} onPress={this.select}/>
            </View>
        )
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }
}

export default MerchantActivityNewTagSelect;
