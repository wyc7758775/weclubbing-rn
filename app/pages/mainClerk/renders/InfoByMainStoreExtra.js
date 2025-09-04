/**
 * @activeName: 新增
 * @description:
 * @Author: wuyucun
 * @Date: 1/18/21
 */
import React from 'react'
import {
    View,
    Image,
    TouchableOpacity,
    StyleSheet, Dimensions
} from 'react-native'
import styles from "../../../core/styles"
import Display from "../../../core/Display"
import TextView from "../../../component/TextView"
import TeamRecruitNormalPoster from '../../../group/TeamRecruitNormalPoster'

const screenW = Dimensions.get('window').width

const TEMP_ARRAY = {
    'mainStore': '智控总店',
    'branchStore': '分店'
}
const InfoByMainStoreExtra = (props) => {
    const { data, navOperatingPoint, navStatistics, buttonIconStatic, fontColor, isShowLeft, isShowRight } = props

    function StoreView () {
        if (!isShowLeft) return DataAnalyzeView()

        return (
            <TouchableOpacity onPress={navOperatingPoint} style={[curStyles.storeDedicatedBox, styles.line, styles.between, styles.middle]}>
                <View style={curStyles.mainStorFontBox}>
                        <TextView style={[curStyles.mainStoreFont, {color: fontColor}]}>{TEMP_ARRAY[data.merchantType]}</TextView>
                    </View>
                <View style={[styles.line, styles.centerView]}>
                    <TextView style={[curStyles.mainStoreFont, curStyles.otherFont, {marginRight: Display.w1(4), color: fontColor}]}>
                        公司经营点: {data.branchCount}
                    </TextView>
                    <Image style={[curStyles.mainStoreIcon]} source={require('../images/icon_forward.png')}/>
                </View>
            </TouchableOpacity>
        )
    }

    function DataAnalyzeView () {

        return (
            <TouchableOpacity onPress={navStatistics} style={[curStyles.storeDedicatedBox, styles.line, styles.middle]}>
                <Image style={[curStyles.dataImgBox, {tintColor: fontColor}]} source={buttonIconStatic}/>
                <View style={[styles.line, styles.centerView]}>
                    <TextView style={[curStyles.mainStoreFont, curStyles.otherFont, {marginRight: Display.w1(4), color: fontColor}]}>
                        数据分析
                    </TextView>
                    <Image style={[curStyles.mainStoreIcon, {tintColor: fontColor}]} source={require('../images/icon_forward.png')}/>
                </View>
            </TouchableOpacity>
        )
    }

    function LineView () {
        if (!isShowLeft || !isShowRight) return

        return <View style={curStyles.lineBox}/>
    }

    function _isShowRight() {
        if (!isShowRight) return false
        if (isShowLeft && isShowRight) return true
        if (!isShowLeft && isShowRight) return false
    }

    if (isShowLeft || isShowRight) {
        return (
            <View style={[styles.line, styles.middle, styles.between, curStyles.wrap]}>
                {_isShowRight() && DataAnalyzeView()}
                {LineView()}
                {StoreView()}
            </View>
        )
    }

    return null
}

export default InfoByMainStoreExtra

const curStyles = StyleSheet.create({
    wrap: {
        height: Display.w1(32),
        backgroundColor: 'rgba(1, 1, 1, 0.3)',
        borderBottomRightRadius: Display.w1(12),
        borderBottomLeftRadius: Display.w1(12),
        paddingHorizontal: Display.w1(16)
    },
    storeDedicatedBox: {
        height: Display.w1(31),
    },
    mainStoreIcon: {
        width: Display.w1(8),
        height: Display.w1(8),
        tintColor: '#FFECC7'
    },
    dataImgBox: {
        width: Display.w1(14),
        height:  Display.w1(14),
        marginRight: Display.w1(12)
    },
    mainStoreFont: {
        fontSize: 11,
        color: '#FFECC7',    
    },
    mainStorFontBox: {
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
        paddingHorizontal: Display.w1(6),
        paddingVertical: Display.w1(2),
        borderRadius: Display.w1(12),
        marginRight: Display.w1(10)
    },
    otherFont: {
        color: '#BED4E6'
    },
    lineBox: {
        backgroundColor: '#000000',
        opacity: 0.1,
        width: 1,
        height: Display.w1(16)
    }
})
