"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View,ListView,TouchableOpacity} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import util from "../core/util";
import api from "../core/api";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display
    from "../core/Display";

class AgentManagementItem extends NavView {

    constructor(props) {
        super(props);

        let data = this.props.data;

        this.state = {

        };
    }

    static defaultProps = {
        data:null,
        state:null,
    };

    props : {
        data:any,
        state:any,
    };

    render() {
        let data = this.props.data;
        let imageV = "https://ss1.bdstatic.com/70cFuXSh_Q1YnxGkpoWK1HF6hhy/it/u=627633664,787212901&fm=26&gp=0.jpg";
        let imageArr = [];

        for (let i = 0; i < 5; i++) {

            imageArr.push(<TouchableOpacity key={"video"+i} style={{marginLeft: i > 0 ? Display.w1(6) : 0 }} >
                <View>
                    <ImageCache width={Display.w1(60)} height={Display.w1(60)} source={api.toSource(util.videoShotImg(imageV))} borderRadius={2}/>
                </View>
            </TouchableOpacity>);
        }
        //onPress={press.onPress(this.selectVideo, {url:item.url, titleStr:item.title})}
        return(
            <View style={[{width:Display.w1(347), height:Display.w1(230),backgroundColor:'#ffffff',marginTop:16,marginLeft:Display.w1(16),borderRadius:6}]}>
                <View style={[styles.margin10]}>
                    <View style={[styles.line,styles.middle,{marginTop:6}]}>
                        <ImageCache width={Display.w1(16)} height={Display.w1(16)} source={api.toSource(util.videoShotImg(imageV))} borderRadius={8}/>
                        <TextView style={[styles.fontTitle12,{color:'#323232',marginLeft:10}]}>代理商企业名称</TextView>
                        <View style={styles.flex}></View>
                        <TextView style={[styles.fontTitle12,{color:'#a0a0a0',marginRight:10}]}>南宁市</TextView>
                    </View>
                    <View  style={[styles.line, {marginTop:Display.w1(10)}]}>
                        {
                            imageArr
                        }
                    </View>
                    <View style={[styles.line,styles.marginTop10]}>
                        <TextView style={[styles.fontTitle18,{color:'#ea333f'}]}>¥ 38.8</TextView>
                        <View style={styles.flex}></View>
                        <TextView style={[styles.fontTitle12,{color:'#a0a0a0',marginTop:5,marginLeft:10}]}>参与人数：658</TextView>
                    </View>
                    <TextView style={[styles.fontTitle14,{color:'#323232',marginTop:10}]}>货源标题货源标题货源标题货源标题货源标题货源…</TextView>
                    <View style={{marginTop:Display.w1(10), height:1, backgroundColor:"#eeeeee"}}/>
                    <View style={[styles.line, {marginTop:Display.w1(16)}]}>
                         <View style={{width:Display.w1(30)}}></View>
                         <View style={styles.flex}></View>
                         <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:4,borderWidth:1,borderColor:global_mainColor.mainColor,marginRight:Display.w1(20)}]}>
                             <TextView style={[styles.fontTitle12,{color:global_mainColor.mainColor}]}>查看详情</TextView>
                         </TouchableOpacity>
                         <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:4,borderWidth:1,borderColor:'#a0a0a0'}]}>
                             <TextView style={[styles.fontTitle12,{color:'#a0a0a0'}]}>取消资格</TextView>
                         </TouchableOpacity>
                    </View>


                </View>
            </View>
        );
    }

}

export default AgentManagementItem;