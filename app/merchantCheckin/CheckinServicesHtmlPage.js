'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Platform, Image, TouchableOpacity, DeviceEventEmitter} from 'react-native';

import styles from "../core/styles";
import NavView from '../core/NavView';
import util from "../core/util";

import TitleBar from "../component/TitleBar";
import constant from "../core/constant";
import IndustryConstant from "../industry/IndustryConstant";
import WebView from "../component/cusWebView/CusWebView"
class CheckinServicesHtmlPage extends NavView {

    constructor(props) {
        super(props);
        let content = this.props.navigation.state.params.content;

        let source = null;
        if(content && content.url) {
            source = {uri: content.url, headers: { 'Cache-Control':'no-cache'}};
        }

        var title = "";
        if(content && content.title){
            title = content.title;
        }

        this.state = {
            title:title,
            source:source,
        }
    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    _handlerMessage = (evt) => {
        if (evt && evt.nativeEvent && evt.nativeEvent.data) {
            try {
                let data = util.jsonParse(evt.nativeEvent.data);
                let url = IndustryConstant.checkinServicesDetail;
                if (constant.ISDEBUG) {
                    url = IndustryConstant.checkinServicesDetailTest;
                }
                if (data) {
                    url = url + '?parentIndex=' + data.parentIndex + '&childrenIndex=' + data.childrenIndex;
                    if (data.merchantType) {
                        url += '&merchantType=' + data.merchantType;
                    }
                }

                this.openView('HtmlContent',{content:{title:'专享功能', url:url}});
                // this.setState({source:{uri:url}});
            } catch (e) {
            }
        }
    }

    render() {
        return (
            <View style={styles.container}>
                {
                    this.state.title ?
                        <TitleBar leftView={this.getBackView()} titleView={this.state.title}/>
                        :null
                }
                <View style={[styles.flex,styles.middle]}>
                    {
                        this.state.source?
                            <WebView style={[styles.flex,{width:constant.WINDOW.width,height:constant.WINDOW.height}]} source={this.state.source}
                                     onMessage={(event) => this._handlerMessage(event)}
                            />
                            :null
                    }
                </View>
            </View>
        );

    }

}

export default CheckinServicesHtmlPage;
