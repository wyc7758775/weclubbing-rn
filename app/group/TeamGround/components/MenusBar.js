import React, { Component } from 'react';
import {
    View, Text, Button, StyleSheet, Alert, FlatList, TouchableOpacity, Image, DeviceEventEmitter
} from 'react-native'

// tools
import Display from "../../../core/Display"
import PropTypes from 'prop-types';
import api from "../../../core/api";
import Toast from "react-native-root-toast";
import { getRelatedCompanyTag } from '../../../core/api/ground/index'
import util from "../../../core/util";



export default class menusBar extends Component {
    _keyExtractor = (item, index) => item.id + 'index' + index + index;
    constructor(props) {
        super(props)
        this.state = {
            currentIndex: 0,
            locateMenusList: []
        }
    }
    static defaultProps = {
        // menusList: [],
        type: '客户管理'
    }
    props: {
        menusList: PropTypes.array,
        switchTap: PropTypes.func,
        type: PropTypes.string,
        userCode: PropTypes.string
    }

    componentWillMount() {
        this.listenerLogin = DeviceEventEmitter.addListener('onLoginSuccess', () => {
            this.initTagList()
        })
        this.initTagList()
    }
    componentWillUnmount() {
        this.listenerLogin && this.listenerLogin.remove();
    }
    render() {
        return (
            <View style={[styles.inMiddle, { flexDirection: 'row' }]}>
                {
                    this.renderView()
                }
            </View>
        )
    }

    renderView = () => {
        return (
            <View style={[styles.inMiddle, styles.MenusBox]}>
                <FlatList
                    keyExtractor={this._keyExtractor}
                    extraData={this.state}
                    showsHorizontalScrollIndicator={false}
                    horizontal={true}
                    data={this.props.type === '业务管理' ? this.state.locateMenusList : this.props.menusList}
                    renderItem={({ item, index }) => this.menuItemView(item, index) }
                />
                {/* <TouchableOpacity>
                    <View style={styles.allMenus}>
                        <Image
                            style={[{ width: Display.w1(20), height: Display.w1(20), borderRadius: Display.w1(8), marginTop: Display.w1(8) }]}
                            source={require('../../../img/ground/getMore.png')}>
                        </Image>
                    </View>
                </TouchableOpacity> */}
            </View>
        )
    }
    menuItemView = (item, index) => {
        return (
            <TouchableOpacity onPress={() => this.switchTap(item, index)} >
                    <View style={[styles.menusFontBox]} key={index}>
                        <View>
                            <Text style={[styles.menusFont, this.state.currentIndex === index ? styles.menusFontActive : {}]}>
                                {this.props.type === '业务管理' ? item.tagName : item}
                            </Text>
                        </View>
                        {
                            this.state.currentIndex === index ? <View style={styles.line}></View> : null
                        }

                    </View>
                </TouchableOpacity>
        )
    }
    // 0 APi start
    // ---------获取行业列表-----------
    apiGetRelatedCompanyTag = () => {
        let params = {
            userCode: api.d.user ? api.d.user.code : ""
        }
        getRelatedCompanyTag(params, this.getRelatedTagSuccess, this.getRelatedTagError)
    }
    getRelatedTagSuccess = (status, resultCode, message, data) => {
        // console.log('行业列表:', data)
        if (status == 200 && data) {
            let tempData = data
            tempData.unshift({
                tagName: '全部',
                tagCode: null
            })
            this.setState({
                locateMenusList: tempData
            })
            api.save('MenusBarList', tempData)
        } else {
            this.setState({ status: 'content' });
        }
    }
    apiGetTagMerchantlist = () => {
        api.taskTagMerchantList(this.infoTagsSuccess, this.infoTagsError)
    }

    infoTagsSuccess = (status, resultCode, message, data) => {
        if (status == 200 && data) {
            let tempData = data.subs
            tempData[0].name = '全部'
            this.setState({
                locateMenusList: tempData
            })
            api.save('MenusBarList', tempData)
        } else {
            this.setState({ status: 'content' });
        }
    }
    infoTagsError = (status, resultCode, message, data) => {
        Toast.show("获取分类列表失败！", { duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM });
        this.setState({ status: 'content' });
    }
    // 1. init data
    initTagList = () => {
        this.apiGetRelatedCompanyTag()
        // if (api.d) {
        //     if (!api.d.MenusBarList) {
        //         this.apiGetRelatedCompanyTag()
        //         return
        //     }
        //     this.setState({
        //         locateMenusList: api.d.MenusBarList
        //     })
        // }

    }
    // 2. data active
    switchTap(item, index) {
        this.setState({
            currentIndex: index
        })
        this.props.switchTap(item)
    }
}
const styles = StyleSheet.create({
    inMiddle: {
        alignContent: 'center',
        justifyContent: 'center'
    },
    MenusBox: {
        marginBottom: Display.w1(8),
        width: Display.w1(343),
        height: Display.w1(38),
        justifyContent: 'center',
        flexDirection: 'row',
    },
    allMenus: {
        width: Display.w1(36),
        height: Display.w1(36),
        borderTopLeftRadius: 0,
        borderTopRightRadius: Display.w1(8),
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: Display.w1(8),
        flexDirection: 'row',
        alignContent: 'center',
        justifyContent: 'center'
    },
    allMenusFont: {
        textAlign: 'center',
        lineHeight: Display.w1(36),
        fontSize:util.displayFontSizeLock(20),
        color: '#37424d'
    },
    menusFontBox: {
        marginRight: Display.w1(20),
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
    },
    menusFont: {
        fontSize: util.displayFontSizeLock(14),
        paddingBottom: Display.w1(8),
        height: Display.w1(34),
        lineHeight: Display.w1(34),
        textAlign: 'center',
    },
    menusFontActive: {
        color: global_mainColor.mainColor,
        fontSize:util.displayFontSizeLock(16)
    },
    MenusFontBoxActive: {
        borderStyle: 'solid',
        borderColor: global_mainColor.mainColor,
        borderBottomWidth: 2,
    },
    line: {
        width: Display.w1(20),
        height: Display.w1(3),
        borderRadius: Display.w1(3),
        backgroundColor: global_mainColor.mainColor,
        marginLeft: 'auto',
        marginRight: 'auto',
    }
})
