import React, { Component } from 'react'
import {
    View,
    FlatList, StyleSheet, RefreshControl, Text, TouchableOpacity, Alert, Image, DeviceEventEmitter
} from 'react-native'
// tools
import Display from "../../core/Display";
import comStyles from "../../core/styles";
// components
import NavView from "../../core/NavView"
import TitleBar from '../../component/TitleBar'
// import SearchCard from "./components/SearchCard"; // ! 暂时不用，时间来不及再做一个搜索跳转了
import TeamGroundItem from "../TeamGround/components/TeamGroundItem"
import MenusBar from "../TeamGround/components/MenusBar"
import api from "../../core/api"
import PageClientFlatList from '../components/PageClientFlatList'
import SearchBar from '../components/ComponentSearchBar'


// api
import { getBussinessCLientList } from "../../core/api/ground";
import { getCopartnerListByTagCode } from "../../core/api/BusinessManage/index"


import Toast from "react-native-root-toast";
import MultiView from "../../component/multiview";
import IndustryConstant from "../../industry/IndustryConstant";
import TextView from "../../component/TextView";
import util from "../../core/util";
// contans
const ITEM_HEIGHT = Display.w1(134)
export default class BusinessClients extends NavView{
    constructor(props) {
        super(props)
        this.state = {
            clientsList: [],
            pageIndex: 1,
            pageLimit: 10,
            isRefreshing: false, // 下拉刷新的骚操作
            loadingStatus: 'loading', // 加载的状态
            isSuccessAllData: false,
            isHandleRefresh: false,
            isShowEmpty: false,
            userCode: null,
            menusList: [],
            searchKey: '',
            tagCode: ''
        }
    }
    componentDidMount() {
        this.updateClerkRole = DeviceEventEmitter.addListener('updateClerkRole', () => {
            this.clientOnRefresh()
        });
        this.apiGetCopartnerListByTagCode()
    }
    componentWillUnmount(){
        this.updateClerkRole && this.updateClerkRole.remove();
    }
    render() {
        const rightView = <TouchableOpacity onPress={()=>{
            this.openView('HtmlContent',{content:{title:'团队说明',url:IndustryConstant.link_groupIntroduce}});
        }} style={[comStyles.line,comStyles.middle,{paddingRight: Display.w1(15)}]}>
            <Image source={require("../../img/icon/help.png")} style={{tintColor:"#C0C0C0",width:Display.w1(14),height:Display.w1(14)}}></Image>
            <TextView style={[comStyles.fontDeep14,{marginLeft:4}]}>团队说明</TextView>
        </TouchableOpacity>
        return (
            <View style={{flex: 1}}>
                <TitleBar leftView={this.getBackView()}  titleView={'业务管理'}  rightView={rightView}></TitleBar>
                <View style={[styles.inTheMiddle, styles.searchBox]}>
                    { this.searchView() }
                </View>
                <MenusBar switchTap={this.switchTap} type={'业务管理'} userCode={this.state.userCode} menusList={this.state.menusList}></MenusBar>
                <MultiView initHint={'500'} status={this.state.loadingStatus} renderContentView={this.renderView} />
            </View>
        )
    }
    renderView = () => {
        return (
            <View style={{flex: 1}}>
                <PageClientFlatList
                        data={this.state.clientsList}
                        isRefreshing={this.state.isRefreshing}
                        isSuccessGetMore={this.state.isSuccessAllData}
                        itemView={this.ClientItemView}
                        clientOnRefresh={this.clientOnRefresh}
                        getMoreClientList={this.getMoreClientList}
                        isShowEmpty={this.state.isShowEmpty}
                    />
            </View>
        )
    }
    searchView = () => {
        return (
            <View style={{width: Display.w1(343)}}>
                <SearchBar placeholderString={'输入企业名片/自己的名片关键字'} onChangedContent={this.onChangedContent} search={this.getSearch} autoFocus={false} backgroundColor={'white'}></SearchBar>
            </View>
        )
    }
    ClientItemView = (item, index) => {
        return (
            <View style={[styles.itemCenter, styles.marginBottom]} key={index}>
                <TeamGroundItem
                    status={'业务管理'}
                    orderCount={item.orderCount}
                    bonusSum={item.bonusSum}
                    employees={item.employees}
                    navPage={this.navClientDetail}
                    groundData={item} ></TeamGroundItem>
            </View>
        )
    }

