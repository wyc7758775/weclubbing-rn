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
} from 'react-native';

const ColorPropType = require('ColorPropType');

import NCButton from "./NCButton";
import Common from './constants';
import PropTypes from 'prop-types';
import Display from "../../core/Display";

class EmptyView extends React.PureComponent {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        imgSource: require("./ic_contractlist_empty.png"),
        backgroundColor: Common.Color.background_native,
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
        let hasBtn = this.props.btnText && this.props.btnText !== "";
        return (
            <View style={[styles.container, {backgroundColor: this.props.backgroundColor}]}>
                <Image resizeMode='stretch' source={this.props.imgSource} style={{height:Display.w1(100), width: Display.w1(100),}}/>
                {hasTx ? <Text allowFontScaling ={false} style={[styles.text_desc, this.props.textStyle]}>{this.props.title}</Text> : null}
                {hasBtn ?
                    <NCButton buttonStyle={[styles.btnContainer, this.props.buttonStyle]}
                            onPress={this._onPress}
                            title={this.props.btnText}
                            textStyle={styles.btn_text_style}/> : null
                }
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
        height: 30,
        marginTop:10,
        justifyContent: 'center',
        alignItems: 'center',
        width: 100,
        backgroundColor:Common.Color.text_import9,
        borderColor: Common.Color.text_import9,
        borderRadius: 3,
        borderWidth: 0.6,
    },
    text_desc: {
        fontSize: 14,
        color: Common.Color.text_import9,
        marginBottom: 25,
    },
    btn_text_style: {
        fontSize: 14,
        color: Common.Color.background_native,

    },

});

export default EmptyView;