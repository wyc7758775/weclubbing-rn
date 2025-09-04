import React from 'react'
import {ActivityIndicator, DeviceEventEmitter, FlatList, StyleSheet, TouchableOpacity, View} from 'react-native'
import PropTypes from 'prop-types'
import Toast from "react-native-root-toast"

import NavView from '../../../../core/NavView'
import styles from '../../../../core/styles'
import Display from '../../../../core/Display'
import api from '../../../../core/api'
import {cancelShowNewInClerk, getNewMenusList, putTopInNews} from '../../../../card/detail/apis/index'

import TextView from '../../../../component/TextView'
import NomalEmpty from "../../../../empty/NomalEmpty"

import MerchantNewsItem from '../../../../merchantNews/MerchantNewsItem'
import NewsUtil from "../../../../merchantNews/NewsUtil"


export default class MerchantNews extends NavView {

    static props = {
        merchantCode: PropTypes.string,
        isLoginUserCompany: PropTypes.any,
        isOneShelfStore: PropTypes.any
    }

    constructor(props) {
        super(props)
        this.state = {
            isHasPermission: false,
            newsData: [],
            currentNewId: null,
            skip: 0, limit: 5,
            isNewsAllMore: false,
            isLoadingNews: false,
            noNewsData: false,
            status: 'loadding',
            currentHeight: 0,
            currentIndex: 0,
            newMenus: [],
            currentNewsType: null
        }
        this.refNewsItemMap = {}
    }

    componentDidMount() {
        this.apiGetMerchantNews()
        this.apiGetNewMenusList()
    }


