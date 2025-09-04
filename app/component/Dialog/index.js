import React from 'react'
import {View, StyleSheet, TouchableOpacity, DeviceEventEmitter} from 'react-native'
import Overlay from '../Overlay'
import styles from "../../core/styles"
import TextView from "../TextView";
import Display from '../../core/Display'


export default class Dialog extends React.Component {
    constructor(props) {
        super(props)
        this.state = {
            isShow: false
        }
    }

    componentDidMount() {

        this.listenerWeaknet = DeviceEventEmitter.addListener('isWeaknet', () => {
            this.setState({
                isShow: true
            })
        })
    }

    detaultOnpress = () => {
        this.props.detaultOnpress && this.props.detaultOnpress
        this.setState({
            isShow: false
        })
    }

    render() {
        return (
            <Overlay isShow={this.state.isShow}>
                {this.Content()}
            </Overlay>
        )
    }

    Content = () => {
        const {type = 'default', title = '注意', content = '当前网络有点差，一会再试哦' } = this.props
        let btnView = null
        if (type === 'default') {
            btnView = this.BtnDefaultDialogView()
        } else if (type === 'double') {
            btnView = this.BtnDoubleDialogView()
        }
        return (
            <View style={[styles.middle, curStyles.container]}>
                {
                    this.props.customContent ?
                        this.props.customContent() :
                        <View style={[styles.centerView, curStyles.contentBox]}>
                            <TextView style={[styles.centerView, curStyles.titleBox]}>
                                {title}
                            </TextView>
                            <TextView style={[curStyles.contentFont]}>
                                {content}
                            </TextView>
                            {
                                this.props.hightLightContent ?
                                    <TextView style={[curStyles.hightLightContentFont]}>
                                        {props.hightLisghtContent}
                                    </TextView> : null
                            }
                        </View>
                }

                <React.Fragment>
                    {btnView}
                </React.Fragment>
            </View>
        )

    }

    BtnDefaultDialogView = () => {
        const {defaultBtnStyles = {}} = this.props
        return (
            <TouchableOpacity style={[curStyles.defaultBtnStyles, curStyles.comBtnSize, defaultBtnStyles]}
                              onPress={this.detaultOnpress}>
                <TextView style={[curStyles.fontDefault]}>
                    我知道了
                </TextView>
            </TouchableOpacity>
        )
    }

    BtnDoubleDialogView = () => {
        const {handleCancel, handleConfirm, cancelBtnStyles = {}, confirmBtnStyles = {}} = this.props
        return (
            <View style={[styles.centerView, styles.line, {width: Display.w1(280)}]}>
                <TouchableOpacity
                    style={[styles.flex, curStyles.defaultBtnStyles, curStyles.comBtnSize, styles.centerView, cancelBtnStyles]}
                    onPress={handleCancel}>
                    <TextView style={[curStyles.fontCancel, curStyles.btnDefault]}>
                        取消
                    </TextView>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.flex, curStyles.defaultBtnStyles, curStyles.comBtnSize, confirmBtnStyles]}
                                  onPress={handleConfirm}>
                    <TextView style={[curStyles.fontDefault, curStyles.btnDefault]}>
                        确定
                    </TextView>
                </TouchableOpacity>
            </View>
        )
    }
}

const curStyles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        borderRadius: Display.w1(12),
        maxWidth: Display.w1(320)
    },
    contentFont: {
        fontSize: 14,
        color: '#37424D'
    },
    titleBox: {
        fontSize: 16,
        fontWeight: '700',
        color: 'black',
        marginBottom: Display.w1(24)
    },
    defaultBtnStyles: {
        paddingVertical: Display.w1(12),
    },
    fontDefault: {
        color: global_mainColor.mainColor,
        fontSize: 14
    },
    comBtnSize: {
        borderBottomRightRadius: Display.w1(12),
        borderBottomLeftRadius: Display.w1(12),
    },
    contentBox: {
        paddingHorizontal: Display.w1(20),
        paddingVertical: Display.w1(19)
    },
    hightLightContentFont: {
        paddingTop: Display.w1(12),
        fontSize: 14,
        color: global_mainColor.mainColor
    },
    fontCancel: {
        color: '#808080',
        fontSize: 14
    },
    btnDefault: {
        textAlign: 'center'
    }
})