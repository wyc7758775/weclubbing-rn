import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import Display from "../../core/Display";
import styles from "../../core/styles";
import TextView from "../../component/TextView";
import PropTypes from "prop-types";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class IMAudioCuesView extends PureComponent {

    constructor(props) {
        super(props);
    }

    render() {
        const { showMicrophone, audioType, showShort } = this.props;
        return(
            <View>
                {
                    showMicrophone ?
                        <View style={[styles.absolute,styles.centerView,{
                            marginLeft:screenW/2-Display.w1(160)/2,
                            marginTop:screenH/2-Display.w1(120),
                        }]}>
                            <View style={[styles.centerView,{
                                width:Display.w1(160),
                                height:Display.w1(160),
                                backgroundColor:audioType ? '#ed4e4f' : '#000000',
                                opacity:0.8,
                                borderRadius:26,
                            }]}></View>
                            <View style={[styles.absolute,styles.centerView,{
                                width:Display.w1(160),
                                height:Display.w1(160),
                            }]}>
                                <View style={styles.centerView}>
                                    <Image source={require("../../img/huanxinIM/VoiceBroadcast04.gif")} style ={{ width:Display.w1(60),height:Display.w1(80)}}/>
                                </View>
                                <View style={[styles.centerView,{marginTop:Display.w1(15)}]}>
                                    <TextView style={[{fontSize:14,fontWeight:'500',color:'#ffffff'}]} numberOfLines={1}>{audioType ? '松开 取消':'松开 发送'}</TextView>
                                </View>
                            </View>

                        </View> : null
                }
                {
                    showShort?
                        <View style={[styles.absolute,styles.centerView,{
                            marginLeft:screenW/2-Display.w1(180)/2,
                            marginTop:Display.w1(150),
                            width:Display.w1(180),
                            height:Display.w1(180),
                            borderRadius:5,
                            backgroundColor:'#323232',
                        }]}>
                            <View style={styles.line}>
                                <View style={{marginRight:Display.w1(10)}}>
                                    <Image source={require("../../img/huanxinIM/speakTooShort.png")} style ={{ width:Display.w1(60),height:Display.w1(60)}}/>
                                </View>
                            </View>
                            <View style={[styles.centerView,{marginTop:Display.w1(30)}]}>
                                <TextView style={[{fontSize:14,fontWeight:'500',color:'#ffffff'}]} numberOfLines={1}>{'说话时间太短'}</TextView>
                            </View>
                        </View> : null
                }
            </View>
        );
    }
}
IMAudioCuesView.propTypes = {
    showMicrophone:PropTypes.bool,
    audioType:PropTypes.bool,
    showShort:PropTypes.bool,
}
IMAudioCuesView.defaultProps = {
    showMicrophone:false,
    audioType:false,
    showShort:false,
}
