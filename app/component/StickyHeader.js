import * as React from 'react'
import {StyleSheet, Animated, View} from "react-native"

import Display from '../core/Display'

/**
 * 滑动吸顶效果组件
 * @export
 * @class StickyHeader
 */
export default class StickyHeader extends React.Component {

    static defaultProps = {
        stickyHeaderY: -1,
        stickyScrollY: new Animated.Value(0),
        extraHeaderHeight: 0,
    };

    constructor(props) {
        super(props);
        this.state = {
            stickyLayoutY: 0,
        };
    }

    // 兼容代码，防止没有传头部高度
    _onLayout = (event) => {
        this.setState({
            stickyLayoutY: event.nativeEvent.layout.y,
        });
    };

    render() {
        const {stickyHeaderY, stickyScrollY, children, style, extraHeaderHeight} = this.props
        const {stickyLayoutY} = this.state
        let y = stickyHeaderY !== -1 ? (stickyHeaderY - extraHeaderHeight) : stickyLayoutY
        const translateY = stickyScrollY.interpolate({
            inputRange: [-1, 0, y, y + 1],
            outputRange: [0, 0, 0, 1],
        });
        return (
            <Animated.View
              onLayout={this._onLayout}
              style={
                [
                  style,
                  styles.container,
                  {transform: [{translateY}]}
                ]}
            >
              {children}
            </Animated.View>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        zIndex: 100
    },
})