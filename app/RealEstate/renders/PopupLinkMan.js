import React, { Component } from 'react'
import {
    View, Image, StyleSheet, TouchableOpacity, Linking
} from 'react-native'
import PropTypes from 'prop-types'

import NavView from "../../core/NavView"
import {BorderRadius, comStyle, MarginTop, subFontColor, mainColor} from "../styles/comStyle"
import Display from "../../core/Display"
import TextView from "../../component/TextView";
import press from "../../core/press";
import PopupWindow from "../../component/PopupWindow"
import DropDownMenu from "../../component/DropDownMenu";
import styles from "../../core/styles";


export default class ButtonLinkMan extends Component {
    constructor(props) {
        super(props)
        this.state = {
            showLine: false
        }
    }
    props: {
        phoneList: PropTypes.array
    }
    render() {
        return (
            <View>
                {
                    this.state.showLine ?
                        <PopupWindow visible={this.state.showLine} mOpacity={1}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width, bottom: 0}]}>
                                <DropDownMenu callback={this.showLineOff} mText = {this.props.phoneList} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :null
                }
            </View>
        )
    }
    showLine = () =>{
        this.setState({showLine:true});
    }
}

