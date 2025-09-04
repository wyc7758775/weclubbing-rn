import React, {Component} from 'react'
import {
    View, ScrollView, StyleSheet, Image, TouchableOpacity
} from 'react-native'
import Display from "../../../core/Display";
import styles from "../../../core/styles";
import ButtonImage from "../../../component/ButtonImage";
import LinearGradient from 'react-native-linear-gradient';

const TopView = (props) => {
    const {navRouter} = props
    return (
        <LinearGradient colors={["rgb(248, 248, 248)", "#ffffff"]}>
            <View style={curStyle.box}>
                <View style={[styles.absolute, {right: Display.w1(16)}]}>
                    <View style={[styles.line, styles.middle]}>
                        <ButtonImage margin={14} imageWidth={Display.w1(23)} imageHeight={Display.w1(23)}
                                     image={require('../../../img/workbench/icon_install_24px.png')}
                                     onPress={() => {
                                         navRouter({key: 'Setting'})
                                     }}
                        />
                        <TouchableOpacity
                            onPress={() => {
                                navRouter({key: 'ServiceIndex'})
                            }}>
                            <Image source={require('../../../img/workbench/icon_service_24px.png')}
                                   style={{width: Display.w1(23), height: Display.w1(23)}}/>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </LinearGradient>

    )
}
export default TopView
const curStyle = StyleSheet.create({
    box: {
        height: Display.w1(44),
    }
})
