import React from 'react'
import {View, Animated, Text, TouchableOpacity, StyleSheet} from 'react-native'
import PropTypes from 'prop-types'

import styles from "../../../core/styles"
import comStyles from "../../../core/styles";
import StickyHeader from "../../../component/StickyHeader";
import Display from "../../../core/Display";
import TextView from "../../../component/TextView";

export default class TempListScreen extends React.PureComponent {

    static defaultProps = {
        currentTabsIndex: 0,
        getTabsIndex: null
    }

    props: {
        currentTabsIndex: PropTypes.number,
        getTabsIndex: PropTypes.fun
    }

    constructor(props) {
        super(props)
        this.state = {
            scrollY: new Animated.Value(0),
            headHeight: -1,
        }
    }

    render() {
        const { ableChangeComponents, onScroll, tagsList, currentTabsIndex } = this.props
        return (
            <Animated.ScrollView
                style={styles.flex}
                ref={scrollRef => {
                    this.refClerk = scrollRef
                    this.props.propsRef(scrollRef)
                }
                }
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: this.state.scrollY } } }],
                    {
                        useNativeDriver: true,
                        listener: event => {
                            onScroll(event)
                            // this._onScroll(event)
                        }
                    }
                )}
            >
                <View onLayout={(e) => {
                    let { height } = e.nativeEvent.layout
                    this.setState({ headHeight: height }) // 给头部高度赋值
                }}>
                    {
                        (ableChangeComponents && ableChangeComponents()) || <View>
                            <Text style={curStyles.content}>暂无</Text>
                        </View>
                    }
                </View>

                {this._menuesView()}
                {
                    tagsList && tagsList[currentTabsIndex]()
                }
            </Animated.ScrollView>
        )
    }
    _menuesView = () => {
        const { headHeight, scrollY } = this.state
        const { stoickyNames } = this.props

        if (!stoickyNames.length) {
            return null
        }
        const Array = stoickyNames

        return (
            <StickyHeader
                stickyHeaderY={headHeight}
                stickyScrollY={scrollY}
            >
                <View style={[styles.line, styles.justifyAround, curStyles.menuseBox]}>
                    {Array.map((tab, i) => this._StickyButtonView(tab, i))}
                </View>
            </StickyHeader>
        )
    }

    _StickyButtonView = (name, index) => {
        const { currentTabsIndex, getTabsIndex } = this.props

        return (
            <TouchableOpacity
                key={index}
                style={[comStyles.centerView, comStyles.flex, { paddingRight: Display.w1(25), paddingTop: Display.w1(8) }]}
                onPress={() => getTabsIndex(index)}>
                <TextView style={[{
                    fontSize: currentTabsIndex === index ? 16 : 14,
                    color: "#37424D",
                    fontWeight: currentTabsIndex === index ? 'bold' : 'normal'
                }]}>
                    {name}
                </TextView>
                <View style={{
                    marginTop: Display.w1(6),
                    height: Display.w1(4),
                    width: Display.w1(20),
                    borderRadius: 5,
                    backgroundColor: currentTabsIndex === index ? "#37424D" : "transparent"
                }} />
            </TouchableOpacity>
        )
    }
}

const curStyles = StyleSheet.create({
    menuseBox: {
        backgroundColor: 'white'
    },
    content: {
        height: 1260,
        textAlign: "center",
        alignItems: 'center',
        backgroundColor: 'pink',
        lineHeight: 260
    },
})