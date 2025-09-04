import React, { Component } from 'react';
import {
    View, Text, Image
} from 'react-native'
import PropTypes from 'prop-types';
import TextView from "../../../component/TextView";
import styles from '../../../core/styles'
import Display from '../../../core/Display'



export default class Ranking extends Component {
    constructor(props) {
        super(props)
    }


    props: {
        index: PropTypes.number.isRequired
    }

    render () {
        return (
            <View>
                {
                    this.props.index === 0 ?
                        <View style={[styles.line,styles.middle]}>
                            <Image source={require('../../../img/merchant/NO1.png')} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                            <TextView style={{marginLeft:Display.w1(4),fontSize:10,color:"#ffde0d"}}>NO.1</TextView>
                        </View>: null
                }
                {
                    this.props.index === 1 ?
                        <View style={[styles.line,styles.middle]}>
                            <Image source={require('../../../img/merchant/NO2.png')} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                            <TextView style={{marginLeft:Display.w1(4),fontSize:10,color:"#a0a0a0"}}>NO.2</TextView>
                        </View>: null
                }
                {
                    this.props.index === 2 ?
                        <View style={[styles.line,styles.middle]}>
                            <Image source={require('../../../img/merchant/NO3.png')} style={{width:Display.w1(15),height:Display.w1(15)}}></Image>
                            <TextView style={{marginLeft:Display.w1(4),fontSize:10,color:"#f9ba2c"}}>NO.3</TextView>
                        </View>: null
                }
                {
                    this.props.index > 2 ?
                        <View style={[styles.line,styles.middle]}>
                            <TextView style={{marginLeft:Display.w1(4),fontSize:10,color:"#808080"}}>NO.{ this.props.index + 1 }</TextView>
                        </View>: null
                }
            </View>
        )
    }
}
