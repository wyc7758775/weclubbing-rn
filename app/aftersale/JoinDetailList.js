import React from 'react';
import NavView from "../core/NavView";
import { View, RefreshControl, Platform } from "react-native";
import styles from "../core/styles";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

import ScrollView from "../component/scrollview";
import JoinDetailsListItem from "./JoinDetailsListItem";
import FooterView from "../component/FooterView";
import JoinDetail from "./JoinDetail";
import NomalEmpty from "../empty/NomalEmpty";
import { getDataByRole } from './ServiceCore/api'

/**
 * 问题类型子列表
 * author lhf
 * date 2019-12-09 10:23:50
 */
class JoinDetailList extends NavView {
    //初始化定义
    constructor(props) {
        super(props);
        const navProps = this.props.navigation.state.params
        let questionTypeId =  navProps || 0
        this.title = navProps.title || "更多同类问题"
        const role = navProps.role || 0
        const pCode = navProps.code

        this.state = {
            status: 'content',
            dataList: [],
            questionTypeId: questionTypeId,
            role: role,
            pCode: pCode,
            dataType: null
        };

        this.isLoadMore = false;
        this.more = true;
        this.isRefreshing = false;
        this.pageIndex = 1
        this.pageLimit = 100
        this.itemOnPress = (props.navigation.state.params || {}).itemOnPress || null;
    }
    componentDidMount() {
        this.load()
    }

    componentWillUnmount() {
    }

    load = () => {
        if (this.isRefreshing) {
            return
        }
        this.isRefreshing = true
        this.pageIndex = 1
        this.loadApi()
        this.setState({ status: 'content' })
    }

    loadMore = () => {
        if (this.isRefreshing || this.isLoadMore) {
            return
        }
        this.isLoadMore = true
        this.pageIndex = this.pageIndex + 1
        if (this.FooterView) {
            this.FooterView.setLoadding(true)
        }
        this.loadApi()
    }

    loadApi = () => {
        const {  getListData, role, pCode, dataType } = this.state
        const params = {
            index: this.pageIndex,
            limit: this.pageLimit,            
            filter: null,
            role: role ,
            classify: 'data',
            dataType: dataType,
            pCode: pCode,
        }
        console.log('获取帮助中心参数：', params)
        getDataByRole(params, this.loadDataSuccess, this.loadError)
    }

    _onRefresh() {
        if (this.isLoadMore || this.isRefreshing) {
            return;
        }
        this.load();
    }
    /**
     * 滑动的时候
     * @private
     */
    _onScroll = (event) => {
        if (this.isLoadMore || !this.more || this.isRefreshing) {
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.loadMore();
        }
    }

    //获取数据成功
    loadDataSuccess = (status, resultCode, message, data) => {
        console.log('帮助中心结果：', data)
        if (data) {
            let list = this.state.dataList;
            if (data.list) {
                if (data.index <= 1) {
                    list = data.list;
                } else if (data.list.length) {
                    list = list.concat(data.list);
                }
            }

            this.isLoadMore = false;
            this.isRefreshing = false;
            this.more = data.index < data.page;

            if (this.FooterView) {
                this.FooterView.setLoadding(false);
                this.FooterView.setEnd(!this.more);
            }
            this.setState({ status: 'content', dataList: list });
        } else {
            this.isLoadMore = false;
            this.isRefreshing = false;
            this.more = false;
            this.setState({ list: [] });
            if (this.FooterView) {
                this.FooterView.setLoadding(false);
            }
        }
    };

    //获取失败
    loadError = (status, resultCode, message, data) => {
        this.isLoadMore = false;
        this.isRefreshing = false;
        if (this.FooterView) {
            this.FooterView.setLoadding(false);
        }
    };

    selectItem = (data) => {
        if (this.itemOnPress && data) {
            this.itemOnPress(data);
            this.exitView();
        } else {
            this.openView("JoinDetail", { id: data.id, type: this.role, title: data.title, data: data })
        }
    }

    footView = () => {
        if (!this.state.dataList.length) {
            return (
                <FooterView ref={(ref) => { this.FooterView = ref; }} callback={this.loadMore}></FooterView>
            )
        }
    }

    renderContentView = () => {
        // var jionviews = []
        // if (this.state.dataList) {
        //     for (var i = 0; i < this.state.dataList.length; i++) {
        //         let index = i
        //         let item = this.state.dataList[i]
        //         jionviews.push(
        //             <View style={[styles.centerView, { width: '100%', marginBottom: Display.w1(12) }]} key={index} onPress={this.selectItem}>
        //                 <DetailItem data={item} onPress={this.selectItem} />
        //             </View>
        //         )
        //     }
        // }

        //切换成原来的样式,不需要图文了
        var jionviews = [];
        if (this.state.dataList) {
            for (var i = 0; i < this.state.dataList.length; i++) {
                let index = i;
                let item = this.state.dataList[i];
                jionviews.push(<JoinDetailsListItem onPress={this.selectItem} data={item} key={"item" + index}/>);
            }
        }

        var empty = null;
        if (this.state.dataList.length == 0 && this.state.status != 'loading') {
            empty = <NomalEmpty noticeString={'努力加载完成，但列表空空如也'} />
        }

        return (
            <View style={styles.container}>
                <ScrollView
                    style={[{ backgroundColor: '#F6F6F6' }]}
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />

                    }
                    scrollEventThrottle={50}
                    onScroll={this._onScroll.bind(this)}
                    showsVerticalScrollIndicator={false}
                    ref={component => this.refScrollView = component}
                >
                    {jionviews}
                    {empty}
                    {this.footView()}
                </ScrollView>
            </View>
        );
    }
    renderView = () => {
        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={this.title} />
                {/*<Header fun={this.changeMenusType} currentValue={this.state.currentValue} />*/}
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView} />
            </View>
        );
    }

    changeMenusType = (item) => {
        this.comBack()
        let tempDataType = item === '全部'? null: item === '视频'? 'video': 'graphic'
        this.setState({
            currentValue: item,
            dataType: tempDataType
        }, () => {
            this.load()
        })
    }
    comBack = () => {
        if (Platform.OS === "ios") {
            this.refScrollView && this.refScrollView.scrollToPosition(0, 0)
        } else {
            this.refScrollView.scrollTo({x: 0, y: 0, animated: true})
        }
    }
    render() {

        return (
            <MultiView status={this.state.status} renderContentView={this.renderView} />
        )
    }
}
export default JoinDetailList;