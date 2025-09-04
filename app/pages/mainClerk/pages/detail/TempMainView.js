import React, { Component } from 'react'
import { View, Dimensions } from 'react-native'
import { createMaterialTopTabNavigator } from 'react-navigation'
import NavView from "../../../../core/NavView"
import styles from '../../../../core/styles'
import Display from '../../../../core/Display'
import TextView from "../../../../component/TextView"

import ProductList from '../../../../clerk/page/clerItem/renders/productList'
import ClerkInfo from '../../../../clerk/page/clerItem/renders/clerkInfo'
import api from "../../../../core/api"

const screenW = Dimensions.get('window').width;

export default class TempMainView extends NavView {
    constructor(props) {
        super(props)
    }
    mainView = () => {
        let currentStyles = true ? { top: Display.w1(76), left: 0 } : {}
        let tabName = 'ProductList'
        const TabMerchant = createMaterialTopTabNavigator(
            {
                ProductList: {
                    screen: ProductList,
                    initialRouteParams: {},
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => {
                            return <MainTaskTabLabel tintColor={tintColor} message="" label='商品列表' />
                        },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
                ClerkInfo: {
                    screen: ClerkInfo,
                    initialRouteParams: {},
                    navigationOptions: {
                        tabBarLabel: ({ tintColor }) => {
                            return <MainTaskTabLabel tintColor={tintColor} message="msgCenter_unread_agentSellPriceChangeCount" label='企业动态' />
                        },
                        tabBarOnPress: this.tabBarOnPress,
                    }
                },
            },
            {
                initialRouteName: tabName,
                tabBarPosition: 'top',
                animationEnabled: true,
                swipeEnabled: true,
                backBehavior: 'none',
                tabBarOptions: {
                    allowFontScaling: false, // IOS屏蔽系统字体大小设置
                    tintColor: '#ffffff',
                    activeTintColor: '#37424D',
                    activeBackgroundColor: '#a0a0a0',
                    inactiveTintColor: '#ffffff',
                    inactiveBackgroundColor: '#a0a0a0',
                    showIcon: false,
                    showLabel: true,
                    indicatorStyle: { height: 0 },
                    style: { backgroundColor: 'transparent', height: Display.w1(36), justifyContent: 'center', },
                    labelStyle: { padding: 0, margin: 0, fontSize: 14 },
                    tabStyle: { padding: 0, margin: 0, height: Display.w1(36) },
                },
            }
        )
        return (
            <View style={[styles.container]}>
                <TabMerchant />
            </View>
        )
    }
    render() {
        return (this.mainView())
    }
    tabBarOnPress = (e) => {
        console.log(e)
    }
}

class MainTaskTabLabel extends Component<{}> {

    constructor(props) {
        super(props);
        var count = 0;
        if (this.props.message && this.props.message.length > 0) {
            count = api.d[this.props.message];
        }
        this.state = {
            count: count,
        };
    }

    static defaultProps = {
        message: '',
        tintColor: null,
        label: null,
    };

    props: {
        message: PropTypes.string,
        tintColor: any,
        label: any,
    };

    listenerEvent = (e) => {
        try {
            this.setState({ count: e });
        } catch (e) {
        }
    };

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    render() {
        var isActive = false;
        if (this.props.tintColor != "#ffffff") {
            isActive = true;
        }

        return (
            <View style={[styles.line, styles.middle, styles.center, { width: screenW / 2, height: Display.w1(36) }]}>
                {
                    <View style={[styles.centerView, { width: '100%', height: '100%' }]}>
                        <View style={[styles.centerView, { height: Display.w1(36) }]}>
                            <TextView style={{ fontSize: isActive ? 16 : 14, color: isActive ? global_mainColor.mainColor : "#202020" }}>{this.props.label}</TextView>
                            <View style={[styles.absolute, { bottom: 0, height: Display.w1(2), width: Display.w1(16), backgroundColor: isActive ? global_mainColor.mainColor : "#ffffff", borderRadius: 6 }]}></View>
                        </View>
                    </View>
                }

            </View>
        );
    }
}
