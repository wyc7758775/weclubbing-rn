import React, { Component } from 'react'
import {
    View, Image, StyleSheet, TouchableOpacity, Linking, Platform, ImageBackground, PanResponder
} from 'react-native'
import PropTypes from 'prop-types'

import NavView from "../../core/NavView"
import {BorderRadius, comStyle, MarginTop, subFontColor, mainColor} from "../styles/comStyle"
import Display from "../../core/Display"
import TextView from "../../component/TextView"
import press from "../../core/press"
import PopupWindow from "../../component/PopupWindow"
import DropDownMenu from "../../component/DropDownMenu"
import styles from "../../core/styles"
import api from "../../core/api"
import util from "../../core/util"


export default class ButtonLinkMan extends Component {
    constructor(props) {
        super(props)
        this.state = {
            showLine: false,
        }
        this.bottom = Display.w1(Platform.OS === 'ios' && props.screenH > 700 ? 160 : 130)
    }
    props: {
        phoneList: PropTypes.array,
        imgUrl: PropTypes.string
    }
    componentWillMount() {
        let { isAbleMove } = this.props
        this._panResponder = PanResponder.create({
            // 要求成为响应者,外部封装一层解决手势冲突
            onStartShouldSetPanResponder: (evt, gestureState) => true,
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onMoveShouldSetPanResponder: (evt, gestureState) => true,
            onMoveShouldSetPanResponderCapture: (evt, gestureState) => true,
            onPanResponderTerminate: (evt, gestureState) => {
                if (this.refFlatList) {
                    this.refFlatList.setNativeProps({
                            scrollEnabled: true
                        }
                    );
                }
                if (this.refReshControl && Platform.OS === 'android') {
                    this.refReshControl.setNativeProps({
                            enabled: true
                        }
                    );
                }
                api.save('MerchantClertInvateBtnY', this.bottom);
            },

            onShouldBlockNativeResponder: (evt, gestureState) => {
                return true;
            },
            onPanResponderGrant: (evt, gestureState) => {
                this.lastDy = 0;
                this.touchState = false;
                if (this.refFlatList) {
                    this.refFlatList.setNativeProps({
                            scrollEnabled: false
                        }
                    );
                }
                if (this.refReshControl && Platform.OS === 'android') {
                    this.refReshControl.setNativeProps({
                            enabled: false
                        }
                    );
                }
            },
            onPanResponderMove: (evt, gestureState) => {
                if (!isAbleMove) return
                if(this.refInvateBtn) {
                    let titleHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight() : Display.w1(44);
                    let newBottom = this.bottom - (gestureState.dy - this.lastDy);
                    //不超出顶部
                    if (this.screenH - newBottom - Display.w1(70) - titleHeight < 0) {
                        return;
                    }
                    //不超出底部
                    if (newBottom < 0) {
                        return;
                    }
                    this.bottom = newBottom;

                    this.refInvateBtn.setNativeProps({
                            style: {bottom: this.bottom}
                        }
                    );
                    this.lastDy = gestureState.dy;
                }
                // 如果累计的移动距离小于5 则表示没移动
                if (gestureState.dy < 5 && gestureState.dy > -5){
                    this.touchState = false;
                }else {
                    this.touchState = true;
                }
            },
            onPanResponderTerminationRequest: (evt, gestureState) => true,
            onPanResponderRelease: (evt, gestureState) => {
                if (this.refFlatList) {
                    this.refFlatList.setNativeProps({
                            scrollEnabled: true
                        }
                    );
                }
                if (this.refReshControl && Platform.OS === 'android') {
                    this.refReshControl.setNativeProps({
                            enabled: true
                        }
                    );
                }
                // 点击操作
                if (!this.touchState) {
                    this.btnCallPhone()
                }
                api.save('MerchantClertInvateBtnY', this.bottom);
            }
        })
    }
    render() {
        const { phoneList, imgUrl, showLine } = this.props
        if (phoneList && imgUrl && phoneList.length > 0) {
            return (
                <React.Fragment>
                    <View
                        {...this._panResponder.panHandlers}
                        ref={(ref)=>this.refInvateBtn = ref}
                        style={[comStyle.flexColumnCenter, curStyles.container, {bottom: this.bottom}]}>
                        <View style={curStyles.imgCard}>
                            <Image  style={curStyles.imgBox} source={api.toSource(imgUrl)}/>
                        </View>
                        <View style={[curStyles.bottomBox, comStyle.flexRow]}>
                            <Image  style={curStyles.iconBox} source={require('../images/newicon_call.png')}/>
                            <TextView style={[curStyles.nameFont]}>
                                项目联系人
                            </TextView>
                        </View>
                    </View>
                    {
                        showLine?
                            <PopupWindow visible={this.state.showLine} mOpacity={1}
                                         backgroundColor="#40404030">
                                <View style={[styles.absolute, {width:constant.WINDOW.width, bottom: 0}]}>
                                    <DropDownMenu callback={this.showLineOff} mText = {phoneList} timeOut={300}>
                                    </DropDownMenu>
                                </View>
                            </PopupWindow>: null
                    }
                </React.Fragment>
            )
        } else {
            return (<View/>)
        }

    }
    btnCallPhone = () => {
        if (this.props.phoneList.length == 1) {
            this.callPhone(this.props.phoneList[0]);
        } else if (this.props.phoneList.length > 0) {
            this.showLine();
        }
    }
    callPhone = (phone) => {
        Linking.canOpenURL("tel:"+phone).then(supported => {
            if (supported) {
                return Linking.openURL("tel:"+phone);
            }
        }).catch((err) => {
        });
    }
    showLine = () =>{
        this.setState({showLine:true});
    }
}
const curStyles = StyleSheet.create({
    container: {
        width: Display.w1(87),
        height: Display.w1(75),
        position: 'absolute',
        right: Display.w1(10),
        // top: Display.w1(400),
        shadowColor: '#dddddd',
        shadowOffset: {h: 10, w: 10},
        shadowRadius: 3,
        shadowOpacity: 0.8
    },
    imgCard: {
        borderRadius: Display.w1(48),
        borderWidth: Display.w1(4),
        borderStyle: 'solid',
        borderColor: 'white',
        overflow: 'hidden'
    },
    imgBox: {
        width: Display.w1(48),
        height: Display.w1(48),
    },
    nameFont: {
        fontSize: 11,
        color: 'white',
        marginTop: Display.w1(2)
    },
    bottomBox: {
        width: Display.w1(77),
        height: Display.w1(24),
        justifyContent: 'center',
        backgroundColor: mainColor,
        borderRadius: Display.w1(12),
        marginTop: -Display.w1(8)
    },
    iconBox: {
        width: Display.w1(11),
        height: Display.w1(11),
        marginRight: Display.w1(2)
    }
})
