import React from 'react'
import { View, TouchableOpacity, Image, StyleSheet, Dimensions } from 'react-native'

import styles from '../../../../core/styles'
import Display from '../../../../core/Display'
import press from '../../../../core/press'
import TextView from '../../../../component/TextView'

const PACK_ARRAO = require('../../../../img/huanxinIM/triangle_pack.png')
const PULL_ARRAO = require('../../../../img/huanxinIM/triangle_pull_down.png')
const screenW = Dimensions.get('window').width

const FilterTabView = props => {
    const { comSortTile, tagCodeSortTile, typeTitle } = props
    const FILTER_ARRAY = [
        {
            name: comSortTile,
            handleIndex: 1,
        }, {
            name: tagCodeSortTile,
            handleIndex: 2,
        }, {
            name: typeTitle,
            handleIndex: 3,
        }
    ]

    return (
        <View style={[styles.line, { width: screenW, paddingBottom: Display.w1(16)}]}>
            {
                FILTER_ARRAY.map((item, index) => {
                    return <View style={[styles.flex, styles.line, styles.centerView]} key={index}>
                        <ItemTab item={item}  {...props} />
                    </View>
                })
            }
        </View>
    )
}

const ItemTab = ({ item, coption, handleSortStatus }) => {
    return (
        <TouchableOpacity
            onPress={press.onPress(() => {
                handleSortStatus(item.handleIndex)
            })}
            style={[styles.middle, styles.line, curStyles.itemBox]}
        >
            <TextView
                style={[styles.fontDeep14, { maxWidth: Display.w1(80) }]}
                ellipsizeMode={"tail"}
                numberOfLines={1}>
                {item.name}
            </TextView>
            <Image
                style={curStyles.iconImgBox}
                source={coption === item.handleIndex ? PACK_ARRAO : PULL_ARRAO}
            />
        </TouchableOpacity>
    )
}

export default FilterTabView

const curStyles = StyleSheet.create({
    iconImgBox: {
        width: Display.w1(8),
        height: Display.w1(5),
        marginLeft: Display.w1(5)
    },
    itemBox: {
        paddingTop: Display.w1(16)
    }
    
})