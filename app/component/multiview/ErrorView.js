/**
 * Created by Lcs on 2017/5/19.
 */
import React from 'react';
import {
    StyleSheet,
    Image,
    View,
    Text,
    ViewPropTypes,
    TouchableOpacity
} from 'react-native';

const ColorPropType = require('ColorPropType');

import Common from './constants';
import PropTypes from 'prop-types';
import Display from "../../core/Display";
import press from '../../core/press';

class ErrorView extends React.PureComponent {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        imgSource: require('./errorImg1.png'),
        title: "数据加载错误!",
        backgroundColor: Common.Color.background_native,
    };

    props: {
        onPress: PropTypes.func,
        title: PropTypes.string,
        textStyle: Text.propTypes.style,
        buttonStyle: ViewPropTypes.style,
        disabled: PropTypes.bool,
    };

    props: {
        onPress: PropTypes.func,
        imgSource: Image.propTypes.source,
        title: PropTypes.string,
        btnText: PropTypes.string,
        textStyle: Text.propTypes.style,
        buttonStyle: ViewPropTypes.style,
        backgroundColor: ColorPropType,
    };

    _onPress = () => {
        if(this.props.onPress){
            this.props.onPress();
        }
    };

    render() {
        let hasTx = this.props.title && (this.props.title !== "");
        return (
                <View style={[styles.container, {backgroundColor: this.props.backgroundColor}]}>
                    <TouchableOpacity onPress={press.onPress(this._onPress)} activeOpacity={0.9}>
                        <View style={[styles.center, styles.middle]}>
                            <Image resizeMode='stretch' source={this.props.imgSource} style={{height:Display.w(800), width: Display.w(800),}}/>
                        </View>
                    </TouchableOpacity>
                    <View style={[styles.line,styles.center,styles.middle,styles.flex]}>
                        {hasTx ? <Text style={[styles.text_desc, this.props.textStyle]}>{this.props.title}</Text> : null}
                    </View>
                </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        paddingTop: Common.window.height / 5,
        alignItems: "center",
    },
    btnContainer: {
        height: 39,
        justifyContent: 'center',
        alignItems: 'center',
        width: 140,
        borderColor: Common.Color.text_red,
        borderRadius: 3,
        borderWidth: 0.6,
    },
    text_desc: {
        fontSize: 14,
        color: Common.Color.text_import9,
        marginBottom: 25,
    },
    btn_text_style: {
        fontSize: 17,
        color: Common.Color.text_red,
    },

});

export default ErrorView;