import React, {Fragment} from 'react'
import {
    View, TouchableOpacity, Image, StyleSheet, ImageBackground, Platform, Alert, Modal
} from 'react-native'
import comStyles from "../../../core/styles"
import NavView from "../../../core/NavView"
import Display from "../../../core/Display"
import TextView from "../../../component/TextView"
import util from "../../../core/util"
import Item from './Item'
import ShareModule from "../../../component/shareModule"
import {getMyCollectList, delMyCollect} from "../assets/apis"
import CLargeList from "../../../component/LargeList"
import PopupWindow from '../../../component/PopupWindow'
import CmoduleChange from '../components/CmoduleChange'
import api from "../../../core/api"
import {overDueByInfoStatus, getFileUrls} from "../assets/util"
import LargetFlatList from "../../../component/LargetFlatList"
import MultiView from "../../../component/multiview";

class List extends NavView {
    constructor(props) {
        super(props)
        this.state = {
            data: [],
            isShowBatchMask: false, // 是否显示批量操作
            isShareShow: false,
            type: '',
            keyword: '',
            pageIndex: 1,
            pageLimit: 15,
            isHandleRefresh: false,
            codes: '',
            currentDelectIndexArray: [], // 当前删除的item的索引值集合
            showAlert: false,
            currentItemData: {},
            isCompanyProduct: false,
            // 第二期分页加载
            isSuccessAllData: false,
            isShowEmpty: false,
            loadingStatus: 'content'
        }
    }
    componentWillReceiveProps(nextProps) {
        if (this.props.currentTab !== nextProps.currentTab) {
            this.setState({
                type: nextProps.currentTab === 'all' ? null : nextProps.currentTab, // all 就是全部，全部传给后台需要是null或者''
                data: []
            }, () => {
                this._onRefresh()
            })
        }
        if (this.props.keyword) {
            console.log(this.props.keyword)
        }
    }
    componentDidMount() {
        if (!this.props.isNoInit) {
            this.apiGetMyCollectList()
        }
    }
    /*
   * interfaces
   * */
    // 1. 获取列表数据
    apiGetMyCollectList = () => {
        const {type, keyword, pageIndex, pageLimit} = this.state
        let params = {
            type: type,
            keyword: keyword,
            pageIndex: pageIndex,
            pageLimit: pageLimit
        }
        getMyCollectList(params, (status, resultCode, message, data) => {
            console.log(data)
            if (data) {
                if (data.list.length > 0) {
                    let tempData = this.state.isHandleRefresh ? data.list : [...this.state.data, ...data.list]
                    this.setState({
                        data: tempData,
                        isHandleRefresh: false
                    })
                } else {
                    if (pageIndex > 1) {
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
        })
    }
    apiDelMyCollect = () => {
        const {codes} = this.state
        let params = {
            codes: codes
        }
        console.log(params)
        delMyCollect(params, () => {
            // this.apiGetMyCollectList()
            this.setState({
                loadingStatus: 'content'
            })
        }, () => {
            this.setState({
                loadingStatus: 'content'
            })
        })
    }
    render() {
        return (
            <View style={[comStyles.flex, {backgroundColor: 'rgb(246, 246, 246)'}]}>
                <MultiView status={this.state.loadingStatus} renderContentView={this.renderContainerView} />
            </View>
        )
    }
    renderContainerView = () => {
        return (
            <Fragment>
                <LargetFlatList
                    data={this.state.data}
                    isRefreshing={this.state.isRefreshing}
                    isSuccessGetMore={this.state.isSuccessAllData}
                    itemView={this.itemView}
                    clientOnRefresh={this._onRefresh.bind(this)}
                    getMoreClientList={this.loadNewsMore}
                    isShowEmpty={this.state.isShowEmpty}
                />
                {
                    this.batchOpertionView()
                }
                {
                    this.shareModuleView()
                }
                <PopupWindow visible={this.state.showAlert} backgroundColor="rgba(1, 1, 1, 0.5)">
                    <CmoduleChange comfireDel={this.comfireDel} cancleDele={this.cancleDele}/>
                </PopupWindow>
            </Fragment>
        )
    }
    itemView = (item, index) => {
        return (
            <View key={item.code} style={curStyle.itemCard}>
                <Item isShowBatchMask={this.state.isShowBatchMask} data={item} index={index}
                      operationalHandle={this.operationalHandle}/>
            </View>
        )
    }
    batchOpertionView = () => {
        const buttonArray = [
            {
                name: '删除',
                imageIcon: <Image style={curStyle.buttonIcon} source={require('../images/icon_delete.png')}/>,
                key: 'batchDelete'
            }, {
                name: '取消',
                imageIcon: <Image style={curStyle.buttonIcon} source={require('../images/icon_circle_close.png')}/>,
                key: 'cancle'
            }
        ]
        if (this.state.isShowBatchMask) {
            return (
                <View style={[comStyles.line, curStyle.batchOpertionBox, comStyles.absolute]}>
                    {
                        buttonArray.map((item, index) => {
                            return (
                                <TouchableOpacity key={index} style={[comStyles.centerView]}
                                                  onPress={() => this.operationalHandle({type: item.key})}>
                                    <View>
                                        {
                                            item.imageIcon
                                        }
                                    </View>
                                    <TextView style={curStyle.batchfont}>
                                        {
                                            item.name
                                        }
                                    </TextView>
                                </TouchableOpacity>
                            )
                        })
                    }
                </View>
            )
        }
    }
    shareModuleView = () => {
        const {isShareShow, currentItemData, isCompanyProduct} = this.state
        let props = this.packShareParams(currentItemData)
        let bottomArray = isCompanyProduct? ['微信', '朋友圈', '链接', '海报']: ['微信', '朋友圈', '链接']
        if (currentItemData.typeName === 'event') {
            bottomArray = ['微信', '朋友圈', '链接']
        }
        return (
            <ShareModule
                {...props}
                isShow={isShareShow}
                bottomArray={bottomArray}
                cancle={() => this.setState({isShareShow: false})}/>
        )
    }
    packShareParams = (data) => {
        let props = {}
        if (data.typeName === 'event') {
            let userId = data.info.eventInfo && data.info.eventInfo.merchant &&  data.info.eventInfo.merchant.userId
            props = {
                titleString: data.info.title,
                descriptionString: '商品详情',
                imgUrl: JSON.parse(data.info.fileJson).illustration[0],
                type: 'shopProduct',
                eventCode: data.info.code,
                userId: userId,
                data: {
                    ...data.info,
                    ...data.info.eventInfo,
                    ...{
                        storeCode: data.storeCode,
                        storeName: data.storeName,
                        product: {
                            typeCode: data.info.productTypeCode
                        }
                    }
                },
            }
        } else if (data.typeName === 'news') {
            let shareFileUrls = getFileUrls(data.info.json, data.info.fileUrls)
            let imgUrl = shareFileUrls[shareFileUrls.length-1] || data.storeImg || ''
            let shareTitle = data.storeName || '商家'
            props = {
                titleString: shareTitle,
                descriptionString: data.info.description,
                imgUrl: imgUrl,
                type: 'dynamic',
                userId: api.d.user? api.d.user.id: '',
                data: {
                    ...data.info,
                },
                extraData: {
                    merchantCode: data.storeCode,
                    codeString: api.d.user ? api.d.user.merchantCode : null,
                    userId: api.d.user ? api.d.user.id : null
                },
            }
        } else if (data.typeName === 'company') {
            props = {
                titleString: data.info.name,
                descriptionString: '企业详情',
                imgUrl: data.info.bgs[0] || '',
                merchantCode: data.info.code,
                userId: api.d.user ? api.d.user.id : null,
                type: 'merchant',
                data: {
                    ...data.info,
                    ...{
                        headimg: data.info.bgs[0]
                    }
                },
            }

        }
        return props
    }
    companyIsHasProduct = () => {
        const {currentItemData} = this.state
        if (currentItemData.typeName === 'company') {
            let params = {
                storeCode: currentItemData.info.code,
                index: 1,
                limit: 1,
            }
            api.eventFastPage(params, (status, resultCode, message, data) => {
                if (data && data.count) {
                    this.setState({
                        isCompanyProduct: true
                    })
                } else {
                    this.setState({
                        isCompanyProduct: false
                    })
                }
            })
        } else if (currentItemData.typeName === 'event') {
            this.setState({
                isCompanyProduct: true
            })
        } else {
            this.setState({
                isCompanyProduct: false
            })
        }
    }
    _onRefresh = () => {
        this.setState({
            pageIndex: 1,
            isHandleRefresh: true,
            isShowEmpty: false
        }, () => {
            this.apiGetMyCollectList()
        })
    }
    loadNewsMore = () => {
        let tempIndex = this.state.pageIndex * 1 + 1
        this.setState({
            pageIndex: tempIndex
        }, () => {
            this.apiGetMyCollectList()
        })
    }
    getListByWork = (key) => {
        this.setState({
            keyword: key,
            isHandleRefresh: true
        }, () => {
            this.apiGetMyCollectList()
        })
    }
    /*
    * 骚操作
    * **/
    operationalHandle = (data) => {
        let type = data.type
        this.setState({
            currentItemData: data
        })
        switch (type) {
            case 'mask':
                this.isShowItemMask(data)
                break
            case 'allCloseMask':
                this.allClossItemMask()
                break
            case 'share':
                this.setState({
                    isShareShow: true
                })
                this.companyIsHasProduct() //  判断该商家是否有商品
                break
            case 'delete':
                let tempData = []
                tempData.push(data.code)
                this.setState({
                    selectedArray: tempData
                })
                this.cancleDele()
                break
            case 'batchDelete':
                this.batchDelect()
                break
            case 'batchManage':
                this.isShowBatchMask()
                this.allClossItemMask()
                break
            case 'cancle':
                this.isShowBatchMask()
                break
            case 'select':
                this.selectItem(data)
                break
            case 'detail':
                this.navRouter(data)
                break
            default:
                break
        }
    }
    isShowItemMask = (itemData) => {
        if (this.state.isShowBatchMask) return
        let status = overDueByInfoStatus(itemData)
        if (!status) return
        const {data} = this.state
        let hapData = data
        hapData.map((item, index) => {
            item.isShowMask = false
            if (item.code === itemData.code) {
                item.isShowMask = true
            }
        })
        this.setState({
            data: hapData
        }, () => {
            console.log(this.state.data)
        })
    }
    allClossItemMask = () => {
        const {data} = this.state
        let hapData = data
        hapData.map(item => {
            item.isShowMask = false
        })
        this.setState({
            data: hapData
        })
    }
    isShowBatchMask = () => {
        let hapData = this.state.data
        hapData.map(item => {
            item.isSelect = false
        })
        this.setState({
            isShowBatchMask: !this.state.isShowBatchMask,
            data: hapData
        })
    }
    selectItem = (itemData) => {
        const {data} = this.state
        let hapData = data
        hapData.map(item => {
            if (item.code === itemData.code) {
                item.isSelect = !item.isSelect
            }
        })
        this.setState({
            data: hapData
        })
    }

    batchDelect = () => {
        const {data} = this.state
        let hapData = data
        let selectedArray = []
        hapData.map(item => {
            if (item.isSelect) {
                selectedArray.push(item.code)
            }
        })

        this.setState({
            selectedArray: selectedArray
        }, () => {
            this.cancleDele()
            this.isShowBatchMask()
            this.allClossItemMask()
        })
    }
    comfireDel = () => {
        const { selectedArray } = this.state
        this.setState({
            codes: JSON.stringify(selectedArray),
            isHandleRefresh: true
        }, () => {
            this.cancleDele()
            this.allClossItemMask()
            this.hiddenItem()

        })
    }
    // 逻辑删除已经选择的item
    hiddenItem = () => {
        const { selectedArray, data } = this.state
        let tempData = data
        data.map((item, index) => {
            for (let i = 0; i < selectedArray.length; i++) {
                if (item.code === selectedArray[i]) {
                    tempData.splice(index, 1)
                }
            }
        })
        this.setState({
            data: tempData,
            loadingStatus: 'loading'
        }, () => {
            this.apiDelMyCollect()
        })
    }
    cancleDele = () => {
        this.setState({
            showAlert: !this.state.showAlert
        })
    }
    // Routers
    navRouter = (data) => {
        let packRouterData = this.packRouterData(data)
        // 如果已经过期了的收藏，点击就是弹出删除的功能
        let status = overDueByInfoStatus(data)
        if (!status) {
            let tempData = []
            tempData.push(data.code)
            this.setState({
                selectedArray: tempData
            }, () => {
                this.cancleDele()
            })
            return
        }

        if(packRouterData.key){
            if(packRouterData.key == 'GuideRealEstate'){//主页
                util.touchRouterWechat(packRouterData.code,'home',packRouterData);
            }else if(packRouterData.key == 'MerchantNewsDetail' && data && data.storeCode){//动态
                util.touchRouterWechat(data.storeCode,'news',packRouterData);
            }else if((packRouterData.key == 'MerchantProduct' || packRouterData.key == 'RealEstateGoodDetail') && data && data.storeCode){//商品
                util.touchRouterWechat(data.storeCode,'event',packRouterData);
            }else{
                this.openView(packRouterData.key, packRouterData)
            }
        }else{
            this.openView(packRouterData.key, packRouterData)
        }


    }
    packRouterData = (data) => {
        if (!data.info) return
        const packParams = [
            {
                name: 'company',
                params: {
                    key: 'GuideRealEstate',
                    code: data.info.code
                }
            }, {
                name: 'event',
                params: {
                    eventCode: data.info.code,
                    key: 'MerchantProduct'
                }
            }, {
                name: 'news',
                params: {
                    newsId: data.info.id,
                    key: 'MerchantNewsDetail'
                }
            }, {
                name: 'event',
                params: {
                    eventCode: data.info.code,
                    key: 'RealEstateGoodDetail'
                }
            }
        ]
        function openParams() {
            return packParams.filter(f => f.name === data.typeName)
        }
        // 如果是房地产就是数组中的第二个，否则就是第一个
        let params = openParams()[0].params
        if (data.info.productTypeCode && data.info.productTypeCode === 'estate') {
            params = openParams()[1].params
        }
        return params
    }
}

export default List

const curStyle = StyleSheet.create({
    itemCard: {
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    batchOpertionBox: {
        bottom: 0,
        left: 0,
        backgroundColor: 'white',
        borderTopWidth: Display.w1(1),
        borderColor: '#EEEEEE',
        borderStyle: 'solid',
        width: '100%',
        height: Display.w1(48),
        justifyContent: 'space-around',
        alignItems: 'center'
    },
    buttonIcon: {
        width: Display.w1(16),
        height: Display.w1(16),
        marginBottom: Display.w1(2)
    },
    batchfont: {
        fontSize: 11,
        color: '#808080'
    }
})
