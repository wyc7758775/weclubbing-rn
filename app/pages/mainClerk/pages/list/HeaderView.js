import React from 'react'
import {View, TouchableOpacity, Image, StyleSheet} from 'react-native'

import styles from '../../../../core/styles'
import Display from '../../../../core/Display'
import press from '../../../../core/press'
import TextView from '../../../../component/TextView'

 const HeaderView = props => {
    const { navIMCollection, navIMBrowsingHistory, navIMApplyCard } = props

    return (
        <View style={[styles.centerView, curStyles.box]}>
            <View style={[styles.line, styles.middle, {
                marginLeft: Display.w1(30),
                marginRight: Display.w1(30),
                width: '100%',
                justifyContent: 'space-around'
            }]}>
                <TouchableOpacity onPress={press.onPress(navIMCollection)} style={[styles.middle]}>
                    <Image style={curStyles.imgBox}
                           source={require('../../../../img/huanxinIM/icon_collect.png')}/>
                    <TextView style={[styles.fontDeep12, {marginTop: 10, fontWeight: '900'}]}>收藏夹</TextView>
                </TouchableOpacity>
                <TouchableOpacity onPress={press.onPress(navIMBrowsingHistory)} style={[styles.middle]}>
                    <Image style={curStyles.imgBox}
                           source={require('../../../../img/huanxinIM/icon_record.png')}/>
                    <TextView style={[styles.fontDeep12, {marginTop: 10, fontWeight: '900'}]}>浏览记录</TextView>
                </TouchableOpacity>
                <TouchableOpacity onPress={press.onPress(navIMApplyCard)} style={[styles.middle]}>
                    <Image style={curStyles.imgBox}
                           source={require('../../../../img/huanxinIM/icon_business.png')}/>
                    <TextView style={[styles.fontDeep12, {marginTop: 10, fontWeight: '900'}]}>申请名片</TextView>
                </TouchableOpacity>
            </View>
        </View>
    )
}
export default HeaderView

const curStyles = StyleSheet.create({
    box: {
        width: '100%',
        backgroundColor: '#ffffff',
        paddingVertical: Display.w1(16),
    },
    imgBox: {
        width: Display.w1(30), height: Display.w1(30)
    }
})