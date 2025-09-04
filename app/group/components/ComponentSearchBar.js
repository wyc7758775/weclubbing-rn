'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import PropTypes from 'prop-types';
import { View, Image, DeviceEventEmitter, TouchableOpacity, StyleSheet } from 'react-native';

import styles from "../../core/styles";
import NavView from '../../core/NavView';
import api from "../../core/api";
import Display from "../../core/Display";
import TextInput from '../../component/textinput';
import TextView from "../../component/TextView";
import util from "../../core/util";

export default class SearchBar extends NavView {

    constructor(props) {
        super(props)

        let initString = ""
        if (this.props.searchKey) {
            initString = api.d[this.props.searchKey]
        }
        this.state = {
            search: initString,
        }
    }

    static defaultProps = {
        searchKey: null,
        search: null,
    }
    props: {
        searchKey: any,
        search: PropTypes.func,
        searchClerk: PropTypes.func,
    }

    render() {
        const { autoFocus, backgroundColor = '#f0f0f0', placeholderString = '请输入搜索关键字',  isShowButton = false, onChangedContent, search, searchKey = '' } = this.props

        let rightView = searchKey && searchKey.length > 0 ?
            <TouchableOpacity onPress={this.btnSearch} style={[styles.line, styles.middle, { marginHorizontal: Display.w1(16) }]}>
                <TextView style={[styles.fontNomal14]}>搜索</TextView>
            </TouchableOpacity> :
            <TouchableOpacity onPress={this.exitView} style={[styles.line, styles.middle, { marginHorizontal: Display.w1(16) }]}>
                <TextView style={[styles.fontNomal14]}>取消</TextView>
            </TouchableOpacity>

        return (
            <View style={[styles.editLine]}>
                <View style={[styles.line, styles.flex, styles.center, styles.middle, styles.padding10, currentStyles.box, { backgroundColor: backgroundColor }]}>
                    <Image source={require('../../img/search.png')} style={[currentStyles.iconImg]} />
                    <TextInput
                        onChangeText={(content) => onChangedContent(content)}
                        placeholder={placeholderString}
                        underlineColor="transparent"
                        returnKeyType='search'
                        autoFocus={autoFocus}
                        onSubmitEditing={(event) => this.search(event.nativeEvent.text)}
                        style={{
                            fontSize: 14, flex: 1, color: '#999999', height: 40, paddingLeft: Display.w1(16), paddingRight: Display.w1(16)
                        }} />
                </View>
                {
                    isShowButton ?
                        <View>
                            {rightView}
                        </View>
                        : null
                }
            </View>
        )
    }

    search = (txt) => {
        if (txt == null) return;
        txt = txt.trim(); // 删除字符串的头尾空格

        if (this.props.searchKey) {
            api.d[this.props.searchKey] = txt;
            DeviceEventEmitter.emit(this.props.searchKey, null);
        }
        if (this.props.search) {
            this.props.search(txt)
        }
    }

    btnSearch = () => {
        if (!this.props.searchKey || this.props.searchKey.length === 0) {
            return;
        }

        // if (this.props.searchKey) {
        //     api.d[this.props.searchKey] = this.state.search;
        //     DeviceEventEmitter.emit(this.props.searchKey, null);
        // }
        if (this.props.searchKey) {
            this.props.search(this.props.searchKey);
        }
    }
}

const currentStyles = StyleSheet.create({
    box: {
        margin: 0, borderRadius: 18, height: 32,
    },
    iconImg: {
        width: 16, height: 16, tintColor: '#9a9a9a'
    },
    textInputFont: {
        fontSize: util.displayFontSizeLock(12), flex: 1, color: '#999999', height: 40, paddingLeft: Display.w1(16), paddingRight: Display.w1(16)
    }
})

