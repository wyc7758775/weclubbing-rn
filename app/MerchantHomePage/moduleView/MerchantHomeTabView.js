import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {
    View,
    Image,
    TouchableOpacity,
} from "react-native";

import styles from "../../core/styles";
import Display from "../../core/Display";
import press from "../../core/press";

import TextView from "../../component/TextView";

class MerchantHomeTabView extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            curTabIndex:0,
        }
    }

    static defaultProps = {
        onPressChangeTab: null,
        height: null,
        tabArr:[],
    };

    props: {
        onPressChangeTab: PropTypes.func,
        height: PropTypes.number,
        tabArr: PropTypes.array,
    };

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    changeTab = (index) => {
        if (index == this.state.curTabIndex) {
            return;
        }

        if (this.props.onPressChangeTab) {
            this.props.onPressChangeTab(index);
            this.setState({curTabIndex:index});
        }
    }

    setDefTab = (index) => {
        this.changeTab(index);
    }

    renderTabItemView = (index) => {
        if (!this.props.tabArr[index]) {
            return null;
        }

        let tabItem = this.props.tabArr[index];

        let bIsSelect = this.state.curTabIndex === index;

        return (
            <TouchableOpacity style={[styles.centerView, styles.flex]} key={''+index}
                              onPress={press.onPress(this.changeTab, index)}>
                <View style={[styles.center, styles.middle]}>
                    <TextView style={{
                        fontSize: bIsSelect ? 16 : 14,
                        color: bIsSelect ? global_mainColor.mainColor : global_mainColor.textBlack,
                        fontWeight: bIsSelect ? '500' : null,
                    }}>{tabItem.name}</TextView>
                    <View style={{
                        height: Display.w1(3),
                        width: Display.w1(12),
                        borderRadius: bIsSelect ? 5 : 0,
                        backgroundColor: bIsSelect ? global_mainColor.mainColor : "transparent",
                    }}/>
                </View>
            </TouchableOpacity>
        );
    }

    render() {
        let tabViewArr = [];
        for (let i = 0; i < this.props.tabArr.length; i++) {
            tabViewArr.push(this.renderTabItemView(i))
        }
        return (
            <View style={[styles.editLine, {height: this.props.height, backgroundColor:'#fff'}]}>
                {tabViewArr}
            </View>
        );
    }
}

export default MerchantHomeTabView;
