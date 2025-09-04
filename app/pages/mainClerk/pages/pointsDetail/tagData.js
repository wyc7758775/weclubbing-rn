import React from 'react'
import { ImageBackground, Image, View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import styles from "../../../../core/styles"
import Display from '../../../../core/Display'
import TextView from "../../../../component/TextView"
import { getPointsConfig } from "../../assets/pointsConfig"

const TagData = (props) => {
    const { styleId, merchantType, state } = props
    const { bgImg, titleIcon, icon1, icon2, icon3, icon4, itemBg } = getPointsConfig({ storeType: merchantType, skinId: styleId }).tagData
    const { partnerNumber, clerkNumber, volumeNumber, countNumber } = state


    const INIT_DATA = [
        {
            icon: icon1,
            name: '旗下精英数',
            value: partnerNumber,
            unit: '人'
        }, {
            icon: icon2,
            name: '总销售单数',
            value: conversionUnit(volumeNumber).value,
            unit: conversionUnit(volumeNumber, '单').unit
        }, {
            icon: icon3,
            name: '总销售额',
            value: conversionUnit(countNumber).value,
            unit: conversionUnit(countNumber, '元').unit
        }, {
            icon: icon4,
            name: '已服务客户',
            value: conversionUnit(clerkNumber).value,
            unit: conversionUnit(clerkNumber, '人').unit
        }
    ]

    function conversionUnit(data, initUnit) {
        
        let value = data > 10000? parseInt(data/10000): data
        let unit = data > 10000? `万${initUnit}`: initUnit

        return {
            value,
            unit
        }
    }

    function TitleView() {
        return (
            <View style={[styles.line, styles.middle, { marginBottom: Display.w1(14) }]}>
                <Image resizeMode={'contain'} style={curStyles.headerImgBox} source={titleIcon} />
                <TextView style={curStyles.headerFont}>
                    企业智控数据
                  </TextView>
            </View>
        )
    }

    function ItemTagView(item, index) {
        return <ImageBackground source={itemBg} style={[styles.centerView, curStyles.itemContainer]} key={index}>
            <Image style={[curStyles.itemTagImg]} resizeMode={'contain'} source={item.icon} />
            <Text style={{ color: '#FFFFFF', marginBottom: Display.w1(6), fontSize: 10 }}>
                {item.name}
            </Text>
            <View style={[styles.line, styles.middle]}>
                <Text style={{ color: '#FFE9BE', fontSize: 12 }}>{item.value}</Text>
                <Text style={{ color: '#FFE9BE', fontSize: 10 }}>{item.unit}</Text>
            </View>
        </ImageBackground>
    }

    return (
        <TouchableOpacity activeOpacity={1} onPressIn={props.onPressIn} style={[styles.centerView]}>
             <ImageBackground source={bgImg} style={[curStyles.container]}>
                    {TitleView()}
                    <View style={[styles.between, styles.line]}>
                        {
                            INIT_DATA.map((item, index) => {
                                return ItemTagView(item, index)
                            })
                        }
                    </View>
                </ImageBackground>
        </TouchableOpacity>
    )
}

export default TagData

const curStyles = StyleSheet.create({
    container: {
        width: Display.w1(343),
        borderRadius: Display.w1(12),
        overflow: 'hidden',
        paddingHorizontal: Display.w1(8),
        paddingVertical: Display.w1(12)
    },
    itemContainer: {
        width: Display.w1(76),
        height: Display.w1(76),
    },
    headerImgBox: {
        width: Display.w1(16),
        height: Display.w1(14),
        marginRight: Display.w1(6),
    },
    headerFont: {
        color: '#FFE9BE'
    },
    itemTagImg: {
        width: Display.w1(20),
        height: Display.w1(20),
        marginBottom: Display.w1(6)
    }
})