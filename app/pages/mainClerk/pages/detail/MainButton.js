import React from 'react'
import { View, TouchableOpacity, Image, StyleSheet } from 'react-native'
import TextView from '../../../../component/TextView'
import styles from '../../../../core/styles'
import Display from '../../../../core/Display'
import press from "../../../../core/press"
import RedBadge from '../../../../component/RedBadge'
import Swiper from 'react-native-swiper'

const MainButton = (props) => {
    const { isMind, BUTTON_MENUS, BUTTON_MINDE_MENUS, handle, status } = props
    let currentConttentWidth = Display.w1(343)
    let isShowOfferTopInItem = false

    /**
     * 传进来的数组，有可能只有两个的，和有可能是四个的。四个 一组的，一般来说可以展示2 - 4个
     * @param {*} array 
     */
    function getWidth() {
        let itemWidth = currentConttentWidth/5
        let num = getHasShowNumber()
        if (num > 5) {
            itemWidth = currentConttentWidth/3
            isShowOfferTopInItem = true
        } else{
            itemWidth = currentConttentWidth/num
            isShowOfferTopInItem = false
        }

        return itemWidth
    }

    getHasShowNumber = () => {
        let data = [...BUTTON_MENUS, ...BUTTON_MINDE_MENUS]
        let menusLenght = 0

        data.forEach((item, index) => {
            if (item.isShow) {
                menusLenght++
            }
        })

        return menusLenght
    }

    function ButtonItem(item, index, array) {
        return (
            <TouchableOpacity
                key={index}
                activeOpacity={0.8}
                onPress={press.onPress(() => handle(item.name, item.data))}
                style={[styles.centerView,
                {
                    display: item.isShow ? 'flex' : 'none', width: getWidth(), marginTop: isShowOfferTopInItem? Display.w1(12): 0
                }]}>
                <Image source={item.icon} style={{
                    resizeMode: 'contain',
                    width: Display.w1(32),
                    height: Display.w1(32),
                }} resizeMode={'contain'} />
                <TextView
                    style={{ color: '#323232', marginTop: Display.w1(8), fontSize: 13}}>
                    {item.name}
                </TextView>
                <RedBadge propsStyles={{ top: 0, right: getWidth()/2 - Display.w1(16) }} type={'circle'} count={item.isShowRedBadge}></RedBadge>
            </TouchableOpacity>
        )
    }

    function _onLayout(e) {
        const { width } = e.nativeEvent.layout
        currentConttentWidth = width
    }

    function ContainerView(child) {
        return (
            <View onLayout={_onLayout} style={[styles.line, styles.middle, curStyles.wrap]}>
                {child}
            </View>
        )
    }

    function FirstButtonView() {
        const data = [...BUTTON_MENUS, ...BUTTON_MINDE_MENUS]
        return ContainerView(
            data.map((item, index, array) => {
                return ButtonItem(item, index, array)
            })
        )
    }

    return (
        <React.Fragment>
            {FirstButtonView()}
        </React.Fragment>
    )
}

export default MainButton

const curStyles = StyleSheet.create({
    wrap: {
        marginTop: Display.w1(12),
        // width: Display.w1(351),
        backgroundColor: '#ffffff',
        borderRadius: Display.w1(12),
        // paddingHorizontal: Display.w1(12),
        paddingVertical: Display.w1(12),
        flexWrap: 'wrap'
    }
})