    onPressClerkShow = ({ data, newKey }) => {
        if (data.syncId) {
            Toast.show('该动态为总店同步过来的', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return
        }
        const { newsData } = this.state
        let tempArray = Array.from(newsData)
        let tempNes = data
        tempArray.splice(newKey, 1)
        this.setState({
            newsData: tempArray,
            currentNewId: tempNes.id
        }, () => {
            this.apiCancelShowNewInClerk()
        })
    }

    onPressTop = ({ data, newKey }) => {
        if (data.syncId) {
            Toast.show('该动态为总店同步过来的', { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
            return
        }

        const { newsData } = this.state

        let tempArray = Array.from(newsData)
        let tempNes = data
        tempArray.splice(newKey, 1)
        tempArray.unshift(tempNes)

        this.setState({
            newsData: tempArray,
            currentNewId: tempNes.id
        }, () => {
            this.apiPutTopInNews()
        })
    }

    selectMenusTpe = (e, index) => {
        this.setState({
            skip: 0,
            limit: 5,
            currentNewsType: e.type,
            currentIndex: index,
            newsData: []
        }, () => {
            this.apiGetMerchantNews()
        })
    }
    // apis
    apiGetNewMenusList = async () => {
        const { merchantCode } = this.props
        const data = await getNewMenusList({merchantCode: merchantCode, hidden: 1})
        let tempList = [{
            type: null, typeName:'全部'
        }]
        let currentNewsMenus = [...tempList, ...data]
        this.setState({
            newMenus: currentNewsMenus
        })
    }

    apiGetMerchantNews = () => {
        const { merchantCode } = this.props
        const { skip, limit, currentNewsType } = this.state
        let params = {
            merchantCode: merchantCode,
            skip: skip,
            limit: limit,
            includePlatform: false,
            setMerchant: true,
            cache: false,
            clerk: 1,
            scope: 'clerk',
            hidden: 1,
            type: currentNewsType
        }
        this.setState({
            isLoadingNews: true
        }, () => {
            api.bizUserMerchantNewList(params, this.merchantNewListSuccess, () => {
                this.setState({ isNewsAllMore: true })
            })
        })
    }

    merchantNewListSuccess = (status, resultCode, message, data) => {
        this.setState({
            isLoadingNews: false,
            status: 'content'
        })
        if (data) {
            if (data.length > 0) {
                let tempArr = [...this.state.newsData, ...data]
                // DeviceEventEmitter.emit('getScreenNewsHeight', this.getNewsContentHeight(tempArr))
                this.setState({
                    newsData: tempArr
                })
            } else if (data.length === 0 && this.state.skip > 0) {
                this.setState({ isNewsAllMore: true })
            } else if (data.length === 0 && this.state.skip === 0) {
                this.setState({ noNewsData: true })
            }
        } else {
            this.setState({ isNewsAllMore: true })
        }
    }

    getMoreMerchantNews = () => {
        const { skip, limit } = this.state
        this.setState({
            skip: skip + limit,
            isHandleRefresh: false
        }, () => {
            this.apiGetMerchantNews()
        })
    }

    getNewsContentHeight = (data) => {
        let tempHeight = 0
        let marginAllHeight = data.length * Display.w1(12)
        data.map((item) => {
            tempHeight += NewsUtil.getNewsItemViewHeight(item)
        })

        return (tempHeight + marginAllHeight + Display.w1(43) + Display.w1(40))
    }

    apiPutTopInNews = () => {
        const { currentNewId } = this.state
        if (!currentNewId) return

        let params = {
            id: currentNewId
        }
        putTopInNews(params, () => {}, (status, resultCode, message, data) => {
            Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        })
    }

    apiCancelShowNewInClerk = () => {
        const { currentNewId } = this.state
        if (!currentNewId) return
        let params = {
            id: currentNewId
        }
        cancelShowNewInClerk(params, () => {}, (status, resultCode, message, data) => {
            Toast.show(message, { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        })
    }

    newsItemShowMore = (id) => {
        for (var key in this.refNewsItemMap) {
            if (key !== id && this.refNewsItemMap[key] && this.refNewsItemMap[key].IsShowMorePop()) {
                this.refNewsItemMap[key].closeMorePop();
            }
        }
    }

    render() {
        return (
            <View style={[styles.flex]}>
                {this.props.children}
                {this.newsMenusView()}
                {this.newsListView()}
            </View>
        )
    }

    _keyExtractor = (item, index) => {
        return "index" + item.id + index
    }

    newsMenusView = () => {
        const { newMenus } = this.state

        return (
            <FlatList
                data={newMenus}
                renderItem={this.newMenusView}
                keyExtractor={this._keyExtractor}
                scrollIndicatorInsets={{ right: 1 }}
                showsHorizontalScrollIndicator={false}
                horizontal={true}
            />
        )
    }
    
    newMenusView = ({item, index}) => {
        const { currentIndex } = this.state

        return (
            <TouchableOpacity onPress={() => this.selectMenusTpe(item, index)} key={index} style={[styles.centerView, curStyles.menusTouBox ,{backgroundColor: currentIndex === index? global_mainColor.mainColor: '#fff', marginLeft: index === 0? Display.w1(16): 0}]}>
                <TextView style={{fontSize: 11, color: currentIndex === index? '#fff': '#202020'}}>
                    {item.typeName}
                </TextView>
            </TouchableOpacity>
        )
    }

    newsListView = () => {
        const { newsData } = this.state
        return (
            <React.Fragment>
                {
                    newsData.map((item, index) => {
                        return this.newView({item, index})
                    })
                }
                {
                    !newsData.length ? <NomalEmpty noticeString={'暂未发布商家动态'} />: null
                }
                {this.getMoreFooterView()}
            </React.Fragment>
        )
    }

    getMoreFooterView = () => {
        return (
            <View style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 10,
                height: 44,
                width: '100%',
                opacity: this.state.isLoadingNews? 1: 0
            }}>
                <ActivityIndicator size="small" color="#888888" />
                <TextView style={{fontSize: 14,
                    color: '#555555',
                    marginLeft: 7}} fontSize={14}>
                    数据加载中…
                </TextView>
            </View>
        )
    }

    newView = ({ item, index }) => {
        const { isHasPermission } = this.state
        const { isLoginUserCompany } = this.props
        return (
            <View key={index} style={[styles.centerView, { marginTop: Display.w1(12) }]}>
                <MerchantNewsItem
                    bInClerkPage={isHasPermission || isLoginUserCompany}
                    data={item}
                    newKey={index}
                    bInClerkPage={this.props.isOneShelfStore}
                    onPressTop={this.onPressTop}
                    onPressClerkShow={this.onPressClerkShow}
                    onPressShowMore={() => {
                        item && this.newsItemShowMore(item.id)
                    }}
                    ref={(ref) => {
                        if (ref && item) {
                            this.refNewsItemMap[item.id] = ref
                        }
                    }}
                />
            </View>
        )
    }
}

const curStyles = StyleSheet.create({
    menusTouBox: {
        height:Display.w1(26), minWidth: Display.w1(68), paddingHorizontal: Display.w1(23),
        borderRadius:Display.w1(13),
        marginRight:Display.w1(12),
        marginTop: Display.w1(10), marginBottom: Display.w1(10)
    }
})