

import React from 'react'
import { StyleSheet, View, TouchableOpacity, FlatList, Dimensions } from 'react-native'

import FeedbackAddItem from "../../../../aftersale/FeedbackAddItem"
import AnimationCollapse from '../../../../component/animation/collapse'
import TextView from '../../../../component/TextView'

import styles from '../../../../core/styles'
import Display from '../../../../core/Display'
import press from "../../../../core/press"

const screenW = Dimensions.get('window').width
const screenH = Dimensions.get('window').height

const SreensView = (props) => {

    return (
        <React.Fragment>
            <ComprehensiveSortingView {...props} />
            <MerchantTypeView {...props} />
            <SourtsView {...props} />
        </React.Fragment>
    )
}
// 1. 综合排序 ☑️
const ComprehensiveSortingView = (props) => {
    const { coption, btnSortMainTag, comList } = props
    if (coption !== 1) {
        return null
    }

    return (
        <ScreenView {...props}>
            <View style={curStyles.ComprehensiveSortingCard}>
                <FlatList
                    renderItem={(item, index) => {
                        return <SortListItem {...{ item, index, btnSortMainTag }} />
                    }}
                    data={comList}
                    keyExtractor={(item, index) => index}
                    horizontal={false}
                    showsHorizontalScrollIndicator={false}
                />
            </View>
        </ScreenView>
    )
}

const SortListItem = ({ item, index, btnSortMainTag }) => {
    return <View style={[{ width: screenW, height: Display.w1(48) }]} key={item.index}>
        <View style={curStyles.line} />
        <TouchableOpacity style={[styles.center, { height: Display.w1(48) }]}
            onPress={() => {btnSortMainTag(item.index)}}>
            <TextView style={ [styles.center, {
                fontSize: 14,
                marginLeft: Display.w1(15),
                color: item.selcted ? global_mainColor.mainColor : '#858C96'
            }]}>{item.item.tagName || item.item.name}</TextView>
        </TouchableOpacity>

    </View>
}

// 2. 名片对应的商家类别 ☑️
const MerchantTypeView = (props) => {
    const { coption, btnSortMainTag, merchantTypeList } = props
    if (coption !== 2) {
        return null
    }

    return (
        <ScreenView wrapHeight={Display.w1(300)}  {...props}>
            <View
                style={[{
                    backgroundColor: 'white',
                    maxHeight: Display.w1(300),
                    borderBottomLeftRadius: Display.w1(15),
                    borderBottomRightRadius: Display.w1(15),
                }]}
            >
                <FlatList
                    renderItem={(item, index) => {
                        return <SortListItem {...{ item, index, btnSortMainTag }} />
                    }}
                    data={merchantTypeList}
                    keyExtractor={(item, index) => index}
                    horizontal={false}
                    showsHorizontalScrollIndicator={false}
                />
            </View>
        </ScreenView>
    )
}
// 3. 筛选
const SourtsView = (props) => {
    const { coption } = props
    if (coption !== 3) {
        return null
    }
    const { typeView, boxView, companyTypeView } = packSourtsView(props)

    return (
        <React.Fragment>
            <ScreenView  {...props} wrapHeight={Display.w1(295)}>
                <View style={curStyles.sourtBox}>
                    <SourtItemView key={'名片'} name={'名片'} childrenArray={typeView} />
                    <SourtItemView key={'身份'} name={'身份'} childrenArray={boxView} />
                    <SourtItemView key={'等级'} name={'等级'} childrenArray={companyTypeView} />
                    <ComfilreSourtsView  {...props} />
                </View>
            </ScreenView>
        </React.Fragment>
    )
}

const SourtItemView = (props) => {
    const { name, childrenArray } = props
    return (
        <View style={curStyles.SourtItemBox} key={props.key}>
            <TextView style={{fontSize: 14, color: '#858C96'}}>{name}</TextView>
            <View style={styles.line}>
                {childrenArray}
            </View>
        </View>
    )
}


