import React, { Component } from 'react';
import {
    View, Text, Button, StyleSheet, Alert, FlatList, RefreshControl, TouchableOpacity, Image, DeviceEventEmitter
} from 'react-native';

// components
import NavView from "../../core/NavView";
import TitleBar from '../../component/TitleBar'
import SearchBar from '../components/ComponentSearchBar'
import selfClientsManageItem from './components/selfClientsManageItem'
import MenusBar from './components/MenusBar'
import ComponentShareFriend from './components/ComponentShareFriend'
// tools
import Display from "../../core/Display";
import PropTypes from 'prop-types'
import { getCompanyList, getRelatedCompany, getRelatedCompanyTag } from '../../core/api/ground/index'
import api from '../../core/api'
import MultiView from "../../component/multiview"
import NomalEmpty from "../../empty/NomalEmpty"

import PageClientFlatList from '../components/PageClientFlatList'
import PageEmpty from './components/PageEmpty'
import TextView from '../../component/TextView'
// contans
const ITEM_HEIGHT = Display.w1(134)
import comStyles from "../../core/styles"
import util from "../../core/util";


export default class TestPage extends NavView {
    constructor(props) {
        super(props);
        this.state = {
            pageIndex: 1,
            pageLimit: 10,
            loadingStatus: 'loading',
            searchValue: '',
            menusList: [],
            clientsList: [],
            tempClients: [],
            isRefreshing: false,
            isSuccessAllData: false,
            isHandleRefresh: false,
            isShowEmpty: false,
            isGetMoreIng: false,
            userCode: api.d.user ? api.d.user.code : "",
            tagCode: null,
            isShowPageEmpty: false
        }

        this.showLeftView = false;
        if (this.props.navigation.state.params && this.props.navigation.state.params.showLeftView) {
            this.showLeftView = this.props.navigation.state.params.showLeftView;
        }
    }
    static defaultProps = {
        wrapHeight: Display.w1(600),
    }
    props: {
        wrapHeight: PropTypes.number,
        navigation: any,
        navPageItem: any
    }

