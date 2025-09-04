import React, { Component } from 'react';
import {View, Text, StyleSheet, Button , Alert,DeviceEventEmitter} from "react-native";
import color from "../component/multiview/color";
import ATong2 from "./xiaoatongTest2"
import NavView from "../core/NavView";
//import AnalyticsUtil from "../AnalyticsUtil";


const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginTop: 88,
        backgroundColor: "aliceblue",
    },
    textStyle: {

        color: "red",
    },
    buttonStyle: {
        backgroundColor: "goldenrod",
        color: "forestgreen",
    },
    buttonContainer: {

        margin: 100,
        backgroundColor: "goldenrod",
    },
});

export default class ATong extends NavView {



    render() {
        return (
            <View style={styles.container}>
                {/* 登录模块 */}
                <Text style={styles.textStyle}>xiaoatong</Text>
                <View style={styles.buttonContainer}>
                    <Button
                        onPress={() => {
                            // Alert.alert('你点击了按钮！');
                            // this.props.navigation.navigate('ATong2', { deviceId: '10010' })

                            // this.openView("SearchHistory");

                            // //AnalyticsUtil.eventCount('search_home_index');
                            this.openView("CustomerData");
                            //
                            // //AnalyticsUtil.eventCount('scan_home_index');
                            // DeviceEventEmitter.emit('NavView', {
                            //     func: 'navigate',
                            //     name: "ATong2",
                            //     options: { inputType: 1 }
                            // });



                        }}
                        title="点我！"
                        color="forestgreen"

                    />
                    <Button
                        onPress={() => {
                            // Alert.alert('你点击了按钮！');
                            // this.props.navigation.navigate('ATong2', { deviceId: '10010' })

                            // this.openView("SearchHistory");

                            // //AnalyticsUtil.eventCount('search_home_index');
                            this.openView("MemberManeger");
                            //
                            // //AnalyticsUtil.eventCount('scan_home_index');
                            // DeviceEventEmitter.emit('NavView', {
                            //     func: 'navigate',
                            //     name: "ATong2",
                            //     options: { inputType: 1 }
                            // });



                        }}
                        title="人员管理！"
                        color="forestgreen"

                    />
                    <Button
                        onPress={() => {
                            // Alert.alert('你点击了按钮！');
                            // this.props.navigation.navigate('ATong2', { deviceId: '10010' })

                            // this.openView("SearchHistory");

                            // //AnalyticsUtil.eventCount('search_home_index');
                            this.openView("SubbranchManeger");
                            //
                            // //AnalyticsUtil.eventCount('scan_home_index');
                            // DeviceEventEmitter.emit('NavView', {
                            //     func: 'navigate',
                            //     name: "ATong2",
                            //     options: { inputType: 1 }
                            // });



                        }}
                        title="分店管理！"
                        color="forestgreen"

                    />
                </View>

            </View>
        );
    }
}
