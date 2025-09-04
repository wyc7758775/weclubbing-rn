import React, {PureComponent} from 'react';
import {
    DeviceEventEmitter,
    Image, StyleSheet,
    TouchableOpacity,
    Platform,
} from "react-native";
import Display from "../../core/Display";
import TextView from "../../component/TextView";
import {NavigationActions, StackActions} from "react-navigation";
import * as api from "../../core/api";
import constant from "../../core/constant";
import NavRouter from "../../pages/mainMine/container/PackRoutes/navRouter";
import {BUSINESS_ROUTERS} from "../../pages/mainMine/assets/contants";

/**
 * 三点组件中的button
 */
class QuickButtom extends PureComponent<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        callBack: null,
        source: '',
        text: '',
        navigation: null,
        name: '',
        popTop: false,
        params: false,
    };

    props: {
        callBack: any,
        source: any,
        text: any,
        navigation: any,
        name: any,
        popTop: any,
        params: any,
    };

    // routers, 有些路由的跳转是需要排队企业的状态和对应的权限
    getNavRouterRef = (ref) => {
        this.businessRoutersRef = ref
    }

    navRouter = ({key, options}) => {
        if (this.businessAutoRouter(key)) return

        let params = options || {}
        DeviceEventEmitter.emit('NavView', {func: 'navigate', name: key, options: params});
    }
    businessAutoRouter = (key) => {
        let isAuto = BUSINESS_ROUTERS.includes(key)
        if (!isAuto) {
            return false
        }
        this.businessRoutersRef && this.businessRoutersRef[`nav${key}`]()
        return true
    }


    navigateCall = () => {
        const {name, navigation, popTop, callBack, params} = this.props;
        if (name && navigation) {
            if (popTop) {
                if (api.d.switchMode == constant.BUSINESS) {
                    DeviceEventEmitter.emit('TabJump', {tabName: 'MyBusinessCardList'});
                } else {
                    DeviceEventEmitter.emit('TabJump', {tabName: 'MainHome'});
                }
                if (Platform.OS == 'android' && NavigationActions) {
                    navigation.dispatch(NavigationActions.popToTop())
                } else {
                    if (StackActions) {
                        navigation.dispatch(StackActions.popToTop())
                    }
                }

            } else {
                this.navRouter({key: name, options: params});
                //DeviceEventEmitter.emit('NavView',{func:'navigate', name:name, options:params});
            }

            if (callBack) {
                callBack();
            }
        }
    }

    render() {
        const {text, source} = this.props;
        return (
            <TouchableOpacity
                style={styles.container}
                onPress={this.navigateCall}>
                <Image source={source}
                       style={styles.icon}
                ></Image>
                <TextView style={{
                    color: '#ffffff',
                    fontSize: 10,
                }}>{text}</TextView>
                <NavRouter getRef={this.getNavRouterRef}/>
            </TouchableOpacity>

        );
    }
};

const styles = StyleSheet.create({
    container: {
        width: Display.w1(50),
        height: Display.w1(50),
        marginRight: Display.w1(30),
        marginTop: Display.w1(12),
        backgroundColor: '#2B2B2B',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',

    },

    icon: {
        tintColor: '#ffffff',
        width: Display.w1(21),
        height: Display.w1(21),
    },

})

export default QuickButtom;