    componentWillMount() {
        this.listenerLogin = DeviceEventEmitter.addListener('onLoginSuccess', () => {
            this.clientOnRefresh()
        })
        this.apiGetRelatedCompany()
    }
    componentWillUnmount() {
        this.listenerLogin && this.listenerLogin.remove();
    }
    render() {
        let leftView = null;
        if (this.showLeftView) {
            leftView = this.getBackView();
        }
        return (
            <View style={{ flex: 1, backgroundColor: "#f4f4f4" }}>
                <TitleBar leftView={leftView} titleView={'个人客户管理'}>
                </TitleBar>
                {
                    this.state.isShowPageEmpty ? <PageEmpty navMerchantClerkSearch={this.navMerchantClerkSearch} isCopartner={false}/> :
                        <View style={{ flex: 1, backgroundColor: "#f4f4f4" }}>
                            <View style={[styles.inTheMiddle, styles.searchBox]}>
                                {this.searchView()}
                            </View>
                            <MenusBar switchTap={this.switchTap} type={'业务管理'} userCode={this.state.userCode} menusList={this.state.menusList}></MenusBar>
                            <MultiView status={this.state.loadingStatus} renderContentView={this.renderView} />
                        </View>
                }
                {/* <ComponentShareFriend></ComponentShareFriend> */}
            </View>
        )
    }
    renderView = () => {
        return (
            <View style={{ flex: 1 }}>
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
    ClientItemView = (item, index) => {
        return (
            <View style={[styles.itemCenter, styles.marginBottom]} key={index}>
                <selfClientsManageItem
                    status={'客户管理'}
                    navPage={this.navClients}
                    groundData={item} ></selfClientsManageItem>
            </View>
        )
    }
    searchView = () => {
        return (
            <View style={{ width: Display.w1(343) }}>
                <SearchBar
                    placeholderString={'搜索企业关键字'}
                    onChangedContent={this.onChangedContent}
                    search={this.getSearch}
                    autoFocus={false}
                    backgroundColor={'white'}></SearchBar>
            </View>
        )
    }

    // 1. Api start

    // ---------获取行业对应的合伙人关联表---------
    apiGetRelatedCompany = () => {
        let params = {
            userCode: api.d.user ? api.d.user.code : "",
            tagCode: this.state.tagCode,
            searchKey: this.state.searchValue === '' ? null : this.state.searchValue,
            pageIndex: this.state.pageIndex,
            pageLimit: this.state.pageLimit
        }
        getRelatedCompany(params, this.getRelatedCompanySuccess, this.getRelatedCompanyError)
    }
    getRelatedCompanySuccess = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false,
            isGetMoreIng: false
        })
        if (data) {
            if (data.list.length > 0) {
                let tempDataClients = this.state.isHandleRefresh ? data.list : [...this.state.clientsList, ...data.list]
                this.setState({
                    clientsList: tempDataClients,
                    isHandleRefresh: false,
                    isShowPageEmpty: false,
                })
            } else {
                if (this.state.pageIndex > 1) {
                    this.setState({
                        isSuccessAllData: true
                    })
                } else {
                    if (!this.state.tagCode) {
                        this.setState({
                            isShowPageEmpty: true
                        })                        
                    }
                    this.setState({
                        isShowEmpty: true,
                        isShowPageEmpty: false
                    })
                }
            }
        }
    }
    getRelatedCompanyError = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false,
            isGetMoreIng: false,
            isShowEmpty: true,
            isShowPageEmpty: true
        })
    }
    // 2. data active
    getMoreClientList = () => {
        if (this.state.isRefreshing || this.state.isGetMoreIng || this.state.isSuccessAllData) return
        let tempIndex = this.state.pageIndex * 1 + 1
        this.setState({
            pageIndex: tempIndex,
            isGetMoreIng: true,
            isRefreshing: false
        }, () => {
            this.apiGetRelatedCompany()
        })
    }
    clientOnRefresh = () => {
        if (this.state.isRefreshing) return
        this.setState({
            pageIndex: 1,
            isHandleRefresh: true,
            isRefreshing: true
        }, () => {
            this.apiGetRelatedCompany()
        })
    }
    switchTap = (e) => {
        if (this.state.isRefreshing) return
        this.setState({
            tagCode: e.tagCode,
            clientsList: [],
            // isRefreshing: true,
            loadingStatus: 'loading',
            pageIndex: 1,
            isShowEmpty: false
        }, () => {
            this.apiGetRelatedCompany()
        })
    }
    getSearch = (e) => {
        if (this.state.isRefreshing) return
        this.setState({
            clientsList: [],
            // loadingStatus: 'loading',
            pageIndex: 1,
            searchValue: e,
            isRefreshing: true,

        }, () => {
            this.apiGetRelatedCompany()
        })
    }
    onChangedContent = (e) => {
        if (!e) {
            this.setState({
                clientsList: [],
                pageIndex: 1,
                searchValue: null,
                isRefreshing: true,
            }, () => {
                this.apiGetRelatedCompany()
            })
        }
    }
    // -----骚货生成海报分享到朋友圈去------
    shareClerkView = (e) => {
        handleShareClerk()
    }
    // routers
    navClients = (e) => {
        let routerData = Object.assign({}, e.groundData, {
            status: '客户管理'
        })
        this.openView('Clients', routerData)
    }
    navMerchantClerkSearch = () => {
        this.openView('MerchantClerkSearch')
    }
}
const styles = StyleSheet.create({
    searchBox: {
        marginTop: Display.w1(12),
        marginBottom: Display.w1(6),
        height: Display.w1(32)
    },
    inTheMiddle: {
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    marginBottom: {
        marginBottom: 8
    },
    itemCenter: {
        alignItems: 'center'
    },
    shearImgBox: {
        width: Display.w1(50),
        height: Display.w1(50),
        resizeMode: "contain",
    },
    shearFontBox: {
        backgroundColor: 'white',
        padding: Display.w1(4),
        borderRadius: Display.w1(10),
        overflow: 'hidden',
        marginTop: Display.w1(-16),
        elevation: 20,
        shadowOffset: { width: 0, height: 0 },
        shadowColor: 'black',
        shadowOpacity: 1,
        shadowRadius: 5
    },
    shearFont: {
        color: global_mainColor.mainColor,
        fontSize: util.displayFontSizeLock(11)
    },
    shareFriendsCard: {
        right: Display.w1(12),
        bottom: Display.w1(100)
    }
})
