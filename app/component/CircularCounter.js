/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View} from "react-native";

class CircularCounter extends Component<{}> {

    constructor(props) {
        super(props);
        this.counter = 0;
        this.state = {w:this.props.min};
    }

    static defaultProps = {
        min: 110,
        off:20,
        counter:10,
        backgroundColor:'rgba(255,133,128,0.5)',
        children:null,
    }

    props : {
        min: PropTypes.number,
        off: PropTypes.number,
        counter: PropTypes.number,
        backgroundColor:any,
        children:any,
    };

    componentDidMount() {
        this.interval = setInterval(() =>{
            this.counter = (this.counter + 1 ) % this.props.counter;
            var w = this.props.min + this.props.off * this.counter;
            this.setState({w : w});
        }, 200);
    }

    componentWillUnmount() {
        this.interval && clearInterval(this.interval);
    }

    render() {
		return (
		    <View style={[
                  {
                      justifyContent: 'center',
                      alignItems: 'center',
                  },
                  {
                      width:this.state.w,
                      height:this.state.w,
                      borderRadius:this.state.w / 2,
                      backgroundColor:this.props.backgroundColor
                  }]}>
                {this.props.children}
            </View>
		);
    }
}
export default CircularCounter;