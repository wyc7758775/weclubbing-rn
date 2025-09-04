import React, {PureComponent} from 'react';

import {
    Text,
    View,
    ListView,
    TouchableOpacity,
    Image,
} from 'react-native';

import PropTypes from 'prop-types';

import constant from "../../core/constant";
import util from "../../core/util";
import styles from "../../core/styles";
import press from "../../core/press";
import Display from "../../core/Display";
import NavView from "../../core/NavView";

import TextView from "../../component/TextView";

class FloatTitleView extends NavView {

    constructor(props) {
        super(props);

        this.state = {
            bShowFloatTabBar:false,
        };
    }

    static defaultProps = {
        fromClerkStyle:false,
        titleHeight:0,
    };

    props : {
        fromClerkStyle:PropTypes.bool,
        titleHeight:PropTypes.number,
    };

    showTab = (bShow) => {
        if (bShow !== this.state.bShowFloatTabBar) {
            this.setState({bShowFloatTabBar: bShow});
        }
    }

    render () {
        if (!(this.state.bShowFloatTabBar && !this.props.fromClerkStyle)) {
            return null;
        }

        return (
            <View style={[styles.absolute, {top: this.props.titleHeight, backgroundColor: "#ffffff"}]}>
                {this.props.children}
            </View>
        )
    }
}

export default FloatTitleView;
