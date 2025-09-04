import React from 'react'
import { View, StyleSheet, Image, TouchableOpacity, FlatList } from 'react-native'
import LinearGradient from "react-native-linear-gradient"

import press from '../../../../core/press'
import NavView from '../../../../core/NavView'
import styles from '../../../../core/styles'
import Display from '../../../../core/Display'
import api from '../../../../core/api'

import TextView from '../../../../component/TextView'
import NomalEmpty from "../../../../empty/NomalEmpty"
import MerchantClerkProductItem from "../../../../card/MerchantClerkProductItem"


export default class ProductList extends NavView {

    constructor(props) {
        super(props)
        this.state = {
            categoryCode: null,
            isRefreshing: false
        }
    }
    openAllTypes = () => {
        const { dataList } = this.props

        if (dataList) {
            let params = {
                storeCode: dataList.merchantCode,
                countEvent: 0,
                excludeEmpty: 1,
                statuses: JSON.stringify([1]),
                productStatuses: JSON.stringify([1]),
                typeCodes: JSON.stringify(['inreward'])
            }

            this.openView('MerchantCardCategorySelectPage', {
                merchantCode: dataList.merchantCode,
                onPressItemFunc: this.changeEventType,
                eventTypeParams: params,
                bShowAllCategory: true,
                bShowNoneCategory: true,
            })
        }
    }

    changeEventType = (code) => {
        const { typeList, loadProductEvent } = this.props
        this.setState({
            categoryCode: code
        })
        let index = 0;
        for (let i = 0; i < typeList.length; i++) {
            if (code == typeList[i].code) {
                index = i;
                break;
            }
        }
        if (this.categoryScrollView) {
            let params = {
                animated: true,
                index: index,
                viewPosition: 0
            }
            this.categoryScrollView.scrollToIndex(params)
        }
        loadProductEvent(code)
    }

    render() {
        return (
            <View>
                {this.menusListView()}
                {this.productListView()}
            </View>
        )
    }

    menusListView = () => {
        return (
            <LinearGradient colors={["#ffffff", "#f6f6f6"]}>
                <View style={curStyles.box}>
                    {
                        this.renderTypeScrollView()
                    }
                    <TouchableOpacity
                        style={[styles.absolute, { right: 0 }]} activeOpacity={1}
                        onPress={press.onPress(this.openAllTypes)}>
                        <View style={[styles.bottom, styles.center, { height: Display.w1(28) }]}>
                            <Image style={curStyles.allIcon} source={require('../../../../img/icon/allType.png')} />
                        </View>
                    </TouchableOpacity>
                </View>
            </LinearGradient>
        )
    }

    renderTypeScrollView = () => {
        const { typeList } = this.props

        return (
            <FlatList
                horizontal={true}
                showsHorizontalScrollIndicator={false}
                style={{ marginRight: Display.w1(36) }}
                renderItem={this.flatListCategoryItem}
                keyExtractor={(item, index) => {
                    return "index" + index + 'code' + item.code
                }}
                data={typeList}
                ref={(ref) => {
                    if (ref) {
                        this.categoryScrollView = ref
                    }
                }}
            />
        )
    }

    flatListCategoryItem = ({ item, index }) => {

        const { categoryCode } = this.state

        if (item.code == null) {
            let bAllSelect = categoryCode === null
            return (
                <TouchableOpacity
                    key={index}
                    style={[styles.centerView, curStyles.itemBox, {
                        backgroundColor: bAllSelect ? global_mainColor.mainColor : "#ffffff",
                    }]} onPress={press.onPress(this.changeEventType, null)}>
                    <TextView style={{ fontSize: 12, color: bAllSelect ? "#ffffff" : "#202020" }}
                        numberOfLines={1}>全部商品</TextView>
                </TouchableOpacity>
            )
        } else {
            let bSelect = categoryCode == item.code
            return (
                <TouchableOpacity
                    key={index}
                    style={[styles.centerView, curStyles.itemBox, {
                        backgroundColor: bSelect ? global_mainColor.mainColor : "#ffffff",
                    }]}
                    onPress={press.onPress(this.changeEventType, item.code)}>
                    <TextView
                        style={{ fontSize: 12, color: bSelect ? "#ffffff" : "#202020" }}
                        numberOfLines={1}
                    >
                        {item.name}
                    </TextView>
                </TouchableOpacity>
            )
        }
    }

    productListView = () => {
        const { productData } = this.props
        return (
            <View style={[styles.line, { flexWrap: 'wrap' }]}>
                {
                    productData.map((item, index) => {
                        return (
                            this.productView({ item, index })
                        )
                    })
                }
                {
                    productData.length === 0 ? <NomalEmpty noticeString={'暂未发布名片商城商品~'} /> : null
                }
            </View>
        )
    }

    productView = ({ item, index }) => {
        const { dataList, shareProduct } = this.props
        if (!dataList) {
            return <View />
        }

        let isMineClerk = false
        if (api.d.user && (dataList.userId == api.d.user.id)) {
            isMineClerk = true
        }

        const parentUserId = dataList.parentUserId
        let isParent = false
        if (dataList.parentUserId) {
            if (api.d.user && api.d.user.id == dataList.parentUserId) {
                isParent = true
            }
        }
        const clerk_node = dataList.userCode
        const role = dataList.role
        const clerkId = dataList.clerkId
        const merchantCode = dataList.merchantCode

        const propsData = {
            clerk_node, isParent, isMineClerk, parentUserId, role, clerkId, merchantCode
        }

        return (
            <View key={index}>
                <MerchantClerkProductItem
                    data={item}
                    {...propsData}
                    onPressShare={shareProduct}
                />
            </View>
        )
    }
}

const curStyles = StyleSheet.create({
    box: {
        marginLeft: Display.w1(16),
        marginRight: Display.w1(16),
        marginTop: Display.w1(13),
        paddingBottom: Display.w1(14)
    },
    itemBox: {
        height: Display.w1(28),
        maxWidth: Display.w1(150),
        minWidth: Display.w1(72),
        marginRight: Display.w1(12),
        paddingLeft: Display.w1(10),
        paddingRight: Display.w1(10),
        borderRadius: 14,
    },
    allIcon: {
        width: Display.w1(20),
        height: Display.w1(20),
        tintColor: '#37424D'
    }
})