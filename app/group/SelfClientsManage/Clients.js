import React, { Component } from 'react';
import {
    View, Text, Button, StyleSheet, Alert, FlatList, Dimensions, RefreshControl, TouchableOpacity, Image, Platform
} from 'react-native'
import { captureRef } from "react-native-view-shot"


// 1.components
import NavView from "../../core/NavView"
import TitleBar from '../../component/TitleBar'
import TeamGruondItem from './components/selfClientsManageItem'
import SearchBar from '../components/ComponentSearchBar'
import ComponentShareFriend from './components/ComponentShareFriend'
import TextView from "../../component/TextView";
import ShareMerchantClerk from "../../ShareMerchantClerk"

import ClientItem from './components/ClientItem'
import PageClientFlatList from '../components/PageClientFlatList'

// 2.tools
import Display from "../../core/Display"
import api from "../../core/api"
import { getClientList, getClientListByKey, getRelatedCompanyCustomer } from "../../core/api/ground"
import NomalEmpty from "../../empty/NomalEmpty"
import MultiView from "../../component/multiview"
import comStyles from "../../core/styles"
import constant from '../../core/constant'
import util from "../../core/util"
import ShareModule from "../../component/shareModule";


// 3.contans
const ITEM_HEIGHT = Display.w1(134)


export default class TestPage extends NavView {
    constructor(props) {
        super(props)
        const { code, tagCode, status, bg, clerkName, name, userId, clerkId, role, headimg } = props.navigation.state.params
        this.wHeight = constant.WINDOW.height
        this.clerkInfo = {
            merchantCode: code,
            userCode: api.d.user ? api.d.user.code : "",
            clerkId: clerkId.toString(),
            userId: userId.toString(),
            headimg: headimg,
            name: clerkName,
            role: role,
            merchantName: name,
            merchantBgUrls: bg
        }
        this.state = {
            clients: [],
            status: status,
            isAllLoading: false,
            isRefreshing: false,
            isGetMoreing: true,
            loadingStatus: 'loading',
            userCode: api.d.user ? api.d.user.code : "",
            storeCode: code,
            pageIndex: 1,
            pageLimit: 8,
            clientsList: [],
            searchKey: '',
            isShowShareFriend: false,
            shareCustomerShow: false,
            isSuccessAllData: false,
            isHandleRefresh: false,
            isShowEmpty: false

        }
    }
    componentWillMount() {
        // this.apiGetClientList()
        this.apiGetRelatedCompanyCustomer()
    }

