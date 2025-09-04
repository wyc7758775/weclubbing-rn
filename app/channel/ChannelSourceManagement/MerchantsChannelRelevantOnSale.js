"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    TouchableOpacity,
    } from 'react-native';

import styles from "../../core/styles";
import api from "../../core/api";
import Display from "../../core/Display";
import NavView from "../../core/NavView";

import MultiView from "../../component/multiview";
import TextView from "../../component/TextView";
import ImageCache from "../../component/ImageCache";
import * as util from "../../core/util";
import TitleBar from "../../component/TitleBar";
import constant from "../../core/constant";
import RelevantSelfSales from "./RelevantSelfSales";
import RelevantGroupSalse from "./RelevantGroupSalse";
import {createMaterialTopTabNavigator} from "react-navigation";

class MerchantsChannelRelevantOnSale extends NavView {

    constructor(props) {
        super(props);

        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }
        api.d.relevantData = this.data;

        this.state = {
            status:'content',
            list:[],
        }
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
    }

    componentDidMount() {
    }
    componentWillUnmount(){
    }

    topView =()=>{
        var data = this.data;
        if (!data) {
            return null;
        }

        var stockTotalNum = 0;
        var imageArr = [];
        var fileArrJson = data.fileJson && data.fileJson.length > 0 ? JSON.parse(data.fileJson) : null;
        var fileArr = fileArrJson && fileArrJson.illustration ? fileArrJson.illustration : [];
        for (var i = 0; i < fileArr.length; i++) {
            if (util.isImage(fileArr[i])) {
                imageArr.push(fileArr[i]);
            }
        }

        if (data.skus && data.skus.length > 0) {
            for (var i = 0; i < data.skus.length; i++) {
                stockTotalNum += data.skus[i].stock;
            }
        }else {
            stockTotalNum = data.stock;

        }

        var imageArrView = [];

        var fileArrLength = fileArr.length <= 3 ? fileArr.length : 3;
        for (var i = 0; i < fileArrLength; i++) {
            var marginL =  i > 0 ? Display.w1(12) : 0;
            imageArrView.push(<TouchableOpacity key={i} style={{marginLeft:marginL, width:Display.w1(100), height:Display.w1(90)}} >
                <ImageCache width={Display.w1(100)} height={Display.w1(90)} source={api.toSource(util.resizeImg(imageArr[i]))} borderRadius={4}/>
            </TouchableOpacity>);
        }
        return(
            <View style={[{backgroundColor:"#ffffff"}]}>
                <View style={[{width:Display.w1(345),padding:Display.w1(10), marginTop:Display.w1(5),marginLeft:Display.w1(15),borderRadius:6}]}>
                    <View style={[styles.line, {marginTop:Display.w1(10)}]}>
                        {
                            imageArrView
                        }
                    </View>
                    <TextView style={{fontSize:14, color:'#323232',marginTop:Display.w1(10), width:Display.w1(322)}} ellipsizeMode={"tail"} numberOfLines={1}>{data.name}</TextView>
                    <View style={[styles.line, styles.middle, {marginTop:Display.w1(8)}]}>
                        <View style={{flex:1}}>
                            <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>{'库存数：'+stockTotalNum}</TextView>
                        </View>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'已关联在售商品：'+data.onshelfNum}</TextView>
                    </View>
                </View>
                <View style={{width:constant.WINDOW.width,height:Display.w1(10),backgroundColor:"#f4f4f4"}}></View>
            </View>

        );
    }

    renderContentView = () => {
        let topView = this.topView();
        const {navigation} = this.props;

        let Tab = createMaterialTopTabNavigator(
            {
                RelevantSelfSales: {
                    screen: RelevantSelfSales,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            <View style={[styles.centerView]}>
                                <TextView style={{color:tintColor,fontSize:14,fontWeight:"400"}}>我的自卖在售</TextView>
                                <View style={{marginTop: Display.w1(8),borderRadius:4,width:Display.w1(20),height:Display.w1(4),backgroundColor:tintColor==global_mainColor.mainColor? global_mainColor.mainColor:"#ffffff"}}></View>
                            </View>
                        )},
                    }
                },
                RelevantGroupSalse: {
                    screen: RelevantGroupSalse,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return(
                            <View style={[styles.centerView]}>
                                <TextView style={{color:tintColor,fontSize:14,fontWeight:"400"}}>代理在售</TextView>
                                <View style={{marginTop: Display.w1(8),borderRadius:4,width:Display.w1(20),height:Display.w1(4),backgroundColor:tintColor==global_mainColor.mainColor? global_mainColor.mainColor:"#ffffff"}}></View>
                            </View>
                            )
                           },
                    }
                },
            },
            {
                tabBarPosition : 'top',
                animationEnabled : false,
                swipeEnabled : true,
                backBehavior: 'none',
                tabBarOptions : {
                    tintColor : '#ffffff',
                    activeTintColor : global_mainColor.mainColor,
                    activeBackgroundColor : '#DFDFDF',
                    inactiveTintColor : '#a0a0a0',
                    inactiveBackgroundColor : '#DFDFDF',
                    showIcon : false,
                    showLabel : true,
                    indicatorStyle : {height:0,backgroundColor:global_mainColor.mainColor},
                    style: {backgroundColor: 'white',height:Display.w(150),justifyContent: 'center',},
                    labelStyle:{padding:8, margin:8, fontSize:16},
                    tabStyle:{padding:8, margin:0},
                    iconStyle:{width:56, height:56}
                },
            }
        );
        var data = this.data;

        return (
            <View style={[styles.container,{backgroundColor:'#ffffff'}]}>
                <TitleBar leftView={this.getBackView()} titleView={"查看关联在售"}/>
                {/*{topView}*/}
                {
                    data.sourceType == 'self_sell' ?
                        <RelevantSelfSales/>
                        :
                        <Tab/>
                }
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
export default MerchantsChannelRelevantOnSale;
