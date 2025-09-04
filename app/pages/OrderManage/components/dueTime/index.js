import React from 'react'
import NavView from "../../../../core/NavView"
import {StyleSheet, Image, TouchableOpacity, View, Linking} from "react-native"

import styles from "../../../../core/styles"
import Display from "../../../../core/Display"
import TextView from "../../../../component/TextView"
import util from '../../../../core/util'
import PropTypes from "prop-types"

export default class DueTime extends NavView {

    constructor(props) {
        super(props)
        this.state = {
            currentTimer: util.getEndTimeSrt(props.time).strEndTime
        }
    }

    static defaultProps = {
        time: '商家名称',

    }

    props : {
        time: PropTypes.string,
    }

    callPhone = (phone) => {
        if (phone) {
            Linking.canOpenURL("tel:" + phone).then(supported => {
                if (supported) {
                    return Linking.openURL("tel:" + phone)
                }
            }).catch((err) => {
            })
        }
    }
    componentDidMount() {
        const { time } = this.props
        let currentTimer = util.getEndTimeSrt(time).strEndTime
        this.timer = setInterval(() => {
            currentTimer = util.getEndTimeSrt(time).strEndTime
            this.setState({
                currentTimer: currentTimer
            })
        }, 1000)

    }

    componentWillUnmount()  {
        this.timer && clearInterval(this.timer)
    }

    timeView = () => {
        const { currentTimer} = this.state
        return (
            <React.Fragment>
                <TextView style={{fontSize: 14, color:'#5ABDFF', textAlign: 'center', marginTop: Display.w1(6)}}>
                    {currentTimer}
                </TextView>
            </React.Fragment>
        )
    }


    render() {
        return (
            <View style={[curStyles.contain]}>
               <TextView style={{fontSize: 14, color:'#37424D'}}>
                   核销时间截止日期到后自动核销
               </TextView>
                {this.timeView()}
            </View>
        )
    }
}

const curStyles = StyleSheet.create({
    contain: {
        paddingHorizontal:Display.w1(16),
        backgroundColor: 'white',
        paddingVertical: Display.w1(7),
        width: Display.w1(343),
        borderRadius: Display.w1(12),
    },
    nameFont: {
        fontSize: util.displayFontSizeLock(14), color:'#37424D', fontWeight:'500'
    },
    phoneBindFont: {
        fontSize: util.displayFontSizeLock(12), color:'#5ABDFF', marginTop:2
    },
    bindPhoneImg: {
        tintColor:"#5ABDFF",
        width:Display.w1(24),
        height:Display.w1(24)
    }
})
