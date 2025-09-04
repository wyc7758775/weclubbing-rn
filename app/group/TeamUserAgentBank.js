/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {
    TextInput,
    TouchableOpacity,
    Text,
    View,
    StyleSheet,
    ScrollView,
    Image,
    FlatList,
    RefreshControl
} from "react-native";
import NavView from "../core/NavView";
import styles from "../core/styles";
import TextView from "../component/TextView";
import Display from "../core/Display";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import api from "../core/api";
import * as util from "../core/util";
import ImageCache from "../component/ImageCache";
import TeamTimeSelect from "./TeamTimeSelect";
import constant from "../core/constant";
import {createMaterialTopTabNavigator} from "react-navigation";
import TeamUserMerchantCuBuy from "./TeamUserMerchantCuBuy";
import TeamUserMerchantCuRelation from "./TeamUserMerchantCuRelation";
import TeamUserAgentMerchantList from "./TeamUserAgentMerchantList";
import TeamUserAgentBuyList from "./TeamUserAgentBuyList";
import TeamUserAgentCustomerList from "./TeamUserAgentCustomerList";

class TeamUserAgentBank extends NavView {
    constructor(props) {
        super(props);
        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
            api.d.TeamUserAgentBankData = this.data;
        }

        this.state={
            status:"content",
            list:[],
            isLoadMore:false,
            isRefreshing:false,
            soldStatus:"count_desc",
            bonusStatus:"price_esc",
            selectType:0,
            startTime:null,
            endTime:null,
            shareShow:false,
        }
        this.pageIndex = 0;
        this.pageLimit = 20;
        this.isLoadMore = false;
        this.selectType = 0;
        this.soldStatus = "count_desc";
        this.bonusStatus = "price_desc";
        this.startTime = null;
        this.endTime =  null;
        this.wHeight = constant.WINDOW.height;
    }

    static defaultProps = {
        height: 1,
        backgroundColor: '#FFFFFF',
        margin: 0,
    };

    props: {
        backgroundColor: any,
        height: PropTypes.number,
        margin: PropTypes.number,
    };

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        //this.setState({isRefreshing:true});
        //this.load();
    }

    componentDidMount() {
        //this.setState({status:'loading'});
        //this.load();

    }
    componentWillUnmount(){

    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.wHeight = height;
    }

    renderView =()=> {
        let TabUser = createMaterialTopTabNavigator(
            {
                TeamUserAgentCustomerList: {
                    screen: TeamUserAgentCustomerList,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            <View style={{height:Display.w1(54)}}>
                                {
                                    tintColor !="#ffffff" ?
                                        <View style={[styles.center,styles.middle,{height:Display.w1(54)}]}>
                                            <TextView style={[styles.fontBlueTitle14]}>客户排行</TextView>
                                            <View style={[{marginTop:Display.w1(10),height:Display.w1(4),width:Display.w1(20),backgroundColor:tintColor,borderRadius:6}]}></View>
                                        </View>:
                                        <View style={[styles.center,styles.middle,{height:Display.w1(54)}]}>
                                            <TextView style={[styles.fontTitleLight14]}>客户排行</TextView>
                                            <View style={[{marginTop:Display.w1(10),height:Display.w1(4),width:Display.w1(20),backgroundColor:"#ffffff",borderRadius:6}]}></View>
                                        </View>
                                }
                            </View>

                        )},
                    }
                },

                TeamUserAgentMerchantList: {
                    screen: TeamUserAgentMerchantList,
                    initialRouteParams :this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            <View style={{height:Display.w1(54)}}>
                                {
                                    tintColor !="#ffffff" ?
                                        <View style={[styles.center,styles.middle,{height:Display.w1(54)}]}>
                                            <TextView style={[styles.fontBlueTitle14]}>商家列表</TextView>
                                            <View style={[{marginTop:Display.w1(10),height:Display.w1(4),width:Display.w1(20),backgroundColor:tintColor,borderRadius:6}]}></View>
                                        </View>:
                                        <View style={[styles.center,styles.middle,{height:Display.w1(54)}]}>
                                            <TextView style={[styles.fontTitleLight14]}>商家列表</TextView>
                                            <View style={[{marginTop:Display.w1(10),height:Display.w1(4),width:Display.w1(20),backgroundColor:"#ffffff",borderRadius:6}]}></View>
                                        </View>
                                }
                            </View>
                        )},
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
                    inactiveTintColor : '#ffffff',
                    inactiveBackgroundColor : '#DFDFDF',
                    showIcon : false,
                    showLabel : true,
                    indicatorStyle : {height:0,width:Display.w1(20),backgroundColor:global_mainColor.mainColor},
                    style: {backgroundColor: 'transparent',height:Display.w1(54),justifyContent: 'center'},
                },
            }
        );
        return (
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]}>
                <TouchableOpacity onPress={()=>{
                    if(this.data && this.data.clerk && this.data.clerk.merchantCode){
                        this.openView("TeamAgentRelationSearch",{code:this.data.merchantCode});
                    }

                }} style={[styles.line,styles.middle,{marginLeft:Display.w1(16),marginTop:Display.w1(12),backgroundColor:"#ffffff",width:Display.w1(343),height:Display.w1(32),borderRadius:Display.w1(16)}]}>
                    <Image source={require('../img/search.png')} style={[{marginLeft:Display.w1(15),width:16,height:16, tintColor:'#bbbec1'}]}/>
                    <View style={{width:Display.w1(6)}}></View>
                    <TextView style={{color:"#bbbec1",fontSize:12}}>手机号/名称/企业名称</TextView>
                </TouchableOpacity>
                <View style={[styles.container,{borderTopLeftRadius:6,borderTopRightRadius:6,marginTop:Display.w1(12),marginLeft:Display.w1(8),marginRight:Display.w1(8),width:Display.w1(359),backgroundColor: "#ffffff"}]}>
                    <TabUser/>
                </View>

            </View>
        );
    }

    render(){
        return(
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]} onLayout={this._onLayout}>
                <TitleBar titleView={"客户排行"} leftView={this.getBackView()}></TitleBar>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
            </View>
        );
    }
}
export default TeamUserAgentBank;

