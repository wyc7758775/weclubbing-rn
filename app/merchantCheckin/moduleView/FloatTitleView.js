import React, {PureComponent} from 'react';

import {
    View,
    TouchableOpacity, Dimensions,
} from 'react-native';

import PropTypes from 'prop-types';
import styles from "../../core/styles";
import NavView from "../../core/NavView";
import TitleBar from "../../component/TitleBar";
import QuickButton from "../../switch/QuickButton";

const screenW = Dimensions.get('window').width;

class FloatTitleView extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            titleBgColor: "#ffffff00",
            titleTextColor:'white',
            isWhite:true,
        };
    }

    static defaultProps = {
        quickBtnOnPress:null,
    };

    props : {
        quickBtnOnPress:PropTypes.func,
    };

    render () {
        return (
            <View style={[styles.absolute, {top: 0, width:screenW, backgroundColor: this.state.titleBgColor}]}>
                <TitleBar leftView={this.getBackView(this.state.titleTextColor == 'white' ? 'bgWhite' : null)}
                          titleColor={this.state.titleTextColor == 'white' ? '#ffffff' : '#37424D'}
                          backgroundColor={'transparent'} titleView={'升级企业'}
                          rightView={
                              <QuickButton callBack={this.props.quickBtnOnPress} tintColor={this.state.titleTextColor == 'white' ? '#ffffff' : '#37424D'}/>
                          }
                />
            </View>
        )
    }
}
export default FloatTitleView;
