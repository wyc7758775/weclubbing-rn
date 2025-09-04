import React, {Component} from 'react'
import {
    View, TouchableOpacity, Image, StyleSheet, ImageBackground, Platform, Alert, Modal
} from 'react-native'
import Display from "../../../core/Display"
import PropTypes from 'prop-types'
import TextView from "../../../component/TextView"
import comStyles from "../../../core/styles"


export default class CmoduleChange extends Component{
    constructor(props) {
        super(props)
    }
    props: {
        comfireDel: PropTypes.fun
    }
    render() {
        return(
            <View style={[curStyle.container]}>
                {
                    this.titleView()
                }
                {
                    this.infoView()
                }
                {
                    this.handleView()
                }
            </View>
        )
    }
    titleView = () => {
        return (
            <View>
                <TextView style={curStyle.nameFont}>
                    删除收藏
                </TextView>
            </View>
        )
    }

    infoView = () => {
        return (
            <View>
                <TextView style={curStyle.infoFont}>
                    谨慎删除，删除后无法恢复
                </TextView>
            </View>
        )
    }

    handleView = () => {
        return (
            <View style={[comStyles.line, curStyle.handleBox]}>
                <TouchableOpacity style={curStyle.buttonBox} onPress={() => this.props.cancleDele()}>
                    <TextView style={curStyle.buttonCancleFont}>取消</TextView>
                </TouchableOpacity>
                <View style={curStyle.line}></View>
                <TouchableOpacity style={[curStyle.buttonBox]} onPress={() => this.props.comfireDel()}>
                    <TextView style={curStyle.buttonComfireFont}>确定</TextView>
                </TouchableOpacity>
            </View>
        )
    }
}

const curStyle = StyleSheet.create({
    container: {
        width: Display.w1(300),
        borderRadius: Display.w1(16),
        backgroundColor: 'white',
        padding: Display.w1(16)
    },
    line: {
        height: Display.w1(12),
        backgroundColor: '#bfbfbf',
        width: Display.w1(1),
        marginTop: Display.w1(8)
    },
    handleBox: {
        justifyContent: 'space-around',
        alignItems: 'center',
        borderTopWidth: Display.w1(1),
        borderStyle: 'solid',
        borderColor: 'rgba(240, 240, 240, 0.5)',
    },
    buttonBox: {
        width: Display.w1(130),
        justifyContent: 'space-around',
        paddingTop: Display.w1(16)
    },
    buttonComfireFont: {
        color: 'red',
        textAlign: 'center'
    },
    buttonCancleFont: {
        color: '#A0A0A0',
        textAlign: 'center'
    },
    infoFont: {
        paddingVertical: Display.w1(24),
        textAlign: 'center',
        color: '#4f4f4f'
    },
    nameFont: {
        color: 'black',
        textAlign: 'center'
    }
})
