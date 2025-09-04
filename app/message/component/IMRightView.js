import React, {PureComponent} from "react";
import {
    DeviceEventEmitter,
    Image,
    Linking,
    TouchableOpacity,
    View
} from "react-native";
import styles from "../../core/styles";
import Display from "../../core/Display";
import IndustryConstant from "../../industry/IndustryConstant";
import PropTypes from "prop-types";

export default class IMRightView extends PureComponent {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        kfName:'',
        phoneList:[],
        sessionInfo:null,
        gotoIntoTheShop:null,
        showLine:null
    };

    props : {
        kfName:PropTypes.string,
        phoneList:PropTypes.array,
        sessionInfo:PropTypes.object,
        gotoIntoTheShop:PropTypes.func,
        showLine:PropTypes.func,
    };

    btnCallPhone = () => {
        const { phoneList } = this.props;
        if (phoneList.length == 1) {
            this.callPhone(phoneList[0]);
        }else if (phoneList.length > 0) {
            this.showLine();
        }
    }

    showLineOff = (line) =>{
        const { phoneList } = this.props;
        if (phoneList.length > 0 && phoneList[line]) {
            this.callPhone(phoneList[line]);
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

    //打电话
    showLine = () =>{
        const { showLine } = this.props;
        showLine && showLine();
    }

    gotoIntoTheShop = () => {
        const { sessionInfo } = this.props;
        if (sessionInfo && sessionInfo.userId && sessionInfo.merchantCode){
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"GuideRealEstate", options:{userId:sessionInfo.userId, code:sessionInfo.merchantCode}});
        }
    }

    render() {
        const { phoneList, kfName, sessionInfo } = this.props;
        return(
            <View style={[styles.middle,styles.line]}>
                {
                    phoneList.length > 0 ?
                        <TouchableOpacity style={[styles.centerView,{marginRight:Display.w1(kfName != IndustryConstant.Customer_NAME ? 7 : 20)}]} onPress={()=>{this.btnCallPhone()}}>
                            <Image source={require("../../message/image/IMtelephone01.png")} style ={{ width:Display.w1(19),height:Display.w1(20)}}/>
                        </TouchableOpacity> : null
                }
                {
                    kfName != IndustryConstant.Customer_NAME  && sessionInfo && sessionInfo.merchantType && sessionInfo.merchantType != '365'?
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(40),height:Display.w1(20),marginRight:Display.w1(14)}]} onPress={()=>{this.gotoIntoTheShop()}}>
                            <Image source={require("../../message/image/storeIcon.png")} style ={{ width:Display.w1(19),height:Display.w1(20)}}/>
                        </TouchableOpacity>:null
                }
            </View>
        );
    }
}
