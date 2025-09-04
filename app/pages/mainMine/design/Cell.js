import React from 'react'
import { View, StyleSheet, TouchableOpacity } from 'react-native'
import styles from '../../../core/styles'

import Display from '../../../core/Display'
import RedBadge from '../../../component/RedBadge'
import ArrowRight from "../../../component/ArrowRight";
import TextView from '../../../component/TextView'
import IconBar from '../design/IconBar'
import util from '../../../core/util'
import press from "../../../core/press"

const Cell = (props) => {
    const { 
        titleName,
        subName = '',
        disable = true,
        handle, 
        children, 
        titleRedNum,
        iconArray,
        iconNavRouter,
        paddingTop,
        itemSliceNum = 4, // icon间隔宽度
    } = props

    function getTitleStyles() {
        return StyleSheet.flatten([
            styles.between,
            styles.line,
            { marginBottom: Display.w1(12), paddingHorizontal: Display.w1(16), }
        ])
    }
    function getTitleFontStyleç() {
        return StyleSheet.flatten([
            styles.line,
            styles.relative,
            { paddingRight: Display.w1(8), paddingTop: Display.w1(4) }
        ])
    }
    const TitleStyles = getTitleStyles()
    const TitleFontStyles = getTitleFontStyleç()
    function Title() {
        let RedView = titleRedNum && titleRedNum > 0 ?
            <RedBadge type={'circle'} count={1}
                propsStyles={{
                    top: 0,
                    right: 0
                }}
            />
            : null

        return (
            <View style={TitleStyles}>
                <View style={TitleFontStyles}>
                    <TextView style={[curStyle.titleFont]}>
                        {titleName}
                    </TextView>
                    {RedView}
                </View>
                <TouchableOpacity
                    style={[styles.line, styles.middle]}
                    onPress={press.onPress(handle)}
                >
                    <TextView style={curStyle.arrowFont}>
                        {subName}
                    </TextView>
                    {
                        subName ? <ArrowRight width={4} height={7} />
                            : null
                    }
                </TouchableOpacity>
            </View>
        )
    }

    function getContentStyles() {
        return StyleSheet.flatten([
            styles.line,
            styles.middle
            // styles.around
        ])
    }
    const ContentStyles = getContentStyles()
    function Content() {
        const currentItemWidth = Display.w1(343) / itemSliceNum
        if (children) {
            return (
                <React.Fragment>
                    {children}
                </React.Fragment>
            )
        }
        return (
            <View style={ContentStyles}>
                { 
                    iconArray.map((item, index) => {
                        let props = {
                            item, index, navRouter: iconNavRouter
                        }
                        return (
                            <View key={item.name + index} style={{width: currentItemWidth}}>
                                <IconBar iconWidth={currentItemWidth} key={item.name + index} {...props} />
                            </View>
                        )
                    })
                }
            </View>
        )
    }

    function BootomContentView () {
        if (!props.bottomView) return null
        return props.bottomView 
    }

    function getWrapStyles() {
        return StyleSheet.flatten([
            {
                width: Display.w1(343),
                backgroundColor: 'white',
                borderRadius: Display.w1(12),
                // paddingHorizontal: Display.w1(16),
                paddingTop: Display.w1(12),
                paddingBottom: paddingTop ?0 : Display.w1(16),
            }
        ])
    }

    const WrapStyles = getWrapStyles()
    function Wrap() {
        if ( iconArray && !iconArray.length) return null
        let contentView = null
        if (disable) {
            contentView = (
                <View style={WrapStyles}>
                    {Title()}
                    {Content()}
                    {BootomContentView()}
                </View>
            )
        } else {
            contentView = (
                <TouchableOpacity style={WrapStyles} onPress={press.onPress(handle)}>
                    {Title()}
                    {Content()}
                    {BootomContentView()}
                </TouchableOpacity>     
            )
        }

        return (
            <View style={[curStyle.Wrap, styles.centerView, {paddingTop: paddingTop ? 0: Display.w1(12)}]}>
                {contentView}
            </View>
        )
    }

    return Wrap()
}

export default Cell

const curStyle = StyleSheet.create({
    Wrap: {
        width: '100%'
    },
    titleFont: {
        fontSize: util.displayFontSizeLock(15),
        color: '#27292B',
        fontWeight: '600',
    },
    arrowFont: {
        fontSize: util.displayFontSizeLock(13),
        color: '#858C96',
        marginRight: Display.w1(4),
    },
})