
import React from 'react';
import {View} from "react-native";
import NavView from "../core/NavView";
import TitleBar from "../component/TitleBar";
import styles from "../core/styles";
import Display from "../core/Display";
import {createMaterialTopTabNavigator} from "react-navigation";
import WalletSettlementWithdrawalCompany from "./WalletSettlementWithdrawalCompany";
import MainTaskTabLabel from "../MainTaskTabLabel";
import WalletSettlementWithdrawalPerson from "./WalletSettlementWithdrawalPerson";
import util from "../core/util"
const iphoneXBottom = util.iphoneBottomHeight()

class WalletSettlementWithdrawal extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:"content",
            data:null,
            selected:0,
        };
    }

    componentDidMount() {
    }
    componentWillUnmount(){
        // 移除监听
    }
    render() {

        let TabSettlement = createMaterialTopTabNavigator(
            {
                UnPay: {
                    screen: WalletSettlementWithdrawalCompany,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel: ({tintColor}) => {return <MainTaskTabLabel tintColor={tintColor} message="none" label='企业提现' />},
                    }
                },
                UnUsed: {
                    screen: WalletSettlementWithdrawalPerson,
                    initialRouteParams : this.props.navigation.state.params,
                    navigationOptions : {
                        tabBarLabel:  ({tintColor}) => {return <MainTaskTabLabel tintColor={tintColor} message="none" label='个人提现' />},
                    }
                },
            },
            {
                tabBarPosition : 'top',
                animationEnabled : false,
                swipeEnabled : true,
                backBehavior: 'none',
                tabBarOptions : {
                    tintColor : '#ffffff',
                    activeTintColor : global_mainColor.mainColor,
                    activeBackgroundColor : '#DFDFDF',
                    inactiveTintColor : '#ffffff',
                    inactiveBackgroundColor : '#DFDFDF',
                    showIcon : false,
                    showLabel : true,
                    indicatorStyle : {height:0,backgroundColor:global_mainColor.mainColor},
                    style: {backgroundColor: 'transparent',height:Display.w(150),justifyContent: 'center',},
                    labelStyle:{padding:8, margin:8, fontSize:16},
                    tabStyle:{padding:8, margin:0},
                    iconStyle:{width:56, height:56}
                },
            }
        );

        return (
            <View style={[styles.container, {marginBottom: iphoneXBottom}]}>
                <TitleBar leftView={this.getBackView()} titleView={"结算提现"}/>
                <TabSettlement></TabSettlement>
            </View>
        );
    }
}
export default WalletSettlementWithdrawal;
