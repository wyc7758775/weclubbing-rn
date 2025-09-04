import React, { Component } from 'react'
import { View, Text, Image, TouchableOpacity } from 'react-native'
import { styles } from '../../group/TeamManage/styles/CopartnerDetailStyles'
import Display from "../../core/Display"
import TextView from "../../component/TextView";
import ArrowRight from "../../component/ArrowRight";


const OptionItem = (props) => {
    const  { name, value, fontColor = '#37424d', routerKey, role } = props

    return (
        <TouchableOpacity onPress={() => props.navBottomRouter(name)}>
            {
                routerKey && routerKey === 'business' && role && role === 1 ?
                    <View style={styles.optionBox}>
                        <View style={{justifyContent: 'center', marginRight: Display.w1(6)}}>
                            {
                                name === '旗下精英' ?
                                    <Image
                                        style={[styles.headImgBox, { width: Display.w1(17), height: Display.w1(18) }]}
                                        source={require('../../img/ground/icon_manager_black.png')}>
                                    </Image> :
                                    <Image
                                        style={[styles.headImgBox, { width: Display.w1(17), height: Display.w1(18) }]}
                                        source={require('../../img/ground/icon_store.png')}>
                                    </Image>
                            }

                        </View>
                        <View>
                            <TextView style={[styles.optionBoxName, { color: fontColor } ]}>{ name }</TextView>
                            <TextView style={[styles.optionBoxValue, { color: fontColor } ]}>{ value ? value : 0 }</TextView>
                        </View>
                    </View>
                    :
                    <ItemView name={name} value={value}/>
            }
            </TouchableOpacity>
    )
}

const ItemView = ({name, value}) => {
    return (
        <View style={[{
            marginTop: Display.w1(8),
            flexDirection: 'row', justifyContent: 'space-between',
            alignItems: 'center', width: Display.w1(300)}]}>
            <View style={[styles.inMiddle]}>
                {
                    name === '旗下精英' ?
                        <Image
                            style={[styles.headImgBox, { width: Display.w1(16), height: Display.w1(16) }]}
                            source={require('../../img/ground/icon_manager_black.png')}>
                        </Image> :
                        <Image
                            style={[styles.headImgBox, { width: Display.w1(16), height: Display.w1(16) }]}
                            source={require('../../img/ground/icon_up.png')}>
                        </Image>
                }
                <TextView style={[styles.optionBoxName,  { color:  name === '旗下精英'? '#37424D': global_mainColor.mainColor }]}>
                    { name }
                </TextView>
            </View>
            <View style={[styles.inMiddle, styles.middle]}>
                <TextView style={[styles.optionBoxValue]}>
                    { value ? value : 0 }
                </TextView>
                {
                    name === '旗下精英'? null:
                        <View style={[styles.centerView, {marginLeft: 2}]}>
                            <ArrowRight height={12}/>
                        </View>
                }
            </View>
        </View>
    )
}

export default OptionItem
