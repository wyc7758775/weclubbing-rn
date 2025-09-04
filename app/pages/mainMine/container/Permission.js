
import React from 'react'
import {
    View, TouchableOpacity, Image, StyleSheet
} from 'react-native'
import styles from "../../../core/styles";
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";

const Permission = ({ data }) => {
    const { navRouter, merchantPermissions, userAuth } = data

    if (!merchantPermissions) return null
    if (!userAuth) return null

    const { code, name, headimg, permissions, } = userAuth

    function isShow() {
        if (!permissions) return false

        const filterResult = permissions.filter((item, index, array) => {
            return item.status > 0
          })

        return filterResult.length
    }

    function navPermission() {

        const data = {
            code, name, headimg,
        }

        navRouter({
            key: 'PermissionMerchantManager', options: {
                data, permissions
            }
        })
    }

    if (!isShow()) return null

    return (
        <TouchableOpacity
            onPress={() => {
                navPermission()
            }}
            style={[styles.centerView, curStyles.wrap]}>
            <Image style={{ width: Display.w1(335), height: Display.w1(44) }} source={require('../../../img/merchant/permission/permissionEnter.png')}></Image>

            <TextView style={[styles.absolute, styles.fontWhiteMin14, {top: Display.w1(12), left: Display.w1(68)}]}>该企业的分管权限</TextView>

            {/* <View style={[styles.absolute, { top: Display.w1(6), left: Display.w1(70) }]}>
                <TextView style={[styles.fontWhiteMin14]}>我的分管企业权限</TextView>
                <TextView style={[styles.fontWhite10, { marginTop: Display.w1(2) }]}>共有{merchantPermissions}家分管企业</TextView>
            </View> */}

        </TouchableOpacity>
    )

}

export default Permission

const curStyles = StyleSheet.create({
    wrap: {
        marginTop: Display.w1(16)
    }
})
