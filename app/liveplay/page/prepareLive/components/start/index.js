import {
    DeviceEventEmitter,
    Dimensions,
    Image,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import React, {PureComponent} from "react";
import liveApi from "../../../../service";
import styles from "../../../../../core/styles";
import Display from "../../../../../core/Display";
import TextView from "../../../../../component/TextView";
import PropTypes from "prop-types";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class LiveStartButton extends PureComponent {

    constructor(props) {
        super(props);
        this.state = {
            inviteStatus:true,
        }

    }

    componentDidMount() {}

    render() {
        const { openLive, skipSet } = this.props;
        return (
            <View style={[styles.centerView, {width: screenW, height: Display.w1(100), marginTop: Display.w1(80)}]}>
                <TouchableOpacity style={[styles.centerView, {width: Display.w1(192), height: Display.w1(48), borderRadius: Display.w1(24), backgroundColor:global_mainColor.mainColor}]} onPress={()=>{openLive && openLive()}}>
                    <TextView style={[{fontSize: 14, color: '#ffffff'}]}>开始直播</TextView>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.centerView]} onPress={()=>{skipSet &&skipSet()}}>
                    <TextView style={[{fontSize: 12, color: '#ffffff',marginTop: Display.w1(20), marginBottom: Display.w1(10)}]}>跳过设置直接开播将使用历史选项</TextView>
                </TouchableOpacity>
                {/*<TouchableOpacity onPress={()=>{this.openRules()}}>*/}
                {/*    <View style={[styles.line, styles.middle,{marginBottom: Display.w1(10)}]}>*/}
                {/*        <Image source={require("../../image/icon_not_selected.png")} style={{width: Display.w1(16), height: Display.w1(16)}}/>*/}
                {/*        <TextView style={[{fontSize: 12, color: '#ffffff', marginLeft: 4}]}>已阅读相关协议</TextView>*/}
                {/*    </View>*/}
                {/*</TouchableOpacity>*/}
            </View>
        );
    }
}

LiveStartButton.propTypes = {
    openLive: PropTypes.func,
    skipSet: PropTypes.func,
}

LiveStartButton.defaultProps = {
    openLive: null,
    skipSet: null,
}
