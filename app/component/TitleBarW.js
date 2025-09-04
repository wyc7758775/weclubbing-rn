/**
 * 头部搜索框样式
 * Author: 韦斌
 * time: 2020-07-28
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';

import {View, Platform} from "react-native";

import Display from '../core/Display';
import styles from '../core/styles';
import util from '../core/util';
import TextView from "./TextView";
import StatusBar from "./StatusBar";
import StatusBarAndroid from "./StatusBarAndroid";

class TitleBarW extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.Height = 0;
    }

    static defaultProps = {
        titleHeight: 44,
        leftView: null,
        rightView: null,
        backgroundColor: '#ffffff',
        dividerHeight: 1,
        dividerColor: '#eeeeee',

        /**
         * 总体的样式
         * @modifyTime 2020/8/13 11:31
         */
        style: {},

        /**
         * 左边的样式
         * @modifyTime 2020/8/13 11:31
         */
        leftStyle: {},

        /**
         * 右边的样式
         * @modifyTime 2020/8/13 11:30
         */
        rightStyle: {},

        /**
         * 布局的样式
         * @modifyTime 2020/8/13 11:30
         */
        layout: null
    };

    props: {
        titleHeight: PropTypes.number,

        /**
         * 左边视图
         */
        leftView: PropTypes.any,

        /**
         * 右边视图
         */
        rightView: PropTypes.any,

        /**
         * 背景颜色
         * @modifyTime 2020/8/13 11:31
         */
        backgroundColor: PropTypes.string,
        dividerHeight: PropTypes.number,
        dividerColor: PropTypes.string,

        /**
         * 总体样式
         */
        style: PropTypes.any;

        /**
         * 左边样式
         */
        leftStyle: PropTypes.any;

        /**
         * 右边样式
         */
        rightStyle: PropTypes.any;

        /**
         * justifyContent布局方式
         *
         * `layout`有可能的值是:
         *
         * - `'flex-start'` 左对齐
         * - `'flex-end'` 右对齐
         * - `'center'` 居中
         * - `'space-between'` (默认值) - 两端对齐，项目之间的间隔都相等。
         * - `'space-around'` 每个项目两侧的间隔相等。所以，项目之间的间隔比项目与边框的间隔大一倍。
         *
         */
        layout: PropTypes.string;
    };

    checkView = (v, s) => {
        let vv = v;
        if (typeof v == 'string') {
            vv =
                <View style={[styles.middle, styles.center, {width: Display.w1(230)}]}>
                    <TextView numberOfLines={1} style={s}>{v}</TextView>
                </View>;
        }
        return vv;
    }

    _onLayout = (e) => {
        let {height} = e.nativeEvent.layout;
        if (this.Height !== height) {
            this.Height = height;
        }
    }

    getHeight = () => {
        return this.Height;
    }

    render() {
        let padding = Display.w1(16);
        let leftView = this.checkView(this.props.leftView, [{padding: padding}]);
        let rightView = this.checkView(this.props.rightView, [{padding: padding}]);
        let titleHeight = Platform.OS === 'ios' ? this.props.titleHeight + util.iphoneStatusBarHeight() : this.props.titleHeight;

        /**
         * 默认总体的样式
         * @modifyTime 2020/8/13 11:25
         */
        let defaultStyle = {
            backgroundColor: this.props.backgroundColor,
            flexDirection: 'row',
            justifyContent: this.props.layout ? this.props.layout : 'space-around',
            alignItems: 'center'
        }

        /**
         * 左边的样式
         * @modifyTime 2020/8/13 11:26
         */
        let defaultLeftStyle = {
            justifyContent: 'center',
            alignItems: 'center'
        };

        /**
         * 右边的样式
         * @modifyTime 2020/8/13 11:26
         */
        let defaultRightStyle = {
            justifyContent: 'center',
            alignItems: 'center'
        };


        return (
            <View style={[{backgroundColor: this.props.backgroundColor}]} onLayout={this._onLayout}>
                <StatusBarAndroid/>
                <View style={[styles.left0, styles.right0, {height: titleHeight}]}>
                    <StatusBar backgroundColor={this.props.backgroundColor}/>
                    <View style={[defaultStyle, this.props.style]}>
                        <View style={[defaultLeftStyle, this.props.leftStyle]}>
                            {leftView}
                        </View>
                        <View style={[defaultRightStyle, this.props.rightStyle]}>
                            {rightView}
                        </View>
                    </View>
                </View>
            </View>
        );
    }
}

export default TitleBarW;
