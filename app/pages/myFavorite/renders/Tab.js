import React, { Component } from 'react'
import {
    View,
    FlatList, StyleSheet, TouchableOpacity
} from 'react-native'
import PropTypes from 'prop-types'
import TextView from "../../../component/TextView"
import Display from "../../../core/Display"
import styles from '../../../core/styles'

const menus = [
    {
        name: '全部',
        key: 'all'
    }, {
        name: '企业',
        key: 'company'
    }, {
        name: '商品',
        key: 'event'
    }, {
        name: '资讯',
        key: 'news'
    },
]

class Tab extends Component {
    _keyExtractor = (item, index) => item.name + 'index' + index
    constructor(props) {
        super(props)
        this.state = {
            currentTab: 'all'
        }
    }
    static props = {
        switchTab: PropTypes.func
    }

    render() {
        return (
            <View style={curStyle.tabContainer}>
                <FlatList
                    keyExtractor={this._keyExtractor}
                    extraData={this.state}
                    showsHorizontalScrollIndicator={false}
                    horizontal={true}
                    data={menus}
                    renderItem={({ item, index }) => this.TabItem(item, index) }
                />
            </View>
        )
    }
    TabItem = (item, index) => {
        let { currentTab } = this.state
        return (
            <TouchableOpacity key={index} onPress={() => this.switchTab(item, index) } style={[curStyle.box, styles.centerView, currentTab === item.key ? curStyle.activeBox: curStyle.defaultBox]}>
                <TextView style={[curStyle.fontBox, currentTab === item.key ? curStyle.activeFont: curStyle.defaultFont]}>
                    { item.name }
                </TextView>
            </TouchableOpacity>
        )
    }
    switchTab = (item, index) => {
        this.setState({
            currentTab: item.key
        }, () => {
            this.props.switchTab(item, index) // TODO: 为何我用外面的currentTab传进来没有效果啊
        })
    }
}

export default Tab

const curStyle = StyleSheet.create({
    tabContainer: {
        backgroundColor: 'rgb(253, 253, 253)',
        paddingTop: Display.w1(12),
        paddingBottom: Display.w1(16),
        borderRadius: Display.w1(8),
        marginTop: -Display.w1(16)
    },
    box: {
        width: Display.w1(88),
        height: Display.w1(48),
        borderRadius: Display.w1(8),
        marginLeft: Display.w1(8)
    },
    defaultBox: {
        backgroundColor: '#F6F6F6'
    },
    activeBox: {
        backgroundColor: global_mainColor.mainColor
    },
    fontBox: {
        textAlign: 'center'
    },
    mainFont: {
        fontSize: 18
    },
    defaultFont: {
        color: '#37424D'
    },
    activeFont: {
        color: '#FFFFFF'
    }
})
