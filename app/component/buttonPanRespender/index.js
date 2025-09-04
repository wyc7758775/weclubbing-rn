import React, { Component } from 'react'
import PropTypes from 'prop-types'
import {
    View, Image, DeviceEventEmitter, Platform, TouchableOpacity, Text, Linking, FlatList, RefreshControl, StatusBar, ImageBackground, PanResponder
} from 'react-native'
import Toast from "react-native-root-toast"
import styles from "../../core/styles"
import Display from "../../core/Display"
import TextView from '../../component/TextView'
import util from "../../core/util"
import api from "../../core/api"


export default class ButtonResponder extends Component {
    constructor(props) {
        super(props)
        this.bottom = Display.w1(Platform.OS === 'ios' && props.screenH > 700 ? 160 : 130);
    }
    static defaultProps = {
        externView: <TextView>骚q起来</TextView>
    }
    props : {
        externView: PropTypes.any,
    }

    componentWillMount() {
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
                if(this.refInvateBtn) {
                    let titleHeight = Platform.OS === 'ios' ? util.iphoneStatusBarHeight() : Display.w(StatusBarTextColor.BAR_HEIGHT);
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
                //点击操作
                if (!this.touchState) {
                    // this.btnInvateSalesMan();
                    console.log('释放按钮')
                }
                api.save('MerchantClertInvateBtnY', this.bottom);
            }
        })
    }
    render () {
        const { externView } = this.props
        return (
            <View {...this._panResponder.panHandlers} ref={(ref)=>this.refInvateBtn = ref} 
            style={[styles.absolute,styles.centerView,
            {
                bottom: this.bottom,
                right: Display.w1(15),
                width: Display.w1(70),
                height:Display.w1(70),
            }]}>
                { externView }
            </View>
        )
    }
}