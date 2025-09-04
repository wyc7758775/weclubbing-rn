import React from 'react'
import {
    View,
    TouchableOpacity, StyleSheet, Image
} from 'react-native'

import TextView from '../../../component/TextView'

import styles from '../../../core/styles'
import Display from '../../../core/Display'

const HomeBarComponent = (props) => {

    const { leftRender, rightRender } = props

    function LeftView() {
        if (leftRender) return leftRender()
        return (
            <View style={[styles.line, styles.middle, curStyles.behindBox]}>
                {
                    IconBtn(require('../images/listIndex/hosity.png'), '浏览记录')
                }
            </View>)
    }

    function rightView() {
        if (rightRender) return rightRender()
        return (
            <View style={[styles.line, styles.middle, styles.right, curStyles.behindBox]}>
                {IconBtn(require('../images/listIndex/icon_sous.png'), '搜索')}
                {IconBtn(require('../images/icon_upload.png'), '展开更多')}
            </View>
        )
    }

    function IconBtn(source, routeKey) {
        const otherStyles = routeKey === '搜索' ? {
            flexDirection: 'row',
            justifyContent: 'flex-end',
            alignItems: 'center'
        } : {}
        return (
            <TouchableOpacity style={[styles.centerView, curStyles.iconCard, otherStyles]} onPress={() => props.handle(routeKey)}>
                <Image style={curStyles.iconBox} source={source} />
            </TouchableOpacity>
        )
    }

    function RenderItem(name, page, isTabActive, onPressHandler) {

        const textStyle = {
            fontSize: isTabActive ? 18 : 16,
            fontWeight: isTabActive ? 'bold' : 'normal',
            color: '#37424D'
        }

        const marginRight = page === 0 ? Display.w1(32) : 0

        return (
            <TouchableOpacity
                onPress={() => onPressHandler(page)}
                key={name}
                style={[styles.centerView, {
                    paddingTop: Display.w1(8),
                    marginRight: marginRight
                }]}
            >
                <TextView style={textStyle}>
                    {name}
                </TextView>
                <View style={{
                    marginTop: Display.w1(6),
                    height: Display.w1(4),
                    width: Display.w1(20),
                    borderRadius: 5,
                    backgroundColor: isTabActive ? "#37424D" : "transparent"
                }} />
            </TouchableOpacity>
        )
    }

    return (
        <View style={[styles.line, styles.middle, styles.between, curStyles.wrap]}>
            {LeftView()}
            <View style={[styles.line, styles.middle]}>
                {
                    props.tabs.map((name, page) => {
                        const isTabActive = props.activeTab === page
                        console.log(props.activeTab)
                        global.globol_currentPageInClerk = props.activeTab
                        return RenderItem(name, page, isTabActive, props.goToPage)
                    })
                }
            </View>
            {rightView()}
        </View>
    )

}

export default HomeBarComponent

const curStyles = StyleSheet.create({
    wrap: {
        backgroundColor: '#fff',
        height: Display.w1(44),
        // paddingHorizontal: Display.w1(16)
    },
    iconBox: {
        width: Display.w1(20),
        height: Display.w1(20),
        tintColor: '#333333'
    },
    iconCard: {
        width: Display.w1(52), height: Display.w1(44)
    },
    behindBox: {
        width: Display.w1(104)
    }
})