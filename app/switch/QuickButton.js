import React, {PureComponent} from 'react';
import {
    Image,
    TouchableOpacity,
} from "react-native";
import Display from "../core/Display";
/**
 * 三点点击组件
 */
class QuickButton extends PureComponent<{}> {

    constructor(props) {
        super(props);
    }
    static defaultProps = {
        callBack:null,
        paddingRight:Display.w1(16),
        tintColor:'#323232'
    };

    props : {
        callBack:any,
        paddingRight:any,
        tintColor:any,
    };

    render() {
        return (
            <TouchableOpacity
                style={{
                    paddingBottom:Display.w1(10),
                    paddingTop:Display.w1(10),
                    paddingLeft:Display.w1(16),
                    paddingRight:this.props.paddingRight,
                }}
                onPress={this.props.callBack}>
                <Image
                    source={require('./img/dot.png')}
                    style={{
                        tintColor:this.props.tintColor,
                        width:Display.w1(20),
                        height:Display.w1(20),
                    }}>
                </Image>
            </TouchableOpacity>
        );
    }
};

export default QuickButton;