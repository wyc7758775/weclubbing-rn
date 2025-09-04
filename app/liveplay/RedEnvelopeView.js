import React,{PureComponent} from "react";
import {
    View,
    Image,
    TouchableOpacity,
    Platform,
} from "react-native";
import styles from "../core/styles"
import press from "../core/press"
import Toast from "react-native-root-toast";
import api from "../core/api"
import TextView from "../component/TextView";
import Display from "../core/Display";
import constant
    from "../core/constant";

class RedEnvelopeView extends PureComponent<{}> {
    constructor(props) {
        super(props);

        this.state={
            gift_hidden:1,
        }
    }

    static defaultProps = {
        clickredMoney: null,
        curOrt: 'PORTRAIT', //默认竖屏 //LANDSCAPE
    };

    props: {
        clickredMoney: PropTypes.func,
        curOrt: PropTypes.string,
    };

    componentDidMount() {
        if (constant.SERVER_NAME_H5 == "test") {
            this.setState({gift_hidden: 0});
        }else {
            api.configVars(this.configVarsSuccess, this.configVarsError);
        }
    }

    componentWillMount() {

    }

    componentWillUnmount() {

    }

    configVarsSuccess = (status, resultCode, message, data) => {
        if (data && data.gift_hidden != null && data.gift_hidden != undefined) {
            if (Platform.OS === "ios" && api.d.event_hidden == 1) {
                this.setState({gift_hidden: 1})
            }else {
                let hidden = parseInt(data.gift_hidden);
                this.setState({gift_hidden: hidden});
            }
        } else {
            this.setState({gift_hidden: 1});
        }
    }

    configVarsError = (status, resultCode, message, data) => {
        this.setState({gift_hidden: 1});
    }

    render() {
        return (
            <View>
                {
                    this.state.gift_hidden != null && this.state.gift_hidden != undefined && this.state.gift_hidden == 0 ?
                        <TouchableOpacity
                            onPress={press.onPress(this.props.clickredMoney)}
                            style={[styles.centerView, {
                                width: Display.w1(50),
                                height: Display.w1(36),
                            }]}>
                            <Image
                                source={require("../img/huanxinIM/home-money.png")}
                                style={{
                                    width: Display.w1(32),
                                    height: Display.w1(32)
                                }}/>
                        </TouchableOpacity>:null
                }
            </View>
        )
    }

}

export default RedEnvelopeView;
