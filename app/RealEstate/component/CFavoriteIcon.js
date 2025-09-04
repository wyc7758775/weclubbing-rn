import React, { Component } from 'react'
import {
    View, StyleSheet, TouchableOpacity, Image
} from 'react-native'
import PropTypes from 'prop-types'
import TextView from "../../component/TextView"
import {comStyle, defaultFontColor, subFontColor} from "../styles/comStyle"
import Display from "../../core/Display"
import press from "../../core/press";


export default class CFavoriteIcon extends Component {
    constructor(props) {
        super(props)
    }
    static defaultProps = {
        // name: '名称',
        // statusBgColor: ''
    }

    props: {
        statusBgColor: PropTypes.string,
        isFocus: PropTypes.bool,
        onPress: () => void
    }


    render() {
        const { onPress, statusBgColor, isFocus  } = this.props
        return (
            <View>
                {
                    statusBgColor === "#323232" ?
                        <View style={[styles.editLine]}>
                            {
                                isFocus ?
                                    <TouchableOpacity onPress={press.onLogin(onPress)} style={{padding:Display.w1(8)}}>
                                        <Image source={require("../../img/merchant/merchantFavariteCancel.png")} style ={{resizeMode:'contain',width:Display.w1(20),height:Display.w1(20)}}/>
                                    </TouchableOpacity>
                                    :
                                    <TouchableOpacity onPress={press.onLogin(onPress)} style={{padding:Display.w1(8)}}>
                                        <Image source={require("../../img/merchant/merchantFavarite.png")} style ={{resizeMode:'contain', width:Display.w1(20),height:Display.w1(20)}}/>
                                    </TouchableOpacity>
                            }
                        </View>
                        :
                        <View style={[styles.editLine]}>
                            {
                                isFocus ?
                                    <TouchableOpacity onPress={press.onLogin(onPress)} style={{padding:Display.w1(8)}}>
                                        <Image source={require("../../img/merchant/CompaniesFocusonGray.png")} style ={{resizeMode:'contain',width:Display.w1(26),height:Display.w1(26)}}/>
                                    </TouchableOpacity>
                                    :
                                    <TouchableOpacity onPress={press.onLogin(onPress)} style={{padding:Display.w1(8)}}>
                                        <Image source={require("../../img/merchant/CompaniesFocusonBright.png")} style ={{resizeMode:'contain', width:Display.w1(26),height:Display.w1(26)}}/>
                                    </TouchableOpacity>
                            }
                        </View>
                }
            </View>
        )
    }
}

const styles = StyleSheet.create({
})
