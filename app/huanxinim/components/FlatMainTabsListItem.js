import React, { Component } from 'react'
import {
    View,
    TouchableOpacity, Image, DeviceEventEmitter
} from 'react-native';
import styles from "../../core/styles";
import * as Display from "../../core/Display";
import press from "../../core/press";
import TextView from "../../component/TextView";

export default class FlatMainTabsListItem extends Component {
    constructor(props) {
        super(props);
    }
    render() {
        let data = this.props.data
        if (data) {
            var item = data.item;
            if (item.selcted) {
                return (
                    <TouchableOpacity
                            activeOpacity={0.9}
                            style={[styles.middle, styles.center, { backgroundColor: "#f8f8f8", width: Display.w1(84), height: Display.w1(44) }, {
                                borderTopRightRadius: 3,
                                borderBottomRightRadius: 3,
                                shadowColor: "rgba(0, 0, 0, 0.16)",
                                shadowOffset: {
                                    width: 0,
                                    height: 1
                                },
                                shadowRadius: 2,
                                shadowOpacity: 1,
                                elevation: 5,
                            }]}
                            onPress={press.onPress(this.props.btnSortMainTag, data.index)}>
                            <View style={[styles.middle, { width: Display.w1(75), borderLeftWidth: 2, borderColor: '#2E6DFF'}]}>
                                <TextView numberOfLines={1} style={[{fontSize: 12, color: '#2E6DFF'}]}>{item.name}</TextView>
                            </View>
                        </TouchableOpacity>

                )
            } else {
                return (
                    <TouchableOpacity
                            activeOpacity={0.9}
                            style={[styles.middle, styles.center, { backgroundColor: "#ffffff", width: Display.w1(84), height: Display.w1(44) }]}
                            onPress={press.onPress(this.props.btnSortMainTag, data.index)}>
                            <View style={[styles.middle, { backgroundColor: "#ffffff", width: Display.w1(75) }]}>
                                <TextView numberOfLines={1} style={{ fontSize: 12, color: '#858C96' }}>{item.name}</TextView>
                            </View>
                        </TouchableOpacity>
                )
            }
        }
    }
}
