import React, { Component } from 'react'
import {
    View, Text, StyleSheet, TouchableOpacity, Image,
} from 'react-native'
import comStyles from "../../core/styles"
import Display from "../../core/Display"
import TextView from "../../component/TextView"
import press from "../../core/press"
import PropTypes from 'prop-types'
import {mainColor} from "../styles/comStyle";


export default class CGoodBottomButton extends Component {
    constructor(props) {
        super(props)
    }

    static defaultProps = {
        isCollection: false,
    }

    props: {
        openMerchant: () => void,
        btnChatMessages: () => void,
        btnCollection: () => void,
        btnShoppingCar: () => void,
        btnBuyBottomView: () => void,
        isCollection: PropTypes.bool
    }

    render() {
        const {openMerchant, btnChatMessages, btnCollection, btnShoppingCar, btnBuyBottomView, isCollection, status } = this.props

        const currentColor = status === 'normal'? {}: {backgroundColor: 'grey'}

        return (
            <View style={[comStyles.line,comStyles.middle,{height:Display.w1(52),backgroundColor:"#ffffff",}]}>
                <View style={styles.leftCard}>
                    <TouchableOpacity onPress={openMerchant} style={[comStyles.middle,comStyles.center,{flex:1}]}>
                        <View style={[comStyles.middle]}>
                            <Image source={require("../../img/merchant/mHomeIcon.png")} style={styles.imgBox}></Image>
                            <TextView style={{fontSize:10, color:"#37424D", marginTop:3}}>企业</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={press.onLogin(btnChatMessages)} style={[comStyles.middle,comStyles.center,{flex:1}]}>
                        <View style={[comStyles.middle]}>
                            <Image source={require("../../img/icon/Hpmessage.png")} style={styles.imgBox}></Image>
                            <TextView style={{fontSize:10, color:"#37424D", marginTop:3}}>联系</TextView>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={press.onLogin(btnCollection)} style={[comStyles.middle,comStyles.center,{flex:1}]}>
                        <View style={[comStyles.middle]}>
                            {
                                isCollection?
                                    <Image source={require(`../../img/merchant/merchantFavariteCancel.png`)} style={styles.imgBox}/>:
                                    <Image source={require("../../img/merchant/merchantFavarite.png")} style={styles.imgBox}/>
                            }

                            <TextView style={styles.collectionFont}>
                                {
                                    isCollection? '已收藏': '收藏'
                                }
                            </TextView>
                        </View>
                    </TouchableOpacity>
                </View>

                <View style={styles.leftCard}>
                    <TouchableOpacity onPress={press.onLogin(btnBuyBottomView)} style={[comStyles.middle, comStyles.center, styles.btnBuyBox, currentColor]}>
                        <TextView style={styles.buttonFont}>支付定金</TextView>
                    </TouchableOpacity>
                </View>

            </View>
        )
    }
}
const styles = StyleSheet.create({
    leftCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        flex: 1
    },
    imgBox: {
        // tintColor:"#37424D",
        width:Display.w1(16),height:Display.w1(16)
    },
    collectionFont: {
        fontSize:10, color:"#37424D", marginTop:3
    },
    btnShopBox: {
        borderRadius: Display.w1(36),
        height:Display.w1(36),
        width:Display.w1(96),
        marginRight:Display.w1(8),
        backgroundColor:'#2FB0FB'
    },
    btnBuyBox: {
        borderRadius:Display.w1(36),height:Display.w1(36),width:Display.w1(160), marginRight:Display.w1(16), backgroundColor:global_mainColor.mainColor
    },
    buttonFont: {
        fontSize:12,color:"#ffffff"
    }
})