    render() {
        const titleView =
            <View>
                <Text style={{ fontSize: Display.w1(18), color: "#37424d" }}>选择客户的名字</Text>
            </View>
        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                <TitleBar leftView={this.getBackView()} titleView={titleView}></TitleBar>
                <View style={[styles.inTheMiddle, styles.searchBox]}>
                    {this.searchView()}
                </View>
                <MultiView status={this.state.loadingStatus} renderContentView={this.renderView} />

                {
                    this.clerkInfo && api.d.user && this.clerkInfo.userId === api.d.user.id ?
                        this.shotClerkCardView() : null
                }
                {
                    this.handleShareClerkView()
                }
                {
                    this.state.shareCustomerShow ? this.shareCustomerShowView() : null
                }

            </View>
        )
    }
    // 1. views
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
    ClientItemView = (item, key) => {
        return (
            <View style={[styles.itemCenter, styles.marginBottom]} key={key}>
                <ClientItem navPage={this.navClient} clientInfo={item}></ClientItem>
            </View>
        )
    }
    searchView = () => {
        return (
            <View style={{ width: Display.w1(343) }}>
                <SearchBar  onChangedContent={this.onChangedContent} search={this.getSearch} autoFocus={false} backgroundColor={'white'}></SearchBar>
            </View>
        )
    }
    handleShareClerkView = () => {
        return (
            <View style={[comStyles.absolute, styles.shareFriendsCard]}>
                <TouchableOpacity style={[comStyles.centerView]} onPress={() => this.handleShareClerk()}>
                    <Image
                        style={styles.shearImgBox}
                        source={require("../../img/merchant/group/share_agent_plus.png")} />
                    <View style={styles.shearFontBox}>
                        <Text style={styles.shearFont}>
                            邀请客户
                        </Text>
                    </View>
                </TouchableOpacity>
            </View>
        )
    }
    shareCustomerShowView = () => {
        return (
            <ShareModule
                titleString={this.clerkTitleString}
                imgUrl={this.clerkImgUrl}
                isShow={this.state.shareCustomerShow}
                userId={this.clerkInfo.userId}
                height={this.wHeight}
                type={'clerk'}
                data={this.clerkInfo}
                extraData={{
                    id: this.clerkInfo.clerkId,
                    userCode: this.clerkInfo.userCode,
                    codeString: this.clerkInfo.merchantCode
                }}
                merchantCode={this.clerkInfo.merchantCode}
                bottomArray={['名片商城', '微信', '朋友圈', '链接', '短信']}
                cancle={() =>  this.setState({ shareCustomerShow: false })}/>
            // <TouchableOpacity
            //     style={[comStyles.absolute, { height: this.wHeight, width: constant.WINDOW.width, backgroundColor: "#40404070", top: 0, left: 0 }]}
            //     mOpacity={1}
            //     onPress={() => { this.setState({ shareCustomerShow: false }) }}>
            //     <View style={[comStyles.absolute, { width: constant.WINDOW.width, bottom: 0 }]}>
            //         <ShareMerchantClerk
            //             data={this.clerkInfo}
            //             userCode={this.clerkInfo.userCode}
            //             headImg={this.clerkInfo.headimg}
            //             codeString={this.clerkInfo.merchantCode}
            //             id={this.clerkInfo.clerkId}
            //             userId={this.clerkInfo.userId}
            //             content={this.clerkTitleString}
            //             titleString={this.clerkTitleString}
            //             isMine={true}
            //             onPress={() => { this.setState({ shareCustomerShow: false }) }}
            //             imgUrl={this.clerkImgUrl}
            //             type="merchant_clerk"
            //         />
            //     </View>
            // </TouchableOpacity>
        )
    }
    shotClerkCardView = () => {
        if (!this.clerkInfo) {
            return null;
        }
        let data = this.clerkInfo;
        let mName = "我的名字";
        if (data.name) {
            mName = data.name;
        }
        let role = "职位";
        if (data.role) {
            role = data.role;
        }

        let company = "";
        if (data.merchantName) {
            company = data.merchantName;
        }
        if (mName && company) {
            this.clerkTitleString = company + " " + mName
        }

        let merchantBg = "";
        if (data.merchantBgUrls && data.merchantBgUrls.length > 0) {
            merchantBg = api.toSource(util.resizeImg(data.merchantBgUrls[0], 300, 300));
        } else {
            if (this.state.merchantInfo && this.state.merchantInfo.bgUrls && this.state.merchantInfo.bgUrls.length > 0) {
                merchantBg = api.toSource(util.resizeImg(this.state.merchantInfo.bgUrls[0], 300, 300));
            }
        }
        let img = null;
        if (data.headimg) {
            img = api.toSource(data.headimg);
        }
        return (
            <View style={[comStyles.absolute, { top: -Display.w1(500) }]}>
                <View style={[comStyles.centerView, { width: Display.w1(375), height: Display.w1(306), backgroundColor: "#ffffff" }]} ref={(ref) => { this.clerkView = ref; }}>
                    <View style={{
                        paddingBottom: Display.w1(15),
                        width: Display.w1(345),
                        borderWidth: 1,
                        borderRadius: 8,
                        borderColor: "#eeeeee",
                        backgroundColor: '#fff',
                        shadowColor: "rgba(0, 0, 0, 0.16)",
                        shadowOffset: {
                            width: 0,
                            height: 1
                        },
                        shadowRadius: 2,
                        shadowOpacity: 1,
                        elevation: 5,
                    }}>
                        {
                            this.clerkInfo && this.clerkInfo.merchantCode != "temporary" ?
                                <TouchableOpacity onPress={this.openMerchant} style={{ overflow: 'hidden' }}>
                                    <Image style={{ borderTopLeftRadius: 6, borderTopRightRadius: 6, width: Display.w1(345), height: Display.w1(200) }} source={merchantBg}></Image>
                                </TouchableOpacity>
                                :
                                <View>
                                    <Image style={{ borderTopLeftRadius: 6, borderTopRightRadius: 6, width: Display.w1(345), height: Display.w1(200) }} source={merchantBg}></Image>
                                </View>
                        }
                        <View style={[comStyles.line, comStyles.middle, { marginLeft: Display.w1(15), marginTop: Display.w1(18) }]}>
                            {
                                img ?
                                    <Image style={{ borderRadius: 4, width: Display.w1(56), height: Display.w1(56) }} source={img} />
                                    :
                                    null
                            }
                            <View style={{ marginLeft: Display.w1(15), width: Display.w1(190) }}>
                                <View style={[comStyles.line, comStyles.bottom]}>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ fontSize: 16, color: '#323232', width: Display.w1(120) }}>{mName}</TextView>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={{ fontSize: 12, color: '#a0a0a0', marginLeft: Display.w1(12), width: Display.w1(120) }}>
                                    { role === 1 ? '事业合伙人' : '共享合伙人'}
                                    </TextView>
                                </View>
                                <TextView ellipsizeMode={"tail"} numberOfLines={2} style={{ marginTop: Display.w1(10), width: Display.w1(170) }}>{company}</TextView>
                            </View>
                            <View style={{ width: 1, height: Display.w1(50), backgroundColor: '#eee' }} />
                            <TouchableOpacity style={{ marginLeft: Display.w1(20) }}>
                                <Image source={require("../../img/clerk/phone.png")} style={{ width: Display.w1(18), height: Display.w1(18) }}></Image>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>

        )
    }
    // 1.2 moreClientView
    moreClientView = () => {
        return (
            <View>
                {
                    this.state.clients.length === 0 ? null :
                        <Text style={{ textAlign: 'center', margin: Display.w1(16) }}>
                            {
                                this.state.isAllLoading ? '没有更多数据咯...' : '正在加载...'
                            }
                        </Text>
                }

            </View>
        )
    }
    // 2. api start
    //  -------获取客户列表--------
    apiGetRelatedCompanyCustomer = () => {
        let params = {
            userCode: this.state.userCode,
            storeCode: this.state.storeCode,
            searchKey: this.state.searchKey === '' ? null : this.state.searchKey,
            pageIndex: this.state.pageIndex,
            pageLimit: this.state.pageLimit
        }
        getRelatedCompanyCustomer(params, this.getRelatedCustomerSuccess, this.getRelatedCustomerError)
    }
    getRelatedCustomerSuccess = (status, resultCode, message, data) => {
        this.setState({
            loadingStatus: 'content',
            isRefreshing: false,
            isGetMoreIng: false
        })
        if (data) {
            if (data.list.length > 0) {
                let tempDataClients = this.state.isHandleRefresh ? data.list: [...this.state.clientsList, ...data.list]
                this.setState({
                    clientsList: tempDataClients,
                    isHandleRefresh: false
                })
            } else {
                if (this.state.pageIndex > 1) {
                    this.setState({
                        isSuccessAllData: true,
                    })
                } else {
                    this.setState({
                        isShowEmpty: true
                    })
                }
            }
        }

    }
    getRelatedCustomerError = (status, resultCode, message, data) => {
        thi.setState({
            loadingStatus: 'content',
            isRefreshing: false,
            isGetMoreIng: false,
            isShowEmpty: true
        })
    }
    // 3. data active
    getMoreClientList = () => {
        if (this.state.isRefreshing || this.state.isGetMoreIng || this.state.isSuccessAllData) return
        let tempIndex = this.state.pageIndex * 1 + 1
        this.setState({
            pageIndex: tempIndex,
            isGetMoreIng: true,
        }, () => {
            this.apiGetRelatedCompanyCustomer()
        })
    }

    clientOnRefresh = () => {
        if (this.state.isRefreshing) return
        this.setState({
            pageIndex: 1,
            isHandleRefresh: true
        }, () => {
            this.apiGetRelatedCompanyCustomer()
        })
    }
    getSearch = (e) => {
        this.setState({
            clientsList: [],
            isRefreshing: true,
            pageIndex: 1,
            searchKey: e
        }, () => {
            this.apiGetRelatedCompanyCustomer()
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
                this.apiGetRelatedCompanyCustomer()
            })
        }
    }
    handleShareClerk = () => {
        if (this.clerkView) {
            captureRef(this.clerkView, {
                format: "png",
                quality: 0.8,
                result: "tmpfile",
                width: 200,
                height: 160,
                snapshotContentContainer: false,
            }).then(
                (uri) => {
                    if (Platform.OS === 'ios') {
                        this.clerkImgUrl = 'file:///' + uri;
                    } else {
                        this.clerkImgUrl = uri;
                    }
                    this.setState({ shareCustomerShow: true });
                }
            ).catch(
                (error) => {
                    console.log(error)
                    this.setState({ shareCustomerShow: true });
                }
            );
        }

    }
    // 4. routers
    navClient = (e) => {
        console.log(e)
        let routerParms = Object.assign({}, e, {
            code: e.code,
            storeCode: this.state.storeCode,
            userCode: this.state.userCode,
        })
        this.openView('ClientDetail', routerParms)
    }
    navSearch = () => {
        this.openView('SearchClients', {
            searchType: '客户管理搜索客户',
            plachholderString: '请搜索客户关键字',
            storeCode: this.state.storeCode
        })
    }
}
const styles = StyleSheet.create({
    searchBox: {
        marginTop: Display.w1(12),
        marginBottom: Display.w1(12),
        height: Display.w1(32)
    },
    inTheMiddle: {
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    marginBottom: {
        marginBottom: Display.w1(8)
    },
    itemCenter: {
        alignItems: 'center'
    },
    wrap: {
        backgroundColor: "#f6f6f6",
        paddingTop: 12,
    },
    // 深爱的
    shareFriendsCard: {
        right: Display.w1(12),
        bottom: Display.w1(100)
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
})
