/**
 *
 */
import React from 'react';
import {StyleSheet,View, Platform} from "react-native";
import NavView from "../core/NavView";
import constant
    from "../core/constant";
import IndustryConstant
    from "../industry/IndustryConstant";
import TitleBar
    from "../component/TitleBar";
import styles
    from "../core/styles";
import WebView from "../component/cusWebView/CusWebView"
class WebViewZoom extends NavView {

    constructor(props) {
        super(props);

        var list = null;
        var index = 0;

        var showDelete = null;
        var onSaves = null;
        this.callback = null;
        if(this.props.navigation.state.params){
            let params = this.props.navigation.state.params;
            if(params.list) {
                list = params.list;
            }
            if(params.index) {
                index = params.index;
            }
            if(params.showDelete) {
                showDelete = params.showDelete;
            }
            if(params.onSaves) {
                onSaves = params.onSaves;
            }

            if(params.callback) {
                this.callback = params.callback;
            }
        }

        this.state = {
            list:list,
            index:index,
            showDelete:showDelete,
            onSaves:onSaves,
        };
    }
    componentWillUnmount(){
        if(this.callback){
            this.callback();
        }
    }


    render() {
        //图片url
        const imgUrl = this.state.list[0];
        //WebView html
        const html = `<img src="${imgUrl}" style="width:100%;height:;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);"/>`;

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'图片预览'}/>
                <View style={[styles.centerView,{width:'100%',height:'100%'}]}>
                    <WebView
                        style={[{width:constant.WINDOW.width,height:'auto',backgroundColor:'#000000'}]}
                        source={{
                            url: imgUrl,
                            baseUrl: ''
                        }}>
                    </WebView>
                </View>

            </View>
        );
    }

}
export default WebViewZoom;
