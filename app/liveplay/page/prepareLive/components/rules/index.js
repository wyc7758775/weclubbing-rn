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
export default class LiveRules extends PureComponent {

    constructor(props) {
        super(props);
        this.state = {
            inviteStatus:true,
        }

    }

    componentDidMount() {}

    openRules = () => {

    }

    render() {
        const { exitOnPress } = this.props;
        return (
            <View style={[styles.line,{width: screenW, height: Display.w1(21), paddingLeft: Display.w1(24), paddingRight: Display.w1(16)}]}>
                <TouchableOpacity style={[styles.middle, styles.line, {width: Display.w1(68)}]} onPress={()=>{}}>
                    {/*<Image source={require("../../../../../img/huanxinIM/icon_paper.png")} style={{width: Display.w1(16), height: Display.w1(16)}}/>*/}
                    {/*<TextView style={[{fontSize: 12, color: '#ffffff', marginLeft: 4}]}>直播规则</TextView>*/}
                </TouchableOpacity>
                <View style={styles.flex}/>
                <TouchableOpacity style={{width: Display.w1(21), height: Display.w1(21)}} onPress={exitOnPress}>
                    <Image source={require("../../image/icon_close.png")} style={{width: Display.w1(21), height: Display.w1(21)}}/>
                </TouchableOpacity>
            </View>
        );
    }
}

LiveRules.propTypes = {
    exitOnPress: PropTypes.func,
}

LiveRules.defaultProps = {
    exitOnPress: null,
}
