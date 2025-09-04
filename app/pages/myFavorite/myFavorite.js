import React  from 'react'

import NavView from "../../core/NavView"
import Container from "./renders/Container"

export default class MyFavorite extends NavView {
    constructor(props) {
        super(props)
        this.state = {
            currentTab: 'all',
            data: [],
            isRefreshing: false,
            isSuccessAllData: false,
            isShowEmpty: false,
            getParams: {
                type: '',
                keyword: ''
            }
        }
    }
    componentWillMount() {
    }
    /*
    * interfaces
    * */
    // 1. 获取列表数据
    // 2. 删除收藏(单个和批量)
    /*
     * active data
     * */
    operationalHandle = (e) => {
        let data = this.state.data
    }
    // 3. 切换类别
    switchTab = (item, index) => {
        this.setState({
            currentTab: item.key
        })
    }
    // 4. 分享
    // 5. 删除收藏
    // 6. 批量管理
    /*
    * routers by params
    * */
    router = (key) => {
        // 1. 跳转搜索
        // 2. 跳转详情
        // 3. 跳转名片收藏列表
        console.log(key)
        switch (key) {
            case 'clearPage':
                this.openView("MerchantClerkFavorite")
                break
            case 'searchPage':
                this.openView('SearchMyFavorite')
                break
            default:
                break
        }
    }

    render() {
        let { currentTab } = this.state
        return (
            <Container
                // Title
                router={this.router}
                // Tab
                switchTab={this.switchTab}
                // List
                currentTab={currentTab}
                operationalHandle={this.operationalHandle} />
        )
    }
}