    // API start
    apiGetCopartnerListByTagCode () {
        let newParams = {
            pageIndex: this.state.pageIndex,
            pageLimit: this.state.pageLimit,
            userCode: api.d.user ? api.d.user.code : "",
            tagCode: this.state.tagCode === '' ? null : this.state.tagCode,
            searchKey: this.state.searchKey === '' ? null : this.state.searchKey
        }
        getCopartnerListByTagCode(newParams, this.merchantNewSuccess, this.merchantNewError);
    }
    merchantNewSuccess = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false,
        })
        if (data) {
            if (data.list.length > 0) {
                let tempArr = this.state.isHandleRefresh ? data.list: [...this.state.clientsList, ...data.list]
                this.setState({
                    clientsList: tempArr,
                    isHandleRefresh: false
                })

            } else {
                if (this.state.pageIndex > 1) {
                    this.setState({
                        isSuccessAllData: true
                    })
                } else {
                    this.setState({
                        isShowEmpty: true
                    })
                }
            }
        }
    }

    merchantNewError = (status, resultCode, message, data) => {
        Toast.show("获取分类列表失败！", {
            duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM
        })
        this.setState({
            loadingStatus: false,
            isHandleRefresh: false,
            isSuccessAllData: true,
            isRefreshing: false,
        })
    }

    // 2.active data
    clientOnRefresh = () => {
        if (this.state.isRefreshing) return
        this.setState({
            pageIndex: 1,
            isHandleRefresh: true
        }, () => {
            this.apiGetCopartnerListByTagCode()
        })

    }
    getMoreClientList = () => {
        if (this.state.isRefreshing) return
        let tempIndex = this.state.pageIndex * 1 + 1
        this.setState({
            pageIndex: tempIndex,
            isHandleRefresh: false
        }, () => {
            this.apiGetCopartnerListByTagCode()
        })

    }
    switchTap = (e) => {
        this.setState({
            tagCode: e.tagCode,
            pageIndex: 1,
            clientsList: [],
            // isRefreshing: true,
            loadingStatus: 'loading',
            isHandleRefresh: true
        }, () => {
            this.apiGetCopartnerListByTagCode()
        })
    }
    getSearch = (e) => {
        this.setState({
            clientsList: [],
            pageIndex: 1,
            searchKey: e,
            isRefreshing: true
        }, () => {
            this.apiGetCopartnerListByTagCode()
        })
    }
    onChangedContent = (e) => {
        if (!e) {
            this.setState({
                clientsList: [],
                pageIndex: 1,
                searchKey: null,
                isRefreshing: true,
            }, () => {
                this.apiGetCopartnerListByTagCode()
            })
        }
    }
    // 3. router go AgentManagerList CopartnerDetaule
    navClientDetail = (e) => {
        let routerData = Object.assign({}, e.groundData, { userCode: api.d.user ? api.d.user.code : "" })
        this.openView("CopartnerDetail", routerData)
    }
}
const styles = StyleSheet.create({
    searchBox: {
        marginTop: Display.w1(12),
        marginBottom: Display.w1(12),
    },
    inTheMiddle: {
        justifyContent: 'center',
        alignContent: 'center',
        flexDirection: 'row',
    },
    marginBottom: {
        marginBottom: Display.w1(8)
    },
    itemCenter: {
        alignItems: 'center'
    },
    titleBar: {
        fontSize: util.displayFontSizeLock(18), color: "#37424d"
    },
})
