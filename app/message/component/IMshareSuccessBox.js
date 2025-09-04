import React, {PureComponent} from "react";
import {
    Dimensions,
    Image,
    Modal,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../core/styles";
import Display from "../../core/Display";
import PropTypes from "prop-types";
import TextView from "../../component/TextView";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class IMshareSuccessBox extends PureComponent {

    constructor(props) {
        super(props);
    }

    render() {
        const { visible, returnSharePage, leaveChat } = this.props;
        return (
            <Modal transparent={true}
                   hardwareAccelerated={true}
                   visible={visible}
                   supportedOrientations={['portrait', 'landscape']}
                   animationType={'fade'}
            >
                <View style={[styles.centerView,{flex:1,width:screenW,height:screenH,backgroundColor:"rgba(0,0,0,0.78)"}]}>
                    <View style={[styles.middle,{width:Display.w1(280),height:Display.w1(240),backgroundColor:'#ffffff',borderRadius:12}]}>
                        <View style={[{marginTop:Display.w1(42)}]}>
                            <Image source={require("../../message/image/im_share_send.png")} style ={{ width:Display.w1(60),height:Display.w1(40)}}/>
                        </View>
                        <TextView style={[{fontSize:14,fontWeight:'400',color:'#7e7e7e',marginTop:Display.w1(18)}]} numberOfLines={1}>{'已发送'}</TextView>
                        <View style={styles.flex}/>
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(280),height:Display.w1(50)}]}  onPress={()=>{leaveChat && leaveChat()}}>
                            <TextView style={[styles.fontBlueMin16]} numberOfLines={1}>{'留在当前页'}</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(280),height:Display.w1(50)}]}  onPress={()=>{returnSharePage && returnSharePage()}}>
                            <TextView style={[styles.fontBlueMin16]} numberOfLines={1}>{'返回分享页'}</TextView>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        );
    }
}
IMshareSuccessBox.propTypes = {
    visible:PropTypes.bool,
    returnSharePage:PropTypes.func,
    leaveChat:PropTypes.func,
}
IMshareSuccessBox.defaultProps = {
    visible:false,
    returnSharePage:null,
    leaveChat:null,
}
