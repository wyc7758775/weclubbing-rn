/**
 *
 */
import React, {PureComponent} from 'react';
import {View} from "react-native";
import Display from "../core/Display";
import PropTypes from 'prop-types';
import styles from "../core/styles";
import TextView from "../component/TextView";
import MerchantProductTimer from "../MerchantProductTimer";
import util from "../core/util";
import {connect} from "react-redux";
import productUtil from "./ProductUtil";

/**
 * 秒杀倒计时
 */
class ProductCountDownView extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state={
            discountIsEnd:false,
            isEndTimeAfterYear:false,
        }
    }

    componentDidMount() {
        let endTime = new Date().getTime() + 1000 * 65
        this.timerMiaosha = setInterval(() => {
            let nowTime = new Date().getTime();
            if (nowTime >= endTime) {
                this.timerMiaosha && clearTimeout(this.timerMiaosha);
            }
            let str = util.getEndTimeSrt(endTime).strEndTime;
            this.setState({miaoshaTime: str})
        }, 1000)
    }

    componentWillUnmount() {
        this.timerMiaosha && clearTimeout(this.timerMiaosha);
    }

    static defaultProps = {
        data:null,
    };

    props : {
        data:any,
    };

    render() {
        return <TextView style={{marginTop:Display.w1(6)}}>倒计时：{this.state.miaoshaTime}</TextView>
    }
}
export default ProductCountDownView;
