import React, { PureComponent } from 'react';
import {
    DeviceEventEmitter,
    View, StatusBar, Platform
} from "react-native";

//tab路由跳转，接收navigation 处理tab跳转

class SwitchNavigate extends PureComponent<{}> {
    constructor(props) {
        super(props);
    }

    static defaultProps = {
        navigation: null,
    };
    props: {
        navigation: any,
    };

    componentDidMount() {
        this.jumpTab = DeviceEventEmitter.addListener('TabJump', this.jumpMainHomeFuc)
    }

    componentWillUnmount() {
        this.jumpTab && this.jumpTab.remove();
    }

    changeStatusBar = (e) => {
        if (Platform.OS === 'android') {
            if (e.tabName === 'MyBusinessCardList') {
                StatusBar.setBarStyle("dark-content")
            }
            else if (e.tabName === 'MainMine' && global_StatusBarColor) {
                global_StatusBarColor === 'light' ?
                    StatusBar.setBarStyle("light-content") :
                    StatusBar.setBarStyle("dark-content")
            }
        }
    }
    //监听tab跳转
    jumpMainHomeFuc = (e) => {
        if (e && e.tabName && this.props.navigation) {
            this.changeStatusBar(e)
            this.props.navigation.navigate(e.tabName)
        }
    }

    render() {
        return (
            <View />
        );
    }
};

export default SwitchNavigate;