import React from 'react'
import { View, TouchableOpacity, Image, StyleSheet } from 'react-native'

import styles from '../../../../core/styles'
import Display from '../../../../core/Display'
import press from '../../../../core/press'
import TextView from '../../../../component/TextView'
//import AnalyticsUtil from '../../../../AnalyticsUtil'

const SearchAndScanView = props => {
    return (
        <View style={[styles.line, styles.centerView]}>
            <View style={[styles.line, styles.middle, styles.between, curStyles.box]}>
                <SearchView {...props}/>
                <RightView {...props}/>
            </View>
        </View>
    )
}

const RightView = (props) => {
    const { handle } = props
    return (
        <View style={[styles.middle, styles.line]}>
            <TouchableOpacity
                style={[styles.centerView, { marginRight: Display.w1(14) }]} activeOpacity={0.6}
                onPress={press.onPress(() => {
                    // this.openView("Scan", { inputType: 1 })
                    handle('Scan', {inputType: 1})
                    //AnalyticsUtil.eventCount('im_scan')
                })}>
                <Image source={require('../../../../img/scan.png')}
                    style={[{ marginRight: 5, width: 18, height: 18, tintColor: '#323232' }]} />
            </TouchableOpacity>
        </View>
    )
}

const SearchView = (props) => {
    const { handle } = props
    return (
        <TouchableOpacity
            style={[styles.middle, styles.line, curStyles.searchBox]}
            onPress={() => {
                // this.openView("SearchListInClerk");
                handle('SearchListInClerk')
            }}>
            <Image source={require('../../../../img/search.png')}
                style={[{ width: 16, height: 16, tintColor: '#9a9a9a', marginLeft: Display.w1(16) }]} />
            <TextView style={[styles.fontNomal14, { marginLeft: Display.w1(6) }]}>请输入姓名或企业名</TextView>
        </TouchableOpacity>
    )
}

export default SearchAndScanView

const curStyles = StyleSheet.create({
    box: {
        marginBottom: Display.w1(16),
        borderRadius: 30,
        width: Display.w1(307),
        height: Display.w1(30),
        backgroundColor: '#f4f4f4'
    },
    searchBox: {
        borderRadius: 30,
                width: Display.w1(250),
                height: Display.w1(30),
    }
})