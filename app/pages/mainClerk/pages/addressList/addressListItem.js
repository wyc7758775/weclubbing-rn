import React from 'react'
import { TouchableOpacity, Image, View, StyleSheet } from 'react-native'
import Display from '../../../../core/Display'
import styles from '../../../../core/styles'
import api from '../../../../core/api'
import TextView from '../../../../component/TextView'
import AddressListController from './addressList_Controler'
import ImageCache from '../../../../component/ImageCache'

const AddressListItem = (props) => {
    const { data, handle } = props

    if (!data) return

    const item = data
    const {
        headimg,
        phone,
        name = '******',
        tagName = '',
        role = 0,
        memberCount = 0,
        status,
        lookEachOther = 0
    } = item


    function getWrapBtnStyles() {
        return StyleSheet.flatten([
             curStyles.wrap
        ])
    }

    function getTagBoxStyls() {
        return StyleSheet.flatten({
            borderRadius: 6, backgroundColor: '#f6f6f6', paddingHorizontal: 4, paddingVertical: 2
        })
    }

    function rightView(status) {
        let contentView = null
        if (!status) return contentView
        const TEXT_BY_STATUS = ['已收藏', '已申请', '已互相收藏', '已收藏']
        const currrentText = TEXT_BY_STATUS[Number(status) - 1]

        const bgColor = Number(status) < 3 ? '#2E6DFF' : '#F1F2F5'
        const textColor = Number(status) < 3 ? '#fff' : '#DADEE2'

        contentView = (
            <View style={[styles.line, styles.centerView,
            {
                backgroundColor: bgColor,
                borderRadius: Display.w1(4),
                paddingHorizontal: Display.w1(8),
                paddingVertical: Display.w1(2),
                marginRight: Display.w1(8)
            }]}>
                <TextView style={{ fontSize: 11, color: textColor }}>{currrentText}</TextView>
            </View>
        )

        return contentView
    }


    const roleNames = ['共享合伙人', '事业合伙人', '企业管理']
    const roleName = roleNames[role] || '合伙人'
    const merchantCount = memberCount || 0

    const WrapBtnStyles = getWrapBtnStyles()
    const TagBoxStyls = getTagBoxStyls()
    return (
        <TouchableOpacity onPress={handle} style={WrapBtnStyles}>
            <View style={[styles.line, styles.middle]}>
                <ImageCache width={Display.w1(44)} height={Display.w1(44)} borderRadius={Display.w1(8)} source={api.toSource(headimg)}/>
                <View style={[{ marginLeft: Display.w1(8) }, styles.between, styles.flex]}>
                    <View style={[styles.line, styles.middle, styles.between, styles.flex]}>
                        <TextView style={{ fontSize: 16, color: '#323232', width: Display.w1(90) }} ellipsizeMode={"tail"} numberOfLines={1}>{name}</TextView>
                        {rightView(status)}
                    </View>
                    <View style={[styles.line, styles.middle, { marginTop: Display.w1(6) }]}>
                        <TextView style={{ maxWidth: Display.w1(120), fontSize: 12, color: '#a0a0a0' }}
                            ellipsizeMode={"tail"} numberOfLines={1}>{tagName}</TextView>
                        {
                            Number(lookEachOther) ?
                                <TextView style={{ fontSize: 12, color: '#858C96' }}>·{phone}</TextView> : null
                        }
                    </View>
                </View>
            </View>

            <React.Fragment>
                <View style={[styles.line, { marginTop: Display.w1(6) }]}>
                    <View style={TagBoxStyls}>
                        <TextView style={{ fontSize: 12, color: '#a0a0a0' }} ellipsizeMode={"tail"} numberOfLines={2}>{roleName}</TextView>
                    </View>
                    <View style={[TagBoxStyls, { backgroundColor: 'rgba(255,99,0,0.1)', marginLeft: Display.w1(8) }]}>
                        <TextView style={{ fontSize: 12, color: '#a0a0a0' }} ellipsizeMode={"tail"} numberOfLines={2}>团队人数：{merchantCount}</TextView>
                    </View>
                </View>
                <TextView style={{ fontSize: 12, color: '#858C96', marginTop: Display.w1(6) }}
                    ellipsizeMode={"tail"} numberOfLines={1}>{AddressListController.currentSubName(status)}</TextView>
            </React.Fragment>
        </TouchableOpacity>
    )
}

export default AddressListItem

const curStyles = StyleSheet.create({
    wrap: {
        borderRadius: Display.w1(12),
        paddingVertical: Display.w1(8),
        paddingHorizontal: Display.w1(6),
        marginHorizontal: Display.w1(12),
        marginTop: Display.w1(12),
        backgroundColor: '#fff',
    }
})