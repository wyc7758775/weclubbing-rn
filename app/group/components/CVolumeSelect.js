import React, { Component } from "react";
import TextView from "../../component/TextView";
import { TouchableOpacity, StyleSheet, View, Image } from "react-native";
import PropTypes from 'prop-types';
import Display from "../../core/Display";
import util from "../../core/util";


export default class CVolumeSelect extends Component<{}> {

    static  defaultProps = {
        fontSize: Display.w1(12),
        tintColor: '#808080',
        text: '销售量',
        status: 'UnActive' // 未激活、上升、下降 null、asc、desc
    }
    props: {
        fontSize: PropTypes.string,
        tintColor: PropTypes.string,
        text: PropTypes.string,
        status: PropTypes.string
    }
    render(): React.ReactNode {
        return (
            <View>
                <TouchableOpacity onPress={() => {
                    this.changCurrentBtn()
                }} style={styles.orderCard}>
                    <TextView
                        style={[{fontSize:this.props.fontSize,color:this.props.tintColor},
                            this.props.status === 'UnActive' ? {} : styles.activeFont]}>
                        {this.props.text}
                    </TextView>
                    {
                        this.props.status === 'UnActive'  ?
                            this.noAcitveIconView() : this.props.status === 'asc' ?
                            this.upIconView() :
                            this.bottomIconView()
                    }
                </TouchableOpacity>
            </View>
        )
    }

    // 未激活
    noAcitveIconView = () => {
        return (
            <View>
                <Image style={styles.imgBox} source={require('../../img/ground/orderdefaul.png')}></Image>
            </View>
        )
    }

    // 第一次点击，上升
    upIconView = ()  => {
        return (
            <View>
                <Image style={styles.imgBox} source={require('../../img/ground/orderUp.png')}></Image>
            </View>
        )
    }

    // 下降
    bottomIconView = ()  => {
        return (
            <View>
                <Image style={styles.imgBox} source={require('../../img/ground/orderBottom.png')}></Image>
            </View>
        )
    }

    // data active
    changCurrentBtn = () => {
        this.props.changCurrentBtn()
    }
}

const  styles = StyleSheet.create({
    orderCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
        height: Display.w1(20)
    },
    imgBox: {
        width: Display.w1(12),
        height: Display.w1(12)
    },
    activeFont: {
        fontSize: util.displayFontSizeLock(14),
        color: '#323232'
    }
})
