/**
 * Created by ruby on 2017/8/28.
 * @description 腾讯互动直播渲染层
 * @copyright learnta inc.
 */
import  React, {Component} from 'react'
import {
    requireNativeComponent,
    View
} from 'react-native'
import styles
    from "../core/styles";

const NativeView = requireNativeComponent('SignWithApple');
export default class LoginAppleView extends Component {
    constructor() {
        super(...arguments);
    }

    render() {
        return (
            <View style={[styles.line]}>
                <NativeView
                    style={this.props.style}
                    onClick={(info)=>{
                        this.props.onClick(info);
                    }}
                >
                </NativeView>
            </View>

        )
    }
}

LoginAppleView.propTypes = {
    ...View.propTypes
};


