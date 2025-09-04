import React,{ Component} from 'react'
import PropTypes from 'prop-types'
import {
    StyleSheet,
    View, TouchableOpacity,
    Image, Dimensions, ImageBackground
} from 'react-native'
import styles from "../../../core/styles"
import * as Display from "../../../core/Display"
import TextView from "../../TextView"
import api from "../../../core/api"
import * as util from "../../../core/util";
import ImageCache from "../../ImageCache";
import constant from "../../../core/constant";
import press from "../../../core/press";
const screenW = Dimensions.get('window').width;

export default class ClerkCover extends Component {
    constructor(props) {
        super(props)
    }
    props: {
        data: PropTypes.object,
        ref: PropTypes.any
    }
    render () {
        return (
            <View style={[styles.absolute, styles.middle, styles.center, {bottom:-600, backgroundColor:'#ffffff'}]}>
                { this.renderClerkView() }
            </View>
        )
    }
    renderClerkView = () => {
        if (!this.props.data) return
        const { data, extraData } = this.props
        const dataitem = data
        const { dataList = null } = extraData
        return (
            <View  ref={this.props.ref} style={{padding: Display.w1(15),width:constant.WINDOW.width,backgroundColor:"#040c1e",position: 'absolute', top: Display.w1(60), left: 0,zIndex: -2000}}>
                <View style={[styles.centerView,{width:screenW-Display.w1(30),height:Display.w1(220),backgroundColor:"#001D61",borderTopLeftRadius:Display.w1(12),borderTopRightRadius:Display.w1(12)}]}>
                    <ImageBackground style={[{width:screenW-Display.w1(30),height:Display.w1(220),padding:Display.w1(20)}]} source={api.toSource(dataitem.clerkskinUrl)}>
                        <View style={[{height:Display.w1(220)}]}>
                            <View style={[styles.line,{height:Display.w1(70)}]}>
                                <TouchableOpacity>
                                    <View style={[styles.editLine,{width:Display.w1(62),height:Display.w1(62),borderRadius:Display.w1(12),borderStyle: "solid", borderWidth: 2, borderColor: "#ffffff",overflow:'hidden'}]}>
                                        <ImageCache source={api.toSource(dataitem.headimg)} width={Display.w1(58)} height={Display.w1(58)} quality={50}/>
                                    </View>
                                </TouchableOpacity>
                                <View style={[styles.left,{width:Display.w1(168),height:Display.w1(62),marginLeft:Display.w1(23),paddingTop:Display.w1(5)}]}>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontWhite20,styles.flex,{width:Display.w1(168)}]}>{dataitem.name}</TextView>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.fontWhite12,styles.flex,{width:Display.w1(168),marginTop:Display.w1(5)}]}>{dataitem.position}</TextView>
                                </View>

                            </View>
                            <View style={[{marginTop:Display.w1(10)}]}>
                                <TextView style={[styles.fontWhite12,styles.marginTop12]}>公司：{dataitem.merchantName}</TextView>
                                <TextView style={[styles.fontWhite12,styles.marginTop12]}>微信：{dataitem.wx}</TextView>
                                <TextView style={[styles.fontWhite12,styles.marginTop12,{marginRight:Display.w1(15)}]}>地址：{dataitem.merchantAddr}</TextView>
                            </View>
                        </View>
                        <TouchableOpacity style={[styles.centerView,styles.absolute,{top:0,right:0,height:Display.w1(28),marginTop:Display.w1(20),backgroundColor:"#001D61",borderBottomLeftRadius:Display.w1(14),borderTopLeftRadius:Display.w1(14)}]}>
                            <View style={[styles.centerView,styles.line,{width:Display.w1(82),height:Display.w1(28)}]}>
                                <Image style={{width:Display.w1(16),height:Display.w1(16)}} source={require('../../../img/card/icon_enterprise.png')}/>
                                <TextView style={{fontSize:11,color:"#E6C3A0",marginLeft:Display.w1(6)}}>进入企业</TextView>
                            </View>
                        </TouchableOpacity>
                        {/*未认证图标*/}
                        {
                            dataList && dataList.merchantCertified == 0 ?
                                <View style={[styles.absolute, {right:Display.w1(16), top:Display.w1(80)}]}>
                                    <Image style={{width:Display.w1(56), height:Display.w1(56)}} source={require('../../../img/merchant/merchantNotPass_w.png')}/>
                                </View>
                                :null
                        }
                    </ImageBackground>
                </View>

                <View style={[styles.line,styles.middle,{paddingTop:Display.w1(10)}]}>
                    <TouchableOpacity style={[styles.centerView,styles.flex,{width:Display.w1(80),height:Display.w1(48),borderRadius:5,backgroundColor:"#001D61"}]} >
                        <View style={styles.line}>
                            <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require('../../../img/card/icon_address.png')}/>
                            <TextView style={[styles.fontWhiteTitle14,{marginLeft:Display.w1(10)}]}>地址</TextView>
                        </View>
                    </TouchableOpacity>
                    <View style={{width:Display.w1(5)}}></View>
                    <TouchableOpacity activeOpacity={0.9} style={[styles.centerView,styles.line,styles.flex,{width:Display.w1(80),height:Display.w1(48),borderRadius:5,backgroundColor:"#001D61"}]} >
                        <View style={styles.line}>
                            <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require('../../../img/card/icon_share.png')}/>
                            <TextView style={[styles.fontWhiteTitle14,{marginLeft:Display.w1(10)}]}>分享</TextView>
                        </View>
                    </TouchableOpacity>
                    <View style={{width:Display.w1(5)}}></View>
                    <TouchableOpacity activeOpacity={0.9}  style={[styles.centerView,styles.line,styles.flex,{width:Display.w1(80),height:Display.w1(48),borderRadius:5,backgroundColor:"#001D61"}]} >
                        <View style={styles.line}>
                            <Image style={{width:Display.w1(20),height:Display.w1(20)}} source={require('../../../img/card/icon_w_phone.png')}/>
                            <TextView style={[styles.fontWhiteTitle14,{marginLeft:Display.w1(10)}]}>电话</TextView>
                        </View>
                    </TouchableOpacity>
                </View>

            </View>
        )
    }

}
const curStyle = StyleSheet.create({
    card: {
        backgroundColor:"#ffffff",width:Display.w1(250),height:Display.w1(200),marginLeft:Display.w1(2), marginRight:Display.w1(2), marginBottom:Display.w1(10)
    },
    box: {
        borderRadius:2,bottom:2,left:Display.w1(2),width:Display.w1(246)
    },
    mainImg: {
        borderRadius:3, resizeMode:'cover'
    },
    bgImg: {
        bottom:0,borderRadius:0,width:"100%",height:"100%"
    }
})
