import React from 'react'
import {
    View, StyleSheet, TouchableOpacity
} from 'react-native'
import PropTypes from 'prop-types'
import Search from "../../../myFavorite/pages/searchFavorite/renders/Search"
import NavView from "../../../../core/NavView"
import comStyles from "../../../../core/styles"
import constant from "../../../../core/constant"
import UserList from '../list'
import MerchantList from '../../../OrderMerchantManage/page/list'


export default class SearchListInOrder extends NavView {
    constructor(props) {
        super(props)
        let type = this.props.navigation.state.params && this.props.navigation.state.params.type || 'user'
        this.state = {
            inputText: '',
            isShowRemindView: false,
            type: type
        }
    }

    render() {
        const { type } = this.state
        return (
            <View style={[comStyles.container, comStyles.relative]}>
                <Search inputText={this.state.inputText} clear={this.clear} onChangedContent={this.onChangedContent} search={this.search} />
                {
                    type === 'user'?  <UserList ref={(ref) => { this.refList = ref }} />: <MerchantList ref={(ref) => { this.refList = ref }} />
                }

            </View>
        )
    }

    onChangedContent = (value) => {
        if (!value) {
            this.refList && this.refList.setKeyWord(value)
        }
        this.setState({
            inputText: value
        })
    }

    search = () => {
        //   console.log(this.state.inputText)
        this.refList && this.refList.setKeyWord(this.state.inputText)
    }

    clear = () => {
        this.setState({
            inputText: ''
        }, () => {
            this.refList && this.refList.setKeyWord(this.state.inputText)
        })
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