const packSourtsView = (props) => {
    const { typeList, bosList, companyTypeList, ckTypeitem, ckBositem, ckCompitem } = props
    let typeView = [], boxView = [], companyTypeView = []

    typeList.map((item, index) => {
        typeView.push(<FeedbackAddItem onPress={ckTypeitem} data={item} key={index + item.id + item.typeName} />)
    })

    bosList.map((item, index) => {
        boxView.push(<ButtonVieeItem {...{ item: item, index: index, handle: ckBositem }} />)
    })
    companyTypeList.map((item, index) => {
        companyTypeView.push(<ButtonVieeItem {...{ item: item, index: index, handle: ckCompitem }} />)
    })

    return {
        typeView, boxView, companyTypeView
    }
}

const ButtonVieeItem = ({ item, index, handle }) => {
    return (
        <TouchableOpacity key={index + item.id + item.typeName} onPress={press.onPress(handle, item)}
            style={[styles.centerView, curStyles.btnBox, {
                backgroundColor: item.isYesShow ? global_mainColor.mainColorOpacityBg : "#F8F8F8"
            }]}>
            <TextView
                style={[item.isYesShow ? styles.fontBlue12 : styles.fontNomal12]}>{item.typeName}</TextView>
        </TouchableOpacity>
    )
}

const ComfilreSourtsView = (props) => {
    const { ckClear, cksubmit } = props
    return (
        <View style={[styles.line, curStyles.comfilreButton]}>
            <TouchableOpacity
                activeOpacity={1}
                onPress={press.onPress(ckClear)}
                style={[styles.flex, styles.centerView, { borderBottomLeftRadius: Display.w1(15) }]}>
                <TextView style={[styles.fontNomal14]}>重置</TextView>
            </TouchableOpacity>
            <TouchableOpacity
                activeOpacity={1}
                onPress={press.onPress(cksubmit)}
                style={[styles.flex, styles.centerView, {
                    backgroundColor: global_mainColor.mainColor,
                    borderBottomRightRadius: Display.w1(15)
                }]}>
                <TextView style={[styles.fontWhite14]}>完成</TextView>
            </TouchableOpacity>
        </View>
    )
}

const ScreenView = (props) => {
    return (
        <View style={[styles.absolute, { left: 0, top: Display.w1(0) }]}>
            <TouchableOpacity activeOpacity={1} style={[styles.absolute, curStyles.screenBox]} onPress={press.onPress(props.closePop)} >
            </TouchableOpacity>
            <AnimationCollapse wrapHeight={props.wrapHeight} isStart={true}>
                {props.children}
            </AnimationCollapse>
        </View>
    )
}

export default SreensView

const curStyles = StyleSheet.create({
    btnBox: {
        width: Display.w1(80),
        height: Display.w1(28),
        marginRight: Display.w1(8),
        marginTop: Display.w1(8),
        borderRadius: Display.w1(14),
    },
    screenBox: {
        width: screenW,
        height: screenH,
        backgroundColor: 'rgba(1, 1, 1, 0.6)',
        top: 0,
        left: 0
    },
    sourtBox: {
        backgroundColor: "#fff",
        borderBottomLeftRadius: Display.w1(15),
        borderBottomRightRadius: Display.w1(15)
    },
    SourtItemBox: {
        height: Display.w1(85),
        backgroundColor: "#fff",
        paddingLeft: Display.w1(15),
        paddingRight: Display.w1(15)
    },
    ComprehensiveSortingCard: {
        backgroundColor: "#fff",
        borderBottomLeftRadius: Display.w1(15),
        borderBottomRightRadius: Display.w1(15)
    },
    line: {
        height: StyleSheet.hairlineWidth, backgroundColor: "#f0f0f0", marginLeft: Display.w1(15)
    },
    comfilreButton: {
        height: Display.w1(40),
        backgroundColor: "#fff",
        borderBottomLeftRadius: Display.w1(15),
        borderBottomRightRadius: Display.w1(15)
    }
})