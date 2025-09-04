/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity} from "react-native";

import TextView from "./TextView";

import constant from "../core/constant";

class DashSecondLine extends Component<{}> {

    constructor(props) {
        super(props);

    }

    componentDidMount() {
    }

    static defaultProps = {
        width:constant.WINDOW.width/5,
        backgroundColor:"#000",
        len:12,
    };

    props : {
        width:any,
        backgroundColor:any,
        len:any,
    };



    render() {
        var len = this.props.len;
        var arr = [];
        for (let i = 0; i < len; i++) {
            arr.push(i);
        }
        return <View style={[ {width: this.props.width,flexDirection: 'row'}]}>
            {
                arr.map((item, index) => {
                    return <TextView style={[ {backgroundColor: this.props.backgroundColor, height: 1,
                        width: 2,
                        marginRight: 2,
                        flex: 1,}]}
                                 key={'dash' + index}> </TextView>
                })
            }
        </View>
    }
}

export default DashSecondLine;