import React, {Fragment} from 'react'
import {
    View, DeviceEventEmitter, Dimensions
} from 'react-native'
import NavView from "../../core/NavView"
import CLargeList from "../../component/LargeList"
import Display from "../../core/Display"
import comStyles from "../../core/styles"
import api from "../../core/api"
import ClerkItemView from '../../pages/mainClerk/renders/ClerkItemView'
import util from "../../core/util";
import MerchantTypeConstant from "../../core/util/MerchantTypeConstant";
import NewFlatList from '../../component/new-FlatList'
import styles from '../../core/styles'
const screenW = Dimensions.get('window').width


export default class ClerkList extends NavView {
    constructor(props) {
        super(props)
        this.state = {
            data: [],
            keyword: '',
            staffCount: '',
            clerkApplyCount: null,
            cardStatistics_hidden: 0, // 是否隐藏数据统计

            pageSize: 20,
            pageIndex: 0,
            refreshing: false,
        }
    }

    componentDidMount () {
        this.clerkApplyListener = DeviceEventEmitter.addListener('msgCenter_clerkApplyCount', (e) => {
            this.setState({clerkApplyCount: e})
        })
    }
    // 1. 获取列表数据
    apiGetClerkList = () => {
        const { pageIndex, pageSize, keyword, refreshing } = this.state
        let params = {
            orderBy: 'time',
            role: '',
            styleType: '',
            tagCode: '',
            pageIndex: pageIndex,
            pageSize: pageSize,
            keyword: keyword
        }
        // console.log('获取列表数据参数：', params)
        api.getClerkMineListByFilter(params, (status, resultCode, message, data) => {
            console.log(data)
            let clerkList =  refreshing !== 1 ? data: [...this.state.data, ...data]
            clerkList.map(item => {
                item.isShare = false
            })
            this.setState({
                data: clerkList
            })
        })
        if(api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE)){
            // 获取职员数量
            api.clerk_user_count(api.d.user.merchantCode, (status, resultCode, message, data) =>{
                if (data) {
                    this.setState({staffCount: data})
                }
            })
        }
    }

    getClerkListByKeyWord = (key) => {
        this.setState({
            keyword: key,
            pageIndex: 0,
            refreshing: false
        }, () => {
            this.apiGetClerkList()
        })
    }

    _onRefresh = () => {
        this.setState({
            pageIndex: 0,
            refreshing: false,
        }, () => {
            this.apiGetClerkList()
        })
    }

    _onEndReached = () => {
        const { pageIndex } = this.state

        this.setState({
            pageIndex: pageIndex + 1,
            refreshing: 1
        }, () => {
            this.apiGetClerkList()
        })
    }

    select = (data) => {
        if(data && data){
            if(data && data.userId == api.d.user.id){
                //util.onPressMerchantCardDetails({...data, ...{keyRouter: 'SearchaListInClerk'}});
                util.touchRouterWechat(data.merchantCode,'clerk',{...data, ...{keyRouter: 'SearchaListInClerk'}});
            }
        }
    }

    onisShare = (e) => {
        const { data } = this.state
        let tempData = data
        tempData.map(item => {
            if (item.id === e.id) {
                item.isShare = !item.isShare
            } else {
                item.isShare = false
            }
        })
        this.setState({
            data: tempData
        }, () => {
            console.log(this.state.data)
        })
    }


    render() {
        return (
            <View style={[comStyles.flex, {backgroundColor: 'rgb(246, 246, 246)'}]}>
                <NewFlatList
                    data={this.state.data}
                    removeClippedSubviews={true}
                    renderItem={this.itemView}

                    pageSize={this.state.pageSize}
                    refreshing={this.state.refreshing}

                    onRefresh={this._onRefresh}

                    onEndReached={this._onEndReached}

                    keyExtractor={(item, index) => index + item.clerkId}
                />
                {this.props.children && this.props.children()}
            </View>
        )
    }
    itemView = ({item, index}) => {
        const { staffCount, clerkApplyCount, cardStatistics_hidden } = this.state
        return (
            <View key={index} style={[styles.line, styles.centerView]}>
                <ClerkItemView
                    data={item}
                    hashMap={this.state.hashMap}
                    onisShare={this.onisShare}
                    onPress={this.select}
                    imageArr={this.imageArr}
                    staffCount={this.state.staffCount}
                    clerkApplyCount={this.state.clerkApplyCount}
                    width={screenW - 30}
                    refreshCardList={this.load}
                />
                </View>
        )
    }
}
