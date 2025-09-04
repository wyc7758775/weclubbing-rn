import React,{Component} from "react";
import {View,TouchableOpacity} from "react-native";
import styles from "../core/styles";
class GraphicVerificationCode extends Component<{}> {
    constructor(props) {
        super(props);
        this.state={
            dialogShow: false,
            title:'',
            content:'',
        }

    }
    static defaultProps = {
        confirmCallback:null,
    };
    props : {
        confirmCallback:PropTypes.func,
    };

    showCode = () =>{

    }
    render() {
        return (
        <View style={[styles.container]}>
            <View>

            </View>
        </View>
        );
    }
}
export default GraphicVerificationCode;