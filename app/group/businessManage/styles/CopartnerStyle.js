import React from 'react'
import {
    StyleSheet
} from 'react-native'
import Display from "../../../core/Display"
import util from "../../../core/util";


const styles = StyleSheet.create({
    inMiddel: {
        justifyContent: 'center',
        alignContent: 'center',
        flexDirection: 'row'
    },
    flexSpaceBetween: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    flexAround: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
    },
    ProfileInfoBox: {
        margin: Display.w1(16),
        overflow: 'hidden'
    },
    proFileInfoCard: {
        backgroundColor: 'white',
        width: Display.w1(343),
        height: Display.w1(161),
        paddingTop: Display.w1(16),
        // paddingLeft: Display.w1(24),
        paddingBottom: Display.w1(20),
        // paddingRight: Display.w1(24),
        borderRadius: Display.w1(12)
    },
    headImgBox: {
        width: Display.w1(45), height: Display.w1(45), borderRadius: Display.w1(8)
    },
    userInfoBox: {
        flexDirection: 'row',
        alignContent: 'center',
        borderBottomWidth: Display.w1(1),
        borderStyle: 'solid',
        paddingBottom: Display.w1(24),
        borderColor: '#eeeeee',
        paddingHorizontal: Display.w1(24)
    },
    userIdentityBox: {
        flexDirection: 'row',
        alignContent: 'center',
        justifyContent: 'space-between',
        width: Display.w1(250)
    },
    nameFontBox: {
        marginBottom: Display.w1(7)
    },
    nameFont: {
        fontSize: util.displayFontSizeLock(16),
        color: "#37424d",
        width: Display.w1(160)
    },
    tagFontBox: {
        width: Display.w1(60),
        textAlign: 'center',
        height: Display.w1(16),
        borderRadius: Display.w1(8),
        borderStyle: "solid",
        borderWidth: Display.w1(1),
        borderColor: "#808080"
    },
    tagFont: {
        fontSize: util.displayFontSizeLock(10),
        color: "#808080",
        lineHeight: Display.w1(16),
        textAlign: 'center',
        width: Display.w1(60),
    },
    compneyFont: {
        fontSize: util.displayFontSizeLock(11),
        lineHeight: Display.w1(13),
        color: "#a0a0a0"
    },
    optionCard: {
        marginTop: Display.w1(20),
    },

    optionBox: {
        alignContent: 'center',
        flexDirection: 'row',
        width: Display.w1(113)
    },
    optionBoxName: {
        fontSize:util.displayFontSizeLock(14),
        lineHeight: Display.w1(22),
        color: "#37424d"
    },
    optionBoxValue: {
        fontSize: util.displayFontSizeLock(11),
        lineHeight: Display.w1(11),
        color: "#9fa6ab"
    },
    scoreDataCard: {
        flexDirection: 'row',
        alignContent: 'center',
        justifyContent: 'space-around',
        width: Display.w1(343),
        height: Display.w1(80),
        borderRadius: Display.w1(12),
        backgroundColor: global_mainColor.mainColor
    },
    scoreFont: {
        color: 'white',
        textAlign: 'center'
    },
    scoreFontValue: {
        fontSize: util.displayFontSizeLock(24)
    },
    scoreFontName: {
        fontSize: util.displayFontSizeLock(11),
        color: "#deeeff"
    },
    supLine: {
        width: Display.w1(1),
        height: Display.w1(24),
        backgroundColor: '#deeeff',
        marginTop: Display.w1(28)
    },
    sellListWrap: {
        width: Display.w1(343),
        marginTop: Display.w1(24),
        marginLeft: Display.w1(16),
        marginBottom: Display.w1(30)
    },
    // 我的业绩 和 我手下的业绩
    PerformanceCard: {
        backgroundColor: 'white',
        width: Display.w1(343),
        marginTop: Display.w1(12),
        borderRadius: Display.w1(12),
        padding: Display.w1(16)
    },
    performanceNameBox: {
        width: Display.w1(79),
        height: Display.w1(22),
        borderRadius: Display.w1(11),
        backgroundColor: "#37424d",
        marginBottom: Display.w1(16)
    },
    performanceTitleFont: {
        textAlign: 'center',
        lineHeight: Display.w1(22),
        fontSize: util.displayFontSizeLock(12),
        color: 'white'
    },
    performanceNameFont: {
        fontSize: util.displayFontSizeLock(12),
        lineHeight: Display.w1(20),
        color: "#9fa6ab"
    },
    performanceValueFont: {
        fontSize: util.displayFontSizeLock(18),
        lineHeight: Display.w1(20),
        color: "#37424d"
    },
    performanceMarginBottom: {
        marginBottom: Display.w1(24)
    },
    sellSupLine: {
        borderStyle: "solid",
        borderColor: "#eeeeee",
        borderRightWidth: Display.w1(0.6),
        borderLeftWidth: Display.w1(0.6),
        paddingLeft: Display.w1(22),
        paddingRight: Display.w1(10)
    },
    isBusinessManBox: {
        width: Display.w1(60),
        height: Display.w1(16),
        borderRadius: Display.w1(8),
        borderStyle: "solid",
        borderWidth: Display.w1(1),
        borderColor: "#ffb74d",
    },
    isBusinessManFont: {
        color: "#ffb74d",
    },
    rightIconBox: {
        paddingLeft: Display.w1(14),
        paddingRight: Display.w1(14)
    },
    Points: {
        height: Display.w1(20),
        lineHeight: Display.w1(20),
        fontSize: 20
    },
    // 深爱的
    shareFriendsCard: {
        right: Display.w1(12),
        bottom: Display.w1(100)
    },
    shearImgBox: {
        width: Display.w1(50),
        height: Display.w1(50),
        resizeMode: "contain",
    },
    shearFontBox: {
        backgroundColor: 'white',
        padding: Display.w1(4),
        borderRadius: Display.w1(10),
        overflow: 'hidden',
        marginTop: Display.w1(-16),
    },
    shearFont: {
        color: '#2E6DFF',
        fontSize: util.displayFontSizeLock(11)
    },
    companyFont: {
        color: "#808080",
        fontSize: util.displayFontSizeLock(11)
    },

    bussinessTagFontBox: {
        width: Display.w1(60),
        height: Display.w1(16),
        borderRadius: Display.w1(8),
        borderStyle: "solid",
        borderWidth: Display.w1(1),
        borderColor: "#ffb74d",
        marginLeft: Display.w1(8),
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center'
    },
    isShareClientFontBox: {
        borderColor: "#808080"
    },
    isShareClientFont: {
        color: '#808080'
    },
    bussinessTagFont: {
        fontSize: util.displayFontSizeLock(10),
        color: "#ffb74d",
    },
})

export default styles
