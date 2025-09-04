/**
 *
 */
import React, { Component } from 'react'
import PropTypes from 'prop-types'
import { Image, TouchableOpacity, View } from "react-native"

import press from '../core/press'
import styles from '../core/styles'
import api from '../core/api'
import TextView from "../component/TextView"
import * as Display from "../core/Display"
import ArrowRight from "../component/ArrowRight"

import { getDataByRole } from './ServiceCore/api'


class ServiceItem extends Component<{}> {

    constructor(props) {
        super(props);

        this.state = {
            list: [],
        };
    }

    static defaultProps = {
        onPress: null,
        data: null,
    };

    props: {
        onPress: PropTypes.func,
        data: any,
    };

    componentDidMount() {
        this.load();
    }

    load = () => {
        if (this.props.data) {

            this.setState({ status: 'loading' })
            const params = {
                index: 1,
                limit: 3,
                filter: null,
                role: null ,
                classify: 'data',
                dataType: null,
                pCode: this.props.data.code,
            }
            console.log('账户问题', params)
            getDataByRole(params, this.loadDataSuccess)
        }
    }

    loadDataSuccess = (status, resultCode, message, data) => {
        console.log('账户结果：', data)
        if (data) {
            let list = this.state.list;
            if (data.list) {
                if (data.index <= 1) {
                    list = data.list;
                } else if (data.list.length) {
                    list = list.concat(data.list);
                }
            }

            this.setState({ list: list });
        }
    }

    render() {
        let data = this.props.data
        let secondTypeName = ""
        if (data) {
            secondTypeName = data.typeName
        } else {
            return null
        }
        let icon = data.icon
        var questionsView = [];
        if (this.state.list && this.state.list.length > 0) {
            if (this.state.list.length > 3) {
                for (var i = 0; i < 3; i++) {
                    var title = "";
                    if (this.state.list[i].title) {
                        title = this.state.list[i].title;
                    }
                    questionsView.push(
                        <TextView ellipsizeMode={"tail"} numberOfLines={1}
                            style={[styles.fontDeep12, { height: "33%" }]} key={"tv" + i}>{title}</TextView>);
                }
            } else {
                for (var i = 0; i < this.state.list.length; i++) {
                    var title = "";
                    if (this.state.list[i].title) {
                        title = this.state.list[i].title;
                    }
                    questionsView.push(
                        <TextView ellipsizeMode={"tail"} numberOfLines={1}
                            style={[styles.fontDeep12, { height: "33%" }]} key={"tv" + i}>{title}</TextView>);
                }
            }
        }

        return (
            <TouchableOpacity onPress={press.onPress(this.props.onPress, this.props.data)}>
                <View style={{ backgroundColor: "#eeeeee", height: Display.w1(2), margin: Display.w1(5) }} />
                <View style={{ height: Display.w1(110) }}>
                    <View style={[styles.line, styles.middle]}>
                        <View style={[styles.line, styles.bottom, styles.center, {
                            marginLeft: Display.w1(15),
                            width: Display.w1(70),
                            height: Display.w1(52)
                        }]}>
                            <View style={[styles.centerView]}>
                                <Image style={{ width: Display.w1(30), height: Display.w1(30) }}
                                    source={api.toSource(icon)} />
                                <View style={[styles.line, styles.middle, { height: Display.w1(14), marginTop: Display.w1(12) }]}>
                                    <TextView ellipsizeMode={"tail"} numberOfLines={1} style={[styles.alignCenter, styles.fontTitle12, { width: Display.w1(60) }]}>{secondTypeName || '数据异常'}</TextView>
                                    <ArrowRight width={Display.w1(6)} height={Display.w1(12)} stroke={'#323232'} />
                                </View>
                            </View>

                        </View>
                        <View style={[styles.container, {
                            height: Display.w1(100),
                            marginLeft: Display.w1(28),
                            marginTop: Display.w1(10)
                        }]}>
                            {
                                questionsView
                            }
                        </View>
                    </View>
                </View>

            </TouchableOpacity>
        );
    }
}
export default ServiceItem;
