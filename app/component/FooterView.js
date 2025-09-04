import React, {PureComponent} from "react";
import PropTypes from 'prop-types';

import {View, ActivityIndicator} from "react-native";
import styles from "../core/styles";
import TextView from "./TextView";
import ButtonText from "./ButtonSubmit";
import Display from "../core/Display";

class FooterView extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state = {
            isLoad: false,
            isEnd: false,
            refresh: true,
            hidden: 0
        }
    }

    static defaultProps = {
        callback: null,
        color: '#d8d8d8'
    };

    props: {
        callback: PropTypes.func,
        color: PropTypes.string,
    };

    setInit = () => {
        this.setState({refresh: true});
    }

    setLoadding = (load) => {
        this.setState({isLoad: load, refresh: false});
    }

    setEnd = (end) => {
        this.setState({isEnd: end, refresh: false});
    }

    setHidden = () => {
        this.setState({
            hidden: 1
        })
    }

    setLoadClick = (isload) => {
        this.setState({isload: isload, isEnd: false, refresh: false});
    }

    render() {
        const { hidden } = this.state
        var isload = this.state.isLoad;
        var end = this.state.isEnd;
        var refresh = this.state.refresh;
        if (hidden !== 1) {
            return (
                <View style={[styles.line, styles.padding8, styles.middle, styles.center, {height: Display.w(140)}]}>
                    {
                        refresh ?
                            null :
                            <View>
                                {
                                    end ?
                                        <View>
                                            <TextView style={{color: this.props.color, fontSize: 14}}>没有更多了~</TextView>
                                        </View> :
                                        <View>
                                            {
                                                isload ?
                                                    <View style={[styles.line, styles.center, styles.middle]}>
                                                        <ActivityIndicator color={this.props.color}/>
                                                        <TextView style={{
                                                            marginLeft: 8,
                                                            color: this.props.color,
                                                            fontSize: 14
                                                        }}>正在加载...</TextView>
                                                    </View>
                                                    :
                                                    <ButtonText textColor={"#a0a0a0"} backgroundColor={"#f4f4f4"} onPress={this.props.callback}
                                                                labelStyle={{color: this.props.color, fontSize: 14}}
                                                                label={"点击加载更多"}/>
                                            }

                                        </View>
                                }
                            </View>
                    }
                </View>
            )
        } else {
            return (
                <View></View>
            )
        }

    }
}

export default FooterView;
