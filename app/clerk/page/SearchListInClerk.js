import React  from 'react'
import {
    View, StyleSheet, TouchableOpacity
} from 'react-native'
import PropTypes from 'prop-types';

import Search from "../../pages/myFavorite/pages/searchFavorite/renders/Search"
import ClerkList from './ClerkList'
import NavView from "../../core/NavView"
import comStyles from "../../core/styles"
import List from "../../pages/myFavorite/renders/List"
import RemindSearchKey from '../RemindSearchKey'
import constant from "../../core/constant"
import { getSearchString } from '../api'
import api from "../../core/api"

export default class SearchListInClerk extends NavView{
    constructor(props) {
        super(props)
        this.state = {
            inputText: '',
            remindKeys: [],
            isShowRemindView: false
        }
    }

    maskView = () => {
        if (this.state.isShowRemindView) {
            return (
                <TouchableOpacity onPress={() => { this.setState({isShowRemindView: false}) }} style={[comStyles.absolute, curStyles.maskBox]}/>
            )
        }
    }

    RemindSearchView = () => {
        return (
            <View style={[curStyles.remindCard, comStyles.absolute, { display: this.state.isShowRemindView? 'flex': 'none' }]}>
                <View style={[curStyles.remindBox, comStyles.absolute]}>
                    <RemindSearchKey getRemindItem={this.getRemindItem} value={this.state.inputText} isShow={this.state.isShowRemindView} remindKeys={this.state.remindKeys}/>
                </View>
                { this.maskView() }
            </View>
        )
    }

    render() {
        return (
            <View style={[comStyles.container, comStyles.relative]}>
                <Search inputText={this.state.inputText} clear={this.clear} onChangedContent={this.onChangedContent} search={this.search}/>
                <ClerkList children={this.RemindSearchView} ref={(ref) => this.List = ref}/>
            </View>
        )
    }

    onChangedContent = (value) => {
        this.setState({
            inputText: value,
            isShowRemindView: true
        }, () => {
            let params = {
                userId:  api.d.user ? api.d.user.id: '',
                keyWord: value
            }
            getSearchString(params, (status, resultCode, message, data) => {

                if (data) {
                    this.filterRemindKeys(data)
                }
            }, (status, resultCode, message, data) => {
                console.log(message)
            })
        })
        if (value.trim().length === 0) {
            this.setState({
                isShowRemindView: false
            })
            this.List.getClerkListByKeyWord('')
        }
    }

    search = () => {
        if (this.state.inputText.length === 0) return
        this.setState({
            isShowRemindView: false
        })
        this.List.getClerkListByKeyWord(this.state.inputText)
    }

    clear = () => {
        this.setState({
            inputText: '',
            isShowRemindView: false
        })
        this.List.getClerkListByKeyWord('')
    }
    // 1. get remind key
    // 2. show remind View => absolute + 当光标聚集到输入框中: 我现在就要控制isShowRemindView就可以控制它的显示和隐藏 + 返回的接口存在数据并且能够解析完成的话
    // 3. click remind key to search input and show clerkList
    getRemindItem = (e) => {
        this.setState({
            inputText: e.name,
            isShowRemindView: false
        }, () => {
            this.List.getClerkListByKeyWord(this.state.inputText)
        })
    }
    // 4. 处理数据
    filterRemindKeys = (data) => {
        const { inputText } = this.state
        let tempArray = []
        data.map((item, index) => {
            let nameIndex = item.name.indexOf(inputText)
            let enterpriseIndex = item.merchantName.indexOf(inputText)
            if (nameIndex > -1) {
                if (this.setData(tempArray, item.name)) {
                    let tempObj = {
                        name: item.name,
                        position: '名字 '
                    }
                    tempArray.push(tempObj)
                }
            }
            if (enterpriseIndex > -1) {
                if (this.setData(tempArray, item.merchantName)) {
                    let tempObj = {
                        name: item.merchantName,
                        position: '公司'
                    }
                    tempArray.push(tempObj)
                }
            }
        })
        this.setState({
            remindKeys: tempArray
        })
    }
    // 5. 删除重复的数据
    setData = (array, targetString) => {
        let isSet = true
        array.map(item => {
            if (item.name == targetString) {
                isSet = false
            }
        })
        return isSet
    }
}
const curStyles = StyleSheet.create({
    remindCard: {
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    remindBox: {
        top: 0,
        left: 0,
        backgroundColor: 'white',
        maxHeight: 300,
        zIndex: 3
    },
    maskBox: {
        zIndex: 2,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(1, 1, 1, 0.6)'
    }
})
