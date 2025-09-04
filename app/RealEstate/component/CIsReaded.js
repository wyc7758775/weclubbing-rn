import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";

import React, { Component } from 'react'
import {
    View, Image
} from 'react-native'

export default class CIsReaded extends Component {
    constructor(props) {
        super(props)
    }
    render() {
        return (
            <View style={[styles.line, styles.middle, {marginRight: Display.w1(8)}]}>
                <View style={{
                    borderWidth: 1,
                    borderStyle: 'solid',
                    borderColor: '#808080',
                    width: Display.w1(10),
                    height: Display.w1(10),
                    borderRadius: Display.w1(5),
                    justifyContent: 'center',
                    marginRight: Display.w1(5),
                    alignItems: 'center'
                }}>
                    <Image style={{width: Display.w1(5), height: Display.w1(5)}}
                           source={require('../../img/ground/productManage/isReaded.png')}/>
                </View>
                <TextView style={{fontSize: 11, color: '#808080'}}>{this.props.name}</TextView>
            </View>
        )
    }
}


