import React from 'react'
import {ImageBackground, View, StyleSheet} from "react-native";
import TextView from "../../../../component/TextView";
import styles from "../../../../core/styles";
import constant from "../../../../core/constant";
import {getPointsConfig} from "../../assets/pointsConfig";

const ListHeader = (props) => {
    const { districtLevel, styleId, merchantType } = props

    const { headerTitleFont } = getPointsConfig({storeType: merchantType, skinId: styleId})

    return (
        <View style={[styles.line, styles.middle, styles.between, curStyles.headerBox]}>
            <TextView style={[{color: headerTitleFont, fontSize: 16 }]}>旗舰智控连锁企业</TextView>
            <TextView style={[{color: headerTitleFont, fontSize: 14 }]}>{districtLevel}</TextView>
        </View>
    )
}

export default ListHeader

const curStyles = StyleSheet.create({
    headerBox: {
        width: constant.WINDOW.width,
        height: 56,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: 16,
        overflow: 'hidden'
    },

})