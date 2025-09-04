/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View,} from "react-native";

import api from '../core/api';
import TextView from './TextView';

class ActionCounter extends Component<{}> {

    constructor(props) {
        super(props);
        var counter = -1;
        let ac = api.d.actionCounter;
        if(!ac){
            ac = {};
            api.d.actionCounter = ac;
        }
        counter = ac[this.props.counterKey];
        if(!counter){
            counter = 0;
        }
        this.state = {counter:counter};
    }

    static defaultProps = {
        tips:'重新获取',
        children:null,
        color:'#999999',
        counterKey:'counter',
    };

    props : {
        tips:PropTypes.string,
        children:any,
        color:any,
        counterKey:PropTypes.string,
    };

    componentDidMount() {
        this.interval = setInterval(() =>{
            this.count();
        }, 1000);
    }

    componentWillUnmount() {
        this.interval && clearInterval(this.interval);
        api.d.actionCounter = null;
    }

    count = () => {
        let counter = this.state.counter;
        if(counter > 0){
            counter = counter - 1;
            let ac = api.d.actionCounter;
            if(!ac){
                ac = {};
                api.d.actionCounter = ac;
            }
            ac[this.props.counterKey] = counter;
            this.setState({counter:counter});
        }
    }

    reset = (counter) => {
        this.setState({counter:counter});
    }

    renderCounter = () => {
        var tips = this.state.counter < 0 ? this.props.tips : this.props.tips + "(" + this.state.counter + ")";
        return (
            <TextView>
                {this.props.tips && this.props.tips.length > 0 ? tips : this.state.counter}
            </TextView>
        );
    }

    render() {
        if(this.state.counter < 0 || this.state.counter > 0)return this.renderCounter();
        return (
            <View>
                {this.props.children}
            </View>
        );
    }
}
export default ActionCounter;