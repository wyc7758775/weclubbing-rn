import NavView from "../core/NavView";
import React from 'react';
import MultiView from "../component/multiview";
import { View, DeviceEventEmitter, RefreshControl, Image, TouchableOpacity, FlatList } from "react-native";
import styles from "../core/styles";
import api from "../core/api";
import ButtonText from "../component/ButtonText";
import Display from "../core/Display";
import GroupApplicationForAgencyItem from "./GroupApplicationAgencyItem";

import TitleBar from "../component/TitleBar";
import NomalEmpty from "../empty/NomalEmpty";
import ZSList from "../component/ZSList";

class GroupApplicationForAgencyApply extends NavView {

    constructor(props) {
        super(props);

        this.data = (props.navigation.state.params || {}).data || {};

        // 权限判断 
        this.permissionCode = null;
        var params = this.props.navigation.state.params;
        if (params && params.permissionCode) {
            this.permissionCode = params.permissionCode;
        }

        // 权限判断
        this.permissionData = null;
        if (params && params.permissionData) {
            this.permissionData = params.permissionData;
        }

        this.agentCode = null;
        if (api.d.user && api.d.user.merchantCode) {
            this.agentCode = api.d.user.merchantCode;
        }
        if (this.permissionCode) {
            this.agentCode = this.permissionCode;
        }

        this.state = {
            status: "content",
            list: [],
            isEmptyList: false,
        }
    }

    getApiData = async (pageIndex) => {
        try {
            const params = {
                pageIndex: pageIndex,
                pageLimit: 20,
                agentCode: this.agentCode,
                storeCode: this.data.store.code,
                statuses: JSON.stringify([2]),
                productStatuses: JSON.stringify([1]),
                self: 0,
                sourceTypes: JSON.stringify(['agent']),
            }
            const _result = await this.loadApi(params)
            let tempList = _result.list
            tempList.forEach((item, index) => {
                if (index === 0) {
                    item.height = Display.w1(228)
                } else {
                    item.height = Display.w1(216)
                }
            })
            return Promise.resolve(tempList)
        } catch (e) {
            return Promise.resolve([])
        }
    }

    loadApi = (params) => {
        return new Promise((resolve, reject) => {
            api.productAgentMyPage(params, (status, resultCode, message, data) => {
                resolve(data)
            }, (status, resultCode, message, data) => {
                reject(message)
            })
        })
    }

    flatListItem = (data) => {
        var item = data.item;
        const marginTopStyles = data.index === 0? {marginTop: Display.w1(15), paddingTop: Display.w1(12)}: {marginTop: Display.w1(15)}
        return (
            <View style={[{ marginLeft: Display.w1(15), marginRight: Display.w1(15) }, marginTopStyles ]} key={item.index}>
                <GroupApplicationForAgencyItem permissionData={this.permissionData} permissionCode={this.permissionCode} data={item} onPress={this.load} />
            </View>
        )
    }

    _keyExtractor = (item, index) => {
        return "index" + item.id;
    }

    renderContentView = () => {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str} /></View> : <View style={{ height: Display.w1(15) }} />;

        return (
            <View style={[styles.container, { backgroundColor: '#f4f4f4' }]}>
                <TitleBar dividerHeight={0} leftView={this.getBackView()} titleView={"货源待编辑"} />
                {
                    !this.state.isEmptyList ?
                        <ZSList
                            renderIndexPath={this.flatListItem}
                            requestNetworkData={this.getApiData}
                            ref={(ref) => this.zsLitRed = ref}
                        />
                        :
                        <NomalEmpty noticeString={'待品牌厂家通过申请后可编辑'} />
                }
            </View>

        )
    }

    render() {

        return <MultiView status={this.state.status} emptyImgSource={require("../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad} renderContentView={this.renderContentView} />

    }
}
export default GroupApplicationForAgencyApply;
