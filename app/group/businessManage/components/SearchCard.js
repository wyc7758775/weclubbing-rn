import React, { Component } from "react";
import { Image, StyleSheet, View, Text, TouchableOpacity, Alert } from "react-native";
import TextInput from '../../../component/textinput';

import Display from '../../../core/Display'
import PropTypes from 'prop-types';
//import AnalyticsUtil from "../../../AnalyticsUtil";
import util from "../../../core/util";


export default class SearchCard extends Component {
    constructor(props) {
        super(props)

        let s = ""
        if (this.props.searchKey) {
            s = api.d[this.props.searchKey]
        }
        this.state = {
            search: s,
            searchKey: ''
        }
    }

    static defaultProps = {
        searchType: 'search',
        placeHolder: '搜索企业关键字',
        // 第二期
        searchKey: null,
        search: null,
        autoFocus: true,
        placeholderString: '请输入搜索关键字...',
        bShowRightView: false,
        backgroundColor: '#f0f0f0',
        isInput: false,
    }
    props: {
        placeHolder: PropTypes.string,
        searchType: PropTypes.string,
        navSearch: PropTypes.func,
        navScan: PropTypes.func,
        // 第二期
        searchKey: any,
        autoFocus: any,
        search: PropTypes.func,
        searchClerk: PropTypes.func,
        placeholderString: PropTypes.string,
        bShowRightView: PropTypes.bool,
        backgroundColor: PropTypes.string,
        isInput: PropTypes.bool
    }

    search = (txt) => {
        console.log(txt)
        if (txt == null) return;
        txt = txt.trim();

        if (this.props.searchKey) {
            api.d[this.props.searchKey] = txt;
            DeviceEventEmitter.emit(this.props.searchKey, null);
        }
        if (this.props.search) {
            this.props.search(txt);
        }
    }

    /*
    * 如果isInput为真就可以输入进行搜索、否则跳转单独搜索页面
    */
    render () {
        return (
            <TouchableOpacity onPress={() => this.navSearch()}>
                <View style={[styles.searchCard]}>
                    <Image source={require('../../../img/search.png')} style={[styles.imgBox]} />
                    {
                        this.props.isInput ? 
                        <TextInput
                            onChangeText={(content) => { this.onChangeText(content) }}
                            placeholder={this.props.placeholderString}
                            underlineColor="transparent"
                            value={this.state.searchKey}
                            returnKeyType='search'
                            autoFocus={this.props.autoFocus}
                            onSubmitEditing={(event) => this.search(event.nativeEvent.text)}
                            style={{
                                fontSize: 14, flex: 1, color: '#999999', height: 40, paddingLeft: Display.w1(16), paddingRight: Display.w1(16)
                            }}
                        />:
                        <View style={[styles.sub]}>
                            <Text style={styles.subFont}>
                                {this.props.placeHolder}
                            </Text>
                        </View>
                    }
                    {
                        this.props.searchType === 'search' ? null : this.scanView()
                    }
                </View>
            </TouchableOpacity>
        )
    }
    // scanView
    scanView = () => {
        return (
            <TouchableOpacity onPress={() => this.navScan()}>
                <View style={styles.scanCard}>
                    <Image style={styles.scanImgBox} source={require('../../../img/merchant/saoyisao.png')}></Image>
                </View>
            </TouchableOpacity>
        )
    }
    onChangeText = (e) => {
        this.setState({
            searchKey: e
        })
        this.props.onChangedContent(e)
    }
    // routers
    navSearch = () => {
        this.props.navSearch && this.props.navSearch()
    }
    navScan = () => {
        //AnalyticsUtil.eventCount('scan_home_index')
        this.props.navScan()
    }
}
const styles = StyleSheet.create({
    searchCard: {
        width: Display.w1(343),
        height: Display.w1(32),
        borderRadius: Display.w1(16),
        backgroundColor: "#f6f6f6",
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: Display.w1(13),
        paddingRight: Display.w1(13),
        marginTop: Display.w1(12),
        marginBottom: Display.w1(12)
    },
    scanCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: Display.w1(14),
        marginRight: Display.w1(14)
    },
    searchInputBox: {
        fontSize: util.displayFontSizeLock(14), flex: 1, color: '#999999', height: 40, paddingLeft: Display.w1(16), paddingRight: Display.w1(16)
    },
    placeHolderFont: {
        fontSize: util.displayFontSizeLock(11),
        color: '#cccccc'
    },
    scanImgBox: {
        width: Display.w1(17),
        height: Display.w1(17),
    },
    imgBox: {
        width: 16,
        height: 16,
        tintColor: '#9a9a9a'
    },
    sub: {
        marginLeft: Display.w1(8),
        width: Display.w1(260)
    },
    subFont: {
        fontSize: util.displayFontSizeLock(12),
        lineHeight: Display.w1(32),
        color: "#a0a0a0",
    }
})
