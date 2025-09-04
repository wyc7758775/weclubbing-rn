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

class TeamUserAgentDetail extends NavView {
    constructor(props) {
        super(props);
        this.data = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
            api.d.TeamUserAgentDetailData = this.data;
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
        let imgSource = this.data && this.data.userHeadimg ? api.toSource(this.data.userHeadimg):"";
        let userName = this.data && this.data.userNickname ? this.data.userNickname:"";
        let role = -1;
        if(this.data && this.data.clerkId && this.data.clerkId >0 && this.data.role != null && this.data.role != undefined){
            role = this.data.role;
        }
        var roleStr = '';
        if (role == 0) {
            roleStr = '共享合伙人';
        }else if (role == 1) {
            roleStr = '事业合伙人';
        }

        let TabUser = createMaterialTopTabNavigator(
            {
                TeamUserAgentBuyList: {
                    screen: TeamUserAgentBuyList,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return (
                            <View style={{height:Display.w1(54)}}>
                                {
                                    tintColor !="#ffffff" ?
                                        <View style={[styles.center,styles.middle,{height:Display.w1(54)}]}>
                                            <TextView style={[styles.fontBlueTitle14]}>最近购买</TextView>
                                            <View style={[{marginTop:Display.w1(10),height:Display.w1(4),width:Display.w1(20),backgroundColor:tintColor,borderRadius:6}]}></View>
                                        </View>:
                                        <View style={[styles.center,styles.middle,{height:Display.w1(54)}]}>
                                            <TextView style={[styles.fontTitleLight14]}>最近购买</TextView>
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
                                            <TextView style={[styles.fontBlueTitle14]}>关联商家</TextView>
                                            <View style={[{marginTop:Display.w1(10),height:Display.w1(4),width:Display.w1(20),backgroundColor:tintColor,borderRadius:6}]}></View>
                                        </View>:
                                        <View style={[styles.center,styles.middle,{height:Display.w1(54)}]}>
                                            <TextView style={[styles.fontTitleLight14]}>关联商家</TextView>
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
                {/*用户头部信息*/}
                <View style={[styles.centerView,{marginTop:Display.w1(12),marginLeft:Display.w1(8),marginRight:Display.w1(8),width:Display.w1(359),height:Display.w1(140),borderRadius: 6,backgroundColor: "#ffffff"}]}>
                    <View style={[styles.middle,{flex:1,marginTop:Display.w1(16)}]}>
                        <View>
                            <ImageCache width={Display.w1(72)} height={Display.w1(72)} borderRadius={Display.w1(36)} source={imgSource}></ImageCache>
                            {
                                roleStr && roleStr.length > 0 ?
                                    <View style={[styles.absolute,styles.centerView,{bottom:0}]}>
                                        <View style={[styles.centerView,{borderRadius:16,backgroundColor:"#ffffff",padding:Display.w1(2)}]}>
                                            <View style={[styles.centerView,{paddingTop:Display.w1(4),paddingBottom:Display.w1(4),paddingLeft:Display.w1(6),paddingRight:Display.w1(6), borderRadius:16,backgroundColor:"#a0a0a0"}]}>
                                                <TextView style={[styles.fontWhiteMin12,]}>{roleStr}</TextView>
                                            </View>
                                        </View>
                                    </View>
                                    :null
                            }
                        </View>
                        <TextView style={[styles.fontTitle18,{marginTop:Display.w1(8)}]}>{userName}</TextView>
                    </View>
                    {/*{*/}
                    {/*    role < 0?*/}
                    {/*        <View style={[styles.line,styles.centerView,{marginBottom:Display.w1(24),width:Display.w1(359)}]}>*/}
                    {/*            <TouchableOpacity style={[styles.centerView,{borderWidth:1,borderColor:global_mainColor.mainColor,borderRadius:Display.w1(18),width:Display.w1(112),height:Display.w1(26)}]}>*/}
                    {/*                <TextView style={[styles.fontBlue12]}>升级为共享合伙人</TextView>*/}
                    {/*            </TouchableOpacity>*/}
                    {/*        </View>:null*/}
                    {/*}*/}
                    {/*{*/}
                    {/*    role == 0?*/}
                    {/*        <View style={[styles.line,styles.centerView,{marginBottom:Display.w1(24),width:Display.w1(359)}]}>*/}
                    {/*            <TouchableOpacity style={[styles.centerView,{borderWidth:1,borderColor:"#a0a0a0",borderRadius:Display.w1(18),width:Display.w1(112),height:Display.w1(26)}]}>*/}
                    {/*                <TextView style={[styles.fontNomal12]}>撤销共享合伙人</TextView>*/}
                    {/*            </TouchableOpacity>*/}
                    {/*        </View>:null*/}
                    {/*}*/}
                </View>
                <View style={[styles.container,{borderTopLeftRadius:6,borderTopRightRadius:6,marginTop:Display.w1(12),marginLeft:Display.w1(8),marginRight:Display.w1(8),width:Display.w1(359),backgroundColor: "#ffffff"}]}>
                    <TabUser/>
                </View>

            </View>
        );
    }

    render(){
        return(
            <View style={[styles.container,{backgroundColor:"#f4f4f4"}]} onLayout={this._onLayout}>
                <TitleBar titleView={"客户信息"} leftView={this.getBackView()}></TitleBar>
                <MultiView status={this.state.status} renderContentView={this.renderView} />
            </View>
        );
    }
}
export default TeamUserAgentDetail;

